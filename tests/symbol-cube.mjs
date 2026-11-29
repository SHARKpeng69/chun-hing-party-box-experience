import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch({channel:'chrome'});
const out = '../../work/cube-refinement';
try {
 for (const [width,height] of [[1440,900],[390,844]]) {
  const page=await browser.newPage({viewport:{width,height}}), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4180/icon');
  const root=page.locator('#icon-symbol'), canvas=root.locator('canvas');
  const go=async (name,p)=>{await root.getByRole('button',{name,exact:true}).click();await page.waitForFunction(p=>Math.abs(+document.querySelector('#icon-symbol canvas').dataset.progress-p)<.002,p);};
  await root.waitFor();
  assert.equal(await root.getByRole('button',{name:'點陣',exact:true}).count(),0);
  for(const [name,p] of [['牛肉丸',0],['單圓',1],['四圓',2],['魔方',3]]) {
   await go(name,p); await page.screenshot({path:`${out}/${width}-${p}.png`});
   if(p===3) {
    const colours=await canvas.evaluate(c=>[[301,161],[419,161],[301,279],[419,279]].map(([x,y])=>Array.from(c.getContext('2d').getImageData(x,y,1,1).data)));
    assert.ok(colours[0][0]>colours[0][1]*2); assert.ok(colours[1][2]>colours[1][0]*2);
    assert.ok(colours[2][0]>150&&colours[2][1]>130&&colours[2][2]<80);assert.ok(colours[3][1]>colours[3][0]*2);
   }
  }
  await go('四圓',2);await root.getByRole('button',{name:'魔方',exact:true}).click();
  await page.waitForFunction(()=>+document.querySelector('#icon-symbol canvas').dataset.progress>2.45);
  await page.screenshot({path:`${out}/${width}-morph.png`});
  for(const name of ['牛肉丸','魔方','單圓','四圓','魔方'])await root.getByRole('button',{name,exact:true}).click();
  await page.waitForFunction(()=>+document.querySelector('#icon-symbol canvas').dataset.progress===3);
  await root.getByRole('button',{name:'恢復捲動',exact:true}).click();
  const bounds=await root.evaluate(e=>({start:e.offsetTop-66, length:e.offsetHeight-innerHeight+66}));
  for(const p of [0,.4,1,1.6,2,2.5,3,2.5,2,1,0]) {
   await page.evaluate(({bounds,p})=>scrollTo(0,bounds.start+bounds.length*p/3),{bounds,p});
   await page.waitForFunction(p=>Math.abs(+document.querySelector('#icon-symbol canvas').dataset.progress-p)<.04,p);
  }
  await page.getByRole('button',{name:/PRESENT/}).click();
  await go('魔方',3); await page.screenshot({path:`${out}/${width}-presentation.png`});
  await page.getByRole('button',{name:'重播場景',exact:true}).click();
  await page.waitForFunction(()=>+document.querySelector('#icon-symbol canvas').dataset.progress===0);
  await page.getByRole('button',{name:'下一步',exact:true}).click();
  await page.waitForFunction(()=>+document.querySelector('#icon-symbol canvas').dataset.progress===1);
  assert.deepEqual(errors,[]);console.log(width,'PASS buttons, colour layout, morph, rapid switching, forward/reverse scroll, resume, presentation/replay');
  await page.close();
 }
}finally{await browser.close();}
