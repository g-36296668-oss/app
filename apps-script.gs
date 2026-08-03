/**
 * CG Huong Quiz Hub — anonymous topic collector
 * Paste this into Extensions → Apps Script on your Google Sheet,
 * then Deploy → New deployment → Web app → Execute as: Me, Access: Anyone.
 */

var RAW = 'Raw';
var SUMMARY = 'Topic Summary';

/* ---------- receiving results ---------- */

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var rows = data.rows || [];
    if (!rows.length) return ok({ saved: 0 });

    var sheet = getRaw_();
    var stamp = new Date();
    var out = rows.slice(0, 60).map(function (r) {
      return [
        stamp,
        String(r.quiz || '').slice(0, 60),
        String(r.subject || '').slice(0, 40),
        String(r.topic || '').slice(0, 120),
        Number(r.correct) || 0,
        Number(r.total) || 0
      ];
    });

    sheet.getRange(sheet.getLastRow() + 1, 1, out.length, 6).setValues(out);
    return ok({ saved: out.length });
  } catch (err) {
    return ok({ error: String(err) });
  }
}

// browsers send a GET when testing the URL
function doGet() {
  return ok({ status: 'Quiz Hub collector is running' });
}

function ok(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getRaw_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(RAW);
  if (!sh) {
    sh = ss.insertSheet(RAW);
    sh.appendRow(['time', 'quiz', 'subject', 'topic', 'correct', 'total']);
    sh.setFrozenRows(1);
    sh.getRange('A1:F1').setFontWeight('bold');
  }
  return sh;
}

/* ---------- the report you actually read ---------- */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Quiz Hub')
    .addItem('Rebuild topic summary', 'buildSummary')
    .addToUi();
}

function buildSummary() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var raw = getRaw_();
  var values = raw.getDataRange().getValues();
  values.shift(); // header

  var agg = {};
  values.forEach(function (r) {
    var quiz = r[1], subject = r[2], topic = r[3];
    var correct = Number(r[4]) || 0, total = Number(r[5]) || 0;
    if (!topic || !total) return;
    var key = quiz + '||' + topic;
    if (!agg[key]) agg[key] = { quiz: quiz, subject: subject, topic: topic, c: 0, t: 0, n: 0 };
    agg[key].c += correct;
    agg[key].t += total;
    agg[key].n += 1;
  });

  var rows = Object.keys(agg).map(function (k) {
    var a = agg[k];
    var pct = a.t ? Math.round(a.c / a.t * 100) : 0;
    var verdict = pct < 50 ? 'Needs teaching'
                : pct < 70 ? 'Shaky'
                : pct < 85 ? 'Ok'
                : 'Strong';
    return [a.subject, a.quiz, a.topic, a.n, pct, verdict];
  });

  rows.sort(function (x, y) { return x[4] - y[4]; }); // worst first

  var sh = ss.getSheetByName(SUMMARY);
  if (!sh) sh = ss.insertSheet(SUMMARY);
  sh.clear();
  sh.appendRow(['subject', 'quiz', 'topic', 'attempts', 'avg %', 'verdict']);
  sh.getRange('A1:F1').setFontWeight('bold');
  sh.setFrozenRows(1);

  if (rows.length) {
    sh.getRange(2, 1, rows.length, 6).setValues(rows);

    // colour the avg % column
    var range = sh.getRange(2, 5, rows.length, 1);
    var rules = [
      SpreadsheetApp.newConditionalFormatRule().whenNumberLessThan(50)
        .setBackground('#f8d7da').setRanges([range]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenNumberBetween(50, 69)
        .setBackground('#ffe8cc').setRanges([range]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(84)
        .setBackground('#d7f2e3').setRanges([range]).build()
    ];
    sh.setConditionalFormatRules(rules);
  }

  sh.autoResizeColumns(1, 6);
  ss.setActiveSheet(sh);
}
