// HUD overlay: always-on flight data on dark backdrops — altitude, speed,
// heading tape, fuel, airframe, throttle, wind, sortie banner, ash countdown
// and ATC radio lines.
import { airframePct } from './flight-model.js';
export function headingText(hdg){
  const deg=((hdg*180/Math.PI)%360+360)%360;
  const pts=['N','NE','E','SE','S','SW','W','NW'];
  return `${String(Math.round(deg)).padStart(3,'0')}° ${pts[Math.round(deg/45)%8]}`;
}
export function headingTape(hdg){
  const deg=((hdg*180/Math.PI)%360+360)%360;
  let out='';
  for(let d=-40;d<=40;d+=10){
    const v=((Math.round((deg+d)/10)*10)%360+360)%360;
    out += (d===0?` ▸${String(v).padStart(3,'0')}◂ `:` ${String(v).padStart(3,'0')} `);
  }
  return out;
}
export function updateHud(els, s){
  const f=s.flight;
  els.alt.textContent=`ALT ${Math.round(f.y*3.28)} ft`;
  els.spd.textContent=`SPD ${Math.round(f.spd)} kt`;
  els.hdg.textContent=headingTape(f.hdg);
  els.fuel.textContent=`FUEL ${Math.round(f.fuel)}%`;
  els.fuel.classList.toggle('warn', f.fuel<22);
  els.frame.textContent=`AIRFRAME ${airframePct(f)}%`;
  els.thr.textContent=`THR ${Math.round(f.thr*100)}%`;
  els.wind.textContent=`WIND ${s.windKt} kt · XWIND ${s.crosswind>0?'+':''}${Math.round(s.crosswind)} kt`;
  els.banner.textContent=s.banner;
  els.objective.textContent=s.objective;
  els.ash.textContent=`ASH FRONT CLOSES FIELD IN ${Math.floor(s.ashSecs/60)}:${String(s.ashSecs%60).padStart(2,'0')}`;
  els.ash.classList.toggle('warn', s.ashSecs<150);
  els.radio.textContent=s.radio;
  els.heat.textContent=`ENG HEAT ${Math.round(f.heat)}°`;
  els.heat.classList.toggle('warn', f.heat>85);
}
export const ATC_LINES = [
  'ATC Merak: Ashfall One, wind 240 at 14, ash front east of Rakata, report the gates.',
  'ATC Merak: Carita water lane is lit, PAPI serviceable, crosswind from the strait.',
  'ATC Merak: Krakatau venting again — stay clear of the column, heat will climb fast.',
  'ATC Merak: Anyer strip still open, but Front B is closing it. Divert or push, your call.',
  'ATC Merak: Rescue boat inbound to Sebesi, sea state moderate, good luck out there.',
];
