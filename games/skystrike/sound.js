export class FlightAudio{
 constructor(){this.ctx=null;this.muted=false;this.lastWarning=-10;this.lastLock=false}
 async start(){if(!this.ctx){const c=this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.master=c.createGain();this.master.gain.value=.6;const limit=c.createDynamicsCompressor();this.master.connect(limit).connect(c.destination);this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const data=this.noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;this.engine=c.createBufferSource();this.engine.buffer=this.noise;this.engine.loop=true;this.filter=c.createBiquadFilter();this.filter.type='lowpass';this.engineGain=c.createGain();this.engineGain.gain.value=0;this.engine.connect(this.filter).connect(this.engineGain).connect(this.master);this.engine.start();this.turbine=c.createOscillator();this.turbine.type='sawtooth';this.turbineGain=c.createGain();this.turbineGain.gain.value=0;this.turbine.connect(this.turbineGain).connect(this.master);this.turbine.start();this.pulse=c.createOscillator();this.pulse.type='sine';this.pulseGain=c.createGain();this.pulseGain.gain.value=0;this.pulse.connect(this.pulseGain).connect(this.engineGain.gain);this.pulse.start()}await this.ctx.resume()}
 toggle(){this.muted=!this.muted;if(this.ctx)this.master.gain.setTargetAtTime(this.muted?0:.6,this.ctx.currentTime,.05);return this.muted}
 beep(freq,duration=.1,gain=.06){if(!this.ctx)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(gain,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(g).connect(this.master);o.start();o.stop(c.currentTime+duration);o.onended=()=>{o.disconnect();g.disconnect()}}
 burst(duration,frequency,gain){if(!this.ctx)return;const c=this.ctx,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=this.noise;f.type='lowpass';f.frequency.setValueAtTime(frequency,c.currentTime);f.frequency.exponentialRampToValueAtTime(70,c.currentTime+duration);g.gain.setValueAtTime(gain,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);n.connect(f).connect(g).connect(this.master);n.start();n.stop(c.currentTime+duration);n.onended=()=>{n.disconnect();f.disconnect();g.disconnect()}}
 play(type){if(type==='cannon'){this.burst(.12,2100,.25);this.beep(48,.055,.055)}else if(type==='gun'){this.burst(.09,3200,.21);this.beep(75,.045,.04)}else if(type==='explosion'){this.burst(1.7,1800,.7);this.beep(45,.6,.17)}else if(type==='missile'){this.burst(.8,3200,.18);this.beep(480,.12,.04)}else if(type==='bomb')this.burst(.18,800,.13);else if(type==='touchdown'){this.burst(.6,950,.35)}else if(type==='hit')this.burst(.2,1800,.2)}
 update({speed,maxSpeed=390,engine='afterburner',active,boost,warning,locked}){
  if(!this.ctx)return;const c=this.ctx,throttle=Math.min(speed/maxSpeed,1),piston=engine==='piston';
  this.filter.frequency.setTargetAtTime(piston?220+throttle*600:150+throttle*1100,c.currentTime,.2);
  this.engineGain.gain.setTargetAtTime(active?(piston?.04+throttle*.09:.035+throttle*.13)+(boost?.04:0):0,c.currentTime,.15);
  this.turbine.type=piston?'triangle':'sawtooth';
  this.turbine.frequency.setTargetAtTime(piston?35+throttle*65:(engine==='turbofan'?42:60)+throttle*(engine==='turbofan'?65:110),c.currentTime,.2);
  this.turbineGain.gain.setTargetAtTime(active?(piston?.055:.012):0,c.currentTime,.15);
  this.pulse.frequency.setTargetAtTime(18+throttle*32,c.currentTime,.2);this.pulseGain.gain.setTargetAtTime(active&&piston?.025:0,c.currentTime,.15);
  if(active&&warning&&c.currentTime-this.lastWarning>.7){this.beep(880,.15,.08);this.lastWarning=c.currentTime}
  if(active&&locked&&!this.lastLock)this.beep(1250,.15,.055);this.lastLock=locked;
 }
}
