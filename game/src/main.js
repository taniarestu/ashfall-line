// ASHFALL LINE main: game loop, pseudo-3D projection over the Sunda Strait,
// chase and cockpit cameras, hangar, debrief and career persistence.
import { SORTIES, AIRCRAFT, sortieBanner } from './sortie-board.js';
import { REFITS, FEATS, refitEffects, pilotRank } from './refit-hangar.js';
import { createFlight, stepFlight } from './flight-model.js';
import { createAshFronts, ashFrontAdvance, ashDensityAt, ashCountdown, fieldClosedByAsh } from './ash-fronts.js';
import { WORLD, ringCourse, drawTerrain, drawRunway, drawRing, drawAshFront } from './terrain-sunda.js';
import { drawAircraft } from './aircraft-model.js';
import { drawCockpit } from './cockpit-instruments.js';
import { updateHud, ATC_LINES } from './hud-overlay.js';
import { gradedLanding, crashReason } from './landing-grade.js';
import { damageRows, damageVerdict } from './damage-report.js';
import { SoundSynth } from './sound-synth.js';
import { shotFromUrl, SHOT_POSES } from './shot-states.js';

const canvas=document.getElementById('scene'), ctx=canvas.getContext('2d');
const els={}; for(const id of ['alt','spd','hdg','fuel','frame','thr','wind','ash','heat','radio']) els[id]=document.getElementById(id);
els.banner=document.getElementById('bannerTitle'); els.objective=document.getElementById('objective');
const toastEl=document.getElementById('toast');
const sound=new SoundSynth();
const {shot,seed}=shotFromUrl();

let career={credits:1250, owned:['papi','scope','strobe'], feats:[0,2,4,11], grades:{0:'A',1:'B'}, sortie:0, aircraft:0};
try{ const saved=JSON.parse(localStorage.getItem('ashfall-line-career')||'null'); if(saved&&!shot) career={...career,...saved}; }catch(e){/* private mode */}
function saveCareer(){ try{ localStorage.setItem('ashfall-line-career',JSON.stringify(career)); }catch(e){/* ignore */} }

const state={ mode:'hangar', view:'chase', paused:false, t:0, radioIdx:0, radioTimer:0, toast:'', toastUntil:0,
  flight:null, fronts:createAshFronts(seed), rings:[], input:{}, mouse:null, result:null, warnedHeat:0 };
const aircraft=()=>AIRCRAFT[career.aircraft];
const fx=()=>refitEffects(career.owned);
const field=()=> (career.sortie%2===0? WORLD.waterLane : WORLD.landStrip);

function startSortie(pose){
  const f=createFlight(aircraft(),fx());
  f.x=0; f.y=430; f.z=0; f.hdg=0; f.spd=84; f.thr=0.66;
  state.flight=f; state.fronts=createAshFronts(seed);
  state.rings=ringCourse(SORTIES[career.sortie].rings);
  state.mode='fly'; state.view='chase'; state.result=null;
  if(pose){ Object.assign(f,{x:pose.x,y:pose.y,z:pose.z,hdg:pose.hdg,roll:pose.roll,pitch:pose.pitch,spd:pose.spd,thr:pose.thr});
    state.view=pose.view; state.rings.forEach((r,i)=>r.taken=i<pose.ringsTaken); }
  document.getElementById('hangar').classList.remove('on');
  document.getElementById('debrief').classList.remove('on');
}
function toast(msg){ state.toast=msg; state.toastUntil=state.t+2.6; toastEl.textContent=msg; }

