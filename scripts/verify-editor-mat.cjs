const assert=require('node:assert/strict');
const fs=require('node:fs');
const { chromium, webkit } = require(process.env.GALUNO_PLAYWRIGHT_MODULE || 'playwright');
const engine=process.env.GALUNO_ENGINE||'chromium';
const base=process.env.GALUNO_URL||'http://127.0.0.1:3420/';
const output=process.env.GALUNO_OUTPUT||'/tmp/galuno-editor-mat-evidence';
const widths=[320,390,768];
const frames=['frame-brass','frame-antique','frame-wood'];
const mats=['mat-ivory','mat-gold','mat-linen','mat-charcoal'];
const photos=['pocket-watch','fountain-pen','vinyl-record'];
const rows=[];
async function choose(page,id,value) {
  const select=page.locator('#editor-'+id);
  const label=await select.locator('option').evaluateAll((options,key)=>options.find(option=>option.value===key).text,value);
  await page.locator('#editor-'+id+'-trigger').press('Enter');
  await page.locator('#editor-'+id+'-options').getByRole('button',{name:label,exact:true}).press('Enter');
}
async function measure(page) {
 return page.evaluate(()=>{
   const result=[];
   for(const [apertureSelector,canvasSelector] of [['.editor-detail-mat','#editor-detail-canvas'],['#editor-square-mat','#editor-square-canvas']]){
      const opening=document.querySelector(apertureSelector).getBoundingClientRect();
      const canvas=document.querySelector(canvasSelector);
      const box=canvas.getBoundingClientRect();
      const fit=Math.min(box.width/canvas.width,box.height/canvas.height);
      const extraW=(box.width-canvas.width*fit)/2/opening.width;
      const extraH=(box.height-canvas.height*fit)/2/opening.height;
      const gaps=[(box.left-opening.left)/opening.width+extraW,(box.top-opening.top)/opening.height+extraH,(opening.right-box.right)/opening.width+extraW,(opening.bottom-box.bottom)/opening.height+extraH];
      result.push({aperture:[opening.width,opening.height],base:gaps.map((gap,i)=>gap-(i%2?extraH:extraW)),gaps,photo:[canvas.width,canvas.height]});
   }
   return result;
 });
}
async function loaded(page,frame,mat) {
 await page.waitForFunction(([f,m])=>document.querySelector('#editor-frame-layer').width>1 &&
   document.querySelector('#editor-square-frame').src.endsWith(f+'.webp') &&
   document.querySelector('#editor-detail-mat-image').src.endsWith(m+'.webp') &&
   !document.querySelector('#editor-finish').disabled,[frame,mat]);
 await page.locator('#editor-detail-mat-image').evaluate(img=>img.decode());
}
async function runWidth(browser,width) {
 const page=await browser.newPage({viewport:{width,height:950},deviceScaleFactor:1,hasTouch:true});
 const errors=[];
 const traffic=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',r=>traffic.push([r.method(),r.url(),r.postData()]));
 assert.equal((await page.goto(base+'#edit')).status(),200);
 const editor=page.locator('#work-editor');
 const live=page.locator('#editor-detail-frame');
 const square=page.locator('.editor-square');
 const openPanels=page.locator('.editor-choice-trigger[aria-expanded=true]');
 const frameTrigger=page.locator('#editor-frame-trigger');
 await editor.waitFor({state:'visible'});
 assert.equal(await openPanels.count(),0);
 await frameTrigger.focus();
 await editor.evaluate(el=>el.scrollTop=20);
 await page.setViewportSize({width:width+1,height:950});
 await page.setViewportSize({width,height:950});
 assert.equal(await openPanels.count(),0);
 await frameTrigger.dispatchEvent('click');
 assert.equal(await openPanels.count(),0);
 await frameTrigger.scrollIntoViewIfNeeded();
 const at=await frameTrigger.boundingBox();
 await page.mouse.move(at.x+at.width/2,at.y+20);
 await page.mouse.down();
 await page.waitForTimeout(520);
 await page.mouse.up();
 assert.equal(await openPanels.count(),0,'long press opened a panel');
 await page.mouse.down();
 await page.mouse.move(at.x+at.width/2+16,at.y+24,{steps:4});
 await page.mouse.up();
 assert.equal(await openPanels.count(),0,'drag opened a panel');
 await page.mouse.down();
 await frameTrigger.dispatchEvent('pointercancel',{pointerId:1});
 await page.mouse.up();
 assert.equal(await openPanels.count(),0,'cancel opened a panel');
 await frameTrigger.click();
 assert.equal(await openPanels.count(),1);
 await frameTrigger.press('Escape');
 assert.equal(await openPanels.count(),0);
 await frameTrigger.tap();
 assert.equal(await openPanels.count(),1);
 await frameTrigger.press('Escape');

 if (engine === 'chromium') {
  const devtools = await page.context().newCDPSession(page);
  const touch = (type, touchPoints) => devtools.send('Input.dispatchTouchEvent', { type, touchPoints });
  for (let repetition = 0; repetition < 3; repetition++) {
   await frameTrigger.scrollIntoViewIfNeeded();
   const target = await frameTrigger.boundingBox();
   const x = Math.round(target.x + target.width / 2);
   const y = Math.round(target.y + target.height / 2);
   await touch('touchStart', [{ x, y }]);
   await touch('touchMove', [{ x, y: y - 22 }]);
   await touch('touchMove', [{ x, y: y - 45 }]);
   await touch('touchEnd', []);
   assert.equal(await openPanels.count(), 0, 'touch swipe opened a panel');
  }
  await devtools.detach();
 }

 for(const photo of photos) {
  await choose(page,'sample','assets/'+photo+'.webp');
  await page.waitForFunction(w=>document.querySelector('#editor-detail-canvas').width===w,photo==='pocket-watch'?602:720);
  await page.waitForFunction(h=>document.querySelector('#editor-detail-canvas').height===h,photo==='fountain-pen'?310:720);
  for(const frame of frames) for(const mat of mats) {
   await choose(page,'frame',frame);
   await choose(page,'mat',mat);
   await loaded(page,frame,mat);
   assert.equal(await openPanels.count(),0);
   await editor.evaluate(el=>{el.scrollTop=0;});
   const key=[width,photo,frame,mat].join('_');
   const before=await live.screenshot({path:output+'/'+key+'-edit.png'});
   await page.locator('#editor-finish').press('Enter');
   await page.getByRole('heading',{name:'一時プレビュー'}).waitFor();
   await editor.evaluate(el=>{el.scrollTop=0;});
   const after=await live.screenshot();
   assert.ok(before.equals(after),key+' rendered differently on review');
   await square.screenshot({path:output+'/'+key+'-square.png'});
   const measurements=await measure(page);
   for(const {base:padding} of measurements) for(const edge of padding) assert.ok(Math.abs(edge-.065)<.004,JSON.stringify({key,measurements}));
   for(const gap of measurements[0].gaps) assert.ok(Math.abs(gap-.065)<.006,JSON.stringify({key,measurements}));
   assert.ok(await editor.evaluate(el=>el.scrollWidth<=el.clientWidth));
   rows.push({width,photo,frame,mat,measurements});
   if(width===768&&photo==='pocket-watch'&&frame==='frame-brass'&&mat==='mat-ivory') {
    await page.locator('#editor-preview').screenshot({path:output+'/watch-review.png'});
   }
   await page.locator('#editor-edit-again').press('Enter');
  }
 }
 await page.getByText('トリミングと画像加工',{exact:true}).click();
 await choose(page,'crop','portrait');
 await page.waitForFunction(()=>document.querySelector('#editor-detail-canvas').width/document.querySelector('#editor-detail-canvas').height<.76);
 await page.locator('#editor-reset').click();
 await loaded(page,frames[0],mats[0]);
 assert.equal(await page.locator('#editor-crop').inputValue(),'original');
 if(!process.env.GALUNO_URL) {
  const baseline=traffic.length;
  await page.locator('#editor-file').setInputFiles({name:'fixture.webp',mimeType:'image/webp',buffer:fs.readFileSync('previews/classic/assets/pocket-watch.webp')});
  await page.waitForFunction(()=>document.querySelector('#editor-detail-canvas').width===602);
  await page.locator('#editor-finish').click();
  await page.locator('#editor-review').waitFor({state:'visible'});
  assert.ok(traffic.slice(baseline).every(([method,url,body])=>method==='GET'&&!body&&url.startsWith('blob:')));
  assert.deepEqual(await page.evaluate(async()=>[localStorage.length,sessionStorage.length,(await indexedDB.databases()).length,(await caches.keys()).length,document.cookie]),[0,0,0,0,'']);
 }
 await page.locator('#editor-back').click();
 await editor.waitFor({state:'hidden'});
 assert.equal(await openPanels.count(),0);
 assert.deepEqual(errors,[]);
 await page.close();
 console.log(engine+' '+width+'px: 36 editing and review renders, measurements and picker safeguards passed');
}
(async()=>{
 fs.mkdirSync(output,{recursive:true});
 const browser=engine==='webkit'?await webkit.launch():await chromium.launch({ executablePath: process.env.GALUNO_CHROMIUM_PATH, args: ['--no-sandbox'] });
 try{
   await Promise.all(widths.map(width=>runWidth(browser,width)));
   fs.writeFileSync(output+'/measurements.json',JSON.stringify(rows,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
