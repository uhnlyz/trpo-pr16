import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseCities,buildUrl,normalizeForecast,describeCode} from '../src/weather.js';
const read=file=>readFileSync(new URL('../dataset/'+file,import.meta.url),'utf8');
const cities=parseCities(read('cities.csv')),fields=JSON.parse(read('api_fields.json')),codes=JSON.parse(read('weather_codes.json')),mock=JSON.parse(read('mock_forecast.json'));
test('города и URL',()=>{assert.equal(cities.length,6);const u=buildUrl(cities[0],fields);assert.equal(u.searchParams.get('latitude'),'55.7558');assert.equal(u.searchParams.get('current'),fields.current.join(','))});
test('mock и коды',()=>{const result=normalizeForecast(mock,codes);assert.equal(result.daily.length,3);assert.equal(result.current.label,'Пасмурно');assert.equal(describeCode(999,codes).label,'Неизвестные условия')});
test('неверный ответ',()=>assert.throws(()=>normalizeForecast({},codes),/некорректный/));