function hangarHtml(){
  const sRows=SORTIES.map((s,i)=>`<div class="row ${i===career.sortie?'sel':''}"><span><b>${i+1}. ${s.name}</b> · ${s.job}<br><small>→ ${s.dest} · ${s.rings} gates · wind ${s.wind} kt · ash ${s.ash}% · ${s.pay} cr</small></span><span class="grade">${career.grades[i]||'—'}</span><button data-sortie="${i}">FLY</button></div>`).join('');
  const aRows=AIRCRAFT.map((a,i)=>`<div class="row ${i===career.aircraft?'sel':''}"><span><b style="color:${a.color}">${a.name}</b> · ${a.role}<br>
    SPD <span class="bar"><i style="width:${a.spd}%"></i></span> ${a.spd} · FUEL <span class="bar"><i style="width:${a.fuel}%"></i></span> ${a.fuel}<br>
    ARMOR <span class="bar"><i style="width:${a.armor}%"></i></span> ${a.armor} · AGILITY <span class="bar"><i style="width:${a.agility}%"></i></span> ${a.agility}</span><button data-aircraft="${i}">SELECT</button></div>`).join('');
  const rRows=REFITS.map(r=>{ const owned=career.owned.includes(r.key);
    return `<div class="row"><span><b>${r.name}</b> <small>${r.desc}</small></span>${owned?'<span class="feat">FITTED ✓</span>':`<button data-refit="${r.key}" ${career.credits<r.cost?'disabled':''}>${r.cost} cr</button>`}</div>`; }).join('');
  const fRows=FEATS.map((f,i)=>`<div class="row"><span>${career.feats.includes(i)?'★':'☆'} ${f}</span></div>`).join('');
  return `<h1>ASHFALL LINE — RELIEF HANGAR, MERAK</h1>
  <p class="sub">8 sorties · 3 aircraft · 3 ash fronts · 16 refits · 20 feats — fly relief through the Sunda Strait before Krakatau blows again.<br>
  Pilot rank: <b style="color:#fde047">${pilotRank(career.credits)}</b> · Credits: <b style="color:#fde047">${career.credits} cr</b> · Feats ${career.feats.length}/20 · Refits fitted ${career.owned.length}/16 · Next: <b>${SORTIES[career.sortie].name}</b> — ${SORTIES[career.sortie].brief}</p>
  <div class="cols"><div><h2>SORTIE BOARD — 8 SORTIES</h2>${sRows}</div>
  <div><h2>AIRCRAFT — 3 FLYING BOATS</h2>${aRows}<h2>HOW IT PLAYS</h2><p class="sub">Thread the gold gates, mind fuel / heat / crosswind, beat the ash countdown, land gentle for an S grade. W/S throttle, arrows + A/D fly, C cockpit, H help.</p></div>
  <div><h2>REFIT HANGAR — 16 REFITS</h2>${rRows}</div></div>
  <h2>FEATS — 20 TO UNLOCK (${career.feats.length}/20)</h2><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:2px 14px">${fRows}</div>`;
}
function showHangar(){
  state.mode='hangar';
  const panel=document.getElementById('hangarPanel'); panel.innerHTML=hangarHtml();
  document.getElementById('hangar').classList.add('on');
  panel.querySelectorAll('[data-sortie]').forEach(b=>b.onclick=()=>{ career.sortie=+b.dataset.sortie; sound.ensure(); sound.uiClick(); startSortie(); });
  panel.querySelectorAll('[data-aircraft]').forEach(b=>b.onclick=()=>{ career.aircraft=+b.dataset.aircraft; sound.uiClick(); saveCareer(); showHangar(); });
  panel.querySelectorAll('[data-refit]').forEach(b=>b.onclick=()=>{ const r=REFITS.find(x=>x.key===b.dataset.refit);
    if(r&&career.credits>=r.cost){ career.credits-=r.cost; career.owned.push(r.key); sound.uiClick(); saveCareer(); showHangar(); } });
}
function showDebrief(result){
  state.mode='debrief'; state.result=result;
  const f=state.flight, s=SORTIES[career.sortie];
  const dmg=damageRows(f).map(([l,p])=>`<div class="row"><span>${l}</span><b>${p}% damage</b></div>`).join('');
  document.getElementById('debriefPanel').innerHTML = result.crash
    ? `<h1 style="color:#fca5a5">CRASHED — ${s.name.toUpperCase()}</h1>
       <p class="sub" style="font-size:18px">${result.reason}</p>
       <p class="sub">Touchdown ${result.speedKt} kt · sink ${Math.abs(result.sinkFpm)} fpm · bank ${result.rollDeg}° · gates ${result.gates}/${s.rings}</p>
       <h2>DAMAGE REPORT</h2>${dmg}<p class="sub">${damageVerdict(f)}</p>
       <p class="sub"><b>Press R</b> to retry the sortie · <b>G</b> for the hangar. The strait still needs you.</p>`
    : `<div style="display:flex;gap:26px;align-items:center"><div class="biggrade">${result.grade}</div>
       <div><h1>LANDING GRADE ${result.grade} — ${s.name.toUpperCase()}</h1>
       <p class="sub" style="font-size:17px">Score ${result.score}/100 · sink ${Math.abs(result.sinkFpm)} fpm · centreline ${result.centerlineM} m · touchdown ${result.speedKt} kt<br>
       Gates ${result.gates}/${s.rings} · fuel left ${Math.round(f.fuel)}% · earned <b style="color:#fde047">${result.earned} cr</b> · balance ${career.credits} cr</p>
       ${result.notes.map(n=>`<p class="sub">✓ ${n}</p>`).join('')}
       ${result.newFeats.length?`<p class="feat">★ FEAT UNLOCKED: ${result.newFeats.join(' · ')}</p>`:''}
       </div></div>
       <h2>DAMAGE REPORT — L-WING / R-WING / ENGINE / HULL</h2>${dmg}<p class="sub">${damageVerdict(f)}</p>
       <p class="sub"><b>Enter</b> next sortie · <b>G</b> hangar (spend credits on refits) · <b>R</b> fly it again for a better grade.</p>`;
  document.getElementById('debrief').classList.add('on');
}
function touchdown(){
  const f=state.flight, s=SORTIES[career.sortie], fld=field();
  const sinkFpm=f.vspeed, centerlineM=Math.abs(f.x-fld.x)/6, rollDeg=Math.round(f.roll*57.3);
  const gates=state.rings.filter(r=>r.taken).length;
  sound.landingThud(Math.abs(sinkFpm)>520);
  const crash = Math.abs(rollDeg)>38 || Math.abs(sinkFpm)>950 || f.spd>118;
  if(crash){ f.dmg.hull=Math.min(100,f.dmg.hull+55); f.dmg.lwing=Math.min(100,f.dmg.lwing+30);
    showDebrief({crash:true, reason:crashReason({sinkFpm,speedKt:f.spd,rollDeg,surface:fld.surface}),
      speedKt:Math.round(f.spd), sinkFpm:Math.round(sinkFpm), rollDeg, gates}); return; }
  const g=gradedLanding({sinkFpm,centerlineM,speedKt:f.spd,surface:fld.surface});
  const earned=Math.round(s.pay*(0.45+g.score/110)*(gates/s.rings||0.4));
  const newFeats=[];
  const unlock=(i)=>{ if(!career.feats.includes(i)){ career.feats.push(i); newFeats.push(FEATS[i]); } };
  unlock(0); if(g.grade==='S') unlock(1); if(gates>=5) unlock(4); if(f.fuel<12) unlock(6);
  if(Math.max(f.dmg.lwing,f.dmg.rwing,f.dmg.eng,f.dmg.hull)<8) unlock(5);
  if(career.sortie===7) unlock(9); if(career.sortie===6) unlock(12);
  if(!shot){ career.credits+=earned; career.grades[career.sortie]=g.grade; saveCareer(); }
  showDebrief({...g, gates, earned, newFeats});
}

