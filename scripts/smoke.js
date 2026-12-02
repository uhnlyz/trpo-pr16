import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import {readFileSync} from 'node:fs';
const server=spawn('npm',['run','preview','--','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit',detached:true});
let browser;
try {
  for(let i=0;i<60;i++){try{if((await fetch('http://127.0.0.1:4173/')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.text().includes('[Vue warn]'))errors.push(message.text());});
  page.on('response',response=>{if(response.url().startsWith('http://127.0.0.1:4173')&&response.status()>=400)errors.push(response.status()+' '+response.url());});
  async function visible(locator){await locator.waitFor({state:'visible',timeout:10000});}
  async function text(value){await visible(page.getByText(value,{exact:true}));}
  await page.goto('http://127.0.0.1:4173/');

  let requests=0,fail=false;
  const mock=JSON.parse(readFileSync('dataset/mock_forecast.json','utf8'));
  await page.route('https://api.open-meteo.com/**',async route=>{
    requests++;
    const url=new URL(route.request().url());
    assert.ok(url.searchParams.get('latitude'));
    assert.equal(url.searchParams.get('wind_speed_unit'),'ms');
    if(fail)await route.fulfill({status:503,body:'Unavailable'});
    else await route.fulfill({json:mock});
  });
  await text('Выберите город для получения прогноза.');
  await page.locator('select').selectOption('Москва');
  await visible(page.getByRole('heading',{name:'Пасмурно'}));
  assert.equal(requests,1);
  await page.locator('select').selectOption('Казань');
  await visible(page.locator('.panel .eyebrow').filter({hasText:'Казань'}));
  await page.waitForFunction(()=>document.querySelector('.temperature')?.textContent.includes('12.4'));
  await page.locator('select').selectOption('Москва');
  await visible(page.locator('.panel .eyebrow').filter({hasText:'Москва'}));
  assert.equal(requests,2);
  await page.getByRole('button',{name:'В избранное',exact:true}).click();
  await visible(page.getByRole('button',{name:'Москва',exact:true}));
  await page.reload();
  await visible(page.getByRole('button',{name:'Москва',exact:true}));
  await page.getByRole('button',{name:'Москва',exact:true}).click();
  await visible(page.getByRole('heading',{name:'Пасмурно'}));
  fail=true;
  await page.getByRole('button',{name:'Обновить',exact:true}).click();
  await visible(page.getByRole('alert'));
  await text('Показаны устаревшие данные.');
  const before=requests;
  await page.getByLabel('Offline-demo').check();
  await visible(page.getByRole('heading',{name:'Пасмурно'}));
  assert.equal(requests,before);

  await page.setViewportSize({width:375,height:812});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'Нет горизонтального переполнения');
  assert.deepEqual(errors,[]);
  console.log('Production preview: сценарии интерфейса пройдены, ошибок Vue/JS нет.');
} finally {
  if(browser)await browser.close();
  try{process.kill(-server.pid,'SIGTERM');}catch{}
}
