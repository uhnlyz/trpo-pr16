import { ref } from 'vue';
import fields from '../../dataset/api_fields.json';
import codes from '../../dataset/weather_codes.json';
import mock from '../../dataset/mock_forecast.json';
import { fetchForecast, normalizeForecast } from '../weather.js';

export function useWeather() {
  const data=ref(null), loading=ref(false), error=ref(''), updatedAt=ref(null);
  async function load(city,offline=false) {
    if (loading.value) return;
    data.value=null; error.value=''; updatedAt.value=null;
    if (!city) return;
    loading.value=true;
    try {
      const raw=offline ? mock : await fetchForecast(city,fields);
      data.value=normalizeForecast(raw,codes);
      updatedAt.value=new Date();
    } catch (e) { error.value=e instanceof Error ? e.message : 'Не удалось получить прогноз'; }
    finally { loading.value=false; }
  }
  return { data,loading,error,updatedAt,load };
}
