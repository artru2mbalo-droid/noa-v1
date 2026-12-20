/**
 * Narong Online Academy V7.1 — Local Persistent Registry, TSV/CSV Export & Google Sheets Sync
 */
window.NOA_STORE = (function () {
  const KEYS = {
    RECORDS: 'noa_v71_records',
    SESSION: 'noa_v71_session',
    SETTINGS: 'noa_v71_settings'
  };

  function getSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEYS.SETTINGS) || '{}');
      return {
        sheetsUrl: saved.sheetsUrl || '',
        instructor: saved.instructor || 'Dr. Narong Tomcharoen',
        replaceDuration: Boolean(saved.replaceDuration),
        aiProvider: saved.aiProvider || 'gemini',
        geminiKey: saved.geminiKey || '',
        geminiModel: saved.geminiModel || 'gemini-3.8-flash',
        openaiKey: saved.openaiKey || '',
        openaiModel: saved.openaiModel || 'gpt-4o-mini'
      };
    } catch (_) {
      return {
        sheetsUrl: '',
        instructor: 'Dr. Narong Tomcharoen',
        replaceDuration: false,
        aiProvider: 'gemini',
        geminiKey: '',
        geminiModel: 'gemini-3.8-flash',
        openaiKey: '',
        openaiModel: 'gpt-4o-mini'
      };
    }
  }

  function saveSettings(partial) {
    const next = Object.assign({}, getSettings(), partial);
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(next));
    return next;
  }

  function getRecords() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.RECORDS) || '[]');
    } catch (_) {
      return [];
    }
  }

  function saveRecords(list) {
    localStorage.setItem(KEYS.RECORDS, JSON.stringify(list));
  }

  function upsertRecord(record) {
    const list = getRecords();
    const idx = list.findIndex(r => String(r['Certificate ID']).toUpperCase() === String(record['Certificate ID']).toUpperCase());
    if (idx >= 0) {
      list[idx] = Object.assign({}, list[idx], record);
    } else {
      list.unshift(record);
    }
    saveRecords(list);
    return record;
  }

  function findByCertificateId(certId) {
    const clean = String(certId || '').trim().toUpperCase();
    return getRecords().find(r => String(r['Certificate ID']).toUpperCase() === clean) || null;
  }

  /**
   * Generates NOA-[YYYYMMDD]-[COURSE CODE]-[3 DIGITS]
   * Checks local registry for collisions; uses sequential/random 3 digits.
   */
  function generateCertificateId(isoDate, courseCode) {
    const ymd = String(isoDate).replace(/-/g, '');
    const code = String(courseCode || 'GEN6H').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const existing = new Set(getRecords().map(r => String(r['Certificate ID']).toUpperCase()));

    for (let attempt = 0; attempt < 50; attempt++) {
      const rand = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
      const candidate = `NOA-${ymd}-${code}-${rand}`;
      if (!existing.has(candidate)) return candidate;
    }
    // Fallback deterministic scan
    for (let i = 0; i < 1000; i++) {
      const candidate = `NOA-${ymd}-${code}-${String(i).padStart(3, '0')}`;
      if (!existing.has(candidate)) return candidate;
    }
    return `NOA-${ymd}-${code}-999`;
  }

  function toTSVRow(record) {
    return window.NOA_DATA.SHEET_COLUMNS_18
      .map(col => String(record[col] ?? '-').replace(/[\t\r\n]+/g, ' '))
      .join('\t');
  }

  function toCSV(records) {
    const esc = (v) => `"${String(v ?? '-').replace(/"/g, '""')}"`;
    const header = window.NOA_DATA.SHEET_COLUMNS_18.map(esc).join(',');
    const rows = records.map(r => window.NOA_DATA.SHEET_COLUMNS_18.map(c => esc(r[c])).join(','));
    return '\uFEFF' + [header, ...rows].join('\r\n');
  }

  async function syncToGoogleSheets(record) {
    const { sheetsUrl } = getSettings();
    if (!sheetsUrl) {
      return { ok: false, skipped: true, reason: 'ยังไม่ได้ตั้งค่า Google Apps Script URL' };
    }
    try {
      const res = await fetch(sheetsUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(record)
      });
      const json = await res.json();
      if (json && json.ok) {
        record._syncStatus = 'RECORDED';
        record['Remark'] = 'Certificate of Completion issued after passing final test.';
        upsertRecord(record);
        return { ok: true, status: json.status, row: json.row };
      }
      return { ok: false, reason: (json && json.error) || 'Sheets ตอบกลับไม่สำเร็จ' };
    } catch (err) {
      return { ok: false, reason: String(err) };
    }
  }

  async function verifyRemoteSheets(certId) {
    const { sheetsUrl } = getSettings();
    if (!sheetsUrl) return null;
    try {
      const url = `${sheetsUrl}${sheetsUrl.includes('?') ? '&' : '?'}certId=${encodeURIComponent(certId)}`;
      const res = await fetch(url);
      const json = await res.json();
      if (json && json.ok && json.found) return json.record;
      return null;
    } catch (_) {
      return null;
    }
  }

  async function fetchAllRemoteSheets() {
    const { sheetsUrl } = getSettings();
    if (!sheetsUrl) {
      return { ok: false, skipped: true, reason: 'ยังไม่ได้ตั้งค่า Google Apps Script URL' };
    }
    try {
      const url = `${sheetsUrl}${sheetsUrl.includes('?') ? '&' : '?'}action=list`;
      const res = await fetch(url);
      const json = await res.json();
      if (json && json.ok && Array.isArray(json.records)) {
        json.records.forEach((rec) => {
          if (rec && rec['Certificate ID']) {
            rec._syncStatus = 'RECORDED';
            upsertRecord(rec);
          }
        });
        return { ok: true, count: json.records.length, records: json.records };
      }
      return { ok: false, reason: 'รูปแบบข้อมูลตอบกลับไม่ถูกต้อง (กรุณาอัปเดต Code.gs)' };
    } catch (err) {
      return { ok: false, reason: String(err) };
    }
  }

  function saveSession(session) {
    try {
      localStorage.setItem(KEYS.SESSION, JSON.stringify(session));
    } catch (_) {}
  }

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.SESSION) || 'null');
    } catch (_) {
      return null;
    }
  }

  function clearSession() {
    localStorage.removeItem(KEYS.SESSION);
  }

  return {
    getSettings,
    saveSettings,
    getRecords,
    upsertRecord,
    findByCertificateId,
    generateCertificateId,
    toTSVRow,
    toCSV,
    syncToGoogleSheets,
    verifyRemoteSheets,
    fetchAllRemoteSheets,
    saveSession,
    getSession,
    clearSession
  };
})();