// --- projection -------------------------------------------------------------
function makeProjector(){
  const f=state.flight, W=canvas.width, H=canvas.height;
  const camBack = state.view==='cockpit'?0:300, camUp = state.view==='cockpit'?26:96;
  const cx=f.x-Math.sin(f.hdg)*camBack, cz=f.z-Math.cos(f.hdg)*camBack, cy=f.y+camUp;
  const sinH=Math.sin(f.hdg), cosH=Math.cos(f.hdg);
  const horizon=H*0.44 + f.pitch*260;
  return (x,y,z)=>{
    const dx=x-cx, dz=z-cz;
    const fwd=dx*sinH+dz*cosH, right=dx*cosH-dz*sinH;
    if(fwd<40) return null;
    const focal=640;
    return [W/2 + right/fwd*focal, horizon - (y-cy)/fwd*focal, fwd];
  };
}
function drawSky(W,H){
  const g=ctx.createLinearGradient(0,0,0,H*0.52);
  g.addColorStop(0,'#0f172a'); g.addColorStop(0.45,'#312e4d'); g.addColorStop(0.78,'#9a3412'); g.addColorStop(1,'#f97316');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H*0.52);
  // low sun + ash bands
  const sun=ctx.createRadialGradient(W*0.62,H*0.44,4,W*0.62,H*0.44,190);
  sun.addColorStop(0,'rgba(253,224,71,0.95)'); sun.addColorStop(0.25,'rgba(249,115,22,0.65)'); sun.addColorStop(1,'rgba(249,115,22,0)');
  ctx.fillStyle=sun; ctx.beginPath(); ctx.arc(W*0.62,H*0.44,190,0,7); ctx.fill();
  ctx.fillStyle='#fde047'; ctx.beginPath(); ctx.arc(W*0.62,H*0.44,34,0,7); ctx.fill();
  for(let i=0;i<6;i++){ ctx.fillStyle=`rgba(41,37,36,${0.34-i*0.04})`;
    ctx.beginPath(); ctx.ellipse(W*(0.18+i*0.15),H*(0.10+i*0.045)+Math.sin(state.t*0.4+i)*5,W*0.24,17+i*4,0,0,7); ctx.fill(); }
  ctx.fillStyle='rgba(255,255,255,0.8)';
  for(let i=0;i<40;i++){ const x=(i*331)%W, y=(i*97)%(H*0.3); ctx.fillRect(x,y,2,2); }
}
function render(){
  const W=canvas.width,H=canvas.height,f=state.flight;
  ctx.save();
  if(f&&f.shake>0.02) ctx.translate((Math.random()-0.5)*f.shake*9,(Math.random()-0.5)*f.shake*7);
  drawSky(W,H);
  if(!f){ ctx.restore(); return; }
  const project=makeProjector();
  drawTerrain(ctx,W,H,project,state.t);
  drawRunway(ctx,project,WORLD.waterLane,state.t);
  drawRunway(ctx,project,WORLD.landStrip,state.t);
  const nextIdx=state.rings.findIndex(r=>!r.taken);
  state.rings.forEach((r,i)=>drawRing(ctx,project,r,state.t,i===nextIdx));
  for(const fr of state.fronts) drawAshFront(ctx,project,fr,state.t);
  // objective arrow to next gate / field
  const target=nextIdx>=0?state.rings[nextIdx]:{x:field().x,y:60,z:field().z};
  const tp=project(target.x,target.y,target.z);
  if(tp){ ctx.fillStyle='#fde047'; ctx.font='bold 15px system-ui'; ctx.textAlign='center';
    const dist=Math.round(Math.hypot(target.x-f.x,target.z-f.z));
    ctx.fillText(`▼ ${nextIdx>=0?'GATE '+(nextIdx+1):field().name} · ${dist} m`,Math.max(90,Math.min(W-90,tp[0])),Math.max(120,tp[1]-70)); }
  if(state.view==='chase'){
    drawAircraft(ctx,W*0.44,H*0.68,1.02,f.roll,f.pitch,aircraft(),state.t,f.thr);
  } else {
    const glide=(f.y-40)-Math.max(0,(field().z-f.z))*0.055;
    drawCockpit(ctx,W,H,f,state.fronts,glide,state.t);
  }
  // ash whiteout veil
  const dens=ashDensityAt(state.fronts,f.x,f.z);
  if(dens>0.08){ ctx.fillStyle=`rgba(87,83,78,${dens*0.42})`; ctx.fillRect(0,0,W,H); }
  ctx.restore();
  if(state.toast && state.t<state.toastUntil) toastEl.textContent=state.toast; else toastEl.textContent='';
}
function updateHudNow(){
  const f=state.flight; if(!f) return;
  const s=SORTIES[career.sortie], gates=state.rings.filter(r=>r.taken).length;
  const fld=field(), closed=fieldClosedByAsh(state.fronts,fld);
  updateHud(els,{ flight:f, windKt:s.wind, crosswind:Math.sin(state.t*0.23)*s.wind*0.8,
    banner:sortieBanner(career.sortie),
    objective:`Gates ${gates}/${s.rings} · then land: ${fld.name}${closed?' — FIELD ASH-CLOSED, DIVERT OR PUSH!':''} · ${aircraft().name}`,
    ashSecs:ashCountdown(state.fronts,fld), radio:ATC_LINES[state.radioIdx%ATC_LINES.length] });
}

