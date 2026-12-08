import * as T from './three.module.js';
import {resetEnemy,steerEnemy} from './enemy-ai.js';
import {createJet,updateJetVisuals} from './aircraft.js';
import {createBase,updateBaseVisuals} from './bases.js';
import {createEffects,createProjectileModel,orientProjectile} from './effects.js';
import {improveEnvironment} from './environment.js';
const $=id=>document.getElementById(id), scene=new T.Scene();scene.background=new T.Color(0x91b5c8);scene.fog=new T.FogExp2(0x91b5c8,.00018);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);document.body.prepend(renderer.domElement);const camera=new T.PerspectiveCamera(65,innerWidth/innerHeight,1,14000);scene.add(new T.HemisphereLight(0xd9efff,0x62603b,2.5));const sun=new T.DirectionalLight(0xffe4bb,2.5);sun.position.set(-1000,2200,600);scene.add(sun);
const mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.8});const materials={land:mat(0x74836c),water:mat(0x416f86),jet:mat(0x374a52),wing:mat(0x596b72),hot:mat(0xd77148),building:mat(0x8a8a77)};
function box(w,h,d,m,x=0,y=0,z=0,parent=scene){let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;parent.add(o);return o}
box(24000,15,24000,materials.water,0,-20,0);box(3100,30,9000,materials.land,1000,-12,-3000);box(3000,32,7000,materials.land,-2500,-10,-3800);
let seed=73;function rand(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}for(let i=0;i<100;i++){let x=(rand()-.5)*12000,z=-rand()*10000; if(Math.abs(x)<2100)continue;let mountain=new T.Mesh(new T.ConeGeometry(180+rand()*500,180+rand()*650,5),mat(0x687c70));mountain.position.set(x,30,z);scene.add(mountain)}
const environment=improveEnvironment(scene,renderer,sun,materials),vfx=createEffects(scene);
function makeJet(enemy=false,variant='falcon'){const g=createJet(variant,enemy);scene.add(g);return g}
const jet=makeJet(),wraith=makeJet(false,'wraith');wraith.visible=false;
const targets=[],enemies=[],shots=[];const bases=[[-700,-1700,'ALPHA'],[900,-3700,'BRAVO'],[-1100,-6000,'CHARLIE']];
for(const [x,z,name] of bases)targets.push(...createBase(scene,x,z,name));
for(let i=0;i<6;i++){const mesh=makeJet(true);const e={mesh,hp:95,maxHp:95,r:24,phase:i*1.7,ground:false};resetEnemy(e,i);enemies.push(e)}
for(let i=0;i<targets.length;i++){const t=targets[i];t.maxHp=[180,160,220][i%3];t.hp=t.maxHp;t.radar=i%3===2;t.gunTimer=1+i*.17;t.missileTimer=5+i;}
const marker=new T.Mesh(new T.RingGeometry(22,28,40),new T.MeshBasicMaterial({color:0xffc36b,side:T.DoubleSide}));marker.rotation.x=-Math.PI/2;scene.add(marker);
const PLAYER_STRENGTH=6,MAX_HULL=100*PLAYER_STRENGTH;
const home=new T.Vector3(0,380,700);
createBase(scene,0,700,'HOME',true);
let pos=home.clone(),yaw=0,pitch=0,bank=0,roll=0,speed=220,hull=MAX_HULL,bombs=12,missiles=12,state='ready',time=0,gunCD=0,bombCD=0,missileCD=0,enemyCD=0,safetyTimer=4,locked=null,lockTime=0,lastTarget=null;const keys={},pressed={},forward=new T.Vector3(),up=new T.Vector3(0,1,0);let audio;
function tone(freq,dur=.07){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.type='sawtooth';o.frequency.value=freq;g.gain.setValueAtTime(.025,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+dur)}
function explode(p,size=35){vfx.explosion(p,size);tone(65,.3)}
function hit(t,damage){if(t.hp<=0)return;t.hp-=damage*PLAYER_STRENGTH;if(t.hp<=0){explode(t.mesh.position,t.ground?65:30);t.mesh.visible=false}}
function projectile(type,p,v,target=null){const m=createProjectileModel(type==='sam'?'missile':type);m.position.copy(p);orientProjectile(m,v);scene.add(m);shots.push({mesh:m,v:v.clone(),type,target,life:type==='gun'?2.2:type==='sam'?7:18})}
const missionBrief='HARD SORTIE: six interceptors defend armored bases. Destroy radar towers to stop their homing missiles. Boost and turn hard when warned. Neutralize all nine targets; return to base to rearm.';
function clearInput(){for(const k in keys)keys[k]=false;for(const k in pressed)pressed[k]=false}
function clearProjectiles(){for(const s of shots){scene.remove(s.mesh)}shots.length=0}
function resetAircraft(){pos.copy(home);yaw=pitch=bank=roll=0;speed=220;hull=MAX_HULL;bombs=12;missiles=12;safetyTimer=4;gunCD=bombCD=missileCD=0;enemyCD=1.4;locked=lastTarget=null;lockTime=0;forward.set(0,0,-1);clearInput();clearProjectiles();camera.position.set(0,410,795);$('damage').style.boxShadow='none'}
function showMenu(title,brief,button){clearInput();$('overlay').classList.remove('hidden');$('title').textContent=title;$('brief').textContent=brief;$('start').textContent=button;$('aircraft').disabled=state==='paused';$('return').classList.toggle('hidden',state!=='paused')}
function finish(won){state='ended';showMenu(won?'Mission complete.':'Aircraft lost.',won?'All nine installations neutralized. The coast is clear. Launch again for another sortie.':'Your sortie is over. Keep altitude above the terrain and move quickly through enemy defenses.','FLY AGAIN')}
function reset(){resetAircraft();vfx.clear();time=0;for(const t of [...targets,...enemies]){t.hp=t.maxHp;t.mesh.visible=true;t.gunTimer=2;t.missileTimer=6}enemies.forEach(resetEnemy);resume()}
function resume(){clearInput();state='playing';$('overlay').classList.add('hidden');$('start').blur()}
function pause(){if(state!=='playing')return;state='paused';showMenu('Flight menu.',missionBrief+' Your flight is paused. Press Esc to resume.','RESUME FLIGHT')}
function returnToBase(){if(state!=='playing'&&state!=='paused')return;resetAircraft();pos.set(0,30,700);state='base';showMenu('Back at base.','Aircraft repaired. Bombs and missiles replenished. Your mission progress is saved for this sortie. Launch when you are ready.','LAUNCH FROM BASE')}
$('return').onclick=returnToBase;
$('start').onclick=()=>{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();if(state==='paused')resume();else if(state==='base'){resetAircraft();resume()}else reset()};
const flightKeys=new Set(['Space','ShiftLeft','ShiftRight','KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','KeyB','KeyM','KeyR','Escape']);
addEventListener('keydown',e=>{
 if(!flightKeys.has(e.code))return;
 if(e.code==='Escape'){e.preventDefault();if(!e.repeat){if(state==='playing')pause();else if(state==='paused')resume()}return}
 if(e.code==='KeyR'&&(state==='playing'||state==='paused')){e.preventDefault();if(!e.repeat)returnToBase();return}
 if(state!=='playing')return;
 e.preventDefault();if(!e.repeat)pressed[e.code]=true;keys[e.code]=true;
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{clearInput();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();pause()}});
const radar=$('radar').getContext('2d');function hud(){let n=targets.filter(t=>t.hp<=0).length;$('objective').textContent=`HARD · ${n} / 9 TARGETS NEUTRALIZED`;$('telemetry').innerHTML=`${Math.round(speed*3.6)} <small>KM/H</small><br>${Math.round(pos.y)} <small>M ALTITUDE</small><br>${Math.max(0,Math.round(hull/MAX_HULL*100))}% <small>HULL · 6× ARMOR</small><br>${Math.round(T.MathUtils.euclideanModulo(-yaw*180/Math.PI,360))}° <small>HEADING</small> · ${Math.round(roll*180/Math.PI)}° <small>ROLL</small>${keys.ShiftLeft||keys.ShiftRight?' · BOOST':''}`;$('weapons').innerHTML=`FIREPOWER <b>6×</b><br>GUN <b>∞</b><br>BOMBS <b>${bombs}</b><br>IR MISSILES <b>${missiles}</b>`;$('lock').textContent=locked?(lockTime>.7?`TARGET ${Math.ceil(locked.hp/locked.maxHp*100)}% · M TO FIRE`:'ACQUIRING HEAT SIGNATURE'):'';$('reticle').style.borderColor=lockTime>.7?'#ffc36b':'#b1ffcd88';$('notice').textContent=state==='playing'?(shots.some(s=>s.type==='sam'&&s.life>0)?'MISSILE INBOUND • BOOST AND BREAK HARD':pos.y<90?'PULL UP • LOW ALTITUDE':`${targets.find(t=>t.hp>0)?.name||'ALL'} BASE · ${Math.round(pos.distanceTo(targets.find(t=>t.hp>0)?.mesh.position||pos))} M`):'OPERATION SILENT COAST';radar.clearRect(0,0,160,160);radar.strokeStyle='#8ebbad44';radar.beginPath();radar.arc(80,80,50,0,7);radar.moveTo(80,0);radar.lineTo(80,160);radar.moveTo(0,80);radar.lineTo(160,80);radar.stroke();for(const t of [...targets,...enemies]){if(t.hp<=0)continue;let d=t.mesh.position.clone().sub(pos),x=(d.x*Math.cos(yaw)+d.z*Math.sin(yaw))/65,y=(-d.x*Math.sin(yaw)+d.z*Math.cos(yaw))/65;if(Math.hypot(x,y)>75)continue;radar.fillStyle=t.ground?'#ffc27a':'#ff7969';radar.fillRect(78+x,78+y,4,4)}radar.fillStyle='#bbffcf';radar.beginPath();radar.moveTo(80,73);radar.lineTo(75,85);radar.lineTo(85,85);radar.fill()}
let last=performance.now();function animate(now){requestAnimationFrame(animate);let dt=Math.min((now-last)/1000,.04);last=now;if(state==='playing'){time+=dt;safetyTimer-=dt;let agile=$('aircraft').value==='falcon'?1:0.75;pitch=T.MathUtils.clamp(pitch+((keys.KeyW?1:0)-(keys.KeyS?1:0))*dt*.7*agile,-1.1,1.1);let turn=(keys.KeyA?1:0)-(keys.KeyD?1:0);yaw+=turn*dt*.7*agile;bank=T.MathUtils.lerp(bank,turn*.65,dt*4);roll+=((keys.KeyQ?1:0)-(keys.KeyE?1:0))*dt*2.4*agile;roll=T.MathUtils.euclideanModulo(roll+Math.PI,Math.PI*2)-Math.PI;speed=T.MathUtils.damp(speed,keys.ShiftLeft||keys.ShiftRight?390:220,2.5,dt);forward.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));pos.addScaledVector(forward,speed*dt);if(pos.y<15){hull=0;explode(pos);finish(false)}if(pos.y>2200)pos.y=2200;
for(let i=0;i<enemies.length;i++)if(enemies[i].hp>0)steerEnemy(enemies[i],pos,forward,speed,time,dt,i);
locked=null;let best=.94;for(const t of [...targets,...enemies]){if(t.hp<=0)continue;let d=t.mesh.position.clone().sub(pos),dist=d.length(),dot=d.normalize().dot(forward);if(dist<2300&&dot>best){locked=t;best=dot}}lockTime=locked&&locked===lastTarget?lockTime+dt:0;lastTarget=locked;
gunCD-=dt;bombCD-=dt;missileCD-=dt;enemyCD-=dt;if((keys.Space||pressed.Space)&&gunCD<=0){projectile('gun',pos.clone().addScaledVector(forward,28),forward.clone().multiplyScalar(speed+1100));gunCD=.075;tone(110)}if((keys.KeyB||pressed.KeyB)&&bombCD<=0&&bombs>0){projectile('bomb',pos.clone().add(new T.Vector3(0,-5,0)),forward.clone().multiplyScalar(speed));bombs--;bombCD=.45;tone(200)}if((keys.KeyM||pressed.KeyM)&&missileCD<=0&&missiles>0&&locked&&lockTime>.7){projectile('missile',pos.clone().addScaledVector(forward,28),forward.clone().multiplyScalar(550),locked);missiles--;missileCD=.7;tone(650,.2)}
pressed.Space=pressed.KeyB=pressed.KeyM=false;
let incoming=shots.filter(s=>s.type==='sam').length;
for(const t of [...targets,...enemies]){
 if(t.hp<=0)continue;t.gunTimer-=dt;t.missileTimer-=dt;const distance=t.mesh.position.distanceTo(pos);
 if(safetyTimer>0)continue;
 if(t.gunTimer<=0&&distance<2100){
  const origin=t.mesh.position.clone().add(new T.Vector3(0,t.ground?28:0,0));
  const lead=Math.min(distance/620,2.6);const aim=pos.clone().addScaledVector(forward,speed*lead).add(new T.Vector3((rand()-.5)*30,(rand()-.5)*20,(rand()-.5)*30)).sub(origin).normalize().multiplyScalar(620);
  projectile('enemy',origin,aim);t.gunTimer=t.ground?.9:.65;
 }
 if(t.radar&&t.missileTimer<=0&&distance<2300&&distance>350&&incoming<3){const origin=t.mesh.position.clone().add(new T.Vector3(0,55,0));projectile('sam',origin,pos.clone().sub(origin).normalize().multiplyScalar(350));t.missileTimer=8+rand()*3;incoming++;tone(950,.2)}
}
for(let i=shots.length-1;i>=0;i--){let s=shots[i],prev=s.mesh.position.clone();s.life-=dt;if(s.type==='bomb')s.v.y-=65*dt;if(s.type==='sam'){const a=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,-1),s.v.clone().normalize()),b=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,-1),pos.clone().sub(prev).normalize());a.rotateTowards(b,dt*.4);s.v.set(0,0,-350).applyQuaternion(a);}if(s.type==='missile'&&s.target.hp>0){let desired=s.target.mesh.position.clone().add(new T.Vector3(0,s.target.ground?20:0,0)).sub(prev).normalize().multiplyScalar(650);s.v.lerp(desired,Math.min(1,dt*3.8))}s.mesh.position.addScaledVector(s.v,dt);orientProjectile(s.mesh,s.v);if(s.type==='missile'||s.type==='sam')vfx.trail(s.mesh.position,s.v,dt,s);let p=s.mesh.position;
if(s.type==='enemy'||s.type==='sam'){const impact=new T.Line3(prev,p).closestPointToPoint(pos,true,new T.Vector3());if(impact.distanceTo(pos)<(s.type==='sam'?26:18)){hull-=(s.type==='sam'?34:12)*($('aircraft').value==='wraith'?.7:1);if(s.type==='sam')explode(p,25);s.life=0;$('damage').style.boxShadow='inset 0 0 120px #ff3c1777';setTimeout(()=>$('damage').style.boxShadow='none',140);if(hull<=0)finish(false)}}else if(s.type!=='bomb'){let segment=new T.Line3(prev,p),closest=new T.Vector3();for(const t of [...targets,...enemies]){if(t.hp<=0)continue;segment.closestPointToPoint(t.mesh.position,true,closest);if(closest.distanceTo(t.mesh.position)<t.r){hit(t,s.type==='gun'?14:125);if(s.type==='missile'&&t.hp>0)explode(p,22);s.life=0;break}}}
if(p.y<=12){if(s.type==='bomb'){explode(p,100);for(const t of targets)if(t.mesh.position.distanceTo(p)<150)hit(t,220*(1-t.mesh.position.distanceTo(p)/230))}s.life=0}if(s.life<=0){scene.remove(s.mesh);shots.splice(i,1)}}
let fall=(forward.y*speed+Math.sqrt((forward.y*speed)**2+130*Math.max(0,pos.y-12)))/65;marker.position.copy(pos).addScaledVector(forward,speed*fall);marker.position.y=13;
if(targets.every(t=>t.hp<=0))finish(true);if(Math.abs(pos.x)>10000||Math.abs(pos.z)>12000){yaw=Math.atan2(pos.x,pos.z);pitch=0}}
const visualDt=state==='paused'?0:dt;vfx.update(visualDt);updateBaseVisuals(time);
const active=$('aircraft').value==='wraith'?wraith:jet;jet.visible=active===jet;wraith.visible=active===wraith;
active.position.copy(pos);active.rotation.set(pitch,yaw,bank+roll,'YXZ');updateJetVisuals(active,time,!!(keys.ShiftLeft||keys.ShiftRight));for(const e of enemies)if(e.hp>0)updateJetVisuals(e.mesh,time,false);
let back=new T.Vector3(0,23,78).applyAxisAngle(up,yaw).add(pos);camera.position.lerp(back,1-Math.exp(-dt*6));camera.lookAt(pos.clone().addScaledVector(new T.Vector3(-Math.sin(yaw),.035,-Math.cos(yaw)),200));environment.update(pos);
hud();renderer.render(scene,camera)}camera.position.set(0,410,795);requestAnimationFrame(animate);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
