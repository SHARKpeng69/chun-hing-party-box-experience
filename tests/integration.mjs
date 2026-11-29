import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.PARTY_TEST_URL||'http://127.0.0.1:4180';
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const bytes=Buffer.from(new Float32Array([-.8,-.5,0,.8,-.5,0,0,.8,0]).buffer);
 // A synthetic triangle exercises the viewer pathway. It is not a product asset.
 const fixture={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],buffers:[{uri:'data:application/octet-stream;base64,'+bytes.toString('base64'),byteLength:bytes.length}],bufferViews:[{buffer:0,byteLength:bytes.length}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[-.8,-.5,0],max:[.8,.8,0]}]};
 await page.route('**/config.json',r=>r.fulfill({json:{modelUrl:'/test-only.gltf'}}));
 await page.route('**/test-only.gltf',r=>r.fulfill({json:fixture}));
 await page.goto(base);
 await page.getByRole('button',{name:'EXPLORE 360°'}).click();
 const canvas=page.locator('.viewer canvas');
 const bounds=await canvas.boundingBox();
 await page.mouse.move(bounds.x+bounds.width/2,bounds.y+bounds.height/2);await page.mouse.down();await page.mouse.move(bounds.x+bounds.width/2+85,bounds.y+bounds.height/2+35,{steps:8});await page.mouse.up();
 await page.getByRole('button',{name:'RESET VIEW'}).click();await page.getByRole('button',{name:'EXIT 360°'}).click();
 await page.locator('.portal').first().click();await page.waitForURL('**/icon');await canvas.waitFor({state:'detached'});
 await page.unroute('**/test-only.gltf');await page.route('**/test-only.gltf',r=>r.fulfill({status:404}));
 await page.goto(base);await page.locator('.model-fallback').waitFor();assert.equal(await page.locator('.hero-photo').evaluate(el=>getComputedStyle(el).opacity),'1');
 console.log('synthetic glTF: 360°, drag, reset, exit, cleanup and loader fallback PASS');
 await page.unroute('**/config.json');
 await page.route('**/config.json',r=>r.fulfill({json:{pitchOrigin:base}}));
 await page.route('**/fake-pitch',r=>r.fulfill({contentType:'text/html',body:`<iframe id="party" src="/?embed=1" title="Party"></iframe><script>window.exitReceived=false;addEventListener('message',e=>{if(e.origin===location.origin&&e.source===document.querySelector('iframe').contentWindow&&e.data?.type==='chun-hing:party-box-exit')window.exitReceived=true;});</script>`}));
 await page.goto(base+'/fake-pitch');const frame=page.frameLocator('#party');await frame.getByRole('button',{name:'EXIT ↖'}).click();await page.waitForFunction(()=>window.exitReceived);console.log('same-origin mock Pitch iframe: scoped Exit postMessage PASS');
}finally{await browser.close();}
