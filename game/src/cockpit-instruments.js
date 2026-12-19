// Cockpit instruments: dark panel across the lower frame, canopy struts,
// tilting artificial horizon, lit dials, round weather scope with ash
// fronts, warning lamps and the per-surface damage panel.
import { damageRows } from './damage-report.js';
import { papiState } from './landing-grade.js';
function dial(ctx,x,y,r,label,value,min,max,unit,color){
  ctx.fillStyle='#020617'; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
  ctx.strokeStyle='#475569'; ctx.lineWidth=3; ctx.stroke();
  for(let i=0;i<=10;i++){ const a=Math.PI*0.75+i*(Math.PI*1.5/10);
    ctx.strokeStyle=i>8?'#ef4444':'#e2e8f0'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*(r-8),y+Math.sin(a)*(r-8)); ctx.lineTo(x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2)); ctx.stroke(); }
  const frac=Math.max(0,Math.min(1,(value-min)/(max-min)));
  const a=Math.PI*0.75+frac*Math.PI*1.5;
  ctx.strokeStyle=color; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+Math.cos(a)*(r-12),y+Math.sin(a)*(r-12)); ctx.stroke();
  ctx.fillStyle='#f8fafc'; ctx.beginPath(); ctx.arc(x,y,4,0,7); ctx.fill();
  ctx.font='bold 12px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#fde047';
  ctx.fillText(label,x,y+r-16);
  ctx.fillStyle='#fff'; ctx.font='bold 15px system-ui';
  ctx.fillText(`${Math.round(value)}${unit}`,x,y+18);
}
export function drawCockpit(ctx,W,H,f,fronts,glideError,t){
  const top=H*0.63;
  // canopy struts
  ctx.fillStyle='rgba(2,6,23,0.92)';
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(70,0); ctx.lineTo(150,top); ctx.lineTo(0,top+40); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W,0); ctx.lineTo(W-70,0); ctx.lineTo(W-150,top); ctx.lineTo(W,top+40); ctx.closePath(); ctx.fill();
  ctx.fillRect(W/2-9,0,18,top*0.55);
  // panel
  const g=ctx.createLinearGradient(0,top,0,H); g.addColorStop(0,'#1e293b'); g.addColorStop(1,'#020617');
  ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(0,H); ctx.lineTo(0,top+34); ctx.quadraticCurveTo(W/2,top-26,W,top+34); ctx.lineTo(W,H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#f97316'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(0,top+34); ctx.quadraticCurveTo(W/2,top-26,W,top+34); ctx.stroke();
  const cy=top+104;
  // artificial horizon
  const hx=W*0.30, hr=64;
  ctx.save(); ctx.beginPath(); ctx.arc(hx,cy,hr,0,7); ctx.clip();
  ctx.translate(hx,cy); ctx.rotate(-f.roll);
  ctx.fillStyle='#0284c7'; ctx.fillRect(-hr,-hr-f.pitch*120,hr*2,hr+f.pitch*120);
  ctx.fillStyle='#92400e'; ctx.fillRect(-hr,-f.pitch*120,hr*2,hr*2);
  ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-hr,-f.pitch*120); ctx.lineTo(hr,-f.pitch*120); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle='#475569'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(hx,cy,hr,0,7); ctx.stroke();
  ctx.strokeStyle='#fde047'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(hx-42,cy); ctx.lineTo(hx-14,cy); ctx.lineTo(hx,cy+10); ctx.lineTo(hx+14,cy); ctx.lineTo(hx+42,cy); ctx.stroke();
  ctx.fillStyle='#fde047'; ctx.font='bold 12px system-ui'; ctx.textAlign='center'; ctx.fillText('ATTITUDE',hx,cy+hr-10);
  dial(ctx,W*0.13,cy,58,'ALT ft',f.y*3.28,0,4000,'','#38bdf8');
  dial(ctx,W*0.47,cy,58,'SPD kt',f.spd,0,160,'','#fde047');
  dial(ctx,W*0.60,cy,58,'THR %',f.thr*100,0,100,'','#f97316');
  // weather scope
  const sx=W*0.76, sr=66;
  ctx.fillStyle='#022c22'; ctx.beginPath(); ctx.arc(sx,cy,sr,0,7); ctx.fill();
  ctx.strokeStyle='#22c55e'; ctx.lineWidth=3; ctx.stroke();
  ctx.strokeStyle='rgba(34,197,94,0.5)'; ctx.lineWidth=1;
  for(const rr of [22,44]){ ctx.beginPath(); ctx.arc(sx,cy,rr,0,7); ctx.stroke(); }
  const sweep=t*1.4; ctx.strokeStyle='rgba(74,222,128,0.9)'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(sx,cy); ctx.lineTo(sx+Math.cos(sweep)*sr,cy+Math.sin(sweep)*sr); ctx.stroke();
  for(const fr of fronts){
    const dx=(fr.x-f.x)/90, dz=(fr.z-f.z)/90;
    const px=sx+Math.max(-sr+8,Math.min(sr-8,dx)), py=cy-Math.max(-sr+8,Math.min(sr-8,dz));
    ctx.fillStyle='rgba(249,115,22,0.85)'; ctx.beginPath(); ctx.arc(px,py,11,0,7); ctx.fill();
  }
  ctx.fillStyle='#fde047'; ctx.beginPath(); ctx.moveTo(sx,cy-9); ctx.lineTo(sx-7,cy+8); ctx.lineTo(sx+7,cy+8); ctx.closePath(); ctx.fill();
  ctx.font='bold 12px system-ui'; ctx.fillStyle='#4ade80'; ctx.fillText('ASH SCOPE',sx,cy+sr-8);
  // warning lamps + damage panel
  const lamps=[['STALL',f.stall,'#ef4444'],['ASH',f.heat>70,'#f97316'],['LOW FUEL',f.fuel<22,'#fde047']];
  lamps.forEach(([label,on,color],i)=>{
    const lx=W*0.885, ly=top+44+i*33;
    ctx.fillStyle=on?color:'#1e293b'; ctx.strokeStyle=color; ctx.lineWidth=2;
    ctx.beginPath(); ctx.roundRect(lx-52,ly-14,104,28,6); ctx.fill(); ctx.stroke();
    ctx.fillStyle=on?'#0f172a':'#64748b'; ctx.font='bold 14px system-ui'; ctx.textAlign='center'; ctx.fillText(label,lx,ly+5);
  });
  ctx.textAlign='left'; ctx.font='bold 13px system-ui';
  damageRows(f).forEach(([label,pct],i)=>{
    const x=W*0.885-52, y=top+152+i*22;
    ctx.fillStyle='#e2e8f0'; ctx.fillText(label,x,y);
    ctx.fillStyle='#334155'; ctx.fillRect(x+58,y-11,64,12);
    ctx.fillStyle=pct>55?'#ef4444':pct>25?'#f97316':'#22c55e'; ctx.fillRect(x+58,y-11,64*(1-pct/100),12);
    ctx.fillStyle='#fff'; ctx.fillText(pct+'%',x+126,y);
  });
  // PAPI lamps floating by the panel top
  const papi=papiState(glideError);
  ctx.font='bold 12px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#fde047';
  ctx.fillText('PAPI',W/2,top-38);
  papi.forEach((s,i)=>{ ctx.fillStyle=s==='W'?'#f8fafc':'#ef4444'; ctx.shadowColor=ctx.fillStyle; ctx.shadowBlur=12;
    ctx.beginPath(); ctx.arc(W/2-36+i*24,top-20,8,0,7); ctx.fill(); ctx.shadowBlur=0; });
}
