const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
 const endings=new Set();
 for(const [width,height] of [[1440,900],[390,844],[1280,720]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:width===390?'reduce':'no-preference',offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(4500);
  const shot=async name=>{if(process.env.MARSHES_SCREENSHOTS)await page.screenshot({path:path.join(process.env.MARSHES_SCREENSHOTS,name+'-'+width+'.png')})};
  const click=a=>page.locator('[data-action="'+a+'"]:visible').first().click();
  const film=i=>page.locator('[data-film="'+i+'"]').click();
  const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  await page.evaluate(()=>document.fonts.ready);
  await click('new');await click('new0');await click('skip-intro');await click('open-letter');await click('report');
  if(width===1440){
   await page.waitForFunction(()=>speakerScene?.audio.currentTime>.5);
   assert(await page.evaluate(()=>{const n=document.querySelector('.speaking-now').textContent.length;return n>0&&n<campaign[0].report.length}));
   await shot('dialogue');
  }
  const choices=await page.evaluate(width=>{
   const desired=width===390?'Unfinished work':width===1440?'A foundation for recovery':'A fragile recovery';
   function search(h,values){
    if(h.length===8)return ending(values,3)===desired?h.map(x=>x.choice):null;
    const t=campaign[h.length];
    for(let choice=0;choice<3;choice++){
     const after=project(values,t,t.choices[choice],h,3);
     if(after){const match=search([...h,{choice}],after);if(match)return match}
    }
   }
   return search([],initial);
  },width);
  for(const [i,choice] of choices.entries()){
   await click('choice'+choice);await click('confirm');
   if(i===7&&width===1280)await page.evaluate(()=>filmAssets.images[1].src='assets/unavailable-test.jpg');
   await click('next');
  }
  if(width===1440){
   await film(0);await film(2);await shot('transcript');await film(2);await film(3);
   assert(await page.evaluate(()=>filmAssets.tracks.every(a=>a.paused)));
   await film(3);await film(1);
   for(const s of [5,10,15,24]){
    await page.waitForFunction(s=>parseFloat(document.querySelector('.film-track i').style.width)>=s*4,s,{timeout:13000});
    await shot('film'+s);
   }
   await page.waitForTimeout(1350);assert(await page.locator('[data-film="6"]').isVisible());
   assert(await page.evaluate(()=>filmAssets.tracks.every(a=>a.currentTime>24)));
  }else{
   if(width===390){
    await page.reload();await click('continue');await click('continue0');
    assert.equal(await page.locator('[data-film="4"]').textContent(),'Enable motion');
    await shot('mobile-film');
   }else{
    await page.waitForFunction(()=>document.querySelector('.plate-note').textContent.includes('unavailable'),null,{timeout:14000});
   }
   await film(5);
  }
  await page.keyboard.press('Enter');
  await page.locator('#parallel').waitFor();await page.waitForTimeout(600);await fits();await shot('compare');
  for(let j=0;j<3;j++)await page.locator('[data-lens="'+j+'"]').click();
  await page.locator('#parallel').evaluate(el=>el.scrollIntoView());await page.waitForTimeout(600);await shot('orders');
  assert(await page.evaluate(()=>[...document.querySelectorAll('.order-entry')].every((node,i)=>{
   const h=run.history[i];
   return node.textContent.includes(campaign[i].choices[h.choice].label)&&[...node.querySelectorAll('tbody tr')].every((tr,j)=>tr.cells[1].textContent==h.before[j]&&tr.cells[2].textContent==h.after[j]&&tr.cells[3].textContent===sign(h.after[j]-h.before[j]));
  })&&document.querySelectorAll('.order-entry').length===8));
  await click('outcome');await page.waitForTimeout(1050);await fits();await shot('analysis');
  const title=await page.locator('.results h2').textContent();endings.add(title);
  assert(await page.evaluate(()=>[...document.querySelectorAll('.results table:first-of-type tbody tr')].slice(0,4).every((row,i)=>row.cells[2].textContent==run.resources[i])));
  console.log(width,title,choices.join(''),errors);assert.deepEqual(errors,[]);await page.close();
 }
 assert.equal(endings.size,3);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
