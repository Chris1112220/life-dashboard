/**
 * Calendar — events on the default calendar.
 */

function getEvents(span) {
  var start = new Date();
  var end = new Date();
  if (span === 'week') { end.setDate(end.getDate() + 7); }
  else { end.setHours(23, 59, 59); }

  return CalendarApp.getDefaultCalendar().getEvents(start, end).map(function (ev) {
    return {
      title: ev.getTitle(),
      day: Utilities.formatDate(ev.getStartTime(), TZ, 'EEE d'),
      time: ev.isAllDayEvent() ? 'All day' : Utilities.formatDate(ev.getStartTime(), TZ, 'h:mm a'),
      where: ev.getLocation() || ''
    };
  });
}
