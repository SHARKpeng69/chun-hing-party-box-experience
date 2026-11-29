import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base=process.env.PARTY_TEST_URL||'http://127.0.0.1:4179', out='../../work/v3/qa';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const [width,height] of [[1920,1080],[1440,900],[1280,720]].filter(([w])=>!process.env.PARTY_QA_WIDTH||w===+process.env.PARTY_QA_WIDTH)){
 const page=await browser.newPage({viewport:{width,height}}), errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await page.goto(base);const portals=page.locator('.portal');await portals.first().scrollIntoViewIfNeeded();await portals.locator('img').evaluateAll(xs=>Promise.all(xs.map(x=>x.decode())));assert.equal(await portals.count(),4);assert.match(await portals.nth(3).locator('img').getAttribute('src'),/scenes\/pickup/);await page.screenshot({path:`${out}/v3-${width}-portals.png`});
 await page.goto(base+'/icon');const symbol=page.locator('#icon-symbol'),canvas=symbol.locator('canvas');await page.waitForFunction(()=>+document.querySelector('#icon-symbol canvas')?.dataset.silhouette>400);assert.equal(await symbol.getByRole('button',{name:'點陣',exact:true}).count(),0);
 const alpha=await page.evaluate(async()=>{const im=new Image();im.src='/media/cutouts/meatball.webp';await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);return [ctx.getImageData(0,0,1,1).data[3],ctx.getImageData(c.width/2,c.height/2,1,1).data[3]]});assert.equal(alpha[0],0);assert.ok(alpha[1]>=250);
 for(const [name,n] of [['牛肉丸',0],['單圓',1],['四圓',2],['魔方',3]]){await symbol.getByRole('button',{name,exact:true}).click();await page.waitForFunction(n=>Math.abs(+document.querySelector('#icon-symbol canvas').dataset.progress-n)<.002,n);await page.screenshot({path:`${out}/v3-${width}-symbol-${n}.png`});}
 await symbol.getByRole('button',{name:'恢復捲動',exact:true}).click();const bounds=await symbol.evaluate(e=>({start:e.offsetTop-66,length:e.offsetHeight-innerHeight+66}));for(const n of [0,1,2,2.6,3,2,1,0]){await page.evaluate(({bounds,n})=>scrollTo(0,bounds.start+bounds.length*n/3),{bounds,n});await page.waitForFunction(n=>Math.abs(+document.querySelector('#icon-symbol canvas').dataset.progress-n)<.04,n)}
 await page.goto(base+'/unbox');const food=page.locator('#unbox-food');await food.scrollIntoViewIfNeeded();await page.waitForTimeout(750);
 for(let n=0;n<3;n++){const active=food.locator('.v2-food-deck button.active');const [deck,card]=await Promise.all([food.locator('.v2-food-deck').boundingBox(),active.boundingBox()]);assert.ok(Math.abs(card.x+card.width/2-(deck.x+deck.width/2))<3,`selected pouch centered at ${width}, ${n}: ${JSON.stringify({deck,card})}`);await food.getByRole('button',{name:'下一款食品',exact:true}).click();await page.waitForTimeout(700);}
 await page.getByRole('button',{name:/PRESENT/}).click();await page.getByRole('combobox',{name:'簡報場景'}).selectOption('unbox-layers');
 for(const name of ['開蓋','食品','餐具及工具','爐具','三層展開','閉合']){await page.locator('#unbox-layers').getByRole('button',{name,exact:true}).click();await page.waitForTimeout(710);await page.screenshot({path:`${out}/v3-${width}-layer-${['閉合','開蓋','食品','餐具及工具','爐具','三層展開'].indexOf(name)}.png`});}
 await page.getByRole('button',{name:'下一步',exact:true}).click();assert.match(await page.locator('.unbox-image').getAttribute('src'),/reveal/);await page.getByRole('button',{name:'上一步',exact:true}).click();assert.match(await page.locator('.unbox-image').getAttribute('src'),/closed/);
 await page.goto(base+'/social');assert.equal(await page.locator('#social-sharing').count(),0);const gallery=page.locator('#social-gallery');await gallery.scrollIntoViewIfNeeded();let pics=new Set();for(let n=0;n<5;n++){pics.add(await gallery.locator('.gallery-position-0 img').getAttribute('src'));await gallery.getByRole('button',{name:'下一張',exact:true}).click();}assert.equal(pics.size,5);
 assert.deepEqual(errors,[]);console.log('V3',width,'PASS alpha, exact silhouette, four-state/reverse, portal, centered carousel, six stages, previous, five distinct gallery scenes');await page.close();
 }
}finally{await browser.close()}
