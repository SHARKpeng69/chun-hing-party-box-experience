import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base=process.env.PARTY_TEST_URL||'http://127.0.0.1:4180';
const out='../../outputs/FILM_DESKTOP_QA';await mkdir(out,{recursive:true});
const b=await chromium.launch({channel:'chrome',args:['--autoplay-policy=user-gesture-required','--disable-features=PreloadMediaEngagementData,MediaEngagementBypassAutoplayPolicies']});
const c=await b.newContext({viewport:{width:1920,height:1080}});
try{
 const p=await c.newPage();let downloads=0;const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().endsWith('campaign-film-v1.mp4'))downloads++});
 await p.goto(base);await p.waitForFunction(()=>document.querySelector('.campaign-film')?.dataset.cached==='true');
 await p.waitForFunction(()=>document.querySelector('.campaign-film video').readyState===4);
 const pre=await p.locator('.campaign-film video').evaluate(v=>({duration:v.duration,buffered:v.buffered.length?v.buffered.end(v.buffered.length-1):0,src:v.src}));
 assert.ok(pre.src.startsWith('blob:'));assert.ok(pre.buffered>=pre.duration-.1);const baselineDownloads=downloads;
 await p.getByRole('button',{name:/PRESENT/}).click();await p.evaluate(()=>scrollTo(0,100));const originalScroll=await p.evaluate(()=>scrollY);
 await p.evaluate(()=>{window.sameVideo=document.querySelector('.campaign-film video');document.querySelector('.watch-film').addEventListener('click',()=>{const t=performance.now();window.sameVideo.requestVideoFrameCallback(()=>window.firstFrameDelay=performance.now()-t)},{once:true})});
 await p.getByRole('button',{name:'WATCH THE FILM ↗',exact:true}).click();
 await p.waitForFunction(()=>document.fullscreenElement?.classList.contains('campaign-film'));
 await p.waitForFunction(()=>{const v=document.querySelector('.campaign-film video');return !v.paused&&v.currentTime>.2});
 const live=await p.locator('.campaign-film video').evaluate(v=>({muted:v.muted,volume:v.volume,controls:v.controls,loop:v.loop,fit:getComputedStyle(v).objectFit}));assert.deepEqual(live,{muted:false,volume:1,controls:false,loop:false,fit:'contain'});
 assert.equal(await p.locator('.site-bar').isVisible(),false);assert.equal(await p.locator('.pitch-nav').isVisible(),false);
 await p.screenshot({path:out+'/fullscreen-playing.png'});
 const audio=await p.evaluate(async()=>{const v=document.querySelector('.campaign-film video');v.currentTime=3;const ac=new AudioContext();await ac.resume();const source=ac.createMediaElementSource(v),an=ac.createAnalyser();source.connect(an);an.connect(ac.destination);window.testAudioContext=ac;window.testAnalyser=an;let peak=0;const a=new Float32Array(an.fftSize);for(let n=0;n<10;n++){await new Promise(r=>setTimeout(r,100));an.getFloatTimeDomainData(a);peak=Math.max(peak,Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length))}return peak});assert.ok(audio>.0001,'decoded audio signal is present');
 const metrics=await p.evaluate(()=>{const v=document.querySelector('.campaign-film video'),q=v.getVideoPlaybackQuality();return{firstFrameMs:window.firstFrameDelay,frames:q.totalVideoFrames,dropped:q.droppedVideoFrames,time:v.currentTime}});
 await p.getByRole('button',{name:'關閉影片',exact:true}).click();await p.waitForFunction(()=>!document.fullscreenElement);await p.waitForFunction(y=>Math.abs(scrollY-y)<2,originalScroll);
 assert.equal(await p.locator('.campaign-film video').evaluate(v=>v.paused),true);assert.equal(await p.locator('.pitch-nav').isVisible(),true);
 await p.getByRole('button',{name:'WATCH THE FILM ↗',exact:true}).click();assert.ok(await p.locator('.campaign-film video').evaluate(v=>v.currentTime<.5));
 await p.waitForFunction(()=>!document.querySelector('.campaign-film video').paused);await p.locator('.campaign-film video').evaluate(v=>v.currentTime=v.duration-.2);await p.waitForFunction(()=>document.querySelector('.campaign-film video').ended);assert.equal(await p.locator('.campaign-film').isVisible(),true);const end=await p.locator('.campaign-film video').evaluate(v=>v.currentTime);await p.waitForTimeout(250);assert.equal(await p.locator('.campaign-film video').evaluate(v=>v.currentTime),end);await p.keyboard.press('Escape');await p.locator('.campaign-film').waitFor({state:'hidden'});
 await p.getByRole('button',{name:'WATCH THE FILM ↗',exact:true}).click();await p.waitForFunction(()=>!!document.fullscreenElement);await p.evaluate(()=>document.exitFullscreen());await p.locator('.campaign-film').waitFor({state:'hidden'});
 assert.equal(await p.evaluate(()=>window.sameVideo===document.querySelector('.campaign-film video')),true);assert.equal(downloads,baselineDownloads);assert.deepEqual(errors,[]);
 console.log('WARM FULLSCREEN/SOUND/CLOSE/SCROLL/REPLAY/LAST FRAME/ESC/NATIVE EXIT/SAME ELEMENT PASS',JSON.stringify({pre,audio,metrics,downloads}));
 const range=await p.evaluate(async()=>{const r=await fetch('/media/campaign-film-v1.mp4',{cache:'no-store',headers:{Range:'bytes=0-1023'}});return{status:r.status,range:r.headers.get('content-range'),bytes:(await r.arrayBuffer()).byteLength}});assert.equal(range.status,206);assert.equal(range.bytes,1024);console.log('RANGE PASS',range);
 // Deny native fullscreen in a real cross-origin iframe; user click must still play.
 await p.route('https://film-test.example/',r=>r.fulfill({contentType:'text/html',body:`<iframe style="width:100vw;height:100vh;border:0" src="${base}/?embed=1" allow="autoplay; fullscreen 'none'"></iframe>`}));
 await p.goto('https://film-test.example/');const f=p.frameLocator('iframe');await f.locator('.watch-film').waitFor({timeout:60000});await f.getByRole('button',{name:'WATCH THE FILM ↗',exact:true}).click();await f.locator('.campaign-film').waitFor();await p.waitForFunction(()=>{const v=document.querySelector('iframe').contentWindow;return !!v});await f.locator('.campaign-film video').evaluate(v=>new Promise(r=>{if(!v.paused&&v.currentTime>.1)r();else v.addEventListener('timeupdate',()=>{if(!v.paused&&v.currentTime>.1)r()},{once:true})}));assert.equal(await f.locator('.campaign-film').evaluate(e=>!!document.fullscreenElement),false);await p.screenshot({path:out+'/iframe-viewport-fallback.png'});await f.getByRole('button',{name:'關閉影片',exact:true}).click();assert.equal(await f.locator('.campaign-film video').evaluate(v=>v.paused),true);console.log('DENIED FULLSCREEN IFRAME: ONE CLICK AUDIBLE VIEWPORT FALLBACK PASS');
}finally{await b.close()}
