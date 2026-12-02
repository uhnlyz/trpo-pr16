import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseCities,buildUrl,normalizeForecast,describeCode} from '../src/weather.js';
const read=file=>readFileSync(new URL('../dataset/'+file,import.meta.url),'utf8');
const cities=parseCities(read('cities.csv')),fields=JSON.parse(read('api_fields.json')),codes=JSON.parse(read('weather_codes.json')),mock=JSON.parse(read('mock_forecast.json'));
test('города и URL',()=>{assert.equal(cities.length,6);const u=buildUrl(cities[0],fields);assert.equal(u.searchParams.get('latitude'),'55.7558');assert.equal(u.searchParams.get('current'),fields.current.join(','))});
test('mock и коды',()=>{const result=normalizeForecast(mock,codes);assert.equal(result.daily.length,3);assert.equal(result.current.label,'Пасмурно');assert.equal(describeCode(999,codes).label,'Неизвестные условия')});
test('неверный ответ',()=>assert.throws(()=>normalizeForecast({},codes),/некорректный/));

import {needsRequest,readFavorites,saveFavorites,toggleFavorite,TTL} from '../src/cache.js';
const cases=JSON.parse(read('cache_cases.json'));
for(const scenario of cases)test('cache: '+scenario.case,()=>{const now=1_000_000;assert.equal(needsRequest({savedAt:now-scenario.age_seconds*1000},scenario.case==='manual_refresh',now),scenario.request_expected)});
test('избранное переживает чтение',()=>{let value=null;const storage={getItem:()=>value,setItem:(_,v)=>{value=v}};const list=toggleFavorite(readFavorites(storage),'Москва');assert.equal(saveFavorites(storage,list),true);assert.deepEqual(readFavorites(storage),['Москва']);assert.deepEqual(toggleFavorite(list,'Москва'),[])});
test('TTL на границе',()=>assert.equal(needsRequest({savedAt:0},false,TTL),true));
