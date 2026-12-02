<script setup>
defineProps({days:Array});
</script>
<template><section><h2>Прогноз на три дня</h2><div class="grid"><article class="card" v-for="day in days" :key="day.date"><strong>{{day.date}}</strong><div class="temperature small">{{day.icon}} {{day.max}} / {{day.min}} °C</div><p>{{day.label}}</p></article></div></section></template>
