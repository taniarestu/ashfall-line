// Refit hangar: 16 real refits bought with career credits, plus 20 feats.
// Every refit changes a number the flight model actually reads.
export const REFITS = [
  ['Long-range tank','+35% fuel',300,'fuel'],['Ash filter','engine heat -45%',420,'filter'],
  ['Hull plating','hull damage -40%',380,'armor'],['Wing spar kit','wing damage -40%',340,'wing'],
  ['Turbo prop','+12 kt top speed',460,'speed'],['Feathering prop','stall speed -8 kt',360,'stall'],
  ['Crosswind rudder','crosswind drift -35%',320,'rudder'],['PAPI receiver','landing guide lights',260,'papi'],
  ['Weather scope','ash fronts on scope',300,'scope'],['Nav strobe pack','ring glow + visibility',180,'strobe'],
  ['Float reinforcement','water landing softer',280,'floats'],['Engine cowl vents','heat cools 2x faster',300,'vents'],
  ['Trim tabs','pitch steadier in ash',240,'trim'],['Rescue winch','rescue sorties +50% pay',400,'winch'],
  ['Cargo nets','supply drops steadier',220,'cargo'],['Night glass','cockpit dials brighter',200,'glass'],
].map(([name,desc,cost,key])=>({name,desc,cost,key}));
export const FEATS = ['First splashdown','S-grade landing','Through the ash','Crosswind master','Ring streak x5','No-damage sortie','Fuel fumes landing','Night mail delivered','Lighthouse keeper','Caldera evacuee','Stall recovered','PAPI perfect','Water rescue hero','Ash surveyor','Three fronts dodged','Hangar regular','Merak loyalist','Sunda speedster','Caldera survivor','Ashfall Line legend'];
export function refitEffects(owned){
  const has=k=>owned.includes(k);
  return { fuelMul:has('fuel')?1.35:1, heatMul:has('filter')?0.55:1, armorMul:has('armor')?0.6:1,
    wingMul:has('wing')?0.6:1, speedBonus:has('speed')?12:0, stallBonus:has('stall')?-8:0,
    driftMul:has('rudder')?0.65:1, coolMul:has('vents')?2:1, floatMul:has('floats')?0.6:1 };
}
export function pilotRank(credits){ return credits>=6000?'Ashfall Captain':credits>=3500?'Relief Pilot':credits>=1800?'Strait Runner':credits>=700?'Coastal Pilot':'Cadet'; }
