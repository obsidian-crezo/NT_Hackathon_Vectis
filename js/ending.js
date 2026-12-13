// The film uses elapsed seconds for camera, dissolves, type and dust.
const filmCues=[
 [0,'The final season'],
 [3,'This place was never imaginary.'],
 [7,'Mesopotamian Marshes','Southern Iraq'],
 [11,'In the 1990s, Saddam Hussein’s government deliberately drained large areas of the marshes.'],
 [16,'Communities were displaced. Habitats were devastated.','Reflooding followed after 2003.'],
 [20,'The headlines ended.','The consequences didn’t.']
];
const plates=[
 ['1972.png','1–2 August 1972 · Landsat 1 MSS · USGS EROS'],
 ['2002.jpg','5 February 2002 · NASA Earth Observatory · Simmon & Allen'],
 ['2007.jpg','8 February 2007 · NASA Earth Observatory · Simmon & Allen']
];
let filmAssets,filmActive=false;
function prepareFilm(){
 if(filmAssets)return;
 const images=plates.map(([file])=>{
  const img=new Image();
  img.alt='';img.src='assets/marshes-'+file;
  img.onerror=()=>img.hidden=true;
  return img;
 });
 filmAssets={images,tracks:['speech','score'].map(id=>new Audio('assets/voices/ending-'+id+'.mp3'))};
}
// Rasterise the local serif at a fixed pixel grid. Keep equivalent text in the heading.
function engravedLine(line){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const font='700 27px Cinzel, serif';
 ctx.font=font;
 canvas.width=Math.ceil(ctx.measureText(line.toUpperCase()).width)+6;canvas.height=36;
 ctx.font=font;ctx.fillStyle='#f6e8c9';ctx.fillText(line.toUpperCase(),3,28);
 canvas.setAttribute('aria-hidden','true');
 return canvas;
}
function playFinalFilm(){
 if(filmActive)return;
 prepareFilm();stopSpeaker();actionAudio?.pause();filmActive=true;syncMusic();
 const {images,tracks}=filmAssets;
 const root=document.createElement('div');
 root.className='last-film';
 root.setAttribute('role','dialog');root.setAttribute('aria-label','The final season');
 root.innerHTML=`<div class="frames"></div><div class="film-shade"></div>
 <canvas class="dust" aria-hidden="true"></canvas>
 <div class="film-title"><small></small><h2 aria-live="polite"></h2></div>
 <aside hidden><h3>Transcript</h3>${filmCues.map(([s,...lines])=>`<p><b>00:${String(s).padStart(2,'0')}</b> ${lines.join(' ')}</p>`).join('')}</aside>
 <footer><div class="plate-note"></div><div class="film-track"><i></i></div>
 <div class="film-controls">${['Pause','Replay','Transcript','Mute','Reduce motion','Skip','Continue'].map((l,i)=>`<button data-film="${i}">${l}</button>`).join('')}</div></footer>`;
 const find=s=>root.querySelector(s);
 find('.frames').append(...images);
 const [pause,replay,script,mute,reduce,skip,next]=root.querySelectorAll('button');
 const hud=app.querySelector('#hud'), transcript=find('aside'),title=find('h2');
 const dust=find('canvas'),ctx=dust.getContext('2d');
 dust.width=480;dust.height=270;
 if(!hud)root.classList.add('film-replay');
 root.addEventListener('keydown',event=>event.stopPropagation());
 document.body.append(root);app.inert=true;world.inert=true;
 let t=0,start=performance.now(),paused=false,still=motionOff(),muted=!settings.sound,frame,cue=-1;
 function audio(){
  tracks.forEach((track,i)=>{
   track.volume=settings.volume/100*(i?.64:1);
   if(paused||t>=25||muted||!settings.volume||!(i?settings.music:settings.voices)){track.pause();return}
   track.currentTime=t;track.play().catch(()=>{});
  });
 }
 function paint(){
  const index=filmCues.findLastIndex(([s])=>s<=t);
  const [at,...lines]=filmCues[index],age=t-at;
  const p=t<3?-1:t<11?0:t<16?1:2;
  const ramp=x=>Math.max(0,Math.min(1,x/.65));
  if(index!==cue){
   cue=index;
   find('small').textContent=['VIII','The landscape','The landscape','State drainage','Partial recovery','After the Headlines'][index];
   title.className=[0,2,5].includes(index)?'engraved':'';
   title.setAttribute('aria-label',lines.join(' '));
   title.replaceChildren(...lines.map(line=>{
    const span=document.createElement('span');
    if(title.className)span.append(engravedLine(line));else span.textContent=line;
    return span;
   }));
  }
  const end=filmCues[index+1]?.[0]??27;
  Array.from(title.children).forEach((span,i)=>{
   span.style.opacity=still?1:Math.min(ramp(age-i*.29),ramp(end-t));
  });
  const note=p<0?'Campaign simulation · August 2004 base · NASA GIBS':plates[p][1]+(images[p].complete&&!images[p].naturalWidth?' · Image unavailable':'');
  if(find('.plate-note').textContent!==note)find('.plate-note').textContent=note;
  const edge=Math.min(t-3,Math.abs(11-t),Math.abs(16-t));
  find('.frames').style.opacity=t<3?0:still?1:ramp(edge);
  images.forEach((img,j)=>{
   img.style.display=j===p?'block':'none';
   if(j===p)img.style.transform=still?'none':'scale('+(1.02+.07*(t-[3,11,16][p])/[8,5,9][p])+')';
  });
  if(hud){hud.style.opacity=still?0:1-ramp(t);hud.style.transform=still?'none':'scale('+(1-.055*ramp(t))+')'}
  find('.film-shade').style.backgroundColor='rgba(9,17,13,'+(p<0?.38+.56*ramp(t-2.32):.24+.46*(1-(still?1:ramp(edge)))+.38*ramp(t-20))+')';
  ctx.clearRect(0,0,480,270);
  if(!still){
   ctx.fillStyle='#e1c59275';
   for(let j=1;j<65;j++)ctx.fillRect(Math.floor((j*113+t*1.3)%480),Math.floor((j*197-t*(1+j%4)+270)%270),1,1);
   if(edge>=0&&edge<.65){
    ctx.fillStyle='#141a16';
    for(let y=0;y<270;y+=5)for(let x=0;x<480;x+=5)
     if((Math.sin(x*43+y*37)*.5+.5)>ramp(edge))ctx.fillRect(x,y,5,5);
   }
  }
  find('.film-track i').style.width=t*4+'%';
  pause.textContent=paused?'Resume':'Pause';mute.textContent=muted?'Unmute':'Mute';
  reduce.textContent=still?'Enable motion':'Reduce motion';
  next.hidden=t<25;skip.hidden=pause.hidden=!next.hidden;
 }
 function tick(now){
  t=Math.min(25,Math.max(0,(now-start)/1000));paint();
  if(t<25)frame=requestAnimationFrame(tick);
  else{audio();if(transcript.hidden)next.focus()}
 }
 function setTime(seconds,hold){
  cancelAnimationFrame(frame);paused=hold;t=seconds;start=performance.now()-t*1000;paint();audio();
  if(!hold&&t<25)frame=requestAnimationFrame(tick);
 }
 function closeScript(){
  transcript.hidden=true;find('.film-title').hidden=false;script.textContent='Transcript';
 }
 pause.onclick=()=>{closeScript();setTime(t,!paused)};
 skip.onclick=()=>{closeScript();setTime(25,true);next.focus()};
 replay.onclick=()=>{closeScript();setTime(0,false);pause.focus()};
 script.onclick=()=>{
  transcript.hidden=!transcript.hidden;find('.film-title').hidden=!transcript.hidden;
  script.textContent=transcript.hidden?'Transcript':'Close transcript';
  if(!transcript.hidden){setTime(t,true);transcript.tabIndex=0;transcript.focus()}
 };
 mute.onclick=()=>{muted=!muted;audio();paint()};
 reduce.onclick=()=>{still=!still;paint()};
 const hide=()=>{if(document.hidden)setTime(t,true)};
 document.addEventListener('visibilitychange',hide);
 next.onclick=()=>{
  cancelAnimationFrame(frame);tracks.forEach(a=>a.pause());
  document.removeEventListener('visibilitychange',hide);
  root.remove();app.inert=world.inert=false;filmActive=false;
  run.filmSeen=true;save();render();window.scrollTo(0,0);
 };
 setTime(0,false);pause.focus({preventScroll:true});
}

