// Ash fronts: 3 moving walls of volcanic ash. They close airfields, heat the
// engine and cut visibility — divert around them or push through and pay.
export function createAshFronts(seed=1){
  return [
    { name:'Front A · Rakata', x:2850, z:4900, r:1350, vx:-14, vz:-6, density:0.85 },
    { name:'Front B · Sebesi', x:-3450, z:3900, r:1550, vx:10, vz:-9, density:0.7 },
    { name:'Front C · Caldera', x:3300, z:6900, r:2000, vx:-8, vz:-12, density:0.95 },
  ].map((f,i)=>({...f, x:f.x+((seed*(i+3)*137)%400-200)}));
}
export function ashFrontAdvance(fronts, dt){
  for(const f of fronts){ f.x+=f.vx*dt; f.z+=f.vz*dt; if(f.z<-800){f.z=7600; f.x*=-0.6;} }
  return fronts;
}
export function ashDensityAt(fronts, x, z){
  let d=0;
  for(const f of fronts){ const dist=Math.hypot(x-f.x,z-f.z); if(dist<f.r) d=Math.max(d, f.density*(1-dist/f.r*0.55)); }
  return Math.min(1,d);
}
export function fieldClosedByAsh(fronts, field){ return ashDensityAt(fronts, field.x, field.z) > 0.45; }
export function ashCountdown(fronts, field){
  let best=999;
  for(const f of fronts){ const dist=Math.hypot(field.x-f.x,field.z-f.z)-f.r; const closing=Math.max(1,-(f.vz)); best=Math.min(best, Math.max(0,dist/(closing*0.42))); }
  return Math.round(best);
}
