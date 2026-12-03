// The Google Apps Script shown on the Results setup page. It runs inside Google, not on this site.
const SHEET_SCRIPT = String.raw`
var TEACHER_KEY = "__TEACHER_KEY__";

// Students: fetch a quiz by its short code.
function doGet(e) {
  var code = String((e.parameter && e.parameter.code) || "");
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Quizzes");
  var rows = sheet ? sheet.getDataRange().getValues() : [];
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][0] === code) return reply({ ok: true, quiz: rows[i][3] });
  }
  return reply({ error: "Quiz not found" });
}

// Teacher: save a quiz and give it a short code. Sharing the same quiz again keeps its code.
function saveQuiz(d) {
  if (!TEACHER_KEY || d.key !== TEACHER_KEY) return reply({ error: "The teacher key does not match the one in your script." });
  var json = String(d.quiz || "");
  if (json.charAt(0) !== "{" || json.length > 49000) return reply({ error: "This quiz is too big for a short link." });
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName("Quizzes") || book.insertSheet("Quizzes");
  if (sheet.getLastRow() === 0) sheet.appendRow(["Code", "Quiz", "Created", "Data (do not edit)"]);
  var rows = sheet.getDataRange().getValues();
  var used = {};
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][3] === json) return reply({ ok: true, code: rows[i][0] });
    used[rows[i][0]] = true;
  }
  var code;
  do {
    code = pick("abcdefghjkmnpqrstuvwxyz");
    while (code.length < 6) code += pick("abcdefghjkmnpqrstuvwxyz23456789");
  } while (used[code]);
  sheet.appendRow(["'" + code, text(d.title), new Date(), json]);
  return reply({ ok: true, code: code });
}

function pick(letters) {
  return letters.charAt(Math.floor(Math.random() * letters.length));
}

function reply(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.action === "share") return saveQuiz(d);
    var book = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = book.getSheetByName("Results") || book.insertSheet("Results");
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Time", "Quiz", "Name", "Correct", "Total", "Percent", "Points", "Attempt", "Missed questions", "ID"]);
      sheet.setFrozenRows(1);
    }
    var id = text(d.id);
    var seen = sheet.getLastRow() > 1 && sheet.getRange(2, 10, sheet.getLastRow() - 1, 1)
      .createTextFinder(id).matchEntireCell(true).findNext();
    if (!seen) {
      sheet.appendRow([new Date(), text(d.quiz), text(d.name), Number(d.correct), Number(d.total),
        Number(d.percent), Number(d.points), text(d.attempt), text(d.missed), id]);
    }
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Stops anything a student types from being run as a spreadsheet formula.
function text(value) {
  var s = String(value || "").slice(0, 2000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
`;
