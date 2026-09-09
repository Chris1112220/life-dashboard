/**
 * Web app entry points and the combined getAll() call the front end
 * uses on load.
 */

function doGet(e) {
  const token = e && e.parameter && e.parameter.token;
  if (token !== shortcutToken_()) {
    return HtmlService.createHtmlOutput('Forbidden').setTitle('Dashboard');
  }
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Dashboard')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** Receives the reminders payload pushed from the iOS Shortcut. */
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.token !== shortcutToken_()) {
      return json_({ ok: false, error: 'bad token' });
    }
    const items = (body.reminders || []).map(function (r) {
      return typeof r === 'string' ? { title: r, due: '', list: '' } : r;
    });
    PropertiesService.getScriptProperties().setProperty(
      'reminders',
      JSON.stringify({ items: items, at: new Date().toISOString() })
    );
    return json_({ ok: true, count: items.length });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/** One call the page uses on load. */
function getAll(span) {
  var out = { errors: {} };
  try { out.weather = getWeather(); }     catch (e) { out.errors.weather = String(e.message || e); }
  try { out.events = getEvents(span); }   catch (e) { out.errors.events = String(e.message || e); }
  try { out.training = getTraining(); }   catch (e) { out.errors.training = String(e.message || e); }
  try { out.sprints = getSprints(); }     catch (e) { out.errors.sprints = String(e.message || e); }
  try { out.reminders = getReminders(); } catch (e) { out.errors.reminders = String(e.message || e); }
  try { out.weeklies = getWeeklies(); }   catch (e) { out.errors.weeklies = String(e.message || e); }
  return out;
}
