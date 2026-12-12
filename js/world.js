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
function scaleAt(c){return Math.max(innerWidth/1000,innerHeight/(966*Math.cos(c.tilt*Math.PI/180)))*c.zoom*1.02}
function constrain(c){
 const scale=scaleAt(c), w=Math.max(0,(1000*scale-innerWidth)/2),h=Math.max(0,(966*scale*Math.cos(c.tilt*Math.PI/180)-innerHeight)/2);
 c.x=Math.max(-w,Math.min(w,c.x));c.y=Math.max(-h,Math.min(h,c.y));
}
function cameraPaint(){
 constrain(painted);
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
function resetCamera(){camera={x:0,y:0,zoom:1,tilt:settings.tilt?15:0};cameraUpdate()}
function zoomAt(amount,x=innerWidth/2,y=innerHeight/2){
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
function updateWorldStatus(){
 document.querySelector('#raster-credit').textContent=(world.classList.contains('fallback')?'Historical imagery · NASA Earth Observatory':'Historical imagery · USGS EROS / Landsat 1')+' · simulated overlays';
}
function syncWorld(open,resources){
 world.hidden=!open;worldCredit.hidden=!open;
 document.body.classList.toggle('world-mode',open);
 if(!open){cancelAnimationFrame(frame);frame=0;pointers.clear();return}
 updateWorldStatus();
 if(!previousResources||resources.some((n,i)=>n!==previousResources[i])){
  previousResources=[...resources];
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
