import { ref, onBeforeUnmount } from 'vue';
import fields from '../../dataset/api_fields.json';
import codes from '../../dataset/weather_codes.json';
import mock from '../../dataset/mock_forecast.json';
import { fetchForecast, normalizeForecast } from '../weather.js';
import { needsRequest } from '../cache.js';

export function useWeather() {
  const data=ref(null), loading=ref(false), error=ref(''), updatedAt=ref(null), stale=ref(false), source=ref('');
  const cache=new Map();
  let controller, sequence=0, pendingKey='';
  function display(record, isStale=false, label='') {
    data.value=record?.data ?? null;
    updatedAt.value=record ? new Date(record.savedAt) : null;
    stale.value=isStale;
    source.value=label;
  }
  async function load(city,offline=false,force=false) {
    const key=city ? (offline?'mock:':'api:')+city.name : '';
    if (loading.value && pendingKey===key) return;
    const id=++sequence;
    controller?.abort();
    pendingKey=key; error.value=''; loading.value=false;
    const previous=cache.get(key);
    display(previous);
    if (!city) return;
    if (!needsRequest(previous,force)) { display(previous,false,'Кэш'); return; }
    loading.value=true;
    controller=new AbortController();
    try {
      const raw=offline ? mock : await fetchForecast(city,fields,controller.signal);
      if (id!==sequence) return;
      const record={data:normalizeForecast(raw,codes),savedAt:Date.now()};
      cache.set(key,record); display(record,false,offline?'Демо':'Open-Meteo');
    } catch (e) {
      if (id!==sequence || e.name==='AbortError') return;
      error.value=e instanceof Error ? e.message : 'Не удалось получить прогноз';
      display(previous,!!previous,previous?'Последний успешный прогноз':'');
    } finally { if(id===sequence){loading.value=false;pendingKey='';} }
  }
  onBeforeUnmount(()=>controller?.abort());
  return { data,loading,error,updatedAt,stale,source,load };
}
