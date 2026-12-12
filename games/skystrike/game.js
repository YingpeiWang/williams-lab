import * as T from './three.module.js';
import {createFlightMotion,resetFlightMotion,stepFlightAttitude,updateFlightCamera} from './flight-handling.js';
import {REFERENCES} from './aircraft-reference.js?v=hangar44-20261211';
import {AIRCRAFT,aircraftProfile} from './aircraft-profiles.js?v=hangar44-20261211';
import {SEEKER,acquireTarget,createLanding,createTakeoff,sampleFlight,addLandingGear} from './flight-systems.js?v=hangar44-20261211';
import {FlightAudio} from './sound.js?v=hangar44-20261211';
import {drawRadar} from './radar.js';
import {resetEnemy,steerEnemy} from './enemy-ai.js?v=graceful-20261210';
import {createJet,updateJetVisuals} from './aircraft.js?v=hangar44-20261211';
import {createBase,updateBaseVisuals} from './bases.js';
import {createEffects,createProjectileModel,orientProjectile} from './effects.js';
import {improveEnvironment} from './environment.js?v=scenery-20261208';
const $=id=>document.getElementById(id), scene=new T.Scene();scene.background=new T.Color(0x91b5c8);scene.fog=new T.FogExp2(0x91b5c8,.00018);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);document.body.prepend(renderer.domElement);const camera=new T.PerspectiveCamera(65,innerWidth/innerHeight,1,24000);scene.add(new T.HemisphereLight(0xd9efff,0x62603b,2.5));const sun=new T.DirectionalLight(0xffe4bb,2.5);sun.position.set(-1000,2200,600);scene.add(sun);
const mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.8});const materials={land:mat(0x74836c),water:mat(0x416f86),jet:mat(0x374a52),wing:mat(0x596b72),hot:mat(0xd77148),building:mat(0x8a8a77)};
function box(w,h,d,m,x=0,y=0,z=0,parent=scene){let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;parent.add(o);return o}
let seed=73;function rand(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}
const environment=improveEnvironment(scene,renderer,sun,materials),vfx=createEffects(scene);
function makeJet(enemy=false,variant='falcon'){const g=createJet(variant,enemy);scene.add(g);return g}
// Build the selector from the same catalog as the models. Only instantiate jets as requested.
const groups=new Map();
for(const id of ['a10','f22','f35','falcon','wraith',...Object.keys(AIRCRAFT).filter(id=>!['a10','f22','f35','falcon','wraith'].includes(id))]){
 const p=AIRCRAFT[id],category=p.category||'Featured & originals';let group=groups.get(category);
 if(!group){group=document.createElement('optgroup');group.label=category;groups.set(category,group)}
 const option=document.createElement('option');option.value=id;option.textContent=`${p.name} · ${p.role}`;group.append(option);
}
$('aircraft').replaceChildren(...groups.values());$('aircraft').value='a10';$('hangar-count').textContent=`HANGAR · ${Object.keys(AIRCRAFT).length} AIRCRAFT`;
const fleet={},landingGears=[];
function ensureAircraft(id){if(!fleet[id]){fleet[id]=makeJet(false,id);fleet[id].visible=false;landingGears.push(addLandingGear(fleet[id]))}return fleet[id]}
ensureAircraft('a10');
const profile=()=>aircraftProfile($('aircraft').value);const sound=new FlightAudio();let sequence=null,pausedState='playing',sequenceLabel='',gearAmount=1;
const targets=[],enemies=[],shots=[];const bases=[[-700,-1700,'ALPHA'],[900,-3700,'BRAVO'],[-1100,-6000,'CHARLIE']];
for(const [x,z,name] of bases)targets.push(...createBase(scene,x,z,name));
for(let i=0;i<12;i++){const mesh=makeJet(true);const e={mesh,hp:420,maxHp:420,r:24,phase:i*1.7,ground:false};resetEnemy(e,i);enemies.push(e)}
for(let i=0;i<targets.length;i++){const t=targets[i];t.maxHp=[1200,1000,1500][i%3];t.hp=t.maxHp;t.radar=i%3===2;t.gunTimer=1+i*.17;t.missileTimer=5+i;}
const marker=new T.Mesh(new T.RingGeometry(22,28,40),new T.MeshBasicMaterial({color:0xffc36b,side:T.DoubleSide}));marker.rotation.x=-Math.PI/2;scene.add(marker);
const PLAYER_STRENGTH=6,MAX_HULL=100*PLAYER_STRENGTH;
const flightMotion=createFlightMotion();
const home=new T.Vector3(0,380,700);
createBase(scene,0,700,'HOME',true);
let pos=new T.Vector3(0,18,900),yaw=0,pitch=0,bank=0,roll=0,speed=0,hull=MAX_HULL,bombs=profile().bombs,missiles=profile().missiles,state='ready',time=0,gunCD=0,bombCD=0,missileCD=0,enemyCD=0,safetyTimer=4,locked=null,lockTime=0,lastTarget=null;const keys={},pressed={},forward=new T.Vector3(),up=new T.Vector3(0,1,0);
function explode(p,size=35){vfx.explosion(p,size);sound.play('explosion')}
function hit(t,damage){if(t.hp<=0)return;t.hp-=damage*PLAYER_STRENGTH;if(t.hp<=0){explode(t.mesh.position,t.ground?65:30);t.mesh.visible=false}}
function projectile(type,p,v,target=null){const m=createProjectileModel(type==='sam'?'missile':type);m.position.copy(p);orientProjectile(m,v);scene.add(m);shots.push({mesh:m,v:v.clone(),type,target,damage:type==='gun'?profile().gunDamage:125,life:type==='gun'?2.2:type==='enemy'?4:type==='sam'?8:18})}
const missionBrief='EXTREME SORTIE: twelve interceptors defend reinforced bases. Enemy jets also fire homing missiles. Destroy radar towers to stop their homing missiles. Boost and turn hard when warned. Neutralize all nine targets; return to base to rearm.';
function clearInput(){for(const k in keys)keys[k]=false;for(const k in pressed)pressed[k]=false}
function clearProjectiles(){for(const s of shots){scene.remove(s.mesh)}shots.length=0}
function resetAircraft(){resetFlightMotion(flightMotion);delete camera.userData.flightFocus;camera.up.set(0,1,0);pos.set(0,18,900);yaw=pitch=bank=roll=0;speed=0;gearAmount=1;hull=MAX_HULL;bombs=profile().bombs;missiles=profile().missiles;safetyTimer=4;gunCD=bombCD=missileCD=0;enemyCD=1.4;locked=lastTarget=null;lockTime=0;forward.set(0,0,-1);clearInput();clearProjectiles();camera.position.set(65,48,990);$('damage').style.boxShadow='none'}
function showMenu(title,brief,button){clearInput();$('overlay').classList.remove('hidden');$('title').textContent=title;$('brief').textContent=brief;$('start').textContent=button;$('aircraft').disabled=state==='paused';$('return').classList.toggle('hidden',state!=='paused'||pausedState!=='playing')}
function finish(won){state='ended';showMenu(won?'Mission complete.':'Aircraft lost.',won?'All nine installations neutralized. The coast is clear. Launch again for another sortie.':'Your sortie is over. Keep altitude above the terrain and move quickly through enemy defenses.','FLY AGAIN')}
function reset(){resetAircraft();vfx.clear();time=0;for(const t of [...targets,...enemies]){t.hp=t.maxHp;t.mesh.visible=true;t.gunTimer=2;t.missileTimer=6}enemies.forEach(resetEnemy);beginTakeoff()}
function resume(){clearInput();state=pausedState;$('overlay').classList.add('hidden');$('start').blur()}
function pause(){if(!['playing','landing','takeoff'].includes(state))return;pausedState=state;state='paused';showMenu('Flight menu.',missionBrief+' Your flight is paused. Press Esc to resume.','RESUME FLIGHT')}
function beginTakeoff(){resetFlightMotion(flightMotion);clearInput();clearProjectiles();locked=lastTarget=null;lockTime=0;sequence=createTakeoff(pos);state='takeoff';$('overlay').classList.add('hidden');$('start').blur()}
function returnToBase(){if(state!=='playing'&&!(state==='paused'&&pausedState==='playing'))return;resetFlightMotion(flightMotion);clearInput();clearProjectiles();locked=lastTarget=null;lockTime=0;sequence=createLanding(pos,forward);state='landing';$('overlay').classList.add('hidden')}
function updateSequence(dt){
 sequence.elapsed+=dt;const before=pos.clone(),pose=sampleFlight(sequence,sequence.elapsed);pos.copy(pose.position);yaw+=(T.MathUtils.euclideanModulo(pose.yaw-yaw+Math.PI,Math.PI*2)-Math.PI)*(1-Math.exp(-dt*4));pitch=T.MathUtils.damp(pitch,pose.pitch,4,dt);bank=T.MathUtils.damp(bank,0,3,dt);roll=T.MathUtils.damp(roll,0,3,dt);gearAmount=pose.gear;speed=before.distanceTo(pos)/dt;sequenceLabel=pose.label;
 forward.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
 if(sequence.kind==='landing'&&pose.label.includes('BRAKING')&&!sequence.touched){sequence.touched=true;sound.play('touchdown');vfx.trail(pos.clone().add(new T.Vector3(0,-5,5)),new T.Vector3(0,0,0),.12,{})}
 if(pose.done){const landed=sequence.kind==='landing';sequence=null;if(landed){state='base';speed=0;pitch=0;hull=MAX_HULL;bombs=profile().bombs;missiles=profile().missiles;showMenu('Back at base.','Landing complete. Aircraft repaired and rearmed. Your mission progress is preserved.','TAKE OFF FROM BASE')}else{state='playing';speed=profile().cruise;safetyTimer=5;gearAmount=0;clearInput()}}
}
$('return').onclick=returnToBase;
$('sound').onclick=()=>{const muted=sound.toggle();$('sound').textContent=muted?'SOUND OFF':'SOUND ON';$('sound').setAttribute('aria-pressed',String(!muted))};
$('start').onclick=()=>{sound.start().catch(()=>{});if(state==='paused')resume();else if(state==='base')beginTakeoff();else reset()};
const flightKeys=new Set(['Space','ShiftLeft','ShiftRight','KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','KeyB','KeyM','KeyR','Escape']);
addEventListener('keydown',e=>{
 if(!flightKeys.has(e.code))return;
 if(e.code==='Escape'){e.preventDefault();if(!e.repeat){if(['playing','landing','takeoff'].includes(state))pause();else if(state==='paused')resume()}return}
 if(e.code==='KeyR'&&(state==='playing'||state==='paused')){e.preventDefault();if(!e.repeat)returnToBase();return}
 if(state!=='playing')return;
 e.preventDefault();if(!e.repeat)pressed[e.code]=true;keys[e.code]=true;
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{clearInput();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();pause()}});
function refreshAircraftInfo(){
 const p=profile();ensureAircraft($('aircraft').value);$('airframe-name').textContent=p.name.toUpperCase();$('aircraft-info').textContent=`${p.role} · ${p.bombs} bombs · ${p.missiles} missiles. ${p.description} Finish: ${REFERENCES[$('aircraft').value]?.scheme||'Original'}. Arcade loadouts. All aircraft retain 6× armor and firepower.`;
 if(state==='ready'||state==='base'){hull=MAX_HULL;bombs=p.bombs;missiles=p.missiles}
}
$('aircraft').addEventListener('change',refreshAircraftInfo);refreshAircraftInfo();
const radar=$('radar').getContext('2d');function hud(){let n=targets.filter(t=>t.hp<=0).length;$('objective').textContent=`EXTREME · ${n} / 9 TARGETS NEUTRALIZED`;$('telemetry').innerHTML=`${Math.round(speed*3.6)} <small>KM/H</small><br>${Math.round(pos.y)} <small>M ALTITUDE</small><br>${Math.max(0,Math.round(hull/MAX_HULL*100))}% <small>HULL · 6× ARMOR</small><br>${Math.round(T.MathUtils.euclideanModulo(-yaw*180/Math.PI,360))}° <small>HEADING</small> · ${Math.round(roll*180/Math.PI)}° <small>ROLL</small>${keys.ShiftLeft||keys.ShiftRight?' · BOOST':''}`;$('weapons').innerHTML=`FIREPOWER <b>6×</b><br>GUN <b>${profile().gunDamage>0?'∞':'—'}</b><br>BOMBS <b>${bombs}</b><br>IR MISSILES <b>${missiles}</b>`;$('lock').textContent=locked?(lockTime>=SEEKER.lockSeconds?`TARGET ${Math.ceil(locked.hp/locked.maxHp*100)}% · M TO FIRE`:'ACQUIRING HEAT SIGNATURE'):'';$('reticle').style.borderColor=lockTime>=SEEKER.lockSeconds?'#ffc36b':'#b1ffcd88';$('notice').textContent=state==='playing'?(shots.some(s=>s.type==='sam'&&s.life>0)?'MISSILE INBOUND • BOOST AND BREAK HARD':pos.y<90?'PULL UP • LOW ALTITUDE':`${targets.find(t=>t.hp>0)?.name||'ALL'} BASE · ${Math.round(pos.distanceTo(targets.find(t=>t.hp>0)?.mesh.position||pos))} M`):(state==='landing'||state==='takeoff'?sequenceLabel:state==='base'?'HOME BASE · READY FOR TAKEOFF':'OPERATION SILENT COAST');drawRadar(radar,{pos,yaw,targets,enemies,shots,locked,time,home});}
let last=performance.now();function animate(now){requestAnimationFrame(animate);let dt=Math.min((now-last)/1000,.04);last=now;if((state==='landing'||state==='takeoff')&&dt>0){time+=dt;updateSequence(dt)}else if(state==='playing'){time+=dt;safetyTimer-=dt;const attitude=stepFlightAttitude({pitch,yaw,bank,roll},flightMotion,{pitch:(keys.KeyW?1:0)-(keys.KeyS?1:0),turn:(keys.KeyA?1:0)-(keys.KeyD?1:0),roll:(keys.KeyQ?1:0)-(keys.KeyE?1:0)},profile(),speed,dt);({pitch,yaw,bank,roll}=attitude);speed=T.MathUtils.damp(speed,keys.ShiftLeft||keys.ShiftRight?profile().boost:profile().cruise,1.6+profile().agility*.6,dt);forward.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));pos.addScaledVector(forward,speed*dt);if(pos.y<Math.max(15,environment.heightAt(pos.x,pos.z)+4)){hull=0;explode(pos);finish(false)}if(pos.y>2200)pos.y=2200;
for(let i=0;i<enemies.length;i++)if(enemies[i].hp>0)steerEnemy(enemies[i],pos,forward,speed,time,dt,i);
locked=missiles>0?acquireTarget([...targets,...enemies],pos,forward,lastTarget):null;lockTime=locked&&locked===lastTarget?lockTime+dt:0;lastTarget=locked;
gunCD-=dt;bombCD-=dt;missileCD-=dt;enemyCD-=dt;if((keys.Space||pressed.Space)&&gunCD<=0&&profile().gunDamage>0){projectile('gun',pos.clone().addScaledVector(forward,28),forward.clone().multiplyScalar(speed+1100));gunCD=profile().gunInterval;sound.play($('aircraft').value==='a10'?'cannon':'gun')}if((keys.KeyB||pressed.KeyB)&&bombCD<=0&&bombs>0){projectile('bomb',pos.clone().add(new T.Vector3(0,-5,0)),forward.clone().multiplyScalar(speed));bombs--;bombCD=.45;sound.play('bomb')}if((keys.KeyM||pressed.KeyM)&&missileCD<=0&&missiles>0&&locked&&lockTime>=SEEKER.lockSeconds){projectile('missile',pos.clone().addScaledVector(forward,28),forward.clone().multiplyScalar(550),locked);missiles--;missileCD=.7;sound.play('missile')}
pressed.Space=pressed.KeyB=pressed.KeyM=false;
let incoming=shots.filter(s=>s.type==='sam').length;
for(const t of [...targets,...enemies]){
 if(t.hp<=0)continue;t.gunTimer-=dt;t.missileTimer-=dt;const distance=t.mesh.position.distanceTo(pos);
 if(safetyTimer>0)continue;
 if(t.gunTimer<=0&&distance<2400&&(t.ground||(t.mode==='attack'&&t.direction.dot(pos.clone().sub(t.mesh.position).normalize())>.75))){
  const origin=t.mesh.position.clone().add(new T.Vector3(0,t.ground?28:0,0));
  const lead=Math.min(distance/800,2.8);const aim=pos.clone().addScaledVector(forward,speed*lead).add(new T.Vector3((rand()-.5)*20,(rand()-.5)*14,(rand()-.5)*20)).sub(origin).normalize().multiplyScalar(800);
  projectile('enemy',origin,aim);t.gunTimer=t.ground?.42:.28;
 }
 const missileAttack=t.radar||(!t.ground&&t.mode==='attack'&&t.direction.dot(pos.clone().sub(t.mesh.position).normalize())>.85);
 if(missileAttack&&t.missileTimer<=0&&distance<(t.ground?3200:2600)&&distance>450&&incoming<6){const origin=t.mesh.position.clone().add(new T.Vector3(0,t.ground?55:0,0));projectile('sam',origin,pos.clone().sub(origin).normalize().multiplyScalar(440));t.missileTimer=(t.ground?3.5:6)+rand()*2;incoming++;sound.beep(950,.2)}
}
for(let i=shots.length-1;i>=0;i--){let s=shots[i],prev=s.mesh.position.clone();s.life-=dt;if(s.type==='bomb')s.v.y-=65*dt;if(s.type==='sam'){const a=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,-1),s.v.clone().normalize()),b=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,-1),pos.clone().sub(prev).normalize());a.rotateTowards(b,dt*.6);s.v.set(0,0,-440).applyQuaternion(a);}if(s.type==='missile'&&s.target.hp>0){let desired=s.target.mesh.position.clone().add(new T.Vector3(0,s.target.ground?20:0,0)).sub(prev).normalize().multiplyScalar(650);s.v.lerp(desired,1-Math.exp(-dt*SEEKER.tracking))}s.mesh.position.addScaledVector(s.v,dt);orientProjectile(s.mesh,s.v);if(s.type==='missile'||s.type==='sam')vfx.trail(s.mesh.position,s.v,dt,s);let p=s.mesh.position;
if(s.type==='enemy'||s.type==='sam'){const impact=new T.Line3(prev,p).closestPointToPoint(pos,true,new T.Vector3());if(impact.distanceTo(pos)<(s.type==='sam'?26:18)){hull-=(s.type==='sam'?90:30)*profile().damageTaken;if(s.type==='sam')explode(p,25);sound.play('hit');s.life=0;$('damage').style.boxShadow='inset 0 0 120px #ff3c1777';setTimeout(()=>$('damage').style.boxShadow='none',140);if(hull<=0)finish(false)}}else if(s.type!=='bomb'){let segment=new T.Line3(prev,p),closest=new T.Vector3();for(const t of [...targets,...enemies]){if(t.hp<=0)continue;segment.closestPointToPoint(t.mesh.position,true,closest);if(closest.distanceTo(t.mesh.position)<t.r){hit(t,s.damage);if(s.type==='missile'&&t.hp>0)explode(p,22);s.life=0;break}}}
if(p.y<=Math.max(12,environment.heightAt(p.x,p.z))){if(s.type==='bomb'){explode(p,100);for(const t of targets)if(t.mesh.position.distanceTo(p)<150)hit(t,220*(1-t.mesh.position.distanceTo(p)/230))}s.life=0}if(s.life<=0){scene.remove(s.mesh);shots.splice(i,1)}}
let fall=(forward.y*speed+Math.sqrt((forward.y*speed)**2+130*Math.max(0,pos.y-12)))/65;marker.position.copy(pos).addScaledVector(forward,speed*fall);marker.position.y=Math.max(13,environment.heightAt(marker.position.x,marker.position.z)+1);
if(targets.every(t=>t.hp<=0))finish(true);if(Math.abs(pos.x)>10000||Math.abs(pos.z)>12000){yaw=Math.atan2(pos.x,pos.z);pitch=0}}
const visualDt=state==='paused'?0:dt;vfx.update(visualDt);updateBaseVisuals(time);
const active=fleet[$('aircraft').value]||fleet.falcon;for(const model of Object.values(fleet))model.visible=model===active;
for(const gear of landingGears){gear.visible=gearAmount>.01;gear.scale.y=Math.max(.01,gearAmount)}
active.position.copy(pos);active.rotation.set(pitch,yaw,bank+roll,'YXZ');updateJetVisuals(active,time,!!(keys.ShiftLeft||keys.ShiftRight||state==='takeoff'),{dt:visualDt,speed,cruise:profile().cruise,maxSpeed:profile().boost,gear:gearAmount,boosting:state==='playing'&&!!(keys.ShiftLeft||keys.ShiftRight),forceExtended:state!=='playing'});for(const e of enemies)if(e.hp>0)updateJetVisuals(e.mesh,time,false);
updateFlightCamera(camera,{pos,forward,yaw,bank,mode:state==='paused'?pausedState:state,dt:visualDt});environment.update(pos,time);
marker.visible=state==='playing';$('reticle').style.display=state==='playing'?'block':'none';sound.update({speed,maxSpeed:profile().boost,engine:profile().engine,active:['playing','landing','takeoff'].includes(state),boost:!!(keys.ShiftLeft||keys.ShiftRight),warning:shots.some(s=>s.type==='sam'),locked:!!locked&&lockTime>=SEEKER.lockSeconds});hud();renderer.render(scene,camera)}camera.position.set(65,48,990);requestAnimationFrame(animate);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
