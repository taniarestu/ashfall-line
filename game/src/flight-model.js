// Flight model: throttle, pitch, roll, stall, fuel, crosswind drift and
// per-surface damage. Pure step function so the feel is tunable in one place.
export function createFlight(aircraft, fx){
  return { x:0, y:420, z:0, hdg:0, pitch:0, roll:0, spd:78, thr:0.62,
    fuel:100*fx.fuelMul, heat:18, stall:false, airborne:true,
    dmg:{lwing:0,rwing:0,eng:0,hull:0}, vspeed:0, shake:0 };
}
export function stepFlight(f, input, dt, env, aircraft, fx){
  const maxSpd = 62 + aircraft.spd*0.55 + fx.speedBonus;
  if(input.thrUp) f.thr=Math.min(1,f.thr+dt*0.45);
  if(input.thrDown) f.thr=Math.max(0,f.thr-dt*0.45);
  const pitchT = (input.pitchUp?0.32:0)+(input.pitchDown?-0.36:0);
  const rollT = (input.rollLeft?-0.85:0)+(input.rollRight?0.85:0);
  f.pitch += (pitchT-f.pitch)*Math.min(1,dt*3.2);
  f.roll += (rollT-f.roll)*Math.min(1,dt*3.6);
  const stallSpeed = 52 - aircraft.agility*0.12 + fx.stallBonus;
  f.stall = f.spd < stallSpeed && f.y > 4;
  const target = f.thr*maxSpd - f.pitch*38 - Math.abs(f.roll)*7;
  f.spd += (target-f.spd)*Math.min(1,dt*0.55);
  if(f.stall){ f.pitch -= dt*0.5; f.spd += dt*16; }
  f.hdg += Math.sin(f.roll)*dt*(0.55+aircraft.agility/160);
  f.vspeed = Math.sin(f.pitch)*f.spd*1.35 - (f.stall?260:0) - Math.max(0,58-f.spd)*2.2;
  f.y = Math.max(0, f.y + f.vspeed*dt/60*3.2);
  const drift = env.crosswind*fx.driftMul*dt*0.55;
  f.x += (Math.sin(f.hdg)*f.spd*0.55 + drift)*dt;
  f.z += Math.cos(f.hdg)*f.spd*0.55*dt;
  f.fuel = Math.max(0, f.fuel - dt*(0.32+f.thr*0.85)*(100/Math.max(40,aircraft.fuel)));
  const inAsh = env.ashDensity>0.25;
  f.heat += dt*((inAsh?9*env.ashDensity*fx.heatMul:-4*fx.coolMul) + f.thr*1.6 - 1.2);
  f.heat = Math.max(0, Math.min(130, f.heat));
  if(f.heat>100){ f.dmg.eng=Math.min(100,f.dmg.eng+dt*3.2); f.shake=Math.min(1,f.shake+dt*2); }
  if(env.ashDensity>0.6){ const d=dt*env.ashDensity*1.4; f.dmg.lwing=Math.min(100,f.dmg.lwing+d*fx.wingMul); f.dmg.rwing=Math.min(100,f.dmg.rwing+d*fx.wingMul); }
  f.shake = Math.max(0, f.shake - dt*1.4) + (inAsh?dt*env.ashDensity*0.7:0);
  return f;
}
export function airframePct(f){ const d=f.dmg; return Math.max(0,Math.round(100-(d.lwing+d.rwing+d.eng+d.hull)/4)); }
