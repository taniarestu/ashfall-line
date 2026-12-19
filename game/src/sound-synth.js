// Sound synth: procedural WebAudio — a dusk music loop, engine that follows
// the throttle, ring chime, warnings, landing thud and UI clicks. No files.
export class SoundSynth{
  constructor(){ this.ctx=null; this.muted=false; this.engine=null; this.musicTimer=null; }
  ensure(){
    if(this.ctx) { if(this.ctx.state==='suspended') this.ctx.resume(); return; }
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
    this.ctx=new AC();
    this.master=this.ctx.createGain(); this.master.gain.value=0.5; this.master.connect(this.ctx.destination);
    // engine: two detuned saws through a lowpass, gain follows throttle
    this.engineGain=this.ctx.createGain(); this.engineGain.gain.value=0;
    const filt=this.ctx.createBiquadFilter(); filt.type='lowpass'; filt.frequency.value=420;
    this.osc1=this.ctx.createOscillator(); this.osc1.type='sawtooth';
    this.osc2=this.ctx.createOscillator(); this.osc2.type='square';
    this.osc1.connect(filt); this.osc2.connect(filt); filt.connect(this.engineGain); this.engineGain.connect(this.master);
    this.osc1.start(); this.osc2.start();
    this.startMusic();
  }
  startMusic(){
    const notes=[220,261.6,329.6,392,329.6,261.6,196,246.9]; let i=0;
    const play=()=>{ if(!this.ctx||this.muted) return;
      const o=this.ctx.createOscillator(), g=this.ctx.createGain();
      o.type='triangle'; o.frequency.value=notes[i%notes.length]; i++;
      g.gain.setValueAtTime(0.10,this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001,this.ctx.currentTime+0.9);
      o.connect(g); g.connect(this.master); o.start(); o.stop(this.ctx.currentTime+0.95); };
    play(); this.musicTimer=setInterval(play,620);
  }
  setEngine(thr, flying){
    if(!this.ctx) return;
    const on=flying&&!this.muted;
    this.engineGain.gain.setTargetAtTime(on?0.05+thr*0.10:0,this.ctx.currentTime,0.1);
    const f=52+thr*95; this.osc1.frequency.setTargetAtTime(f,this.ctx.currentTime,0.1);
    this.osc2.frequency.setTargetAtTime(f*1.5+3,this.ctx.currentTime,0.1);
  }
  blip(freq,dur=0.18,type='sine',vol=0.22){
    if(!this.ctx||this.muted) return;
    const o=this.ctx.createOscillator(), g=this.ctx.createGain();
    o.type=type; o.frequency.value=freq;
    g.gain.setValueAtTime(vol,this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,this.ctx.currentTime+dur);
    o.connect(g); g.connect(this.master); o.start(); o.stop(this.ctx.currentTime+dur+0.02);
  }
  ringChime(){ this.blip(880,0.25); setTimeout(()=>this.blip(1318,0.35),90); }
  warning(){ this.blip(196,0.22,'square',0.16); }
  uiClick(){ this.blip(660,0.07,'triangle',0.14); }
  landingThud(hard){
    if(!this.ctx||this.muted) return;
    const o=this.ctx.createOscillator(), g=this.ctx.createGain();
    o.type='sine'; o.frequency.setValueAtTime(hard?90:64,this.ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(34,this.ctx.currentTime+0.4);
    g.gain.setValueAtTime(hard?0.5:0.32,this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,this.ctx.currentTime+0.45);
    o.connect(g); g.connect(this.master); o.start(); o.stop(this.ctx.currentTime+0.5);
  }
  toggleMute(){ this.muted=!this.muted; if(this.master) this.master.gain.value=this.muted?0:0.5; return this.muted; }
}