const historyLinks=[
 'https://eros.usgs.gov/earthshots/mesopotamian-marshes-iraq',
 'https://science.nasa.gov/earth/earth-observatory/reclaiming-mesopotamias-marshes-38409/',
 'https://iraq.un.org/en/308406-mesopotamian-marshes-world-heritage-brink',
 'https://whc.unesco.org/en/decisions/8575/'
];
const archiveEvents=[
 ['1972','Landsat recorded an extensive wetland across the Hammar, Central and Hawizeh marshes.',0],
 ['1990s','Saddam Hussein’s government drained wetlands in part to punish the Marsh Arabs for rebellion. Displacement broke ties between families and their fishing grounds.',1],
 ['2002','NASA’s February image shows the marshes near their driest extent.',1],
 ['After 2003','Residents breached banks to bring water back. Reopening channels was only a beginning.',1],
 ['2007','Satellite imagery showed water returning to parts of the marshes. A photograph cannot tell us which families could return.',1],
 ['2024–26','Unreliable flows still threaten habitat. Fishers and buffalo herders face shortages of fresh water.',2]
];
function parallelRecord(state){
 const {history}=state;
 const orders=history.map(({choice,after},i)=>{
  const before=i?history[i-1].after:initial;
  return `<details class="order-entry" ${i===0?'open':''}><summary><b>0${i+1}</b> ${campaign[i].choices[choice].label}</summary>
   <small>Year ${campaign[i].year} · ${campaign[i].season} · Including seasonal effects</small>
   <table><thead><tr><th>Index</th><th>Before</th><th>After</th><th>Change</th></tr></thead><tbody>${after.map((v,k)=>`<tr><th>${k===2?'Habitat':names[k]}</th><td>${before[k]}</td><td>${v}</td><td>${sign(v-before[k])}</td></tr>`).join('')}</tbody></table></details>`;
 }).join('');
 const events=archiveEvents.map(([date,fact,source],i)=>`<li><b>${date}</b> ${fact} <a href="${historyLinks[source]}">${['USGS','NASA','UN Iraq'][source]}</a>${i===5?` · <a href="${historyLinks[3]}">UNESCO</a>`:''}</li>`).join('');
 return `<section id="parallel">
 <div class="lenses" aria-label="Comparison theme">${['Water & habitat','Communities & livelihoods','Recovery'].map((label,i)=>`<button data-lens="${i}" aria-pressed="${!i}">${label}</button>`).join('')}</div>
 <div class="parallel-grid">
 <section><small>01 / Fictional</small><h3>Your campaign</h3><p id="policy" aria-live="polite"></p>${orders}</section>
 <section><small>02 / Documented</small><h3>Historical record</h3><p id="contrast"></p><div class="archive-strip">${plates.map(([file,credit],i)=>`<a href="${i?'#record':'#place'}" aria-label="${credit}"><img src="assets/marshes-${file}" alt=""><span>${file.slice(0,4)} · ${i?'NASA':'USGS'}</span></a>`).join('')}</div><ol>${events}</ol></section></div>
 <p>Seasons do not correspond to historical years. Campaign indices are illustrative, not measured historical conditions or real-world predictions.</p></section>`;
}
function bindRecord(){
 const {history,rules}=run;
 const {metrics}=campaignLedger(history,rules);
 const works=history.filter((h,i)=>h.choice===worksChoice[i]).length;
 const deferred=history.filter(h=>h.choice===2).length;
 const gap=i=>metrics[i].gap<0?Math.abs(metrics[i].gap)+' below the benchmark':metrics[i].gap===0?'at the benchmark':metrics[i].gap+' above the benchmark';
 const lenses=[
  [`You funded ${works} restoration ${works===1?'order':'orders'}. Water ${sign(metrics[0].change)}, habitat ${sign(metrics[2].change)}. Habitat ended ${gap(2)}.`,
   'Your job was to restore water. The government used canals and earth banks to divert it away from the marshes.',[0,1,2]],
  [`You chose community support or monitoring ${8-works-deferred} ${8-works-deferred===1?'time':'times'}. Wellbeing changed by ${sign(metrics[3].change)} points and ended ${gap(3)}.`,
   'In the marshes, losing water meant losing boat routes, fishing grounds and homes. No wellbeing score can measure that displacement.',[1,5]],
  [`You deferred ${deferred} ${deferred===1?'order':'orders'}. ${rules===3?'Repairs still due: '+backlog(history)+'.':'This save predates repair tracking.'} Budget remaining: ${metrics[1].value}. Water ended ${gap(0)}.`,
   'Reflooding took local action. Keeping water in the marshes still requires sustained flows and care across borders.',[3,4,5]]
 ];
 const tabs=app.querySelectorAll('[data-lens]');
 function select(i){
  const [policy,contrast,focus]=lenses[i];
  app.querySelector('#policy').textContent=policy;
  app.querySelector('#contrast').textContent=contrast;
  tabs.forEach((tab,j)=>tab.setAttribute('aria-pressed',i===j));
  app.querySelectorAll('#parallel li').forEach((item,j)=>item.classList.toggle('lit',focus.includes(j)));
 }
 tabs.forEach((tab,i)=>tab.onclick=()=>select(i));select(0);
}
function closingWords(title){
 const line={'A foundation for recovery':'Hassan · “The boat made it home. Tomorrow we take the same route again.”','A fragile recovery':'Mariam · “Keep the names on that list. Some families are still waiting.”','Unfinished work':'Omar · “Leave the map here. The next crew needs to know where we stopped.”'}[title];
 return `<footer class="epilogue">
  <div class="closing-frame">
   <strong>After the Headlines</strong>
   <h3><span>History has already happened.</span><span>Recovery is still being written.</span></h3>
   <p>Public attention moved on. The consequences remained.</p>
   <small>8 February 2007 · NASA Earth Observatory · Simmon & Allen</small>
  </div>
  <blockquote>${line}</blockquote>
  <div class="closing-links"><a href="classroom.html">Learning resources</a>${button('Explore history','archive')}</div>
  <small>Campaign scores are fictional, not measurements or forecasts.</small>
 </footer>`;
}
