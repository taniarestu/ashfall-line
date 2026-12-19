// Landing grade: S/A/B/C/D from sink rate, centreline error and touchdown
// speed, with a readable crash reason when the arrival is not survivable.
export function gradedLanding({sinkFpm, centerlineM, speedKt, surface}){
  const sink=Math.abs(sinkFpm);
  let score=100 - Math.max(0,sink-180)/9 - centerlineM*1.1 - Math.max(0,speedKt-72)*1.3;
  score=Math.max(0,Math.round(score));
  const grade = score>=92?'S':score>=80?'A':score>=64?'B':score>=45?'C':'D';
  const notes=[];
  notes.push(sink<220?'Feather-soft touchdown':sink<420?'Firm arrival':'Heavy arrival — check the floats');
  notes.push(centerlineM<8?'Dead on the centreline':centerlineM<22?'Near the centreline':'Well off centreline');
  notes.push(speedKt<74?'Perfect approach speed':speedKt<90?'A touch fast':'Hot and long');
  notes.push(surface==='water'?'Water landing on the lit lane':'Strip landing between the lamps');
  return { grade, score, sinkFpm:Math.round(sinkFpm), centerlineM:Math.round(centerlineM), speedKt:Math.round(speedKt), notes };
}
export function crashReason({sinkFpm, speedKt, rollDeg, surface}){
  if(Math.abs(rollDeg)>38) return `Wingtip strike: banked ${Math.round(Math.abs(rollDeg))}° at touchdown — level the wings before the flare.`;
  if(Math.abs(sinkFpm)>950) return `Sink rate ${Math.round(Math.abs(sinkFpm))} fpm at impact — flare earlier and carry more throttle.`;
  if(speedKt>118) return `Touchdown at ${Math.round(speedKt)} kt — far too fast for a ${surface} arrival.`;
  return `Hard arrival at ${Math.round(speedKt)} kt, sink ${Math.round(Math.abs(sinkFpm))} fpm — the airframe could not take it.`;
}
export function papiState(glideError){ // 4 lamps: white = high, red = low
  if(glideError>14) return ['W','W','W','W'];
  if(glideError>4) return ['W','W','W','R'];
  if(glideError>-4) return ['W','W','R','R'];
  if(glideError>-14) return ['W','R','R','R'];
  return ['R','R','R','R'];
}