// --- input ------------------------------------------------------------------
const keymap={KeyW:'thrUp',KeyS:'thrDown',ArrowUp:'pitchUp',ArrowDown:'pitchDown',KeyA:'rollLeft',ArrowLeft:'rollLeft',KeyD:'rollRight',ArrowRight:'rollRight'};
addEventListener('keydown',e=>{
  sound.ensure();
  if(keymap[e.code]){ state.input[keymap[e.code]]=true; e.preventDefault(); }
  if(e.code==='KeyC'&&state.mode==='fly'){ state.view=state.view==='chase'?'cockpit':'chase'; toast(state.view==='cockpit'?'COCKPIT VIEW':'CHASE VIEW'); }
  if(e.code==='KeyH') document.getElementById('help').classList.toggle('on');
  if(e.code==='Escape') document.getElementById('help').classList.remove('on');
  if(e.code==='KeyG') showHangar();
  if(e.code==='KeyP') state.paused=!state.paused;
  if(e.code==='KeyR') startSortie();
  if(e.code==='Enter'){ if(state.mode==='hangar') startSortie();
    else if(state.mode==='debrief'&&!state.result?.crash){ career.sortie=Math.min(7,career.sortie+1); startSortie(); } }
});
addEventListener('keyup',e=>{ if(keymap[e.code]) state.input[keymap[e.code]]=false; });
canvas.addEventListener('pointerdown',e=>{ sound.ensure(); state.mouse={x:e.clientX,y:e.clientY}; });
addEventListener('pointermove',e=>{ if(!state.mouse) return;
  state.input.rollLeft=e.clientX<state.mouse.x-24; state.input.rollRight=e.clientX>state.mouse.x+24;
  state.input.pitchUp=e.clientY<state.mouse.y-24; state.input.pitchDown=e.clientY>state.mouse.y+24; });
