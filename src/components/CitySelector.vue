<script setup>
defineProps({cities:Array,selected:String,disabled:Boolean});
const emit=defineEmits(['select']);
</script>
<template><label>Город<select :value="selected" :disabled="disabled" @change="emit('select',$event.target.value)"><option value="">Выберите город</option><option v-for="city in cities" :key="city.name" :value="city.name">{{city.name}}</option></select></label></template>
