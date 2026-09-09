/**
 * Weather — Open-Meteo, no API key required.
 */

function getWeather() {
  var url = 'https://api.open-meteo.com/v1/forecast'
    + '?latitude=' + LAT + '&longitude=' + LON
    + '&current=temperature_2m,weather_code'
    + '&daily=weather_code,temperature_2m_max,temperature_2m_min'
    + '&temperature_unit=fahrenheit&timezone=' + encodeURIComponent(TZ)
    + '&forecast_days=5';

  var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('Weather service unavailable');
  var d = JSON.parse(res.getContentText());

  var days = d.daily.time.map(function (t, i) {
    var dt = new Date(t + 'T12:00:00');
    return {
      day: Utilities.formatDate(dt, TZ, 'EEE'),
      high: Math.round(d.daily.temperature_2m_max[i]),
      low: Math.round(d.daily.temperature_2m_min[i]),
      code: d.daily.weather_code[i]
    };
  });

  return {
    place: PLACE,
    temp: Math.round(d.current.temperature_2m),
    code: d.current.weather_code,
    high: days[0].high,
    low: days[0].low,
    days: days
  };
}
