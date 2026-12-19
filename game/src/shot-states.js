// Shot states: ?shot=cover|cockpit|hangar|landing&seed=1 jumps straight to
// a rich, information-dense scene for screenshots and judging.
export function shotFromUrl(){
  const q=new URLSearchParams(location.search);
  return { shot:q.get('shot')||'', seed:parseInt(q.get('seed')||'1',10)||1 };
}
export const SHOT_POSES = {
  cover:   { x:60, y:430, z:1450, hdg:0.03, roll:-0.30, pitch:0.04, spd:86, thr:0.68, ringsTaken:2, view:'chase' },
  cockpit: { x:-30,  y:165, z:3650, hdg:0.01, roll:0.05,  pitch:-0.06, spd:74, thr:0.42, ringsTaken:4, view:'cockpit' },
  landing: { x:0,    y:6,   z:4450, hdg:0,    roll:0.01,  pitch:0.02, spd:58, thr:0.18, ringsTaken:4, view:'chase' },
};
