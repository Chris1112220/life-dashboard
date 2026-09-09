/**
 * Training — Bodyweight_Tracker: push-ups, walking lunges, and sprints.
 */

function book_() { return SpreadsheetApp.openById(trackerId_()); }

/** Finds the header row on a tab by looking for a known column label. */
function headerMap_(sheet, marker) {
  const values = sheet.getDataRange().getValues();
  for (var r = 0; r < Math.min(values.length, 12); r++) {
    var row = values[r].map(function (c) { return String(c).replace(/\s+/g, ' ').trim(); });
    if (row.indexOf(marker) !== -1) {
      var map = {};
      row.forEach(function (label, i) { if (label) map[label] = i + 1; });
      return { row: r + 1, cols: map, values: values };
    }
  }
  throw new Error('Could not find the header row containing "' + marker + '"');
}

function todayKey_() {
  return Utilities.formatDate(new Date(), TZ, 'MM/dd/yy');
}
function todayShort_() {
  return Utilities.formatDate(new Date(), TZ, 'MM/dd');
}

/** Normalises a cell that may be a Date or a text date into MM/dd. */
function cellToShort_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'MM/dd');
  var m = String(v).match(/(\d{1,2})\/(\d{1,2})/);
  return m ? ('0' + m[1]).slice(-2) + '/' + ('0' + m[2]).slice(-2) : '';
}

function findRowByDate_(sheet, hdr, dateCol) {
  const want = todayShort_();
  for (var r = hdr.row; r < hdr.values.length; r++) {
    if (cellToShort_(hdr.values[r][dateCol - 1]) === want) return r + 1;
  }
  return -1;
}

function weekKey_() {
  return Utilities.formatDate(new Date(), TZ, 'YYYY-ww');
}

/* ================================================================== */
/*  Training — read                                                   */
/* ================================================================== */

function getTraining() {
  const ss = book_();

  // --- push-ups -------------------------------------------------
  const log = ss.getSheetByName('Daily Log');
  const h = headerMap_(log, 'Set 1');
  const cDate = h.cols['Date'];
  const cVol = h.cols['Actual Volume'] || h.cols['Actual'];
  const cTgt = h.cols['Target Volume'] || h.cols['Target'];
  const cSets = h.cols['Target Sets/Day'] || h.cols['Target Sets'];
  const cReps = h.cols['Target Reps/Set'] || h.cols['Target Reps'];
  const cWeek = h.cols['Week'];
  const cDay = h.cols['Day'];

  var row = findRowByDate_(log, h, cDate);
  var todayRow = row === -1 ? null : h.values[row - 1];

  var totalReps = 0, daysLogged = 0, lastLogged = '', progDay = 0;
  for (var r = h.row; r < h.values.length; r++) {
    var v = h.values[r];
    if (!v[cDate - 1]) continue;
    var vol = Number(v[cVol - 1]) || 0;
    if (vol > 0) { totalReps += vol; daysLogged++; lastLogged = cellToShort_(v[cDate - 1]); }
  }

  // --- lunges ---------------------------------------------------
  const lg = ss.getSheetByName('Lunges Log');
  const lh = headerMap_(lg, 'Lunges Completed');
  const lDate = lh.cols['Date'];
  const lDone = lh.cols['Lunges Completed'];
  const lTarget = lh.cols['Target'];

  var lRow = findRowByDate_(lg, lh, lDate);
  var lungeGoal = 200, lungeTotal = 0, lungeDays = 0, lungeHit = 0;
  for (var r2 = lh.row; r2 < lh.values.length; r2++) {
    var w = lh.values[r2];
    if (!w[lDate - 1]) continue;
    var g = Number(w[lTarget - 1]); if (g) lungeGoal = g;
    var done = Number(w[lDone - 1]) || 0;
    if (String(w[lDone - 1]).trim() !== '') { lungeDays++; lungeTotal += done; if (done >= g) lungeHit++; }
  }

  return {
    programDay: todayRow ? Number(todayRow[cDay - 1]) : null,
    week: todayRow ? Number(todayRow[cWeek - 1]) : null,
    repsPerSet: todayRow ? Number(todayRow[cReps - 1]) : 22,
    setsPerDay: todayRow ? Number(todayRow[cSets - 1]) : 5,
    dailyTarget: todayRow ? Number(todayRow[cTgt - 1]) : 110,
    todayVolume: todayRow ? Number(todayRow[cVol - 1]) || 0 : 0,
    todaySets: todayRow ? readSets_(todayRow, h) : [],
    totalReps: totalReps,
    daysLogged: daysLogged,
    lastLogged: lastLogged,
    hasTodayRow: row !== -1,
    lungeGoal: lungeGoal,
    lungeTotal: lungeTotal,
    lungeDaysLogged: lungeDays,
    lungeDaysHit: lungeHit,
    lungeToday: lRow === -1 ? 0 : Number(lh.values[lRow - 1][lDone - 1]) || 0,
    hasLungeRow: lRow !== -1,
    date: todayKey_()
  };
}

function readSets_(row, h) {
  var out = [];
  for (var i = 1; i <= 8; i++) {
    var c = h.cols['Set ' + i];
    if (c) out.push(row[c - 1] === '' ? '' : Number(row[c - 1]));
  }
  return out;
}

/* ================================================================== */
/*  Training — write                                                  */
/* ================================================================== */

function logPushups(sets) {
  const log = book_().getSheetByName('Daily Log');
  const h = headerMap_(log, 'Set 1');
  const row = findRowByDate_(log, h, h.cols['Date']);
  if (row === -1) throw new Error("No row on Daily Log for today's date.");

  for (var i = 0; i < sets.length && i < 8; i++) {
    var c = h.cols['Set ' + (i + 1)];
    if (!c) continue;
    var v = String(sets[i]).trim();
    log.getRange(row, c).setValue(v === '' ? '' : Number(v));
  }
  SpreadsheetApp.flush();
  return getTraining();
}

function logLunges(count) {
  const lg = book_().getSheetByName('Lunges Log');
  const lh = headerMap_(lg, 'Lunges Completed');
  const row = findRowByDate_(lg, lh, lh.cols['Date']);
  if (row === -1) throw new Error("No row on Lunges Log for today's date.");

  var v = String(count).trim();
  lg.getRange(row, lh.cols['Lunges Completed']).setValue(v === '' ? '' : Number(v));
  SpreadsheetApp.flush();
  return getTraining();
}

/* ================================================================== */
/*  Sprints — stored in script properties, reset each week            */
/* ================================================================== */

function getSprints() {
  var raw = PropertiesService.getScriptProperties().getProperty('sprints');
  var o = raw ? JSON.parse(raw) : {};
  if (o.week !== weekKey_()) o = { week: weekKey_(), days: [] };
  return { done: o.days, goal: SPRINT_GOAL };
}

function logSprint() {
  var o = { week: weekKey_(), days: getSprints().done };
  o.days.push(Utilities.formatDate(new Date(), TZ, 'EEE'));
  PropertiesService.getScriptProperties().setProperty('sprints', JSON.stringify(o));
  return getSprints();
}

function undoSprint() {
  var o = { week: weekKey_(), days: getSprints().done };
  o.days.pop();
  PropertiesService.getScriptProperties().setProperty('sprints', JSON.stringify(o));
  return getSprints();
}
