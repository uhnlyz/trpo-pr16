export function parseCities(csv) {
  return csv.trim().split(/\r?\n/).slice(1).map(line => {
    const [name,lat,lon,timezone] = line.split(';');
    return { name, latitude:Number(lat), longitude:Number(lon), timezone };
  });
}
export function buildUrl(city, fields) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude',city.latitude);
  url.searchParams.set('longitude',city.longitude);
  url.searchParams.set('timezone',city.timezone);
  url.searchParams.set('current',fields.current.join(','));
  url.searchParams.set('daily',fields.daily.join(','));
  url.searchParams.set('wind_speed_unit','ms');
  url.searchParams.set('forecast_days','3');
  return url;
}
export function describeCode(code,codes) {
  const icons = {0:'☀',1:'🌤',2:'⛅',3:'☁',61:'🌧'};
  return {label:codes[code] || 'Неизвестные условия',icon:icons[code] || '○'};
}
export function normalizeForecast(raw,codes) {
  const c=raw?.current,d=raw?.daily;
  if (!c || !d || !['temperature_2m','weather_code','wind_speed_10m'].every(k=>Number.isFinite(c[k])) ||
      !Array.isArray(d.time) || !d.time.length || !['temperature_2m_max','temperature_2m_min','weather_code'].every(k=>Array.isArray(d[k]) && d[k].length===d.time.length && d[k].every(Number.isFinite))) {
    throw new Error('Сервис вернул некорректный прогноз.');
  }
  return {current:{temperature:c.temperature_2m,wind:c.wind_speed_10m,...describeCode(c.weather_code,codes)},
    daily:d.time.map((date,i)=>({date,max:d.temperature_2m_max[i],min:d.temperature_2m_min[i],...describeCode(d.weather_code[i],codes)}))};
}
export async function fetchForecast(city, fields, signal) {
  const response = await fetch(buildUrl(city,fields),{signal});
  if (!response.ok) throw new Error('Ошибка сервиса: HTTP '+response.status);
  return response.json();
}
