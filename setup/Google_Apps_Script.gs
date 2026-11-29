// Paste this into the Apps Script project bound to a PRIVATE company Google Sheet.
// Run setup() once as the sheet owner before deploying the web app.
const TAB = 'Enquiries';
const OLD_HEADERS = ['Submitted at (UTC)', 'Name', 'Email', 'Phone', 'Request ID'];
const HEADERS = OLD_HEADERS.concat(['Interested in', 'How can we help?']);
const INTERESTS = {training:'Training & upskilling', consulting:'Consulting & AI solutions', both:'Both offerings', other:'General enquiry'};
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('Open Apps Script from your Google Sheet first.');
  let sheet = book.getSheetByName(TAB);
  if (!sheet) sheet = book.insertSheet(TAB);
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  const existing = sheet.getRange(1,1,1,7).getValues()[0];
  // Upgrade a v1.3 tab without moving or overwriting existing enquiry rows.
  if (JSON.stringify(existing.slice(0,5)) === JSON.stringify(OLD_HEADERS) && existing[5] === '' && existing[6] === '' && sheet.getLastColumn() === 5) {
    sheet.getRange(1,6,1,2).setValues([HEADERS.slice(5)]);
  } else if (JSON.stringify(existing) !== JSON.stringify(HEADERS)) {
    throw new Error('Unexpected headers in Enquiries tab. Back up the sheet before changing columns.');
  }
  sheet.setFrozenRows(1);
  sheet.getRange('B:G').setNumberFormat('@');
  PropertiesService.getScriptProperties().setProperty('H2AI_SHEET_ID', book.getId());
}
function reply_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
// Prevent spreadsheet formula injection; keep telephone numbers as text.
function safeText_(value) { return /^[=+\-@\t\r\n]/.test(value) ? "'" + value : value; }
function doPost(e) {
  const p = (e && e.parameter) || {};
  const name = String(p.name || '').trim(), email = String(p.email || '').trim(), phone = String(p.phone || '').trim();
  const id = String(p.requestId || '');
  const interest = String(p.interest || ''), message = String(p.message || '').trim();
  if (p.website || !Object.prototype.hasOwnProperty.call(INTERESTS, interest) || !message || message.length > 2000 || !name || name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.length > 24 || !/^\+?[0-9 ()-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g,'')) || !/^[a-fA-F0-9-]{32,36}$/.test(id)) return reply_({ok:false});
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('H2AI_SHEET_ID')).getSheetByName(TAB);
    if (JSON.stringify(sheet.getRange(1,1,1,7).getValues()[0]) !== JSON.stringify(HEADERS)) return reply_({ok:false});
    const count = sheet.getLastRow();
    // Retries use the same ID; avoid inserting a second row if the response was lost.
    if (count > 1 && sheet.getRange(2,5,count-1,1).createTextFinder(id).matchEntireCell(true).findNext()) return reply_({ok:true,requestId:id});
    sheet.appendRow([new Date().toISOString(), safeText_(name), safeText_(email), safeText_(phone), id, INTERESTS[interest], safeText_(message)]);
    SpreadsheetApp.flush();
    return reply_({ok:true,requestId:id});
  } catch (err) {
    console.error('H2AI enquiry write failed');
    return reply_({ok:false});
  } finally { if (lock.hasLock()) lock.releaseLock(); }
}
// This endpoint never returns the sheet or stored contact data.
function doGet() { return reply_({service:'H2AI enquiry intake',status:'POST only'}); }
