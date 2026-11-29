import {chromium} from 'playwright';import {scenes} from '../src/scenes.js';
const b=await chromium.launch({channel:'chrome'});
try{for(const [width,height] of [[1920,1080],[1440,900],[1280,720]]){
 const p=await b.newPage({viewport:{width,height}});p.on('pageerror',e=>{throw e});
 for(const [route,items] of Object.entries(scenes)){
  await p.goto('http://127.0.0.1:4180'+route);await p.locator('#'+items[0][0]).waitFor();await p.getByRole('button',{name:/PRESENT/}).click();
  for(const [id] of items){await p.getByRole('combobox',{name:'簡報場景'}).selectOption(id);const el=p.locator('#'+id);await el.evaluate(e=>e.scrollIntoView({block:'start'}));await el.locator('img').evaluateAll(xs=>Promise.all(xs.filter(x=>x.getBoundingClientRect().height>0 && x.getBoundingClientRect().top<innerHeight && x.getBoundingClientRect().bottom>0).map(x=>x.decode().catch(()=>{}))));await p.waitForTimeout(220);await p.screenshot({path:`../../work/v3/qa/chrome-${width}-${id}.png`});}
 }
 await p.close();console.log('final captures',width);
}}finally{await b.close()}
