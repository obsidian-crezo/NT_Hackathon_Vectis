const app=document.querySelector('#app'), dialog=document.querySelector('#panel');
const names=['Water','Budget','Biodiversity','Wellbeing'], roles={Hassan:'Fisher',Mariam:'Community representative',Noor:'Ecologist',Omar:'Water engineer'};
const key='marshes:v1:';
let screen='menu', slot=0, run=null, selected=-1, warning='', compare=null, inputs=[45,40,50,30], coefficients=[.18,.12,.10,.12,.06,.04];
function read(name,fallback){try{return JSON.parse(localStorage.getItem(key+name))??fallback}catch{return fallback}}
function write(name,value){try{localStorage.setItem(key+name,JSON.stringify(value))}catch{warning='Browser storage is unavailable. You can still play this session.'}}
const bounded=a=>Array.isArray(a)&&a.length===4&&a.every(n=>Number.isFinite(n)&&n>=0&&n<=100);
function load(i){
  const s=read('slot'+i,null);
  if(!s||s.version!==1||!Array.isArray(s.history)||s.history.length>8||!Array.isArray(s.clues)||!s.clues.every(n=>Number.isInteger(n)&&n>=0&&n<8)||!['letter','report','effect','reveal','outcome'].includes(s.phase))return null;
  let before=initial;
  for(const [j,h] of s.history.entries()){
    const choice=campaign[j].choices[h?.choice];
    const after=choice&&project(before,campaign[j],choice,s.history.slice(0,j),s.rules??1);
    if(!after||!bounded(h.after)||after.some((n,k)=>n!==h.after[k]))return null;
    before=after;
  }
  if((['reveal','outcome'].includes(s.phase)&&s.history.length!==8)||(s.phase==='report'&&s.history.length===8)||(s.phase==='effect'&&!s.history.length)||(s.phase==='letter'&&s.history.length))return null;
  s.resources=before;
  return s;
}
const save=()=>write('slot'+slot,run);
const savedSettings=read('settings',{});
const settings={
 motion:savedSettings.motion===true,
 tilt:savedSettings.tilt!==false,
 text:['instant','standard'].includes(savedSettings.text)?savedSettings.text:'standard',
 sound:savedSettings.sound===true,
 volume:Number.isFinite(savedSettings.volume)?clamp(savedSettings.volume):25
};
let audioContext;
let intro='', officeVisit=false, mapEntry=false, officeFocusTimer=0, introTimer=0;
let labInitial=[60,60,60];
function sound(){
 if(!settings.sound||settings.volume===0)return;
 try{audioContext??=new AudioContext();const osc=audioContext.createOscillator(), gain=audioContext.createGain();osc.type='triangle';osc.frequency.setValueAtTime(210,audioContext.currentTime);osc.frequency.exponentialRampToValueAtTime(100,audioContext.currentTime+.12);gain.gain.setValueAtTime(.12*settings.volume/100,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,audioContext.currentTime+.15);osc.connect(gain).connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.16)}catch{}
}
const button=(text,action,cls='')=>`<button class="${cls}" data-action="${action}">${text}</button>`;
const glyphs={letter:['11111','10001','11011','10101','11111'],map:['11011','10101','10101','10101','11011'],journal:['11111','10101','11111','10101','11111'],archive:['11111','10001','11111','10101','11111'],Water:['00100','01110','01110','11111','01110'],Budget:['01110','11011','11011','11011','01110'],Biodiversity:['00011','01111','11110','11100','10000'],Wellbeing:['01010','11111','11111','01110','00100']};
function icon(id){return '<svg class="pixel-icon" viewBox="0 0 5 5" aria-hidden="true">'+glyphs[id].flatMap((row,y)=>Array.from(row,(n,x)=>n==='1'?'<rect x="'+x+'" y="'+y+'" width="1" height="1"/>':'')).join('')+'</svg>'}
const nav=(...buttons)=>`<div class="nav">${buttons.join('')}</div>`;
const sign=n=>n>0?'+'+n:String(n);
const describe=(a,b)=>b.map((n,i)=>names[i]+' '+sign(n-a[i])).join(' · ');
const stats=(values)=>values.map((n,i)=>`<div class="readout"><small>${icon(names[i])}${names[i]}</small><span data-resource="${i}">${n}</span>/100</div>`).join('');
const scene=(hero=false)=>`<canvas class="land" width="320" height="180" role="img" aria-label="Illustrated wetland with ${(run?.resources[0]??62)<35?'low water':(run?.resources[0]??62)<65?'patches of open water':'broad open water'}"></canvas>`;
const letter='<p>The river communities are waiting for your first decision.</p><p>Their reports are on the desk. Listen to them before you decide what comes next.</p><p class="signature">— N.</p>';
const evidence='<div class="evidence">'+[2002,2007].map(year=>'<figure><img src="assets/marshes-'+year+'.jpg" alt="NASA satellite view of the Mesopotamian Marshes in '+year+'" width="880" loading="lazy"><figcaption>'+(year===2002?'5 February 2002':'8 February 2007')+' · NASA Earth Observatory</figcaption></figure>').join('')+'</div><p class="evidence-credit">Images by Robert Simmon and Jesse Allen. Data from NASA Goddard LAADS.</p>';
const historical=`<p>This landscape was inspired by the Mesopotamian Marshes of southern Iraq.</p><p><strong>1990s.</strong> Saddam Hussein’s government deliberately drained large areas of the marshes as part of repression of their inhabitants. The drainage displaced communities and devastated wetland habitats. <a href="https://science.nasa.gov/earth/earth-observatory/reclaiming-mesopotamias-marshes-38409/">NASA Earth Observatory</a></p><p><strong>After 2003.</strong> Reflooding led to a partial recovery. <a href="https://eros.usgs.gov/earthshots/mesopotamian-marshes-iraq">USGS Landsat record</a></p><p><strong>Continuing recovery.</strong> Water scarcity still puts fishing, herding and other livelihoods under pressure. <a href="https://iraq.un.org/en/308406-mesopotamian-marshes-world-heritage-brink">United Nations in Iraq</a></p><p>Your choices and characters were fictional. The work of recovery continues.</p>`;
function office(){
 const objects=[['Chair','chair'],['Letter','open-letter'],['Window','office-map'],['Journal','office-journal']];
 const waking=intro==='entering'||intro==='awakening';
 const art='<div class="office-stage '+(intro==='entering'?'entering':'')+'"><div class="office-picture">'+(!waking?objects.map(([name,id])=>button(name,id,'office-object object-'+id)).join(''):'')+'</div></div>';
 const copy=intro==='entering'?"I don’t recognise this room.":'Someone has left a letter on the desk.';
 return art+`<div class="office-caption ${waking?'wake':''}"><h2>${officeVisit?'The office':'Where am I?'}</h2><p class="dialogue-line" ${waking?'data-typing':''}>${waking?copy:'A letter rests on the desk.'}</p>${waking?nav(button('Continue','wake','primary'),button('Skip intro','skip-intro')):nav(...objects.map(([name,id])=>button(name,id)),...(officeVisit?[button('Return to world','return-world','primary')]:[]))}</div>`+(waking?'<div class="eyelids" aria-hidden="true"></div>':'');
}
function regionPanel(){
 const region=worldRegions[activeRegion];
 return `<aside class="region-panel"><details ${innerWidth>760?'open':''}><summary>Region ${activeRegion+1} · ${region.name}</summary><p>${region.detail}</p><small>Shared campaign indices · approximate regions</small><div class="region-select" aria-label="Regions">${worldRegions.map((zone,i)=>`<button aria-label="Inspect ${zone.name}" aria-pressed="${i===activeRegion}" data-action="inspect${i}">${i+1}</button>`).join('')}</div></details>${nav(button('Journal','journal'),button('Office','visit-office'),button('Archive','archive'))}</aside>`;
}
function render(focus=true){
 document.body.classList.toggle('still',settings.motion);
 document.body.classList.toggle('instant-text',settings.text==='instant');
 const isOffice=screen==='campaign'&&(officeVisit||run.phase==='letter');
 const isWorld=screen==='campaign'&&['effect','report'].includes(run.phase)&&!officeVisit;
 document.body.dataset.screen=isOffice?'office':screen==='campaign'?run.phase:screen;
 syncWorld(isWorld,run?.resources??initial);
 if(screen==='menu')app.innerHTML=`<section class="hero">${scene(true)}<div><h1>The Marshes<br>Remember</h1><p>The headlines ended. The consequences didn’t.</p>${nav(button('New Game','new','primary'),button('Continue','continue'),button('Archive','archive'),button('Past runs','runs'),button('Settings','settings'),button('Credits','credits'))}</div></section>${warning?'<p class="quiet">'+warning+'</p>':''}`;
 clearTimeout(introTimer);
 if(isOffice){
  app.innerHTML=office();
  typeOpeningLine();
  if(intro&&!motionOff()){
   const phase=intro;
   introTimer=setTimeout(()=>{
    if(screen==='campaign'&&run.phase==='letter'&&intro===phase){
     intro=phase==='entering'?'awakening':'';
     render();
    }
   },phase==='entering'?650:2850);
  }
 }
 else if(screen==='campaign'){
  const effect=run.phase==='effect', index=run.history.length-(effect?1:0), turn=campaign[index], last=run.history.at(-1);
  const base=`<header class="strip"><strong>${turn?'Year '+turn.year+' / '+turn.season+' · '+(index+1)+'/8':'Campaign complete'}</strong>${stats(run.resources)}${nav(button('Settings','settings'),button('Menu','menu'))}</header>`;
  if(run.phase==='reveal')app.innerHTML=base+`<article class="paper shell"><span class="eyebrow" style="color:#66513c">Historical record</span><h2>The place behind the story</h2><p>This place was real. In the archive it has a name.</p><figure class="early-evidence"><img src="assets/marshes-1972.png" alt="False-colour Landsat mosaic of the marshes in August 1972"><figcaption>1–2 August 1972 · Landsat 1 MSS · USGS EROS</figcaption></figure>${evidence}${historical}<p class="comparison"><strong>Your office:</strong> ${describe(initial,run.resources)} in fictional index points.<br><strong>Historical record:</strong> satellite images document physical changes in wetland extent after deliberate drainage and partial reflooding. The game indices cannot be compared numerically with the imagery.</p>${map(true)}${button('Read outcome','outcome','primary')}</article>`;
  else if(run.phase==='outcome'){
   const title=ending(run.resources,run.rules??1);
   const closing={'A foundation for recovery':'Hassan brings the office key back wrapped in a market receipt. For the first time in two years, the boat made both crossings.','A fragile recovery':'Mariam leaves a list beside the key. There are names against the jobs that are done and names against the ones still waiting.','Unfinished work':'Omar leaves the last repair marked in red. Whoever comes next will need the records of what you tried and what the budget could not cover.'}[title];
   app.innerHTML=`<article class="paper shell results"><span class="eyebrow">Campaign complete</span><h2>${title}</h2><p>${closing}</p>${resultsLedger(run.history,run.rules??1)}<p>Your time in office has ended. The story of the marshes has not.</p><details><summary>Decision timeline</summary><ol>${run.history.map((h,i)=>`<li>${campaign[i].season} · ${campaign[i].choices[h.choice].label} <small>(${describe(h.before,h.after)})</small></li>`).join('')}</ol></details>${nav(button('Explore history','archive'),button('Restoration laboratory','lab','primary'),button('Replay','replay'),button('Main menu','menu'))}</article>`;
  }else{
   const draft=turn.choices[selected], forecast=draft&&project(run.resources,turn,draft,run.history,run.rules??1);
   const choices=turn.choices.map((c,i)=>{const next=project(run.resources,turn,c,run.history,run.rules??1);return `<button data-action="choice${i}" aria-pressed="${selected===i}" ${next?'':'disabled'}>${c.id}. ${c.label}<small>${next?describe(run.resources,next):'Unavailable · needs '+(-(run.rules>=2?balance[index][i][1]:c.delta[1]))+' budget'}${run.rules===3?(i===2?' · Defer 1 repair':i===worksChoice[index]?' · Clear 1 overdue repair':' · Support now'):''}</small></button>`}).join('');
   let content=run.phase==='letter'?`<span class="eyebrow" style="color:#66513c">Office correspondence</span><h2>On your desk</h2>${letter}${button('Read the first report','report','primary')}`
   :`<span class="eyebrow" style="color:#66513c">Report ${index+1} of 8</span><h2>${turn.title}</h2><div class="report"><canvas class="portrait" width="24" height="24" aria-hidden="true"></canvas><div><strong>${turn.speaker}</strong> · ${roles[turn.speaker]}<p class="dialogue-line">“${turn.report}”</p>${run.rules>=2&&delayed(turn,run.history).text?'<p class="memory">'+delayed(turn,run.history).text+'</p>':''}</div></div>${effect?`<div class="effect" role="status"><strong>${turn.choices[last.choice].result}</strong><p>${describe(last.before,last.after)}</p></div>${button(index===7?'Open the historical record':'Next season','next','primary')}`:`<div class="choices">${choices}</div><p id="forecast" aria-live="polite">${run.rules===3?'Overdue repairs: '+backlog(run.history)+' (−1 water and habitat each this season) · ':''}${forecast?describe(run.resources,forecast):'Choose an action to review its forecast.'}</p><button class="primary" data-action="confirm" ${forecast?'':'disabled'}>Confirm decision</button>`}`;
   app.innerHTML=`<div id="hud">${base}${regionPanel()}<div class="camera-tools">${nav(button('−','zoom-out'),button('+','zoom-in'),button('Tilt','tilt'),button('Overview','atlas'),button('Wetlands','reset-camera'),button('Layers','layers'),button('<span aria-hidden="true">◉</span><span class="sr-only">Hide interface</span>','hide-hud'))}</div><article class="paper field-report">${content}${warning?'<p>'+warning+'</p>':''}</article></div>`;
   app.querySelector('[data-action="zoom-out"]').setAttribute('aria-label','Zoom out');
   app.querySelector('[data-action="zoom-in"]').setAttribute('aria-label','Zoom in');
   applyHud();
   app.querySelector('.field-report').addEventListener('click',e=>e.target.closest('.dialogue-line')?.classList.add('instant'));
   if(mapEntry){world.classList.remove('map-entry');void world.offsetWidth;world.classList.add('map-entry');mapEntry=false}

   portrait(turn.speaker,effect);
   if(effect)animateCounters(last.before,last.after);
  }
 }
 if(screen==='lab')renderLab();
 draw();
 if(focus){const target=app.querySelector('h2,h1');if(target){target.tabIndex=-1;target.focus({preventScroll:true})}}
}
function typeOpeningLine(){
 const line=app.querySelector('[data-typing]');
 if(!line||motionOff()||settings.text==='instant')return;
 const text=line.textContent;
 const reserve=document.createElement('span'), writing=document.createElement('span');
 reserve.textContent=text;reserve.className='typing-reserve';reserve.setAttribute('aria-hidden','true');
 writing.setAttribute('aria-hidden','true');
 line.setAttribute('aria-label',text);line.classList.add('typing-opening','instant');
 line.replaceChildren(reserve,writing);
 const start=performance.now();
 function step(now){
  if(!line.isConnected)return;
  const count=Math.floor((now-start)/25);
  writing.textContent=text.slice(0,count);
  if(count<text.length&&!line.dataset.finished)requestAnimationFrame(step);
  else writing.textContent=text;
 }
 line.addEventListener('click',()=>{line.dataset.finished='true';writing.textContent=text},{once:true});
 requestAnimationFrame(step);
}
function animateCounters(before,after){
 if(settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const counters=[...app.querySelectorAll('[data-resource]')], start=performance.now();
 function tick(now){const t=Math.min(1,(now-start)/320);if(!counters[0]?.isConnected)return;
 counters.forEach((el,i)=>el.textContent=Math.round(before[i]+t*(after[i]-before[i])));
 if(t<1)requestAnimationFrame(tick);}
 requestAnimationFrame(tick);
}

function focusOffice(object,show) {
 const picture=app.querySelector('.office-picture');
 const stage=app.querySelector('.office-stage');
 const hotspot=picture?.querySelector('.object-'+object);
 if(!picture||!stage||!hotspot||motionOff()){show();return}
 clearTimeout(officeFocusTimer);
 const bounds=stage.getBoundingClientRect(), point=hotspot.getBoundingClientRect(), art=picture.getBoundingClientRect();
 const zoom=1.19;
 const x=Math.max(-(art.width*zoom-bounds.width)/2,Math.min((art.width*zoom-bounds.width)/2,bounds.width/2-(point.x+point.width/2)));
 const y=Math.max(-(art.height*zoom-bounds.height)/2,Math.min((art.height*zoom-bounds.height)/2,bounds.height/2-(point.y+point.height/2)));
 picture.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')';
 officeFocusTimer=setTimeout(()=>{if(picture.isConnected)show()},410);
}
dialog.addEventListener('close',()=>{
 const picture=app.querySelector('.office-picture');
 if(picture)picture.style.transform='';
 dialog.classList.remove('letter-dialog');
});

function modal(title,body){
 if(dialog.open)dialog.close();
 dialog.innerHTML=`<h2 id="panel-title">${title}</h2>${body}<form method="dialog"><button>Close</button></form>`;
 dialog.showModal();
}
const clues=['Two rivers on a sketch','Evaporation in hot weather','A reed house sketch','Maintenance ledger','Bird habitat notes','Illustrative rainfall chart','Letter on shared rivers','Open recovery plan'];
const notes=['Two channels converge downstream. The sketch has no scale.','Noor notes that heat can increase the amount of water lost to the air.','A fictional drawing shows reeds woven into a curved shelter.','Omar lists sluices that need checking before winter.','Noor notes that habitat recovery depends on water quality as well as water supply.','The bars are invented seasonal illustrations.','Several fictional settlements propose a joint monitoring schedule.','The next administrator will inherit the decisions recorded here.'];
function map(real=false){
 const labels=real?['Hawizeh','Central','Hammar']:['North wetland','Central wetland','Southern wetland'];
 const pins=real?'':'<div class="map-pins">'+labels.map((label,i)=>'<button data-action="region'+i+'" aria-label="Inspect '+label+'">'+(i+1)+'</button>').join('')+'</div>';
 return `<div class="map-frame"><svg viewBox="0 0 460 205" width="100%" role="img" aria-label="Schematic wetlands threaded by rivers and canals"><rect width="460" height="205" fill="#c3ad7c"/><path d="M0 12h75l65 58h88l54 41h51l70 62h57M0 62h78l58 41h62l66 51h52l53 38h91" fill="none" stroke="#536f70" stroke-width="11"/><path d="M113 72v39h96m22-26v65h101m2-51v66h57" fill="none" stroke="#739794" stroke-width="4" stroke-dasharray="3 2"/>${Array.from({length:62},(_,i)=>'<rect x="'+(25+i*83%410)+'" y="'+(12+i*61%179)+'" width="3" height="6" fill="#526044" opacity=".6"/>').join('')}${labels.map((l,i)=>`<text x="${52+i*128}" y="${34+i*52}" fill="#302820" font-family="monospace" font-weight="bold" font-size="15">${l}</text>`).join('')}<path d="M431 36V13l-6 9m6-9 6 9" stroke="#302820" stroke-width="2" fill="none"/><text x="426" y="52" fill="#302820">N</text></svg>${pins}</div><p><small>Schematic · River channels, canals and reed beds · No geographic scale</small></p>`;

}
function draw(){
 const canvas=app.querySelector('.land');if(!canvas)return;
 const g=canvas.getContext('2d'), w=run?.resources[0]??62,b=run?.resources[2]??65;
 g.fillStyle='#b99271';g.fillRect(0,0,320,180);
 for(let i=0;i<9;i++){g.fillStyle=['#d5ab7f','#e1ba8c','#bc9979'][i%3];g.fillRect(i*39-10,22+(i%4)*8,55,3)}
 g.fillStyle='#f2c887';g.fillRect(237,28,25,22);
 g.fillStyle='#5f6c55';g.fillRect(0,73,320,20);
 const edge=w<35?112:w<65?98:85;
 g.fillStyle='#898267';g.fillRect(0,85,320,80);
 g.fillStyle='#536f70';g.fillRect(0,edge,320,161-edge);
 for(let i=0;i<75;i++){g.fillStyle=['#819291','#a6a48a','#435e60'][i%3];g.fillRect(i*83%320,edge+i*13%(160-edge),4+i%21,1)}
 for(let i=0;i<(b<35?30:b<65?75:130);i++){const x=i*73%320,y=79+i*29%79;g.fillStyle=['#374c3b','#879477','#62664c'][i%3];g.fillRect(x,y-i%9,1+i%2,4+i%13)}
 g.fillStyle='#302820';g.fillRect(0,0,320,9);g.fillRect(0,0,18,180);g.fillRect(308,0,12,180);g.fillRect(0,152,320,28);g.fillRect(178,0,5,152);
 g.fillStyle='#66513c';g.fillRect(0,154,320,3);g.fillRect(181,0,2,152);
 const background=new Image();
 background.onload=()=>{if(canvas.closest('.hero')||run?.phase==='letter')g.drawImage(background,0,0,320,180)};
 if(canvas.closest('.hero')||run?.phase==='letter')background.src='assets/office.png';
}
function portrait(speaker,effect){
 const c=app.querySelector('.portrait');if(!c)return;
 const i=Object.keys(roles).indexOf(speaker),g=c.getContext('2d');
 g.fillStyle=['#59634e','#765c4e','#536f70','#6b624e'][i];g.fillRect(0,0,24,24);
 g.fillStyle=['#4b5d65','#854e3f','#626f52','#b19259'][i];g.fillRect(3,17,18,7);
 g.fillStyle=['#af8060','#c39171','#9b694f','#bb8e69'][i];g.fillRect(7,5,10,14);g.fillRect(6,10,12,4);
 g.fillStyle=['#bbc3a4','#c77a4c','#d5c096','#718699'][i];g.fillRect(2,18,4,6);g.fillRect(18,18,4,6);
 g.fillStyle=['#694a37','#775140','#684332','#8a5e49'][i];g.fillRect(7,13,2,4);g.fillRect(15,13,2,4);
 g.fillStyle='#352c26';g.fillRect(6,4,12,4+i%2);g.fillRect(i%2?16:6,7,2,6);g.fillRect(9,11,2,1);g.fillRect(14,11,2,1);g.fillRect(11,15,effect?4:3,1);
 if(i===0){g.fillStyle='#54483a';g.fillRect(6,16,12,3);g.fillRect(5,3,14,3)}
 if(i===1){g.fillStyle='#a1533d';g.fillRect(5,4,3,15);g.fillRect(16,5,3,14);g.fillRect(6,3,12,3)}
 if(i===2){g.fillStyle='#d6cdb2';g.fillRect(8,10,4,1);g.fillRect(13,10,4,1)}
 if(i===3){g.fillStyle='#a99261';g.fillRect(6,3,12,3);g.fillRect(4,6,16,2)}
}
function slots(mode){
 modal(mode==='new'?'Choose a save slot':'Resume a campaign',[0,1,2].map(i=>{const s=load(i);return `<p>${mode==='new'||s?button('Slot '+(i+1)+' · '+(s?s.history.length+' of 8 decisions':'empty'),mode+i):'Slot '+(i+1)+' · empty or unreadable'}</p>`}).join(''));
}
function start(i,overwrite=false){
 if(load(i)&&!overwrite){modal('Replace this save?',button('Replace slot '+(i+1),'overwrite'+i,'primary'));return}
 intro='entering';officeVisit=false;activeRegion=0;hudHidden=false;resetCamera();slot=i; run={version:1,rules:3,slotId:i,phase:'letter',resources:initial.slice(),history:[],clues:[]};selected=-1;screen='campaign';save();render();
}
function advanced(){return document.querySelector('#advanced')?.open??false}
const presets=[[45,40,50,30],[25,75,65,20],[55,35,40,75]];
function renderLab(target=app){
 const labels=['Inflow','Evaporation','Community demand','Restoration effort'];
 const rows=scenario(inputs,coefficients,labInitial);
 const series=compare?[rows,compare.rows]:[rows];
 const colours=['#8ec1c6','#b3c694','#f0cd8b'];
 const chart=series.map((set,j)=>colours.map((colour,i)=>`<polyline fill="none" stroke="${colour}" stroke-width="2" ${j?'stroke-dasharray="5 4"':''} points="${set.map((row,k)=>`${26+k*36},${112-row[i]}`).join(' ')}"/>`).join('')).join('');
 target.innerHTML=`<article class="shell"><span class="eyebrow">Illustrative sandbox</span><h2>Restoration laboratory</h2><p>Starting indices (water, biodiversity, wellbeing): ${labInitial.join(' / ')}. Inputs and coefficients are invented indices. The model omits salinity, upstream operations, local differences, uncertainty and economic constraints.</p>${nav(button("Baseline","preset0"),button("Dry season","preset1"),button("Recovery effort","preset2"),...(run?.history.length===8?[button("Use campaign values","lab-campaign")]:[]))}<div class="lab-grid">${labels.map((l,i)=>`<label>${l} <output id="val${i}">${inputs[i]}</output>/100<input type="range" aria-label="${l}" min="0" max="100" value="${inputs[i]}" data-input="${i}"></label>`).join('')}</div><details id="advanced"><summary>Advanced model</summary><p>Water = clamp(W + a × inflow − b × evaporation − c × demand). Habitat = clamp(B + d × (new water − B) + e × effort). Wellbeing = clamp(C + 0.10 × (new water − C) + f × effort). One step represents an illustrative season. This model uses no physical flow or storage units.</p>${coefficients.map((v,i)=>`<label>Coefficient ${'abcdef'[i]} <input type="number" min="0" max="1" step=".01" value="${v}" data-coefficient="${i}"></label>`).join('')}</details>${nav(button('Run eight seasons','calculate','primary'),button('Pin comparison','compare'),button('Reset','reset'),button('Export CSV','csv'),button('Return','lab-back'))}<p>Water (blue), biodiversity (green), wellbeing (sand).${compare?' Dashed lines show the pinned scenario.':''}</p><svg class="chart" viewBox="0 0 340 130" aria-label="Eight season index trends. Exact values follow in the table." role="img"><g fill="#e8dcc0" font-size="8" font-family="monospace"><text x="2" y="15">100</text><text x="7" y="64">50</text><text x="12" y="114">0</text><text x="25" y="124">0</text><text x="148" y="124">Season</text><text x="310" y="124">8</text></g><path d="M25 10V112H320 M25 62H320" fill="none" stroke="#cabfa7" stroke-opacity=".55"/>${chart}</svg><table><caption>Scenario indices out of 100</caption><thead><tr><th>Step</th><th>Water</th><th>Biodiversity</th><th>Wellbeing</th></tr></thead><tbody>${series.map((set,j)=>set.map((row,i)=>`<tr><th>${j?'Pinned':'Current'} ${i}</th>${row.map(n=>'<td>'+n.toFixed(1)+'</td>').join('')}</tr>`).join('')).join('')}</tbody></table></article>`;
}
let labFrom='menu';
function refreshPlot(){
 const preview=document.createElement('div');renderLab(preview);
 for(const selector of ['.chart','table'])app.querySelector(selector)?.replaceWith(preview.querySelector(selector));
}
document.addEventListener('input',event=>{
 const e=event.target;
 if(e.dataset.input!==undefined){inputs[+e.dataset.input]=+e.value;document.querySelector('#val'+e.dataset.input).textContent=e.value;refreshPlot()}
 if(e.dataset.coefficient!==undefined&&e.value!==''){coefficients[+e.dataset.coefficient]=Math.max(0,Math.min(1,+e.value));refreshPlot()}
 if(e.dataset.setting){settings[e.dataset.setting]=e.type==='checkbox'?e.checked:e.tagName==='SELECT'?e.value:+e.value;write('settings',settings);document.body.classList.toggle('still',settings.motion);document.body.classList.toggle('instant-text',settings.text==='instant');if(e.dataset.setting==='tilt'){camera.tilt=settings.tilt?15:0;cameraUpdate()}}
});
document.addEventListener('click',event=>{
 const a=event.target.closest('button[data-action]')?.dataset.action;if(!a){event.target.closest('.dialogue-line')?.classList.add('instant');return;}
 sound();
 if(/^choice[0-2]$/.test(a)&&run?.phase==='report'){selected=+a.at(-1);render(false);app.querySelector('[data-action="'+a+'"]').focus();return}
 if(/^(new|continue|overwrite)[0-2]$/.test(a)){
  const i=+a.at(-1);dialog.close();
  if(a.startsWith('continue')){const saved=load(i);if(saved){run=saved;slot=i;screen='campaign';intro='';officeVisit=false;hudHidden=false;activeRegion=0;resetCamera();selected=-1;render()}}
  else start(i,a.startsWith('overwrite'));return;
 }
 switch(a){
 case 'new':case 'continue':slots(a);return;
 case 'menu':screen='menu';officeVisit=false;hudHidden=false;break;
 case 'wake':intro=intro==='entering'?'awakening':'';break;
 case 'skip-intro':intro='';break;
 case 'chair':focusOffice('chair',()=>modal('The chair','<p>Someone was here before me.</p>'));return;
 case 'open-letter':intro='';focusOffice('open-letter',()=>{modal('On your desk','<div class="handwritten">'+letter+'</div>'+button('Review the reports','report','primary'));dialog.classList.add('letter-dialog')});return;
 case 'office-map':focusOffice('office-map',()=>modal('The window','<p>Beyond the glass, the river is already moving.</p>'));return;
 case 'office-journal':focusOffice('office-journal',()=>modal('Desk journal','<p>N. left the journal for the next administrator.</p>'+button('Open archive','archive')));return;
 case 'credits':modal('Credits','<p>The campaign and characters are fictional. The game uses historical satellite imagery with illustrative environmental overlays.</p><p><a href="assets/CREDITS.md">Art and image credits</a> · <a href="SOURCES.md">Historical sources</a> · <a href="docs/METHODOLOGY.md">Model notes</a></p>');return;
 case 'visit-office':officeVisit=true;intro='';break;
 case 'return-world':officeVisit=false;break;
 case 'atlas':setAtlas(true);return;
 case 'layers':rawImagery=!rawImagery;world.classList.toggle('raw',rawImagery);updateWorldStatus();return;
 case 'zoom-out':zoomAt(.8);return;
 case 'zoom-in':zoomAt(1.25);return;
 case 'tilt':if(atlasMode)setAtlas(false);camera.tilt=camera.tilt?0:15;cameraUpdate();return;
 case 'reset-camera':resetCamera();return;
 case 'hide-hud':case 'restore-hud':toggleHud();return;
 case 'inspect0':case 'inspect1':case 'inspect2':{
  activeRegion=+a.at(-1);focusWetland(activeRegion);
  const panel=app.querySelector('.region-panel');
  panel.outerHTML=regionPanel();
  app.querySelector('.region-panel details').open=true;
  app.querySelector('.region-panel [data-action="'+a+'"]').focus({preventScroll:true});
  syncWorld(true,run.resources);return;}

 case 'settings':modal('Settings',`<label><input data-setting="motion" type="checkbox" ${settings.motion?'checked':''}> Reduce motion</label><label><input data-setting="sound" type="checkbox" ${settings.sound?'checked':''}> Sound effects</label><label>Effects volume <input data-setting="volume" type="range" min="0" max="100" value="${settings.volume}"></label><label>Dialogue speed <select data-setting="text"><option value="standard" ${settings.text==="standard"?"selected":""}>Standard</option><option value="instant" ${settings.text==="instant"?"selected":""}>Instant</option></select></label><label><input data-setting="tilt" type="checkbox" ${settings.tilt?"checked":""}> Tilt map by default</label>${button("Reset camera","reset-camera")}`);return;
 case 'letter':modal('Fictional letter',letter);return;
 case 'map':modal('Wetland map',map());return;
 case 'region0':case 'region1':case 'region2':modal('Schematic region',['River channels and seasonal reed beds.','Open water beside settlements.','Shallow pools and reed habitat.'][+a.at(-1)]+'<p>Indices describe the whole fictional region.</p>'+stats(run.resources)+button('Back to map','map'));return;
 case 'archive':{
  const unlocked=run?.history.length===8||read('unlocked',false);
  modal('Archive',`<p>N. is the fictional former administrator. The office records are invented for the campaign.</p><p>${unlocked?'The historical record is available below.':'The historical record opens at the end of any campaign.'}</p>${unlocked?evidence+map(true)+historical:''}${button('Restoration laboratory','lab')}`);return;}
 case 'runs':{
  const list=read('runs',[]);
  const valid=Array.isArray(list)?list.filter(h=>Array.isArray(h)&&h.length===8&&h.every(e=>e&&Number.isInteger(e.choice)&&e.choice>=0&&e.choice<3&&bounded(e.after))):[];
  modal('Past campaigns',valid.map((h,i)=>'<details><summary>Campaign '+(i+1)+' · '+h.at(-1).after.map((n,j)=>names[j]+' '+n).join(' / ')+'</summary><ol>'+h.map((e,j)=>'<li>'+campaign[j].choices[e.choice].label+'</li>').join('')+'</ol></details>').join('')||'<p>Finish a campaign to add it here.</p>');return;}
 case 'journal':{
  const i=Math.min(7,Math.max(0,run.history.length-(run.phase==='effect'?1:0)));
  modal('Investigation board',`<p>Optional fictional records</p><p>${button('Inspect '+clues[i],'clue'+i)}</p>${['Geography','Livelihoods','Water'].map((topic,j)=>`<section class="board-note"><h3>${topic}</h3><p>${run.clues.filter(n=>[0,2,1,2,1,2,0,1][n]===j).map(n=>button(clues[n],'clue'+n)).join(' ')||'No discoveries yet.'}</p></section>`).join('')}${run.clues.length>=3?'<details><summary>Bonus letter from N.</summary><p>Keep a record of the choices you could not afford. The next person will need to understand those too.</p></details>':''}<ol>${run.history.map((h,i)=>'<li>'+campaign[i].choices[h.choice].label+'</li>').join('')}</ol>`);return;}
 case 'report':if(dialog.open)dialog.close();if(run.phase==='letter'){run.phase='report';intro='';officeVisit=false;mapEntry=true;resetCamera();if(!motionOff())painted.tilt=0;save()}break;
 case 'confirm':{
  if(run.phase!=='report'||selected<0)return;
  const i=run.history.length,t=campaign[i],before=run.resources,after=project(before,t,t.choices[selected],run.history,run.rules??1);if(!after)return;
  run.history.push({turnId:t.id,choiceId:t.choices[selected].id,choice:selected,before,after,actualDelta:after.map((n,i)=>n-before[i])});run.resources=after;run.phase='effect';selected=-1;save();render();commitFeedback(before,after);return;}
 case 'next':
  if(run.phase!=='effect')return;
  run.phase=run.history.length===8?'reveal':'report';
  if(run.phase==='reveal'){write('unlocked',true);const old=read('runs',[]);write('runs',[run.history,...(Array.isArray(old)?old:[])].slice(0,10))}
  save();break;
 case 'outcome':run.phase='outcome';save();break;
 case 'replay':slots('new');return;
 case 'lab':labFrom=screen;screen='lab';if(dialog.open)dialog.close();break;
 case 'lab-back':screen=labFrom;break;
 case 'compare':compare={rows:scenario(inputs,coefficients,labInitial),inputs:inputs.slice(),coefficients:coefficients.slice()};break;
 case 'lab-campaign':labInitial=[run.resources[0],run.resources[2],run.resources[3]];compare=null;break;
 case 'reset':labInitial=[60,60,60];compare=null;inputs=[45,40,50,30];coefficients=[.18,.12,.10,.12,.06,.04];break;
 case 'preset0':case 'preset1':case 'preset2':inputs=presets[+a.at(-1)].slice();break;
 case 'calculate':break;
 case 'csv':{
  const open=advanced();render(false);document.querySelector('#advanced').open=open;app.querySelector('[data-action="csv"]').focus();
  const sets=[{rows:scenario(inputs,coefficients,labInitial),inputs,coefficients},...(compare?[compare]:[])];
  const csv='scenario,step,water_index,biodiversity_index,wellbeing_index,inflow_index,evaporation_index,demand_index,restoration_index,water_inflow_coefficient,water_evaporation_coefficient,water_demand_coefficient,habitat_water_coefficient,habitat_restoration_coefficient,wellbeing_water_coefficient,wellbeing_restoration_coefficient\n'+sets.flatMap((s,j)=>s.rows.map((row,i)=>[j?'pinned':'current',i,...row,...s.inputs,...s.coefficients.slice(0,5),.10,s.coefficients[5]].join(','))).join('\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const link=document.createElement('a');link.href=url;link.download='restoration-scenarios.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}
 default:if(/^clue[0-7]$/.test(a)){const n=+a.at(-1);if(!run.clues.includes(n)){run.clues.push(n);save()}modal(clues[n],'<p>Fictional record. '+notes[n]+'</p>'+button('Back to journal','journal'));return}return;
 }
 const open=advanced();render();if(open&&advanced()===false&&document.querySelector('#advanced'))document.querySelector('#advanced').open=true;
});
render(false);
