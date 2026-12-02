<script setup>
import { ref, computed } from 'vue';
import CitySelector from './components/CitySelector.vue';
import CurrentWeather from './components/CurrentWeather.vue';
import ForecastList from './components/ForecastList.vue';
import { parseCities } from './weather.js';
import { useFavorites } from './composables/useFavorites.js';
import { useWeather } from './composables/useWeather.js';
import cityCsv from '../dataset/cities.csv?raw';
const cities=parseCities(cityCsv);
const selected=ref(''),offline=ref(false);
const city=computed(()=>cities.find(c=>c.name===selected.value));
const { data,loading,error,updatedAt,stale,source,load }=useWeather();
const {favorites,toggle,storageError}=useFavorites();
const favoriteCities=computed(()=>cities.filter(c=>favorites.value.includes(c.name)));
const isFavorite=computed(()=>favorites.value.includes(selected.value));
function select(name){selected.value=name;load(city.value,offline.value);}
function refresh(){load(city.value,offline.value,true);}
function changeMode(){load(city.value,offline.value);}
</script>
<template>
<header class="topbar"><strong>Погодный менеджер</strong><span>ТРПО · ПР № 16</span></header>
<main class="container">
<section class="hero"><p class="eyebrow">VUE 3 / OPEN-METEO</p><h1>Погода в городе</h1><p>Текущие условия и прогноз на три дня.</p></section>
<section class="panel filters"><CitySelector :cities="cities" :selected="selected" @select="select"/><label class="inline"><input type="checkbox" v-model="offline" :disabled="loading" @change="changeMode"> Offline-demo</label><button :disabled="loading || !city" @click="refresh">Обновить</button><button :disabled="!city" @click="toggle(selected)">{{isFavorite?'Убрать из избранного':'В избранное'}}</button></section>
<section class="panel"><h2>Избранные города</h2><p v-if="!favoriteCities.length">Пока нет избранных городов.</p><div class="actions"><button v-for="fav in favoriteCities" :key="fav.name" @click="select(fav.name)">{{fav.name}}</button></div><p v-if="storageError" class="error">{{storageError}}</p></section>
<p v-if="offline" class="panel">Демонстрационные данные из mock_forecast.json, не фактическая погода.</p>
<p v-if="loading" class="panel" role="status">Загрузка прогноза...</p>
<p v-if="error" class="panel error" role="alert">{{error}}. Попробуйте ещё раз или включите offline-demo.</p>
<template v-if="data"><p v-if="stale" class="panel error">Показаны устаревшие данные.</p><CurrentWeather :city="selected" :current="data.current"/><ForecastList :days="data.daily"/><p class="muted">{{source}} · Последнее успешное обновление: {{updatedAt?.toLocaleString('ru-RU')}}</p></template>
<p v-else-if="!loading && !error" class="panel">Выберите город для получения прогноза.</p>
</main><footer>Учебный проект · Vue 3</footer>
</template>
