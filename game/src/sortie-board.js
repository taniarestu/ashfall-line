// Sortie board: 8 named relief sorties across the Sunda Strait, each with a
// different job, destination, ring count, wind and ash pressure.
export const SORTIES = [
  { name:'Carita Dawn', job:'Ring run', dest:'Carita water lane', rings:4, wind:6, ash:18, pay:420, brief:'Thread the dawn gates off Carita beach, then splash down on the lit water lane.' },
  { name:'Rakata Approach', job:'Medevac', dest:'Rakata Island strip', rings:5, wind:9, ash:22, pay:560, brief:'Pick up two medics under the smoking cone and bring them home before ash closes Rakata.' },
  { name:'Panaitan Crosswind', job:'Supply drop', dest:'Panaitan lighthouse', rings:5, wind:17, ash:20, pay:640, brief:'Drop serum crates to the lighthouse keepers in a hard crosswind off Panaitan.' },
  { name:'Lighthouse Relief', job:'Lighthouse relief', dest:'Anyer light', rings:6, wind:12, ash:26, pay:720, brief:'Relieve the Anyer light crew and thread the harbour gates on the way back.' },
  { name:'Ash Survey', job:'Ash survey', dest:'Krakatau rim', rings:7, wind:14, ash:34, pay:880, brief:'Fly the survey rings through the ash column so Merak knows where the front will fall.' },
  { name:'Night Mail', job:'Night mail', dest:'Bakauheni pier', rings:6, wind:10, ash:24, pay:760, brief:'Carry the night mail across the strait by nav lights and PAPI alone.' },
  { name:'Water Rescue', job:'Water rescue', dest:'Sebesi rescue raft', rings:7, wind:15, ash:30, pay:980, brief:'Find the Sebesi raft, mark it with rings, and land on open water beside it.' },
  { name:'Caldera Evacuation', job:'Final evacuation', dest:'Caldera village', rings:8, wind:19, ash:40, pay:1400, brief:'Last flight out of the caldera village before Krakatau blows again. Everyone counts on you.' },
];
export const AIRCRAFT = [
  { name:'PK-ASH "Merak"', role:'Twin-float relief boat', spd:72, fuel:78, armor:64, agility:70, color:'#f97316' },
  { name:'PK-SUN "Sunda"', role:'Fast courier seaplane', spd:92, fuel:58, armor:46, agility:88, color:'#38bdf8' },
  { name:'PK-KRA "Caldera"', role:'Armoured ash runner', spd:60, fuel:96, armor:94, agility:52, color:'#fde047' },
];
export function sortieBanner(i){ const s=SORTIES[i]; return `SORTIE ${i+1}/8 · ${s.name} — ${s.job} → ${s.dest}`; }
