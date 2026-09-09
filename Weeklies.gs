/**
 * Weeklies — a recurring checklist that resets every week.
 *
 * Backed by the first tab of the Weeklies sheet: one row per item, columns
 * Item | Category | Active | Last Done | Week Done | Times Done. "Week Done"
 * holds the week key (see weekKey_ in Training.gs) of the week an item was
 * last checked off, so a new week clears every item automatically without
 * writing anything.
 */

function bookWeekly_() { return SpreadsheetApp.openById(weeklyId_()); }

function weeklySheet_() { return bookWeekly_().getSheets()[0]; }

function weeklyHeader_(sheet) {
  const values = sheet.getDataRange().getValues();
  var map = {};
  values[0].forEach(function (label, i) { if (label) map[String(label).trim()] = i + 1; });
  return { values: values, cols: map };
}

function isActive_(row, cols) {
  if (!cols['Active']) return true;
  var v = row[cols['Active'] - 1];
  return !(v === false || v === 'FALSE' || v === 'false' || v === 0);
}

function getWeeklies() {
  const h = weeklyHeader_(weeklySheet_());
  const week = weekKey_();

  var items = [];
  for (var r = 1; r < h.values.length; r++) {
    var row = h.values[r];
    var item = row[h.cols['Item'] - 1];
    if (!item) continue;
    if (!isActive_(row, h.cols)) continue;
    items.push({
      item: item,
      category: row[h.cols['Category'] - 1] || '',
      lastDone: row[h.cols['Last Done'] - 1] ? cellToShort_(row[h.cols['Last Done'] - 1]) : '',
      timesDone: Number(row[h.cols['Times Done'] - 1]) || 0,
      doneThisWeek: row[h.cols['Week Done'] - 1] === week
    });
  }

  return {
    items: items,
    doneCount: items.filter(function (i) { return i.doneThisWeek; }).length
  };
}

/** Flips one item's checked-this-week state and returns the fresh list. */
function toggleWeekly(itemName) {
  const sheet = weeklySheet_();
  const h = weeklyHeader_(sheet);
  const week = weekKey_();

  var row = -1;
  for (var r = 1; r < h.values.length; r++) {
    if (h.values[r][h.cols['Item'] - 1] === itemName) { row = r + 1; break; }
  }
  if (row === -1) throw new Error('No "' + itemName + '" row on the Weeklies sheet.');

  var doneCol = h.cols['Week Done'], lastCol = h.cols['Last Done'], timesCol = h.cols['Times Done'];
  var currentlyDone = h.values[row - 1][doneCol - 1] === week;
  var times = Number(h.values[row - 1][timesCol - 1]) || 0;

  if (currentlyDone) {
    sheet.getRange(row, doneCol).setValue('');
    sheet.getRange(row, timesCol).setValue(Math.max(0, times - 1));
  } else {
    sheet.getRange(row, doneCol).setValue(week);
    sheet.getRange(row, lastCol).setValue(new Date());
    sheet.getRange(row, timesCol).setValue(times + 1);
  }
  SpreadsheetApp.flush();
  return getWeeklies();
}
