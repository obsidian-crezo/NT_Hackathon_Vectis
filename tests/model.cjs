const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = (name) => fs.readFileSync(path.join(__dirname, '..', 'js', name), 'utf8');
const ctx = vm.createContext({ assert, console });
vm.runInContext(
  read('campaign.js') +
    '\n' +
    read('model.js') +
    `
const counts = {};
let rejected = 0;
for (let sequence=0; sequence<3**8; sequence++) {
  let code=sequence, current=initial, history=[];
  for (const turn of campaign) {
    assert(project(current,turn,turn.choices[2],history));
    const choice=code%3;
    code=Math.floor(code/3);
    const next=project(current,turn,turn.choices[choice],history);
    if (!next) { rejected++; break; }
    const action=balance[turn.id-1][choice];
    const seasonal=revisedSeasons[(turn.id-1)%4];
    const carry=delayed(turn,history).delta;
    assert.deepEqual(next,current.map((n,i)=>clamp(n+action[i]+seasonal[i]+carry[i])));
    assert(next.every(n=>Number.isFinite(n)&&n>=0&&n<=100));
    history.push({choice});
    current=next;
  }
  if(history.length===8){const name=ending(current);counts[name]=(counts[name]||0)+1;}
}
assert.equal(Object.keys(counts).length,3);
assert.equal(Object.values(counts).reduce((a,b)=>a+b,0)+rejected,6561);
assert.deepEqual(project(initial,campaign[0],campaign[0].choices[0],[],1),[74,58,70,71]);
assert.notDeepEqual(project(initial,campaign[2],campaign[2].choices[0],[{choice:0}]),project(initial,campaign[2],campaign[2].choices[0],[{choice:2}]));
for(let mask=0;mask<16;mask++){
  const input=Array.from({length:4},(_,i)=>100*((mask>>i)&1));
  const rows=scenario(input);
  assert.deepEqual(rows,scenario(input));
  assert(rows.flat().every(n=>Number.isFinite(n)&&n>=0&&n<=100));
}
console.log({counts,rejected,labExtremeCases:16});
`,
  ctx,
);

vm.runInContext(
  `
const tally={};let impossible=0;
for(let n=0;n<6561;n++){
 let v=initial,h=[],code=n;
 for(const t of campaign){
  const i=code%3;code=Math.floor(code/3);
  assert(project(v,t,t.choices[2],h,3));
  const next=project(v,t,t.choices[i],h,3);
  if(!next){impossible++;break}
  assert.deepEqual(next,project(v,t,t.choices[i],h,3));
  assert(next.every(x=>x>=0&&x<=100));
  h.push({choice:i});v=next;
 }
 if(h.length===8){const e=ending(v,3);tally[e]=(tally[e]||0)+1}
}
console.log({v5:tally,impossible});
assert.equal(Object.values(tally).reduce((a,b)=>a+b)+impossible,6561);
assert(Object.keys(tally).length===3);
`,
  ctx,
);
