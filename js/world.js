const worldRegions=[
 {name:'North wetland',x:404,y:246,detail:'A broad wetland with shallow open pools and seasonal reed beds.'},
 {name:'Central wetland',x:252,y:405,detail:'Interconnected channels cross the central reed beds.'},
 {name:'Southern wetland',x:483,y:530,detail:'Open water and low banks connect the southern channels.'}
];
const worldAsset='assets/marshes-1972.png';
const preloadWorld=new Image();
preloadWorld.src=worldAsset;
const world=document.createElement('section');
world.id='world-viewport';
world.hidden=true;
world.setAttribute('aria-label','Historical satellite world');
world.innerHTML='<div id="world-plane"><img alt="False-colour historical satellite raster" draggable="false"><svg class="wet-overlay" viewBox="0 0 1000 966" aria-hidden="true"><path class="water" d="M106 464L153 501 217 516 247 544 359 542 401 567 370 589 279 575 243 561 184 550 108 525 71 532ZM427 481L474 494 525 537 481 548 453 530ZM539 569L589 570 638 620 609 654 555 631 526 610Z"/><path class="reeds" d="M146 307L202 288 259 317 291 364 293 433 254 482 173 472 145 416ZM361 197L421 164 463 179 474 223 450 287 437 344 393 406 362 382 360 310Z"/><path class="ripples" stroke-dasharray="6 9" d="M126 509L222 539 270 559 365 560M443 505L492 528M551 592L603 615"/></svg><div class="world-markers"></div></div>';
const plane=world.firstElementChild;
const atlas=document.createElement('img');
atlas.className='atlas-image';
atlas.alt='Regional geographical context from the August 2004 MODIS composite';
atlas.src='assets/country-2004.jpg';
atlas.draggable=false;
const atlasPlate=document.createElement('div');
atlasPlate.className='atlas-plane';
const boundary=new Image();
boundary.alt='Country boundary';boundary.src='assets/country-outline.svg';
atlasPlate.append(atlas,boundary);world.prepend(atlasPlate);
const locator=document.createElement('button');
locator.className='atlas-locator';locator.dataset.action='reset-camera';
locator.textContent='Explore wetlands ↗';locator.setAttribute('aria-label','Open historical wetlands detail');
atlasPlate.append(locator);
let atlasMode=false, rawImagery=false;
const image=plane.querySelector('img');
image.src=worldAsset;
image.addEventListener('error',()=>{if(!image.src.endsWith('marshes-2007.jpg')){image.src='assets/marshes-2007.jpg';world.classList.add('fallback');updateWorldStatus()}});
plane.querySelector('.world-markers').innerHTML=worldRegions.map((r,i)=>'<button class="world-pin" data-action="inspect'+i+'" style="left:'+r.x/10+'%;top:'+r.y/9.66+'%" aria-label="Inspect '+r.name+'">'+String(i+1).padStart(2,'0')+'</button>').join('');
document.body.prepend(world);
const worldCredit=document.createElement('div');
worldCredit.id='world-credit';
worldCredit.hidden=true;
worldCredit.innerHTML='<span id="raster-credit"></span><button data-action="restore-hud" hidden>Restore interface</button>';
document.body.append(worldCredit);
let camera={x:0,y:0,zoom:1,tilt:15};
let painted={...camera}, frame=0, activeRegion=0, hudHidden=false, hudFocus=null;
let previousResources=null;
const pointers=new Map();
let distance=0, dragged=false;
const motionOff=()=>document.body.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
function setAtlas(enabled){
 atlasMode=enabled;
 world.classList.toggle('atlas',enabled);
 document.body.classList.toggle('atlas-open',enabled);
 camera={x:0,y:0,zoom:1,tilt:enabled?0:settings.tilt?15:0};
 painted={...camera};
 cameraUpdate();updateWorldStatus();applyHud();
}
function focusWetland(index){
 if(atlasMode)setAtlas(false);
 camera.zoom=2.3;
 const r=worldRegions[index], scale=scaleAt(camera);
 camera.x=(500-r.x)*scale;
 camera.y=(483-r.y)*scale*Math.cos(camera.tilt*Math.PI/180);
 cameraUpdate();
}
function atlasScale(){return Math.min(innerWidth/850,innerHeight/740)}
function scaleAt(c){return Math.max(innerWidth/1000,innerHeight/(966*Math.cos(c.tilt*Math.PI/180)))*c.zoom*1.02}
function constrain(c){
 if(atlasMode){
  const scale=atlasScale()*c.zoom;
  for(const [axis,size,view] of [['x',1344,innerWidth],['y',960,innerHeight]]){
   const limit=Math.max(0,(size*scale-view)/2);c[axis]=Math.max(-limit,Math.min(limit,c[axis]));
  }
  return;
 }
 const scale=scaleAt(c), w=Math.max(0,(1000*scale-innerWidth)/2),h=Math.max(0,(966*scale*Math.cos(c.tilt*Math.PI/180)-innerHeight)/2);
 c.x=Math.max(-w,Math.min(w,c.x));c.y=Math.max(-h,Math.min(h,c.y));
}
function cameraPaint(){
 constrain(painted);
 if(atlasMode){atlasPlate.style.transform='translate(-50%,-50%) translate('+painted.x+'px,'+painted.y+'px) scale('+atlasScale()*painted.zoom+')';return}
 plane.style.transform='translate(-50%, -50%) translate('+painted.x+'px,'+painted.y+'px) scale('+scaleAt(painted)+') rotateX('+painted.tilt+'deg)';
}
function cameraUpdate(){
 constrain(camera);
 if(motionOff()||world.hidden){cancelAnimationFrame(frame);frame=0;painted={...camera};cameraPaint();return}
 if(frame)return;
 let last=performance.now();
 const tick=now=>{
  const a=1-Math.exp(-Math.min(50,now-last)/44);last=now;
  let moving=false;
  for(const key of ['x','y','zoom','tilt']){
   const d=camera[key]-painted[key];
   if(Math.abs(d)>.002){painted[key]+=d*a;moving=true}else painted[key]=camera[key];
  }
  cameraPaint();frame=moving?requestAnimationFrame(tick):0;
 };
 frame=requestAnimationFrame(tick);
}
function resetCamera(){setAtlas(false);camera={x:0,y:0,zoom:1,tilt:settings.tilt?15:0};cameraUpdate()}
function zoomAt(amount,x=innerWidth/2,y=innerHeight/2){
 if(!atlasMode&&camera.zoom*amount<.99){setAtlas(true);return}
 if(atlasMode&&camera.zoom*amount>2){setAtlas(false);return}
 const zoom=Math.max(1,Math.min(4,camera.zoom*amount)), factor=zoom/camera.zoom;
 camera.x=x-innerWidth/2-(x-innerWidth/2-camera.x)*factor;
 camera.y=y-innerHeight/2-(y-innerHeight/2-camera.y)*factor;
 camera.zoom=zoom;cameraUpdate();
}
world.addEventListener('wheel',e=>{e.preventDefault();const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;zoomAt(Math.exp(-e.deltaY*unit*.0015),e.clientX,e.clientY)},{passive:false});
world.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY});
 if(pointers.size===1){dragged=false;distance=0}else if(pointers.size===2){const [a,b]=pointers.values();distance=Math.hypot(a.x-b.x,a.y-b.y);dragged=true;}
});
world.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(pointers.size===1&&!dragged&&Math.hypot(p.x-p.ox,p.y-p.oy)<5)return;
 dragged=true;
 if(!world.hasPointerCapture(e.pointerId))world.setPointerCapture(e.pointerId);
 if(pointers.size===2){const [a,b]=pointers.values(),next=Math.hypot(a.x-b.x,a.y-b.y);if(distance>0)zoomAt(next/distance,(a.x+b.x)/2,(a.y+b.y)/2);distance=next}
 else {camera.x+=dx;camera.y+=dy;cameraUpdate()}
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,e=>{pointers.delete(e.pointerId);distance=0});
world.addEventListener('click',e=>{if(dragged&&e.detail){e.stopPropagation();e.preventDefault();dragged=false}},true);
window.addEventListener('resize',cameraUpdate);
function commitFeedback(before,after){
 if(motionOff())return;
 const pin=world.querySelectorAll('.world-pin')[activeRegion];
 pin.animate([{outlineOffset:'2px'},{outlineOffset:'10px'},{outlineOffset:'2px'}],{duration:800});
 document.querySelectorAll('#hud .readout').forEach((el,i)=>{
  const diff=after[i]-before[i];if(!diff)return;
  const flag=document.createElement('b');flag.className='index-change';
  flag.textContent=(diff>0?'+':'')+diff;el.append(flag);
  flag.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-14px)'}],{duration:950}).finished.then(()=>flag.remove());
 });
}
function updateWorldStatus(){
 document.querySelector('#raster-credit').textContent=atlasMode?'Geographical context · NASA MODIS · August 2004':(world.classList.contains('fallback')?'Historical imagery · NASA Earth Observatory':'Historical imagery · USGS EROS / Landsat 1')+(rawImagery?' · original image':' · illustrative habitat');
}
// Each patch grows around its own centre, keeping disconnected marshes in place.
const svg=plane.querySelector('.wet-overlay');
const ns=svg.namespaceURI;
svg.insertAdjacentHTML('afterbegin','<defs><pattern id="reed-hatch" width="9" height="8" patternUnits="userSpaceOnUse"><rect width="9" height="8" fill="#819460" fill-opacity=".3"/><path d="M2 6l1-4m0 4 2-3m2 4 1-2" fill="none" stroke="#c1c88b" stroke-width=".85"/></pattern><pattern id="pool-lines" width="20" height="12" patternUnits="userSpaceOnUse"><rect width="20" height="12" fill="#558d91" fill-opacity=".55"/><path d="M1 8q3-2 7-1m6-5h3" stroke="#c4d9ca" fill="none" stroke-opacity=".55"/></pattern></defs>');
function shoreline(outline){
 const n=outline.match(/-?\d+(?:\.\d+)?/g).map(Number),pts=[];
 for(let i=0;i<n.length;i+=2){
  const x=n[i],y=n[i+1],dx=n[(i+2)%n.length]-x,dy=n[(i+3)%n.length]-y;
  const steps=Math.ceil(Math.hypot(dx,dy)/6);
  for(let k=0;k<steps;k++){
   const f=k/steps,offset=Math.sin(x*.71+y*.33+k*2.4)*.04;
   pts.push([x+dx*f-dy*offset,y+dy*f+dx*offset]);
  }
 }
 const mid=(a,b)=>a.map((v,i)=>((v+b[i])/2).toFixed(1)).join(' ');
 return 'M'+mid(pts.at(-1),pts[0])+pts.map((a,i)=>'Q'+a.map(v=>v.toFixed(1)).join(' ')+' '+mid(a,pts[(i+1)%pts.length])).join('')+'Z';
}
for(const layer of ['water','reeds']){
 const old=svg.querySelector('.'+layer);
 for(const outline of old.getAttribute('d').match(/M[^M]+/g)){
  const patch=document.createElementNS(ns,'path');
  patch.setAttribute('class',layer+' patch');
  patch.setAttribute('d',shoreline(outline));
  svg.insertBefore(patch,old);
 }
 old.remove();
}
svg.insertAdjacentHTML('beforeend','<g class="settlement" fill="#dcc99c" stroke="#504633" stroke-width="1">'+[0,1,2,3,4,5].map((n)=>'<path transform="translate('+(475+n*5)+' '+(522+Math.sin(n)*5)+')" d="M-3 0q1-5 5-4l2 4z"/>').join('')+'</g><g class="marsh-birds" fill="none" stroke="#f2ebcd" stroke-width="1.5"><path d="M385 268q4-2 6 2q1-4 5-5m2 10q4-2 6 2q1-4 5-5"/></g>');
function drawHabitat(values){
 [...svg.querySelectorAll('.settlement path')].forEach((house,i)=>house.style.display=i<Math.ceil(values[3]/17)?'':'none');
 svg.querySelector('.marsh-birds').style.display=values[2]>=45?'':'none';
 for(const [layer,index] of [['water',0],['reeds',2]]){
  const growth=.15+values[index]/100*1.14;
  for(const patch of svg.querySelectorAll('.'+layer))patch.style.transform='scale('+growth+')';
 }
}
function syncWorld(open,resources){
 world.hidden=!open;worldCredit.hidden=!open;
 document.body.classList.toggle('world-mode',open);
 if(!open){cancelAnimationFrame(frame);frame=0;pointers.clear();return}
 updateWorldStatus();
 if(!previousResources||resources.some((n,i)=>n!==previousResources[i])){
  previousResources=[...resources];drawHabitat(resources);
  plane.style.setProperty('--water-alpha',.12+.28*resources[0]/100);
  plane.style.setProperty('--reed-alpha',.06+.28*resources[2]/100);
  plane.style.setProperty('--community-alpha',.35+.6*resources[3]/100);
 }
 world.querySelectorAll('.world-pin').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===activeRegion)));
 cameraUpdate();applyHud();
}
function applyHud(){
 const hud=document.querySelector('#hud');if(!hud)return;
 hud.hidden=hudHidden;
 locator.hidden=hudHidden;
 plane.querySelector('.world-markers').hidden=hudHidden||world.classList.contains('fallback');
 worldCredit.querySelector('button').hidden=!hudHidden;
}
function toggleHud(){
 if(world.hidden)return;
 const focused=document.activeElement;
 if(!hudHidden)hudFocus=focused?.dataset.action;
 hudHidden=!hudHidden;applyHud();
 (hudHidden?worldCredit.querySelector('button'):document.querySelector('[data-action="'+(hudFocus||'hide-hud')+'"]')||document.querySelector('[data-action="hide-hud"]'))?.focus();
}
document.addEventListener('keydown',e=>{
 if(world.hidden||document.querySelector('dialog').open||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))return;
 if(e.key==='/'||(e.key==='Escape'&&hudHidden)){e.preventDefault();toggleHud();return}
 if(e.key==='+'||e.key==='='){zoomAt(1.25);e.preventDefault()}
 if(e.key==='-'){zoomAt(.8);e.preventDefault()}
 const pan={ArrowLeft:[65,0],ArrowRight:[-65,0],ArrowUp:[0,65],ArrowDown:[0,-65]}[e.key];
 if(pan&&!e.target.closest('.field-report')){camera.x+=pan[0];camera.y+=pan[1];cameraUpdate();e.preventDefault()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;pointers.clear()}else if(!world.hidden)cameraUpdate()});
