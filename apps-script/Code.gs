/**
 * Narong Online Academy V7.1 — Google Sheets Auto-Sync Web App
 * วิธีติดตั้ง:
 * 1. เปิด Google Sheet ของสถาบัน
 * 2. ไปที่ Extensions > Apps Script
 * 3. วางโค้ดนี้แทนที่โค้ดเดิม แล้วกด Save
 * 4. กด Deploy > New deployment > เลือกประเภท Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. คัดลอก Web App URL ไปวางในหน้า "ตั้งค่าเชื่อมต่อ Google Sheets" บนแพลตฟอร์มแชท
 */

const SHEET_NAME = 'Certificates';
const HEADERS = [
  'Certificate ID',
  'Completion Date',
  'Learner Full Name',
  'Email',
  'Course Title',
  'Subject Category',
  'Duration',
  'Test Question Count',
  'Score',
  'Percentage',
  'Result',
  'Instructor',
  'Academy',
  'Certificate Status',
  'Name Confirmed',
  'Certificate Image URL',
  'QR Verification URL',
  'Remark',
  'Phone'
];

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#0B1F3A')
      .setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const action = String(params.action || '').trim().toLowerCase();
  const certId = params.certId ? String(params.certId).trim() : '';
  const sheet = getOrCreateSheet();
  const data = sheet.getDataRange().getValues();

  if (action === 'list') {
    const records = [];
    for (let i = 1; i < data.length; i++) {
      if (!data[i][0]) continue;
      const record = {};
      HEADERS.forEach((h, idx) => record[h] = data[i][idx] !== undefined && data[i][idx] !== '' ? data[i][idx] : '-');
      records.push(record);
    }
    return jsonOutput({ ok: true, count: records.length, records: records.reverse() });
  }

  if (certId) {
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim().toUpperCase() === certId.toUpperCase()) {
        const record = {};
        HEADERS.forEach((h, idx) => record[h] = data[i][idx]);
        return jsonOutput({ ok: true, found: true, record: record });
      }
    }
    return jsonOutput({ ok: true, found: false });
  }

  return jsonOutput({ ok: true, service: 'Narong Online Academy V7.1 Sheets Registry', rows: Math.max(0, data.length - 1) });
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const certId = String(payload['Certificate ID'] || '').trim();
    if (!certId) {
      return jsonOutput({ ok: false, error: 'Missing Certificate ID' });
    }
    if (String(payload['Result'] || '').toUpperCase() !== 'PASSED') {
      return jsonOutput({ ok: false, error: 'Only PASSED records may be stored.' });
    }

    const sheet = getOrCreateSheet();
    const values = sheet.getDataRange().getValues();

    // Prevent duplicate Certificate IDs
    for (let i = 1; i < values.length; i++) {
      if (String(values[i][0]).trim().toUpperCase() === certId.toUpperCase()) {
        return jsonOutput({ ok: true, status: 'DUPLICATE_SKIPPED', row: i + 1, certificateId: certId });
      }
    }

    const row = HEADERS.map((header) => {
      const val = payload[header];
      return (val !== undefined && val !== null && String(val).trim() !== '') ? val : '-';
    });

    sheet.appendRow(row);
    const newRow = sheet.getLastRow();

    return jsonOutput({ ok: true, status: 'RECORDED', row: newRow, certificateId: certId });
  } catch (err) {
    return jsonOutput({ ok: false, error: String(err) });
  }
}

function jsonOutput(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
