// Terrain: the Sunda Strait at volcanic dusk — Krakatau smoking on the
// horizon, Rakata and Panaitan islands, the Java coast with town lights,
// a lit water lane and a land strip. Drawn as projected polygons.
export const WORLD = {
  volcano:{x:3450,z:8100,h:1550,r:1900,name:'KRAKATAU'},
  islands:[
    {x:-2650,z:3900,r:1450,h:540,name:'PANaitan'}, {x:3650,z:5300,r:1150,h:450,name:'RAKATA'},
    {x:-3300,z:6200,r:1700,h:380,name:'SEBESI'}, {x:3900,z:1800,r:900,h:260,name:'SERTUNG'},
  ],
  waterLane:{x:0,z:4750,len:1800,w:150,name:'CARITA WATER LANE',surface:'water'},
  landStrip:{x:-1750,z:5500,len:1500,w:120,name:'ANYER STRIP',surface:'strip'},
  towns:[{x:-2650,z:2400,n:'CARITA'},{x:-2800,z:4700,n:'ANYER'},{x:3300,z:5600,n:'BAKAUHENI'}],
};
export function ringCourse(count){
  const rings=[];
  for(let i=0;i<count;i++) rings.push({x:Math.sin(i*1.15)*520, z:950+i*620, y:400+Math.sin(i*0.9)*90, r:175, taken:false});
  return rings;
}
function poly(ctx,pts,fill){ ctx.fillStyle=fill; ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.fill(); }
export function drawTerrain(ctx,W,H,project,t){
  // sea
  const sea=ctx.createLinearGradient(0,H*0.42,0,H);
  sea.addColorStop(0,'#164e63'); sea.addColorStop(0.5,'#0c4a6e'); sea.addColorStop(1,'#082f49');
  ctx.fillStyle=sea; ctx.fillRect(0,H*0.42,W,H*0.58);
  // sun glitter path
  ctx.fillStyle='rgba(249,115,22,0.13)';
  for(let i=0;i<26;i++){ const y=H*0.46+i*H*0.02, w=30+i*9+Math.sin(t*2+i)*14; ctx.fillRect(W*0.60-w/2,y,w,3); }
  const drawCone=(cx,cz,r,h,c1,c2,label)=>{
    const apex=project(cx,h,cz), left=project(cx-r,0,cz), right=project(cx+r,0,cz);
    if(!apex||!left||!right) return;
    poly(ctx,[[left[0],left[1]],[apex[0],apex[1]],[apex[0]+(right[0]-apex[0])*0.25,apex[1]+(right[1]-apex[1])*0.3],[right[0],right[1]]],c1);
    poly(ctx,[[apex[0],apex[1]],[right[0],right[1]],[apex[0]+(right[0]-apex[0])*0.25,apex[1]+(right[1]-apex[1])*0.3]],c2);
    if(label){ ctx.fillStyle='rgba(253,224,71,0.9)'; ctx.font='bold 13px system-ui'; ctx.textAlign='center'; ctx.fillText(label,apex[0],apex[1]-46); }
  };
  for(const isl of WORLD.islands) drawCone(isl.x,isl.z,isl.r,isl.h,'#166534','#15803d',isl.name.toUpperCase());
  // Java coast strip (left) with beach edge
  const c1=project(-2850,0,2700),c2=project(-2850,0,7600),c3=project(-5400,0,7600),c4=project(-5400,0,2700);
  if(c1&&c2&&c3&&c4){ poly(ctx,[c1,c2,c3,c4],'#134e2e'); const b1=project(-2850,0,2700),b2=project(-2720,0,7600); ctx.strokeStyle='#fde68a'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(b1[0],b1[1]); ctx.lineTo(b2[0],b2[1]); ctx.stroke(); }
  // town lights
  for(const town of WORLD.towns){
    for(let i=0;i<42;i++){
      const lx=town.x+((i*173)%700-350), lz=town.z+((i*311)%900-450);
      const p=project(lx,26+((i*37)%50),lz); if(!p) continue;
      ctx.fillStyle=i%5?'rgba(253,224,71,0.95)':'rgba(125,211,252,0.95)';
      ctx.beginPath(); ctx.arc(p[0],p[1],Math.max(1.2,900/p[2]),0,7); ctx.fill();
    }
    const lp=project(town.x,120,town.z);
    if(lp){ ctx.fillStyle='rgba(255,255,255,0.85)'; ctx.font='bold 12px system-ui'; ctx.textAlign='center'; ctx.fillText(town.n,lp[0],lp[1]); }
  }
  // Krakatau: cone, glowing crater, smoke column
  const v=WORLD.volcano;
  drawCone(v.x,v.z,v.r,v.h,'#44403c','#57534e','KRAKATAU · SMOKING');
  const crater=project(v.x,v.h,v.z);
  if(crater){
    const glow=ctx.createRadialGradient(crater[0],crater[1],2,crater[0],crater[1],90);
    glow.addColorStop(0,'rgba(253,224,71,0.95)'); glow.addColorStop(0.4,'rgba(249,115,22,0.75)'); glow.addColorStop(1,'rgba(249,115,22,0)');
    ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(crater[0],crater[1],90,0,7); ctx.fill();
    for(let i=0;i<7;i++){
      const sy=crater[1]-26-i*30, sx=crater[0]+Math.sin(t*0.7+i*1.3)*14+i*11, sr=22+i*11;
      ctx.fillStyle=`rgba(68,64,60,${0.55-i*0.045})`;
      ctx.beginPath(); ctx.ellipse(sx,sy,sr*1.5,sr*0.62,0,0,7); ctx.fill();
    }
    ctx.strokeStyle='rgba(249,115,22,0.9)'; ctx.lineWidth=4; ctx.beginPath();
    ctx.moveTo(crater[0],crater[1]+6); ctx.quadraticCurveTo(crater[0]-40,crater[1]+120,crater[0]-95,crater[1]+230); ctx.stroke();
  }
}
export function drawRunway(ctx,project,field,t){
  const {x,z,len,w}=field;
  const a=project(x-w/2,0,z-len/2),b=project(x+w/2,0,z-len/2),c=project(x+w/2,0,z+len/2),d=project(x-w/2,0,z+len/2);
  if(!a||!b||!c||!d) return;
  poly(ctx,[a,b,c,d], field.surface==='water'?'rgba(8,47,73,0.92)':'#1c1917');
  ctx.strokeStyle='#f8fafc'; ctx.lineWidth=2; ctx.setLineDash([14,12]);
  const m1=project(x,0,z-len/2),m2=project(x,0,z+len/2);
  ctx.beginPath(); ctx.moveTo(m1[0],m1[1]); ctx.lineTo(m2[0],m2[1]); ctx.stroke(); ctx.setLineDash([]);
  for(let i=0;i<=10;i++){
    const zz=z-len/2+len*i/10;
    for(const side of [-1,1]){
      const p=project(x+side*w/2,14,zz); if(!p) continue;
      const blink=(Math.sin(t*4-i*0.8)>0)?'#fde047':'#f97316';
      ctx.fillStyle=blink; ctx.beginPath(); ctx.arc(p[0],p[1],Math.max(2,1400/p[2]),0,7); ctx.fill();
    }
  }
  const lp=project(x,90,z-len/2);
  if(lp){ ctx.fillStyle='#fde047'; ctx.font='bold 14px system-ui'; ctx.textAlign='center'; ctx.fillText(field.name,lp[0],lp[1]); }
}
export function drawRing(ctx,project,ring,t,isNext){
  const p=project(ring.x,ring.y,ring.z); if(!p) return;
  const r=Math.max(6, ring.r*620/p[2]);
  ctx.strokeStyle=ring.taken?'rgba(74,222,128,0.35)':isNext?'#fde047':'rgba(249,115,22,0.85)';
  ctx.lineWidth=isNext?7:4;
  ctx.shadowColor=isNext?'#fde047':'transparent'; ctx.shadowBlur=isNext?18:0;
  ctx.beginPath(); ctx.arc(p[0],p[1],r*(1+Math.sin(t*3)*0.02),0,7); ctx.stroke();
  ctx.shadowBlur=0;
  if(isNext){ ctx.fillStyle='#fde047'; ctx.font='bold 14px system-ui'; ctx.textAlign='center'; ctx.fillText('NEXT GATE',p[0],p[1]-r-10); }
}
export function drawAshFront(ctx,project,front,t){
  const p=project(front.x,650,front.z); if(!p) return;
  const r=Math.max(40, front.r*470/p[2]);
  for(let i=0;i<7;i++){
    const ox=Math.sin(i*2.4+t*0.3)*r*0.45, oy=Math.cos(i*1.7)*r*0.22;
    const g=ctx.createRadialGradient(p[0]+ox,p[1]+oy,4,p[0]+ox,p[1]+oy,r*0.62);
    g.addColorStop(0,'rgba(87,83,78,0.50)'); g.addColorStop(0.7,'rgba(68,64,60,0.34)'); g.addColorStop(1,'rgba(68,64,60,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(p[0]+ox,p[1]+oy,r*0.72,r*0.42,0,0,7); ctx.fill();
  }
  ctx.fillStyle='rgba(253,224,71,0.95)'; ctx.font='bold 13px system-ui'; ctx.textAlign='center';
  ctx.fillText('⚠ '+front.name.toUpperCase(),p[0],p[1]-r*0.42);
}
