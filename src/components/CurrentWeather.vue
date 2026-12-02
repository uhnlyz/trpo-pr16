<script setup>
defineProps({ city:String, current:Object });
</script>
<template><section class="panel"><p class="eyebrow">{{city}}</p><div class="temperature">{{current.icon}} {{current.temperature}} °C</div><h2>{{current.label}}</h2><p>Ветер: {{current.wind}} м/с</p></section></template>
