/**
 * Configuration — Life Dashboard
 *
 * No IDs, tokens, or personal data live in source. Everything below is
 * read from Script Properties, which setupDashboard() populates by
 * locating the "Life Dashboard" Drive folder and the two sheets inside it.
 *
 * First-time setup: open this project in the Apps Script editor, select
 * setupDashboard from the function dropdown, and click Run. Check the
 * execution log for your dashboard token — append it to the web app URL
 * as ?token=... and send the same value from the iOS Shortcut.
 */

const TZ          = 'America/New_York';
const LAT         = 39.9526;   // Philadelphia
const LON         = -75.1652;
const PLACE       = 'Philadelphia, PA';
const SPRINT_GOAL = 2;

const DASHBOARD_FOLDER_NAME = 'Life Dashboard';
const TRACKER_FILE_NAME     = 'Bodyweight_Tracker';
const WEEKLY_FILE_NAME      = 'Weeklies';

function props_() { return PropertiesService.getScriptProperties(); }

function folderId_()      { return props_().getProperty('FOLDER_ID'); }
function trackerId_()     { return props_().getProperty('TRACKER_ID'); }
function weeklyId_()      { return props_().getProperty('WEEKLY_ID'); }
function shortcutToken_() { return props_().getProperty('SHORTCUT_TOKEN'); }

/**
 * One-time setup. Locates the Life Dashboard folder and the two tracker
 * spreadsheets inside it, generates a page/Shortcut token if one doesn't
 * already exist, and stores all four in Script Properties.
 */
function setupDashboard() {
  const folder = findFolder_(DASHBOARD_FOLDER_NAME);
  const tracker = findFileInFolder_(folder, TRACKER_FILE_NAME);
  const weekly = findFileInFolder_(folder, WEEKLY_FILE_NAME);
  if (!tracker) throw new Error('Could not find "' + TRACKER_FILE_NAME + '" inside the "' + DASHBOARD_FOLDER_NAME + '" folder.');
  if (!weekly) throw new Error('Could not find "' + WEEKLY_FILE_NAME + '" inside the "' + DASHBOARD_FOLDER_NAME + '" folder.');

  const p = props_();
  const existingToken = p.getProperty('SHORTCUT_TOKEN');
  p.setProperties({
    FOLDER_ID: folder.getId(),
    TRACKER_ID: tracker.getId(),
    WEEKLY_ID: weekly.getId(),
    SHORTCUT_TOKEN: existingToken || Utilities.getUuid()
  });

  Logger.log('Dashboard configured.');
  Logger.log('FOLDER_ID:  ' + folder.getId());
  Logger.log('TRACKER_ID: ' + tracker.getId());
  Logger.log('WEEKLY_ID:  ' + weekly.getId());
  Logger.log('Your dashboard token (also send this from the iOS Shortcut): ' + p.getProperty('SHORTCUT_TOKEN'));
}

function findFolder_(name) {
  const it = DriveApp.getFoldersByName(name);
  if (!it.hasNext()) throw new Error('Could not find a Drive folder named "' + name + '".');
  return it.next();
}

function findFileInFolder_(folder, name) {
  const it = folder.getFilesByName(name);
  return it.hasNext() ? it.next() : null;
}
