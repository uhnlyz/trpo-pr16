<script setup>
import { ref, computed } from 'vue';
import CitySelector from './components/CitySelector.vue';
import CurrentWeather from './components/CurrentWeather.vue';
import ForecastList from './components/ForecastList.vue';
import { parseCities } from './weather.js';
import { useWeather } from './composables/useWeather.js';
import cityCsv from '../dataset/cities.csv?raw';
const cities=parseCities(cityCsv);
const selected=ref(''),offline=ref(false);
const city=computed(()=>cities.find(c=>c.name===selected.value));
const { data,loading,error,updatedAt,load }=useWeather();
function select(name){selected.value=name;load(city.value,offline.value);}
function refresh(){load(city.value,offline.value);}
</script>
<template>
<header class="topbar"><strong>Погодный менеджер</strong><span>ТРПО · ПР № 15</span></header>
<main class="container">
<section class="hero"><p class="eyebrow">VUE 3 / OPEN-METEO</p><h1>Погода в городе</h1><p>Текущие условия и прогноз на три дня.</p></section>
<section class="panel filters"><CitySelector :cities="cities" :selected="selected" :disabled="loading" @select="select"/><label class="inline"><input type="checkbox" v-model="offline" :disabled="loading" @change="refresh"> Offline-demo</label><button :disabled="loading || !city" @click="refresh">Обновить</button></section>
<p v-if="offline" class="panel">Демонстрационные данные из mock_forecast.json, не фактическая погода.</p>
<p v-if="loading" class="panel" role="status">Загрузка прогноза...</p>
<p v-else-if="error" class="panel error" role="alert">{{error}}. Попробуйте ещё раз или включите offline-demo.</p>
<template v-else-if="data"><CurrentWeather :city="selected" :current="data.current"/><ForecastList :days="data.daily"/><p class="muted">Последнее успешное обновление: {{updatedAt?.toLocaleString('ru-RU')}}</p></template>
<p v-else class="panel">Выберите город для получения прогноза.</p>
</main><footer>Учебный проект · Vue 3</footer>
</template>
