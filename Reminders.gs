/**
 * Reminders — pushed in by the iOS Shortcut via doPost in Main.gs.
 */

function getReminders() {
  var raw = PropertiesService.getScriptProperties().getProperty('reminders');
  if (!raw) return { items: [], at: null };
  return JSON.parse(raw);
}
