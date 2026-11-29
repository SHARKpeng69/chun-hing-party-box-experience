import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base=process.env.PARTY_TEST_URL||'http://127.0.0.1:4179';
const out=process.env.PARTY_QA_DIR||'.playwright';
await mkdir(out,{recursive:true});
const browserName=process.argv[2]||'chrome';
const browser=await (browserName==='webkit'?webkit.launch():chromium.launch({channel:'chrome',args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']}));
const sizes=browserName==='webkit'?[[1440,900],[390,844]]:[[1920,1080],[1440,900],[1280,720],[390,844]];
try{
for(const [width,height] of sizes){
 const page=await browser.newPage({viewport:{width,height}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await page.goto(base);await page.locator('.hero-photo').evaluate(i=>i.decode());
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await page.screenshot({path:out+'/'+browserName+'-'+width+'-hero.png'});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.locator('.portal').first().scrollIntoViewIfNeeded();await page.waitForTimeout(230);
 const original=await page.evaluate(()=>scrollY);
 await page.locator('.portal').first().click();await page.waitForURL('**/icon');await page.locator('.symbol-art canvas').waitFor();
 await page.getByRole('button',{name:'四圓',exact:true}).click();assert.equal(await page.getByRole('img',{name:'四圓品牌形態'}).count(),1);
 await page.locator(".tag-final-photo img").evaluate(i=>i.decode());
 await page.getByRole('button',{name:'EXIT ↖'}).click();await page.waitForURL(base+'/');await page.waitForTimeout(650);
 assert.ok(Math.abs((await page.evaluate(()=>scrollY))-original)<12,'scroll restored');
 await page.locator('.portal').nth(1).click();await page.waitForURL('**/unbox');await page.getByRole('button',{name:'爐具',exact:true}).click();assert.equal(await page.locator('.unbox-image').getAttribute('src'),'/media/cutouts/grill.webp');
 await page.getByRole('button',{name:'閉合',exact:true}).click();assert.equal(await page.locator('.unbox-image').getAttribute('src'),'/media/cutouts/closed.webp');
 await page.reload();await page.getByRole('heading',{name:'GRAB & GO.'}).waitFor();
 await page.screenshot({path:out+'/'+browserName+'-'+width+'-unbox.png'});
 await page.goto(base+'/social');await page.getByRole('button',{name:'露天燒烤 ↗'}).click();await page.locator('dialog[open]').waitFor();
 await page.keyboard.press('Escape');await page.locator('dialog[open]').waitFor({state:'hidden'});
 await page.goto(base+'/get-it?embed=1');await page.getByRole('button',{name:'PRESENT',exact:false}).click();await page.keyboard.press('ArrowRight');await page.waitForURL('**/appendix?embed=1');await page.getByRole('heading',{name:'APPENDIX.'}).waitFor();
 const pdf=await page.request.get(base+'/media/rev02.pdf');assert.equal(pdf.status(),200);
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base);await page.locator('.portal').last().click();await page.waitForURL('**/get-it');
 assert.deepEqual(errors,[]);
 console.log(browserName,width,height,'PASS');
 await page.close();
}
}finally{await browser.close();}
