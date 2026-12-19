// Aircraft model: a built rescue flying boat drawn from behind-below —
// hull, high wing, twin booms, spinning props, floats, nav lights and strobe.
export function drawAircraft(ctx,cx,cy,scale,roll,pitch,aircraft,t,thr){
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(roll); ctx.scale(scale,scale);
  const body='#f8fafc', accent=aircraft.color, dark='#1e293b';
  // wake / spray hint under floats
  ctx.fillStyle='rgba(186,230,253,0.35)';
  ctx.beginPath(); ctx.ellipse(0,86,150,16,0,0,7); ctx.fill();
  // tailplane + twin fins
  ctx.fillStyle=accent;
  ctx.beginPath(); ctx.moveTo(-118,-58); ctx.lineTo(118,-58); ctx.lineTo(96,-38); ctx.lineTo(-96,-38); ctx.closePath(); ctx.fill();
  for(const s of [-1,1]){
    ctx.fillStyle=dark;
    ctx.beginPath(); ctx.moveTo(s*92,-40); ctx.lineTo(s*112,-104); ctx.lineTo(s*128,-40); ctx.closePath(); ctx.fill();
    ctx.fillStyle=accent; ctx.fillRect(s*104,-96,16,10);
  }
  // booms
  ctx.strokeStyle=dark; ctx.lineWidth=9;
  for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(s*58,6); ctx.lineTo(s*104,-46); ctx.stroke(); }
  // main wing with rescue stripes
  const wingGrad=ctx.createLinearGradient(-260,0,260,0);
  wingGrad.addColorStop(0,accent); wingGrad.addColorStop(0.18,body); wingGrad.addColorStop(0.82,body); wingGrad.addColorStop(1,accent);
  ctx.fillStyle=wingGrad;
  ctx.beginPath(); ctx.moveTo(-268,-6); ctx.lineTo(-40,-26); ctx.lineTo(40,-26); ctx.lineTo(268,-6); ctx.lineTo(252,16); ctx.lineTo(-252,16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(15,23,42,0.35)'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle=accent; ctx.fillRect(-268,-6,44,20); ctx.fillRect(224,-6,44,20);
  // engines + spinning props
  for(const s of [-1,1]){
    ctx.fillStyle=dark; ctx.beginPath(); ctx.ellipse(s*96,-2,30,20,0,0,7); ctx.fill();
    ctx.fillStyle=accent; ctx.beginPath(); ctx.ellipse(s*96,-8,30,9,0,0,7); ctx.fill();
    const a=t*(14+thr*30)+s;
    ctx.strokeStyle='rgba(248,250,252,0.75)'; ctx.lineWidth=5;
    for(let b=0;b<3;b++){ const ang=a+b*2.09; ctx.beginPath(); ctx.moveTo(s*96,-2); ctx.lineTo(s*96+Math.cos(ang)*46,-2+Math.sin(ang)*46); ctx.stroke(); }
    ctx.fillStyle='rgba(148,163,184,0.20)'; ctx.beginPath(); ctx.arc(s*96,-2,48,0,7); ctx.fill();
    ctx.fillStyle='#fde047'; ctx.beginPath(); ctx.arc(s*96,-2,7,0,7); ctx.fill();
  }
  // hull (boat bottom) + cabin + windows
  const hull=ctx.createLinearGradient(0,-34,0,84);
  hull.addColorStop(0,body); hull.addColorStop(0.55,'#e2e8f0'); hull.addColorStop(1,accent);
  ctx.fillStyle=hull;
  ctx.beginPath(); ctx.moveTo(-44,-30); ctx.quadraticCurveTo(-52,34,-26,72); ctx.quadraticCurveTo(0,92,26,72); ctx.quadraticCurveTo(52,34,44,-30); ctx.quadraticCurveTo(0,-46,-44,-30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(15,23,42,0.4)'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#0ea5e9';
  ctx.beginPath(); ctx.moveTo(-34,-26); ctx.quadraticCurveTo(0,-38,34,-26); ctx.lineTo(30,-6); ctx.quadraticCurveTo(0,-14,-30,-6); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.75)'; ctx.fillRect(-26,-30,18,6);
  ctx.fillStyle=dark; ctx.font='bold 17px system-ui'; ctx.textAlign='center'; ctx.fillText('RESCUE',0,30);
  ctx.fillStyle=accent; ctx.font='bold 13px system-ui'; ctx.fillText(aircraft.name.split(' ')[0],0,50);
  // floats on struts
  for(const s of [-1,1]){
    ctx.strokeStyle=dark; ctx.lineWidth=6;
    ctx.beginPath(); ctx.moveTo(s*40,34); ctx.lineTo(s*128,66); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s*70,2); ctx.lineTo(s*128,66); ctx.stroke();
    ctx.fillStyle=accent;
    ctx.beginPath(); ctx.ellipse(s*140,74,52,13,s*0.06,0,7); ctx.fill();
    ctx.fillStyle=body; ctx.beginPath(); ctx.ellipse(s*140,68,52,8,s*0.06,0,7); ctx.fill();
  }
  // nav lights + strobe
  ctx.fillStyle='#ef4444'; ctx.beginPath(); ctx.arc(-264,4,8,0,7); ctx.fill();
  ctx.fillStyle='#22c55e'; ctx.beginPath(); ctx.arc(264,4,8,0,7); ctx.fill();
  if(Math.sin(t*6)>0.72){ ctx.fillStyle='rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(0,-44,9,0,7); ctx.fill(); }
  ctx.restore();
}