addEventListener('pointerup',()=>{ state.mouse=null; state.input.rollLeft=state.input.rollRight=state.input.pitchUp=state.input.pitchDown=false; });
document.getElementById('mute').onclick=(e)=>{ sound.ensure(); const m=sound.toggleMute(); e.target.textContent=m?'🔇 SOUND OFF':'🔊 SOUND ON'; };

let last=performance.now();
function frame(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now;
  if(!state.paused){
    state.t+=dt;
    if(state.mode==='fly'&&state.flight&&!shot){
      const f=state.flight, s=SORTIES[career.sortie];
      ashFrontAdvance(state.fronts,dt);
      const dens=ashDensityAt(state.fronts,f.x,f.z);
      stepFlight(f,state.input,dt,{crosswind:Math.sin(state.t*0.23)*s.wind*0.8,ashDensity:dens},aircraft(),fx());
      const next=state.rings.find(r=>!r.taken);
      if(next&&Math.hypot(f.x-next.x,f.y-next.y,f.z-next.z)<230){ next.taken=true; sound.ringChime();
        toast(`GATE ${state.rings.filter(r=>r.taken).length}/${s.rings} ✓`); }
      if(f.heat>92&&state.t-state.warnedHeat>4){ state.warnedHeat=state.t; sound.warning(); toast('⚠ ENGINE HEAT — LEAVE THE ASH COLUMN'); }
      if(f.stall&&state.t-state.warnedHeat>4){ state.warnedHeat=state.t; sound.warning(); toast('⚠ STALL — NOSE DOWN, ADD THROTTLE'); }
      state.radioTimer+=dt; if(state.radioTimer>11){ state.radioTimer=0; state.radioIdx++; }
      sound.setEngine(f.thr,true);
      if(f.y<=1&&f.z>700) touchdown();
      if(f.fuel<=0&&f.y<=1) touchdown();
    } else sound.setEngine(0,false);
  }
  render(); updateHudNow();
  requestAnimationFrame(frame);
}

// --- boot / shot states -------------------------------------------------------
if(shot==='hangar'){ startSortie(SHOT_POSES.cover); showHangar(); }
else if(shot==='landing'){ career.sortie=0; startSortie(SHOT_POSES.landing);
  state.flight.dmg={lwing:12,rwing:8,eng:18,hull:6}; state.flight.fuel=31;
  showDebrief({grade:'S',score:95,sinkFpm:-186,centerlineM:4,speedKt:69,gates:4,earned:512,
    notes:['Feather-soft touchdown','Dead on the centreline','Perfect approach speed','Water landing on the lit lane'],
    newFeats:['S-grade landing','PAPI perfect']}); }
else if(SHOT_POSES[shot]){ startSortie(SHOT_POSES[shot]);
  if(shot==='cover'){ state.flight.fuel=64; state.flight.dmg={lwing:9,rwing:6,eng:14,hull:4}; }
  if(shot==='cockpit'){ state.flight.fuel=47; state.flight.dmg={lwing:16,rwing:11,eng:22,hull:9}; state.flight.heat=76; } }
else { startSortie(SHOT_POSES.cover); showHangar(); }
requestAnimationFrame(frame);
