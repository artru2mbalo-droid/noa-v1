/**
 * Narong Online Academy V7.1 — Dedicated Admin Portal Controller
 * NOTE: Client-side login is for MVP/demo convenience. Use Supabase Auth + RLS in Production.
 */
(function () {
  const AUTH_SESSION_KEY = 'noa_admin_session_active';
  const CRED_KEY = 'noa_admin_credentials';
  const DEFAULT_USER = 'admin';
  const DEFAULT_PASS = 'NOA2026';

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(text) {
    const c = $('#toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    c.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  async function sha256(str) {
    if (window.crypto && window.crypto.subtle) {
      const buf = new TextEncoder().encode(str);
      const digest = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // Lightweight fallback hash for restricted contexts
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h) + str.charCodeAt(i);
      h |= 0;
    }
    return 'fb_' + Math.abs(h).toString(16);
  }

  async function getCredentials() {
    try {
      const saved = JSON.parse(localStorage.getItem(CRED_KEY) || 'null');
      if (saved && saved.user && saved.passHash) return saved;
    } catch (_) {}
    return { user: DEFAULT_USER, passHash: await sha256(DEFAULT_PASS) };
  }

  async function saveNewPassword(newPass) {
    const creds = await getCredentials();
    creds.passHash = await sha256(newPass);
    localStorage.setItem(CRED_KEY, JSON.stringify(creds));
  }

  function showDashboard() {
    $('#admin-login-view').hidden = true;
    $('#admin-app').hidden = false;
    // Guard against browser credential autofill leaking "admin" into search box
    const searchEl = $('#admin-search');
    if (searchEl) {
      searchEl.value = '';
      setTimeout(() => {
        if (searchEl.value.trim().toLowerCase() === DEFAULT_USER) {
          searchEl.value = '';
          renderRecordsTab();
        }
      }, 120);
    }
    loadSettingsUI();
    renderRecordsTab();
  }

  function showLogin() {
    $('#admin-login-view').hidden = false;
    $('#admin-app').hidden = true;
    $('#login-pass').value = '';
  }

  function switchTab(tabName) {
    $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
    $$('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tabName}`));
    const titles = {
      records: 'แดชบอร์ด & ฐานข้อมูลเกียรติบัตร (19 คอลัมน์)',
      verify: 'ตรวจสอบเกียรติบัตร (Admin Full Detail)',
      settings: 'ตั้งค่าเชื่อมต่อ Google Sheets, ฟอร์ม และ AI'
    };
    $('#topbar-title').textContent = titles[tabName] || 'Admin Portal';
    $('#sidebar').classList.remove('open');
    const backdrop = $('#sidebar-backdrop');
    if (backdrop) backdrop.classList.remove('visible');
    if (tabName === 'records') renderRecordsTab();
  }

  function initSidebarToggle() {
    const shell = $('#admin-app');
    const sidebar = $('#sidebar');
    const toggleBtn = $('#btn-toggle-sidebar');
    const backdrop = $('#sidebar-backdrop');
    if (!shell || !sidebar || !toggleBtn) return;

    const isMobile = () => window.matchMedia('(max-width: 900px)').matches;
    const STORE_KEY = 'noa_admin_sidebar_collapsed';

    if (!isMobile() && localStorage.getItem(STORE_KEY) === '1') {
      shell.classList.add('sidebar-collapsed');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }

    toggleBtn.addEventListener('click', () => {
      if (isMobile()) {
        const opening = !sidebar.classList.contains('open');
        sidebar.classList.toggle('open', opening);
        if (backdrop) backdrop.classList.toggle('visible', opening);
        toggleBtn.setAttribute('aria-expanded', String(opening));
      } else {
        const collapsed = shell.classList.toggle('sidebar-collapsed');
        localStorage.setItem(STORE_KEY, collapsed ? '1' : '0');
        toggleBtn.setAttribute('aria-expanded', String(!collapsed));
      }
    });

    if (backdrop) {
      backdrop.addEventListener('click', () => {
        sidebar.classList.remove('open');
        backdrop.classList.remove('visible');
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    }

    window.addEventListener('resize', () => {
      if (!isMobile()) {
        sidebar.classList.remove('open');
        if (backdrop) backdrop.classList.remove('visible');
        toggleBtn.setAttribute('aria-expanded', String(!shell.classList.contains('sidebar-collapsed')));
      } else {
        toggleBtn.setAttribute('aria-expanded', String(sidebar.classList.contains('open')));
      }
    });
  }

  function getFilteredRecords() {
    const q = ($('#admin-search').value || '').trim().toLowerCase();
    const statusFilter = $('#admin-filter-status').value;
    const syncFilter = $('#admin-filter-sync').value;

    return window.NOA_STORE.getRecords().filter((r) => {
      if (statusFilter && String(r['Certificate Status']).toUpperCase() !== statusFilter) return false;
      if (syncFilter) {
        const s = r._syncStatus === 'RECORDED' ? 'RECORDED' : 'RECORD_READY';
        if (s !== syncFilter) return false;
      }
      if (q) {
        const hay = [
          r['Certificate ID'],
          r['Learner Full Name'],
          r['Email'],
          r['Phone'],
          r['Course Title'],
          r['Subject Category']
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderRecordsTab() {
    const all = window.NOA_STORE.getRecords();
    const filtered = getFilteredRecords();

    $('#stat-total-certs').textContent = all.length;
    $('#stat-recorded').textContent = all.filter(r => r._syncStatus === 'RECORDED').length;
    $('#stat-ready').textContent = all.filter(r => r._syncStatus !== 'RECORDED').length;
    if (all.length) {
      const avg = Math.round(all.reduce((acc, r) => acc + parseFloat(r['Percentage'] || 0), 0) / all.length);
      $('#stat-avg-score').textContent = `${avg}%`;
    } else {
      $('#stat-avg-score').textContent = '-';
    }

    const tbody = $('#records-tbody');
    const empty = $('#records-empty');
    if (!filtered.length) {
      tbody.innerHTML = '';
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';

    tbody.innerHTML = filtered.map((r) => {
      const syncBadge = r._syncStatus === 'RECORDED'
        ? '<span class="badge-pass">RECORDED</span>'
        : '<span class="badge-warn">READY</span>';
      const id = r['Certificate ID'];
      const curStatus = r['Certificate Status'] || 'ACTIVE';

      const cells = window.NOA_DATA.SHEET_COLUMNS_18.map((col) => {
        if (col === 'Certificate Status') {
          return `<td>
            <select class="status-select" data-status-id="${escapeHtml(id)}">
              <option value="ACTIVE" ${curStatus === 'ACTIVE' ? 'selected' : ''}>ACTIVE</option>
              <option value="SUPERSEDED" ${curStatus === 'SUPERSEDED' ? 'selected' : ''}>SUPERSEDED</option>
              <option value="REVOKED" ${curStatus === 'REVOKED' ? 'selected' : ''}>REVOKED</option>
            </select>
          </td>`;
        }
        return `<td>${escapeHtml(r[col] ?? '-')}</td>`;
      }).join('');

      return `<tr>
        <td>${syncBadge} <button class="btn btn-outline btn-sm" data-copy-id="${escapeHtml(id)}">TSV</button></td>
        ${cells}
      </tr>`;
    }).join('');

    tbody.querySelectorAll('[data-copy-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rec = window.NOA_STORE.findByCertificateId(btn.dataset.copyId);
        if (rec) {
          await navigator.clipboard.writeText(window.NOA_STORE.toTSVRow(rec));
          toast(`คัดลอกแถว TSV ของ ${rec['Certificate ID']} แล้ว`);
        }
      });
    });

    tbody.querySelectorAll('[data-status-id]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const rec = window.NOA_STORE.findByCertificateId(sel.dataset.statusId);
        if (rec) {
          rec['Certificate Status'] = sel.value;
          window.NOA_STORE.upsertRecord(rec);
          toast(`เปลี่ยนสถานะ ${rec['Certificate ID']} เป็น ${sel.value} แล้ว`);
        }
      });
    });
  }

  function fillModelDatalist(listId, models) {
    const dl = document.getElementById(listId);
    if (!dl) return;
    dl.innerHTML = models.map(m => `<option value="${escapeHtml(m)}"></option>`).join('');
  }

  function loadSettingsUI() {
    const s = window.NOA_STORE.getSettings();
    $('#setting-sheets-url').value = s.sheetsUrl;
    $('#setting-instructor').value = s.instructor;
    $('#setting-replace-duration').checked = s.replaceDuration;

    $('#setting-ai-provider').value = s.aiProvider || 'gemini';
    $('#setting-gemini-key').value = s.geminiKey || '';
    $('#setting-gemini-model').value = s.geminiModel || 'gemini-3.8-flash';
    $('#setting-openai-key').value = s.openaiKey || '';
    $('#setting-openai-model').value = s.openaiModel || 'gpt-4o-mini';

    if (window.NOA_AI) {
      fillModelDatalist('gemini-models-list', window.NOA_AI.PRESET_MODELS.gemini);
      fillModelDatalist('openai-models-list', window.NOA_AI.PRESET_MODELS.openai);
    }

    const indicator = $('#sheets-status-indicator');
    indicator.innerHTML = s.sheetsUrl
      ? '<span class="status-dot online"></span> Sheets: Connected'
      : '<span class="status-dot offline"></span> Sheets: Local TSV';
  }

  async function handleAdminVerify(e) {
    e.preventDefault();
    const id = $('#verify-input').value.trim().toUpperCase();
    const out = $('#verify-result');
    out.innerHTML = 'กำลังตรวจสอบ...';

    let rec = window.NOA_STORE.findByCertificateId(id);
    let source = 'ทะเบียนในเครื่อง (Local Registry)';
    if (!rec) {
      rec = await window.NOA_STORE.verifyRemoteSheets(id);
      if (rec) source = 'Google Sheets Registry';
    }

    if (!rec) {
      out.innerHTML = `<div class="result-banner fail">ไม่พบข้อมูลเกียรติบัตรรหัส <code>${escapeHtml(id)}</code> ในระบบ</div>`;
      return;
    }

    out.innerHTML = `
      <div class="result-banner pass">✅ พบข้อมูลเกียรติบัตร (${escapeHtml(source)})</div>
      <table class="confirm-table">
        <tr><th>Certificate ID</th><td><code>${escapeHtml(rec['Certificate ID'])}</code></td></tr>
        <tr><th>Learner Full Name</th><td>${escapeHtml(rec['Learner Full Name'])}</td></tr>
        <tr><th>Email</th><td>${escapeHtml(rec['Email'] || '-')}</td></tr>
        <tr><th>Phone</th><td>${escapeHtml(rec['Phone'] || '-')}</td></tr>
        <tr><th>Course Title</th><td>${escapeHtml(rec['Course Title'])}</td></tr>
        <tr><th>Completion Date</th><td>${escapeHtml(rec['Completion Date'])}</td></tr>
        <tr><th>Score / Result</th><td>${escapeHtml(rec['Score'])} (${escapeHtml(rec['Percentage'])}) • ${escapeHtml(rec['Result'])}</td></tr>
        <tr><th>Status</th><td>${escapeHtml(rec['Certificate Status'])}</td></tr>
      </table>
    `;
  }

  function init() {
    // Login form
    $('#admin-login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = $('#login-user').value.trim();
      const pass = $('#login-pass').value;
      const err = $('#login-error');

      const creds = await getCredentials();
      const passHash = await sha256(pass);

      if (user === creds.user && passHash === creds.passHash) {
        err.textContent = '';
        sessionStorage.setItem(AUTH_SESSION_KEY, '1');
        showDashboard();
      } else {
        err.textContent = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง';
      }
    });

    // Logout
    $('#btn-admin-logout').addEventListener('click', () => {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
      showLogin();
    });

    // Nav & sidebar toggle (all devices)
    $$('.nav-btn').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
    initSidebarToggle();

    // Search & filter
    $('#admin-search').addEventListener('input', renderRecordsTab);
    $('#admin-filter-status').addEventListener('change', renderRecordsTab);
    $('#admin-filter-sync').addEventListener('change', renderRecordsTab);

    // Records actions
    $('#btn-refresh-records').addEventListener('click', async () => {
      const { sheetsUrl } = window.NOA_STORE.getSettings();
      if (sheetsUrl) {
        const res = await window.NOA_STORE.fetchAllRemoteSheets();
        renderRecordsTab();
        if (res.ok) toast(`ดึงข้อมูลจาก Google Sheets สำเร็จ (${res.count} รายการ)`);
        else toast(`รีเฟรชข้อมูลในเครื่องแล้ว (Sheets: ${res.reason})`);
      } else {
        renderRecordsTab();
        toast('รีเฟรชข้อมูลในเครื่องแล้ว (ยังไม่ได้เชื่อมต่อ Google Sheets)');
      }
    });

    // Auto-refresh live when a learner completes a certificate in another tab
    window.addEventListener('storage', (e) => {
      if (e.key === 'noa_v71_records') {
        renderRecordsTab();
        toast('อัปเดตข้อมูลเกียรติบัตรใหม่เข้าสู่แดชบอร์ดแล้ว');
      }
    });

    $('#btn-copy-all-tsv').addEventListener('click', async () => {
      const list = getFilteredRecords();
      if (!list.length) return toast('ยังไม่มีข้อมูลเกียรติบัตร');
      const text = [window.NOA_DATA.SHEET_COLUMNS_18.join('\t'), ...list.map(window.NOA_STORE.toTSVRow)].join('\n');
      await navigator.clipboard.writeText(text);
      toast(`คัดลอกข้อมูล ${list.length} รายการ (TSV) แล้ว`);
    });

    $('#btn-export-csv').addEventListener('click', () => {
      const list = getFilteredRecords();
      if (!list.length) return toast('ยังไม่มีข้อมูลเกียรติบัตร');
      const csv = window.NOA_STORE.toCSV(list);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `NOA_Certificates_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });

    $('#btn-sync-pending').addEventListener('click', async () => {
      const { sheetsUrl } = window.NOA_STORE.getSettings();
      if (!sheetsUrl) return toast('กรุณาตั้งค่า Google Apps Script URL ในแท็บตั้งค่าก่อน');
      const pending = window.NOA_STORE.getRecords().filter(r => r._syncStatus !== 'RECORDED');
      if (!pending.length) return toast('ไม่มีรายการค้างส่งครับ');
      let okCount = 0;
      for (const rec of pending) {
        const res = await window.NOA_STORE.syncToGoogleSheets(rec);
        if (res.ok) okCount += 1;
      }
      renderRecordsTab();
      toast(`Sync สำเร็จ ${okCount}/${pending.length} รายการ`);
    });

    // Verify
    $('#verify-form').addEventListener('submit', handleAdminVerify);

    // Settings
    $('#btn-save-sheets').addEventListener('click', () => {
      window.NOA_STORE.saveSettings({ sheetsUrl: $('#setting-sheets-url').value.trim() });
      loadSettingsUI();
      toast('บันทึก Google Sheets URL แล้ว');
    });

    $('#btn-test-sheets').addEventListener('click', async () => {
      const msg = $('#sheets-test-msg');
      const url = $('#setting-sheets-url').value.trim();
      if (!url) {
        msg.className = 'inline-msg err';
        msg.textContent = 'กรุณากรอก URL ก่อนทดสอบ';
        return;
      }
      msg.className = 'inline-msg';
      msg.textContent = 'กำลังทดสอบ...';
      try {
        const res = await fetch(url);
        const json = await res.json();
        if (json && json.ok) {
          msg.className = 'inline-msg ok';
          msg.textContent = `เชื่อมต่อสำเร็จ! จำนวนข้อมูลใน Sheet ปัจจุบัน: ${json.rows ?? 0} แถว`;
        } else {
          throw new Error('รูปแบบข้อมูลตอบกลับไม่ถูกต้อง');
        }
      } catch (err) {
        msg.className = 'inline-msg err';
        msg.textContent = `เชื่อมต่อไม่สำเร็จ: ${err.message}`;
      }
    });

    $('#btn-save-cert-settings').addEventListener('click', () => {
      window.NOA_STORE.saveSettings({
        instructor: $('#setting-instructor').value,
        replaceDuration: $('#setting-replace-duration').checked
      });
      toast('บันทึกการตั้งค่าเกียรติบัตรแล้ว');
    });

    function readAiForm() {
      return {
        aiProvider: $('#setting-ai-provider').value,
        geminiKey: $('#setting-gemini-key').value.trim(),
        geminiModel: $('#setting-gemini-model').value.trim() || 'gemini-3.8-flash',
        openaiKey: $('#setting-openai-key').value.trim(),
        openaiModel: $('#setting-openai-model').value.trim() || 'gpt-4o-mini'
      };
    }

    $('#btn-fetch-gemini-models').addEventListener('click', async () => {
      const msg = $('#ai-test-msg');
      const key = $('#setting-gemini-key').value.trim();
      msg.className = 'inline-msg';
      msg.textContent = 'กำลังดึงรายชื่อโมเดลจาก Google Gemini...';
      try {
        const models = await window.NOA_AI.listModels('gemini', key);
        fillModelDatalist('gemini-models-list', models);
        msg.className = 'inline-msg ok';
        msg.textContent = `พบ ${models.length} โมเดลของ Gemini — คลิกช่องชื่อโมเดลเพื่อเลือกได้ทั้งหมด`;
      } catch (err) {
        msg.className = 'inline-msg err';
        msg.textContent = `ดึงโมเดล Gemini ไม่สำเร็จ: ${err.message}`;
      }
    });

    $('#btn-fetch-openai-models').addEventListener('click', async () => {
      const msg = $('#ai-test-msg');
      const key = $('#setting-openai-key').value.trim();
      msg.className = 'inline-msg';
      msg.textContent = 'กำลังดึงรายชื่อโมเดลจาก OpenAI (ChatGPT)...';
      try {
        const models = await window.NOA_AI.listModels('openai', key);
        fillModelDatalist('openai-models-list', models);
        msg.className = 'inline-msg ok';
        msg.textContent = `พบ ${models.length} โมเดลของ OpenAI — คลิกช่องชื่อโมเดลเพื่อเลือกได้ทั้งหมด`;
      } catch (err) {
        msg.className = 'inline-msg err';
        msg.textContent = `ดึงโมเดล OpenAI ไม่สำเร็จ: ${err.message}`;
      }
    });

    $('#btn-save-ai').addEventListener('click', () => {
      const cfg = readAiForm();
      window.NOA_STORE.saveSettings(cfg);
      toast(`บันทึกการตั้งค่า AI (${cfg.aiProvider}) เรียบร้อยแล้ว`);
    });

    $('#btn-test-ai').addEventListener('click', async () => {
      const msg = $('#ai-test-msg');
      const cfg = readAiForm();
      if (cfg.aiProvider === 'none') {
        msg.className = 'inline-msg';
        msg.textContent = 'ปิดใช้งาน AI API อยู่ (ระบบจะใช้เนื้อหาและพจนานุกรมในเครื่อง)';
        return;
      }
      msg.className = 'inline-msg';
      msg.textContent = 'กำลังทดสอบการเชื่อมต่อ AI API...';
      const res = await window.NOA_AI.testConnection(cfg);
      if (res.ok) {
        // Auto-save working config so learner chat immediately uses it
        window.NOA_STORE.saveSettings(cfg);
        msg.className = 'inline-msg ok';
        msg.textContent = `เชื่อมต่อสำเร็จและบันทึกอัตโนมัติแล้ว! (${res.provider} / ${res.model}) ตอบกลับ: ${res.reply}`;
      } else {
        msg.className = 'inline-msg err';
        msg.textContent = `เชื่อมต่อไม่สำเร็จ (${res.provider} / ${res.model}): ${res.error}`;
      }
    });

    $('#btn-clear-ai').addEventListener('click', () => {
      window.NOA_STORE.saveSettings({ geminiKey: '', openaiKey: '' });
      $('#setting-gemini-key').value = '';
      $('#setting-openai-key').value = '';
      $('#ai-test-msg').textContent = '';
      toast('ลบ API Key ทั้งหมดแล้ว');
    });

    $('#btn-change-pass').addEventListener('click', async () => {
      const p1 = $('#setting-new-pass').value;
      const p2 = $('#setting-new-pass2').value;
      const msg = $('#pass-msg');
      if (p1.length < 6) {
        msg.className = 'inline-msg err';
        msg.textContent = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
        return;
      }
      if (p1 !== p2) {
        msg.className = 'inline-msg err';
        msg.textContent = 'รหัสผ่านทั้ง 2 ช่องไม่ตรงกัน';
        return;
      }
      await saveNewPassword(p1);
      $('#setting-new-pass').value = '';
      $('#setting-new-pass2').value = '';
      msg.className = 'inline-msg ok';
      msg.textContent = 'เปลี่ยนรหัสผ่าน Admin สำเร็จแล้ว';
      toast('เปลี่ยนรหัสผ่าน Admin แล้ว');
    });

    $('#btn-export-json').addEventListener('click', () => {
      const backup = {
        exportedAt: new Date().toISOString(),
        records: window.NOA_STORE.getRecords(),
        settings: window.NOA_STORE.getSettings()
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `NOA_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    // Check active session
    if (sessionStorage.getItem(AUTH_SESSION_KEY) === '1') {
      showDashboard();
    } else {
      showLogin();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
