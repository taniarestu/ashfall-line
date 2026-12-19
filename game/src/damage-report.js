// Damage report: per-surface percentages the cockpit panel and the landing
// debrief both read, so a rough sortie stays visible after touchdown.
export function damageRows(f){
  return [
    ['L-WING', Math.round(f.dmg.lwing)], ['R-WING', Math.round(f.dmg.rwing)],
    ['ENGINE', Math.round(f.dmg.eng)], ['HULL', Math.round(f.dmg.hull)],
  ];
}
export function damageVerdict(f){
  const worst=Math.max(f.dmg.lwing,f.dmg.rwing,f.dmg.eng,f.dmg.hull);
  if(worst<8) return 'Airframe clean — ready to fly again.';
  if(worst<30) return 'Light ash scoring — a wash and inspection will do.';
  if(worst<60) return 'Real damage — hangar time before the next sortie.';
  return 'Barely held together — the mechanics will have words.';
}
