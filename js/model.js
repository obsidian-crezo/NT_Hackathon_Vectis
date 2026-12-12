const clamp = value => Math.max(0, Math.min(100, value));
const initial = [62,70,65,66];
const seasons = {Spring:[4,0,2,0], Summer:[-8,0,-3,-2], Autumn:[-2,3,0,0], Winter:[3,4,0,1]};
function project(before, turn, choice) {
  if (before[1]+choice.delta[1]<0) return null;
  return before.map((value,i)=>clamp(value+seasons[turn.season][i]+choice.delta[i]));
}
function scenario([inflow,evaporation,demand,effort], [a,b,c,d,e,f]=[.18,.12,.10,.12,.06,.04]) {
  const rows=[[60,60,60]];
  for(let i=0;i<8;i++) {
    const [w,h,q]=rows.at(-1);
    const water=clamp(w+a*inflow-b*evaporation-c*demand);
    rows.push([water,clamp(h+d*(water-h)+e*effort),clamp(q+.10*(water-q)+f*effort)]);
  }
  return rows;
}
