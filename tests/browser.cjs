// Install playwright-core outside the game or expose it through NODE_PATH.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const url = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || undefined, channel: process.env.BROWSER_PATH ? undefined : 'msedge' });
  try {
    for (const [width,height] of [[360,900],[390,844],[768,900],[1366,768],[1440,900],[1920,1080],[844,390]]) {
      const touch=width<768||height<500;
      const page = await browser.newPage({viewport:{width,height}, hasTouch:touch, reducedMotion:width===390?'reduce':'no-preference'});
      page.setDefaultTimeout(8000);
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      page.on('response',response=>{if(response.status()>=400)errors.push(response.url());});
      try {
        await page.goto(url);
        const action = id => page.locator('[data-action="'+id+'"]:visible').first();
        const click = id => touch?action(id).tap():action(id).click();
        const heading = name => page.getByRole('heading',{name,exact:true}).waitFor();
        const close = () => page.keyboard.press('Escape');
        const noOverflow = async () => assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        const capture=async name=>{if(process.env.MARSHES_SCREENSHOTS)await page.screenshot({path:path.join(process.env.MARSHES_SCREENSHOTS,name+'-'+width+'.png'),fullPage:true,animations:'disabled'});};
        await click('settings');
        await capture('settings');
        await page.getByLabel('Reduce motion').check();
        await close();
        await capture('menu');
        await click('new');await click('new0');
        await capture('awakening');
        if(width===390){await click('skip-intro')}else{await click('wake');await click('wake')}
        await click('chair');await heading('The chair');await close();
        await capture('office');
        await click('open-letter');await heading('On your desk');await capture('letter');await click('report');
        await heading('The first report');
        await page.evaluate(()=>window.baselinePlane=document.querySelector('#world-plane'));
        const worldBounds=await page.locator('#world-viewport').boundingBox();
        assert.deepEqual(worldBounds,{x:0,y:0,width,height});
        await capture('campaign');
        const previous=await page.evaluate(()=>JSON.stringify({camera,history:run.history,resources:run.resources}));
        await page.keyboard.press('/');assert(await page.locator('#hud').isHidden());
        assert.equal(await page.evaluate(()=>JSON.stringify({camera,history:run.history,resources:run.resources})),previous);
        assert(await page.locator('#world-credit').isVisible());await capture('clean');
        await page.mouse.move(width/2,height/2);await page.mouse.wheel(0,-320);
        await page.waitForFunction(()=>camera.zoom>1.1);
        const oldX=await page.evaluate(()=>camera.x);
        if(touch){
          const cdp=await page.context().newCDPSession(page);
          await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:100,y:height/2,id:0},{x:180,y:height/2,id:1}]});
          const priorZoom=await page.evaluate(()=>camera.zoom);
          await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:65,y:height/2,id:0},{x:215,y:height/2,id:1}]});
          await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
          assert((await page.evaluate(()=>camera.zoom))>priorZoom);
        }else{
          await page.mouse.down();await page.mouse.move(width/2+65,height/2+25,{steps:5});await page.mouse.up();
          assert.notEqual(await page.evaluate(()=>camera.x),oldX);
        }
        await click('restore-hud');assert(await page.locator('#hud').isVisible());
        await click('zoom-in');assert((await page.evaluate(()=>camera.zoom))>1);
        await click('tilt');assert.equal(await page.evaluate(()=>camera.tilt),0);
        await capture('zoom');
        await click('reset-camera');
        await page.waitForFunction(()=>Math.abs(painted.zoom-1)<.01);
        const errorsInAlignment=await page.evaluate(()=>worldRegions.map((region,i)=>{
          const raster=image.getBoundingClientRect(), marker=world.querySelectorAll('.world-pin')[i].getBoundingClientRect();
          return Math.hypot(marker.x+marker.width/2-(raster.x+raster.width*region.x/1000),marker.y+marker.height/2-(raster.y+raster.height*region.y/966));
        }));
        assert(errorsInAlignment.every(distance=>distance<2));
        if(await page.locator('.region-select').isHidden())await page.locator('.region-panel summary').click();
        await page.locator('.region-select [data-action="inspect2"]').click();
        assert.equal(await page.evaluate(()=>activeRegion),2);
        const beforeWheel=await page.evaluate(()=>camera.zoom);
        await page.locator('.field-report').hover();await page.mouse.wheel(0,140);
        assert.equal(await page.evaluate(()=>camera.zoom),beforeWheel);
        await click('visit-office');await click('return-world');
        await click('journal');await click('clue0');await close();await click('archive');await close();
        for (let i=0;i<8;i++) {
          await click('choice2');
          if(i===0){
            await action('confirm').evaluate(el=>{el.click();el.click()});
          }else await click('confirm');
          assert.equal(await page.evaluate(()=>load(0).history.length),i+1);
          if(i<4)assert(await page.evaluate(()=>window.baselinePlane===document.querySelector('#world-plane')));
          await click('next');
          if(i===3){await page.reload();await click('continue');await click('continue0');}
        }
        await heading('The place behind the story');
        await capture('reveal');
        await page.locator('.evidence img').first().scrollIntoViewIfNeeded();
        await page.waitForFunction(()=>[...document.querySelectorAll('.evidence img')].every(img=>img.complete&&img.naturalWidth>0));
        await click('outcome');await capture('outcome');
        const ledger=page.locator('.result-analysis table').first();
        assert.deepEqual(await ledger.locator('tbody tr').first().locator('td').allTextContents(),['62','51','-11','70','-19']);
        assert.deepEqual(await ledger.locator('tbody tr').nth(1).locator('td').allTextContents(),['70','92','+22','—','—']);
        await click('lab');await capture('lab');
        await click('lab-campaign');
        assert.deepEqual(await page.locator('tbody tr').first().locator('td').allTextContents(),['51.0','51.0','53.0']);
        await click('reset');await click('preset1');await click('compare');
        const slider=page.getByRole('slider',{name:'Inflow'});
        const old=await page.locator('.chart').innerHTML();
        await slider.focus();await page.keyboard.press('End');
        assert.notEqual(await page.locator('.chart').innerHTML(),old);
        const download=page.waitForEvent('download');await click('csv');
        const file=await download;
        assert.equal(file.suggestedFilename(),'restoration-scenarios.csv');
        const csv=(await fs.readFile(await file.path(),'utf8')).trim().split('\n');
        assert.equal(csv.length,19);
        assert.match(csv[0],/wellbeing_restoration_coefficient/);
        assert.match(csv[1],/^current,0,60,60,60,/);
        await click('reset');await noOverflow();await click('lab-back');await click('menu');await click('runs');await heading('Past campaigns');await close();
        await click('new');await click('new1');await click('skip-intro');await click('open-letter');await click('report');await click('menu');
        await click('new');await click('new0');await click('overwrite0');await heading('Where am I?');
        assert.equal(await page.evaluate(()=>load(1).phase),'report');
        await noOverflow();
        await page.evaluate(()=>{
          const oldChoice=project(initial,campaign[0],campaign[0].choices[0],[],1);
          localStorage.setItem(key+'slot2',JSON.stringify({version:1,phase:'effect',history:[{choice:0,before:initial,after:oldChoice}],clues:[]}));
        });
        assert.equal(await page.evaluate(()=>load(2).resources[0]),74);
        await page.evaluate(()=>localStorage.setItem(key+'slot2','{broken'));
        assert.equal(await page.evaluate(()=>load(2)),null);
        assert.deepEqual(errors,[]);
        console.log(width+'×'+height+' passed');
      } finally { await page.close(); }
    }
    const opening=await browser.newPage({viewport:{width:1366,height:768}});
    try{
      await opening.goto(url);
      await opening.locator('[data-action=new]').click();
      await opening.locator('[data-action=new0]').click();
      await opening.locator('.office-caption:not(.wake)').waitFor({timeout:6500});
      await opening.locator('.object-open-letter').click();
      await opening.locator('.letter-dialog[open]').waitFor();
      assert.match(await opening.locator('.office-picture').evaluate(el=>el.style.transform),/scale\(1\.19\)/);
      await opening.keyboard.press('Escape');
      assert.equal(await opening.locator('.office-picture').evaluate(el=>el.style.transform),'');
      console.log('Timed intro, desk camera and keyboard return passed');
    }finally{await opening.close()}
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
