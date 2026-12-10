// Brainerd Snowplow lead log: Google Apps Script.
// Paste this whole file into Extensions > Apps Script in the "Brainerd Snowplow leads" Google Sheet,
// set TOKEN below, then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
// Step-by-step instructions: docs/lead-pipeline-setup.md
//
// The website's Worker sends each lead here as JSON. This adds one row per lead on the "Leads" tab
// and one row per plow company sign-up on the "Companies" tab. The tabs and headers are created
// the first time a row arrives. The last columns are for you to fill in by hand.

// Make up a long random password and put it here AND in Cloudflare as the SHEET_TOKEN secret.
// Anyone without it is refused, even though the web app is open to "Anyone".
const TOKEN = "PASTE-THE-SAME-LONG-RANDOM-PASSWORD-AS-SHEET_TOKEN";

const TABS = {
  lead: {
    name: "Leads",
    columns: [
      ["Lead ID", "id"], ["Received", "received"], ["Name", "name"], ["Phone", "phone"], ["Email", "email"],
      ["Address", "address"], ["Town", "town"], ["Property", "property"], ["Service", "service"],
      ["Size", "size"], ["How soon", "timing"], ["Prefers", "contact_by"], ["Consent", "consent"],
      ["Page", "page"], ["IP address", "ip"],
      ["Status", null], ["Sent to", null], ["Price", null], ["Billed", null], ["Notes", null],
    ],
  },
  partner: {
    name: "Companies",
    columns: [
      ["ID", "id"], ["Received", "received"], ["Company", "company"], ["Contact", "name"], ["Phone", "phone"],
      ["Email", "email"], ["Towns", "towns"], ["Work", "work"], ["Interested in", "plan"], ["Notes from form", "notes"],
      ["Page", "page"], ["IP address", "ip"],
      ["Status", null], ["Plan agreed", null], ["Price per lead", null], ["Notes", null],
    ],
  },
};

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (!body || body.token !== TOKEN) return reply({ ok: false, error: "bad token" });
    const record = body.record || {};
    const tab = TABS[record.kind];
    if (!tab) return reply({ ok: false, error: "unknown kind" });

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const sheet = getTab(tab);
      const row = tab.columns.map(([, key]) => {
        if (!key) return "";
        if (key === "received") return new Date(record.received);
        // A leading = + - or @ would make Sheets treat the value as a formula.
        const v = String(record[key] == null ? "" : record[key]);
        return /^[=+\-@]/.test(v) ? "'" + v : v;
      });
      sheet.appendRow(row);
    } finally {
      lock.releaseLock();
    }
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  }
}

function getTab(tab) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(tab.name);
  if (!sheet) {
    sheet = book.insertSheet(tab.name);
    sheet.appendRow(tab.columns.map(([label]) => label));
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, tab.columns.length).setFontWeight("bold");
    sheet.getRange("B:B").setNumberFormat("yyyy-mm-dd h:mm am/pm");
  }
  return sheet;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
