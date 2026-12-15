import {createCockpitPanel} from './cockpit-panel.js?v=landscape-20261215';
import {createDynamics,resetDynamics,syncDynamics,stepDynamics,gunDirection,jettisonTanks} from './advanced-flight.js?v=landscape-20261215';
import {MISSILE_TYPES,acquireMissileTarget,stepGuidedMissile,lineOfSight} from './missile-types.js?v=landscape-20261215';
import {attachFlightDetails,updateFlightDetails,createCockpitInterior,createGunnerInterior} from './flight-details.js?v=landscape-20261215';
import * as T from './three.module.js';
import {createFlightMotion,resetFlightMotion,stepFlightAttitude} from './flight-handling.js?v=landscape-20261215';
import {REFERENCES} from './aircraft-reference.js?v=landscape-20261215';
import {AIRCRAFT,aircraftProfile} from './aircraft-profiles.js?v=landscape-20261215';
import {SEEKER,acquireTarget,createLanding,createTakeoff,sampleFlight,addLandingGear} from './flight-systems.js?v=landscape-20261215';
import {FlightAudio} from './sound.js?v=landscape-20261215';
import {drawRadar} from './radar.js?v=landscape-20261215';
import {resetEnemy,steerEnemy} from './enemy-ai.js?v=landscape-20261215';
import {createJet,updateJetVisuals} from './aircraft.js?v=landscape-20261215';
import {createBase,updateBaseVisuals} from './bases.js?v=landscape-20261215';
import {createEffects,createProjectileModel,orientProjectile} from './effects.js?v=landscape-20261215';
import {improveEnvironment} from './environment.js?v=landscape-20261215';
import {BASE_LOCATIONS,missionMode,missionWon,selectOpponent,collisionTargets,missionBrief} from './mission.js?v=landscape-20261215';
import {createSquadronJet,resetWingman,chooseWingmanTarget,steerWingman} from './squadron.js?v=landscape-20261215';
import {FLARE_CAPACITY,createFlareState,deployFlares,stepFlares,selectFlare,missileAim,createFlareVisuals} from './countermeasures.js?v=landscape-20261215';
import {toggleView,updateViewCamera} from './viewpoints.js?v=landscape-20261215';
const $=id=>document.getElementById(id), scene=new T.Scene();scene.background=new T.Color(0x91b5c8);scene.fog=new T.FogExp2(0x91b5c8,.00018);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);document.body.prepend(renderer.domElement);const camera=new T.PerspectiveCamera(65,innerWidth/innerHeight,1,90000);scene.add(new T.HemisphereLight(0xd9efff,0x62603b,2.5));const sun=new T.DirectionalLight(0xffe4bb,2.5);sun.position.set(-1000,2200,600);scene.add(sun);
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
function ensureAircraft(id){if(!fleet[id]){fleet[id]=makeJet(false,id);fleet[id].visible=false;landingGears.push(addLandingGear(fleet[id]));attachFlightDetails(fleet[id],aircraftProfile(id))}return fleet[id]}
ensureAircraft('a10');
const dynamics=createDynamics();let missileIndex=0,missileStock=[],rearMissiles=6;
function refillSystems(){resetDynamics(dynamics,profile(),$('extra-tanks').checked!==false);missileStock=[Math.ceil(profile().missiles*.5),Math.floor(profile().missiles*.3),profile().missiles-Math.ceil(profile().missiles*.5)-Math.floor(profile().missiles*.3)];rearMissiles=6}
const profile=()=>aircraftProfile($('aircraft').value),sound=new FlightAudio();
const PLAYER_STRENGTH=6,MAX_HULL=600,flightMotion=createFlightMotion(),home=new T.Vector3(0,380,700);
let pos=new T.Vector3(0,18,900),yaw=0,pitch=0,bank=0,roll=0,speed=0,hull=MAX_HULL,bombs=profile().bombs,missiles=profile().missiles,state='ready',time=0,gunCD=0,bombCD=0,missileCD=0,safetyTimer=4,locked=null,lockTime=0,lastTarget=null;
let sequence=null,pausedState='playing',sequenceLabel='',gearAmount=1,view='chase',viewChanged=true,modeId='team';
const keys={},pressed={},forward=new T.Vector3(0,0,-1),shots=[],flareState=createFlareState(),flareVisuals=createFlareVisuals(scene);
scene.add(camera);const cockpitInterior=createCockpitInterior(camera),gunnerInterior=createGunnerInterior(camera);
const player={player:true,team:'blue',mesh:{position:pos},direction:forward,get hp(){return hull},get speed(){return speed},r:18};
const allBases=BASE_LOCATIONS.map(([x,z,name])=>{const group=new T.Group();scene.add(group);const targets=createBase(group,x,z,name);targets.forEach((t,i)=>{t.team='red';t.maxHp=[1200,1000,1500][i];t.radar=i===2;t.hp=t.maxHp});return{group,targets,x,z}});
const allEnemies=Array.from({length:24},(_,i)=>{const mesh=createSquadronJet('red',i);scene.add(mesh);return{mesh,team:'red',hp:420,maxHp:420,r:24,ground:false,phase:i*1.7}});
const allAllies=Array.from({length:8},(_,i)=>{const mesh=createSquadronJet('blue',i);scene.add(mesh);return{mesh,team:'blue',hp:700,maxHp:700,r:24,ground:false,callSign:`BLUE ${i+1}`}});
let targets=[],enemies=[],allies=[];
createBase(scene,0,700,'HOME',true);
const marker=new T.Mesh(new T.RingGeometry(22,28,40),new T.MeshBasicMaterial({color:0xffc36b,side:T.DoubleSide}));marker.rotation.x=-Math.PI/2;scene.add(marker);
function configureMission(id){
 modeId=id;const m=missionMode(id);targets=allBases.slice(0,m.bases).flatMap(b=>b.targets);enemies=allEnemies.slice(0,m.enemies);allies=allAllies.slice(0,m.allies);
 allBases.forEach((b,i)=>b.group.visible=i<m.bases);allEnemies.forEach((e,i)=>e.mesh.visible=i<m.enemies);allAllies.forEach((a,i)=>a.mesh.visible=i<m.allies);
 for(const t of targets){t.hp=t.maxHp;t.mesh.visible=true;t.gunTimer=2;t.missileTimer=6}
 enemies.forEach((e,i)=>{resetEnemy(e,i);e.hp=e.maxHp;const b=allBases[Math.floor(i/4)%m.bases];e.patrolCenter=new T.Vector3(b.x,350,b.z);e.mesh.position.set(b.x+(i%2?1:-1)*(600+i%3*100),360+i%3*90,b.z+(i%4)*250);e.opponent=null});
 allies.forEach((a,i)=>{a.hp=a.maxHp;resetWingman(a,i)});
 $('brief').textContent=missionBrief(modeId);
}
configureMission(modeId);
function explode(p,size=35){vfx.explosion(p,size);sound.play('explosion')}
function hit(actor,damage){
 if(actor.hp<=0)return;
 if(actor.player){hull-=damage*profile().damageTaken;sound.play('hit');$('damage').style.boxShadow='inset 0 0 120px #ff3c1777';setTimeout(()=>$('damage').style.boxShadow='none',140);if(hull<=0){explode(pos);finish(false)}}
 else{actor.hp-=damage;if(actor.hp<=0){explode(actor.mesh.position,actor.ground?65:30);actor.mesh.visible=false}}
}
function projectile(type,p,v,target=null,owner=player){
 const visual=type==='sam'?'missile':type==='enemy'?'enemy':'gun';
 const m=createProjectileModel(type==='bomb'||type==='missile'?type:visual);m.position.copy(p);orientProjectile(m,v);scene.add(m);
 const damage=owner.player?(type==='gun'?profile().gunDamage:125)*PLAYER_STRENGTH:type==='sam'?90:type==='missile'?160:type==='gun'?36:30;
 const missileType=type==='missile'&&owner.player?MISSILE_TYPES[missileIndex]:null;if(missileType){m.scale.setScalar(missileType.id==='radar'?1.15:missileType.id==='strike'?1.3:1);m.traverse(o=>{if(o.isMesh&&o.material.color){o.material=o.material.clone();if(o.material.isMeshBasicMaterial)o.material.color.set(missileType.color)}})}
 shots.push({missileType,mesh:m,v:v.clone(),type,target,owner,team:owner.team,damage:missileType?.damage||damage,life:missileType?.life||(type==='gun'?2.2:type==='enemy'?4:type==='sam'?8:18)});
}
function clearInput(){for(const k in keys)keys[k]=false;for(const k in pressed)pressed[k]=false}
function clearProjectiles(){for(const s of shots)scene.remove(s.mesh);shots.length=0;flareState.decoys.length=0;flareVisuals.clear()}
function resetAircraft(){refillSystems();resetFlightMotion(flightMotion);delete camera.userData.flightFocus;camera.up.set(0,1,0);pos.set(0,18,900);yaw=pitch=bank=roll=0;speed=0;gearAmount=1;hull=MAX_HULL;bombs=profile().bombs;missiles=profile().missiles;flareState.charges=FLARE_CAPACITY;flareState.cooldown=0;safetyTimer=4;gunCD=bombCD=missileCD=0;locked=lastTarget=null;lockTime=0;forward.set(0,0,-1);clearInput();clearProjectiles();camera.position.set(65,48,990);viewChanged=true;$('damage').style.boxShadow='none'}
function showMenu(title,brief,button){clearInput();$('overlay').classList.remove('hidden');$('title').textContent=title;$('brief').textContent=brief;$('start').textContent=button;$('aircraft').disabled=state==='paused';$('mission-mode').disabled=state==='paused'||state==='base';$('extra-tanks').disabled=state==='paused';$('return').classList.toggle('hidden',state!=='paused'||pausedState!=='playing')}
function finish(won){if(state==='ended')return;state='ended';showMenu(won?'Mission complete.':'Aircraft lost.',won?`${missionMode(modeId).name} complete. ${targets.length} installations neutralized${modeId==='team'?' and every enemy jet defeated':''}. Launch another sortie.`:'Your sortie is over. Stay above the terrain, use F for flares, and work with your wingmen.','FLY AGAIN')}
function reset(){resetAircraft();vfx.clear();time=0;configureMission($('mission-mode').value);beginTakeoff()}
function resume(){clearInput();state=pausedState;$('overlay').classList.add('hidden');$('start').blur()}
function pause(){if(!['playing','landing','takeoff'].includes(state))return;pausedState=state;state='paused';showMenu('Flight menu.',missionBrief(modeId)+' Flight paused. Press Esc to resume.','RESUME FLIGHT')}
function beginTakeoff(){if(state==='base'){refillSystems();}resetFlightMotion(flightMotion);clearInput();clearProjectiles();locked=lastTarget=null;lockTime=0;sequence=createTakeoff(pos);state='takeoff';$('overlay').classList.add('hidden');$('start').blur()}
function returnToBase(){if(state!=='playing'&&!(state==='paused'&&pausedState==='playing'))return;resetFlightMotion(flightMotion);clearInput();clearProjectiles();locked=lastTarget=null;lockTime=0;sequence=createLanding(pos,forward);state='landing';$('overlay').classList.add('hidden')}
function updateSequence(dt){
 sequence.elapsed+=dt;const before=pos.clone(),pose=sampleFlight(sequence,sequence.elapsed);pos.copy(pose.position);if(pose.label.includes('RETURNING'))pos.y=Math.max(pos.y,environment.heightAt(pos.x,pos.z)+250);yaw+=(T.MathUtils.euclideanModulo(pose.yaw-yaw+Math.PI,Math.PI*2)-Math.PI)*(1-Math.exp(-dt*4));pitch=T.MathUtils.damp(pitch,pose.pitch,4,dt);bank=T.MathUtils.damp(bank,0,3,dt);roll=T.MathUtils.damp(roll,0,3,dt);gearAmount=pose.gear;speed=before.distanceTo(pos)/dt;sequenceLabel=pose.label;
 forward.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
 if(sequence.kind==='landing'&&pose.label.includes('BRAKING')&&!sequence.touched){sequence.touched=true;sound.play('touchdown');vfx.trail(pos.clone().add(new T.Vector3(0,-5,5)),new T.Vector3(),.12,{})}
 if(pose.done){const landed=sequence.kind==='landing';sequence=null;if(landed){state='base';refillSystems();speed=0;pitch=0;hull=MAX_HULL;bombs=profile().bombs;missiles=profile().missiles;flareState.charges=FLARE_CAPACITY;flareState.cooldown=0;showMenu('Back at base.','Aircraft repaired. Weapons, flares and fuel replenished. Team and mission progress preserved.','TAKE OFF FROM BASE')}else{state='playing';speed=profile().cruise;syncDynamics(dynamics,pitch,yaw,bank+roll,speed);safetyTimer=5;gearAmount=0;clearInput()}}
}
$('return').onclick=returnToBase;
$('sound').onclick=()=>{const muted=sound.toggle();$('sound').textContent=muted?'SOUND OFF':'SOUND ON';$('sound').setAttribute('aria-pressed',String(!muted))};
$('start').onclick=()=>{sound.start().catch(()=>{});if(state==='paused')resume();else if(state==='base')beginTakeoff();else reset()};
$('mission-mode').onchange=()=>{if(state==='ready'||state==='ended')configureMission($('mission-mode').value)};
function switchView(){view=toggleView(view);viewChanged=true;document.body.classList.toggle('cockpit-view',view==='cockpit');$('view-name').textContent=view==='rear'?'REAR GUNNER · AUTOPILOT · G TO EXIT':view==='cockpit'?(fleet[$('aircraft').value]?.userData.uncrewed?'REMOTE FLIGHT DECK · 1 TO SWITCH':'COCKPIT · 1 TO SWITCH'):'CHASE · 1 TO SWITCH'}
const flightKeys=new Set(['Space','ShiftLeft','ShiftRight','KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyN','KeyH','KeyJ','KeyG','KeyQ','KeyE','KeyB','KeyM','KeyR','KeyF','Digit1','Numpad1','Escape']);
addEventListener('keydown',e=>{
 if(!flightKeys.has(e.code))return;
 if(e.code==='Digit1'||e.code==='Numpad1'){if(e.target?.tagName==='SELECT')return;e.preventDefault();if(!e.repeat)switchView();return}
 if(e.code==='KeyG'){if(state!=='playing')return;e.preventDefault();if(!e.repeat){view=view==='rear'?'chase':'rear';if(view==='rear'){dynamics.hover=false;if(missileIndex===2)missileIndex=0}viewChanged=true;clearInput();document.body.classList.toggle('cockpit-view',view==='cockpit')}return}
 if(e.code==='Escape'){e.preventDefault();if(!e.repeat){if(['playing','landing','takeoff'].includes(state))pause();else if(state==='paused')resume()}return}
 if(e.code==='KeyR'&&(state==='playing'||state==='paused')){e.preventDefault();if(!e.repeat)returnToBase();return}
 if(state!=='playing')return;e.preventDefault();if(!e.repeat)pressed[e.code]=true;keys[e.code]=true;
});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{clearInput();pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();pause()}});
function refreshAircraftInfo(){const p=profile();ensureAircraft($('aircraft').value);$('airframe-name').textContent=p.name.toUpperCase();$('aircraft-info').textContent=`${p.role} · ${p.bombs} bombs · ${p.missiles} missiles. ${p.description} Finish: ${REFERENCES[$('aircraft').value]?.scheme||'Original'}. 6× armor and firepower; player-only flares.`;if(state==='ready'||state==='base'){hull=MAX_HULL;bombs=p.bombs;missiles=p.missiles;refillSystems();viewChanged=true}}
$('aircraft').addEventListener('change',refreshAircraftInfo);refreshAircraftInfo();
function updateCombatants(dt){
 const blue=[player,...allies];
 for(let i=0;i<enemies.length;i++){const e=enemies[i];if(e.hp<=0)continue;e.opponent=selectOpponent(e,blue);if(e.opponent)steerEnemy(e,e.opponent.mesh.position,e.opponent.direction,e.opponent.speed||280,time,dt,i);e.mesh.position.y=Math.max(e.mesh.position.y,environment.heightAt(e.mesh.position.x,e.mesh.position.z)+100)}
 for(let i=0;i<allies.length;i++){const a=allies[i];if(a.hp<=0)continue;if(!a.target||a.target.hp<=0||Math.floor((time-dt)*.7)!==Math.floor(time*.7))a.target=chooseWingmanTarget(a,enemies,targets,i);steerWingman(a,player,dt,i);a.mesh.position.y=Math.max(a.mesh.position.y,environment.heightAt(a.mesh.position.x,a.mesh.position.z)+100);a.gunTimer-=dt;a.missileTimer-=dt;
  const t=a.target;if(!t||a.breakTime>0)continue;const offset=t.mesh.position.clone().sub(a.mesh.position),distance=offset.length(),facing=a.direction.dot(offset.normalize());
  if(distance<1700&&facing>.85&&a.gunTimer<=0){const aim=t.mesh.position.clone().addScaledVector(t.direction||new T.Vector3(),Math.min(distance/1100,1)*300).sub(a.mesh.position).normalize().multiplyScalar(1100);projectile('gun',a.mesh.position.clone().addScaledVector(a.direction,24),aim,t,a);a.gunTimer=.2}
  if(!t.ground&&distance<2400&&distance>350&&facing>.8&&a.missileTimer<=0&&shots.filter(s=>s.type==='missile'&&!s.owner.player).length<6){projectile('missile',a.mesh.position.clone().addScaledVector(a.direction,28),a.direction.clone().multiplyScalar(550),t,a);a.missileTimer=6+i*.2}
 }
 let incoming=shots.filter(s=>s.type==='sam').length;
 for(const t of [...targets,...enemies]){
  if(t.hp<=0)continue;t.gunTimer-=dt;t.missileTimer-=dt;if(safetyTimer>0)continue;const victim=t.ground?selectOpponent(t,blue):t.opponent;if(!victim)continue;
  const distance=t.mesh.position.distanceTo(victim.mesh.position),facing=t.ground?1:t.direction.dot(victim.mesh.position.clone().sub(t.mesh.position).normalize());
  if(t.gunTimer<=0&&lineOfSight(t.mesh.position.clone().add(new T.Vector3(0,30,0)),victim.mesh.position,environment.heightAt)&&distance<2400&&(t.ground||t.mode==='attack'&&facing>.75)){
   const origin=t.mesh.position.clone().add(new T.Vector3(0,t.ground?28:0,0)),lead=Math.min(distance/800,2.8);
   const aim=victim.mesh.position.clone().addScaledVector(victim.direction,lead*(victim.speed||300)).add(new T.Vector3((rand()-.5)*20,(rand()-.5)*14,(rand()-.5)*20)).sub(origin).normalize().multiplyScalar(800);
   projectile('enemy',origin,aim,victim,t);t.gunTimer=t.ground?.42:.28;
  }
  if(lineOfSight(t.mesh.position.clone().add(new T.Vector3(0,55,0)),victim.mesh.position,environment.heightAt)&&(t.radar||!t.ground&&t.mode==='attack'&&facing>.85)&&t.missileTimer<=0&&distance<(t.ground?3200:2600)&&distance>450&&incoming<missionMode(modeId).missileLimit){const origin=t.mesh.position.clone().add(new T.Vector3(0,t.ground?55:0,0));projectile('sam',origin,victim.mesh.position.clone().sub(origin).normalize().multiplyScalar(440),victim,t);t.missileTimer=(t.ground?3.5:6)+rand()*2;incoming++;if(victim.player)sound.beep(950,.2)}
 }
}
function updateShots(dt){
 for(let i=shots.length-1;i>=0;i--){const s=shots[i],prev=s.mesh.position.clone();s.life-=dt;if(s.life<=0){scene.remove(s.mesh);shots.splice(i,1);continue}
  if(s.type==='bomb'||s.type==='gun'||s.type==='enemy')s.v.y-=9.81*dt;
  if(s.type==='sam'){const decoy=selectFlare(s,player,flareState.decoys);if(decoy)s.decoy=decoy;const aim=missileAim(s);if(aim){const a=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,-1),s.v.clone().normalize()),b=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,-1),aim.clone().sub(prev).normalize());a.rotateTowards(b,dt*.6);s.v.set(0,0,-440).applyQuaternion(a)}}
  if(s.type==='missile'){stepGuidedMissile(s,dt,environment.heightAt);s.mesh.traverse(o=>{if(o.name==='steering-fin'){const a=o.parent.rotation.z;o.rotation.y=(s.finYaw||0)*Math.cos(a)+(s.finPitch||0)*Math.sin(a)}})}
  s.mesh.position.addScaledVector(s.v,dt);orientProjectile(s.mesh,s.v);if(s.type==='missile'||s.type==='sam')vfx.trail(s.mesh.position,s.v,dt,s);
  const p=s.mesh.position,segment=new T.Line3(prev,p),closest=new T.Vector3();
  if(s.decoy?.life>0&&segment.closestPointToPoint(s.decoy.position,true,closest).distanceTo(s.decoy.position)<18){s.life=0;vfx.explosion(p,10)}
  if(s.life>0&&s.type!=='bomb')for(const t of collisionTargets(s.team,player,allies,targets,enemies)){segment.closestPointToPoint(t.mesh.position,true,closest);if(closest.distanceTo(t.mesh.position)<(t.player&&s.type==='sam'?26:t.r)){hit(t,s.damage);if(s.type==='missile'||s.type==='sam')explode(p,22);s.life=0;break}}
  if(p.y<=Math.max(12,environment.heightAt(p.x,p.z))||!lineOfSight(prev,p,environment.heightAt)){if(s.type==='bomb'){explode(p,100);for(const t of targets)if(t.hp>0&&t.mesh.position.distanceTo(p)<150)hit(t,220*(s.owner.player?PLAYER_STRENGTH:1)*(1-t.mesh.position.distanceTo(p)/230))}s.life=0}
  if(s.life<=0){scene.remove(s.mesh);shots.splice(i,1)}
 }
}
function updatePlayer(dt){
 time+=dt;safetyTimer-=dt;
 const input={pitch:((keys.KeyW||keys.ArrowUp)?1:0)-((keys.KeyS||keys.ArrowDown)?1:0),turn:((keys.KeyA||keys.ArrowLeft)?1:0)-((keys.KeyD||keys.ArrowRight)?1:0),roll:(keys.KeyQ?1:0)-(keys.KeyE?1:0)};
 if(pressed.KeyN){missileIndex=(missileIndex+1)%(view==='rear'?2:3);locked=lastTarget=null;lockTime=0}pressed.KeyN=false;
 if(pressed.KeyJ)jettisonTanks(dynamics);pressed.KeyJ=false;
 if(pressed.KeyH&&profile().hover&&view!=='rear'&&dynamics.fuel+dynamics.reserve>0)dynamics.hover=!dynamics.hover;pressed.KeyH=false;
 if(view==='rear'){dynamics.gunYaw=T.MathUtils.clamp(dynamics.gunYaw+input.turn*dt,-1.1,1.1);dynamics.gunPitch=T.MathUtils.clamp(dynamics.gunPitch-input.pitch*dt,-.65,.65)}
 stepDynamics(dynamics,pos,view==='rear'?{pitch:0,roll:0,turn:0}:input,profile(),dt,{boost:!!(keys.ShiftLeft||keys.ShiftRight),autopilot:view==='rear',heightAt:environment.heightAt});
 const attitude=new T.Euler().setFromQuaternion(dynamics.q,'YXZ');pitch=attitude.x;yaw=attitude.y;roll=attitude.z;bank=0;speed=dynamics.velocity.length();forward.set(0,0,-1).applyQuaternion(dynamics.q);
 const aim=gunDirection(dynamics,view==='rear'),missileType=MISSILE_TYPES[missileIndex];
 if(pos.y<Math.max(15,environment.heightAt(pos.x,pos.z)+4)){hull=0;explode(pos);finish(false);return}

 stepFlares(flareState,dt);if(pressed.KeyF){const right=new T.Vector3(1,0,0).applyEuler(new T.Euler(pitch,yaw,bank+roll,'YXZ'));if(deployFlares(flareState,player,forward.clone().multiplyScalar(speed),right).length){sound.burst(.35,2200,.16);sound.beep(620,.07,.03)}}pressed.KeyF=false;
 for(const d of flareState.decoys)vfx.trail(d.position,d.velocity,dt*.25,d);
 updateCombatants(dt);locked=(view==='rear'?rearMissiles:missileStock[missileIndex])>0?acquireMissileTarget(missileType,[...targets,...enemies],pos,aim,lastTarget,environment.heightAt):null;lockTime=locked&&locked===lastTarget?lockTime+dt:0;lastTarget=locked;
 gunCD-=dt;bombCD-=dt;missileCD-=dt;
 if((keys.Space||pressed.Space)&&gunCD<=0&&(view==='rear'||profile().gunDamage>0)){projectile('gun',pos.clone().addScaledVector(aim,28),aim.clone().multiplyScalar(1100).add(dynamics.velocity));if(view==='rear')shots.at(-1).damage=84;gunCD=profile().gunInterval;sound.play($('aircraft').value==='a10'?'cannon':'gun')}
 if((keys.KeyB||pressed.KeyB)&&bombCD<=0&&bombs>0){projectile('bomb',pos.clone().add(new T.Vector3(0,-5,0)),dynamics.velocity.clone());bombs--;bombCD=.45;sound.play('bomb')}
 if((keys.KeyM||pressed.KeyM)&&missileCD<=0&&(view==='rear'?rearMissiles:missileStock[missileIndex])>0&&locked&&lockTime>=missileType.lock){projectile('missile',pos.clone().addScaledVector(aim,28),aim.clone().multiplyScalar(550),locked);if(view==='rear')rearMissiles--;else{missileStock[missileIndex]--;missiles--;}missileCD=.7;sound.play('missile')}
 pressed.Space=pressed.KeyB=pressed.KeyM=false;updateShots(dt);
 const fall=(dynamics.velocity.y+Math.sqrt(dynamics.velocity.y**2+19.62*Math.max(0,pos.y-12)))/9.81;marker.position.copy(pos).addScaledVector(dynamics.velocity,fall);marker.position.y=Math.max(13,environment.heightAt(marker.position.x,marker.position.z)+1);
 if(state==='playing'&&missionWon(modeId,targets,enemies))finish(true);if(Math.abs(pos.x)>10000||Math.abs(pos.z)>12000){yaw=Math.atan2(pos.x,pos.z);pitch=0;syncDynamics(dynamics,pitch,yaw,0,speed)}
}
const cockpitPanel=createCockpitPanel($('cockpit-panel'));
const radar=$('radar').getContext('2d');
function incomingPlayerMissile(){return shots.some(s=>s.type==='sam'&&s.target===player&&!s.decoy&&!s.guidanceLost)}
function hud(){
 if(view==='cockpit')cockpitPanel.update({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,time:performance.now()/1000,speed,altitude:pos.y,pitch,roll,yaw,x:pos.x,z:pos.z,fuel:dynamics.fuel+dynamics.reserve,capacity:(profile().endurance||900)+(dynamics.tanks?450:0),maxSpeed:profile().boost,hull:Math.max(0,hull/MAX_HULL*100),missile:MISSILE_TYPES[missileIndex].name,controls:dynamics.controls,heightAt:environment.heightAt,waterAt:environment.waterAt,contacts:[...targets,...enemies,...allies].filter(t=>t.hp>0).map(t=>({x:t.mesh.position.x,z:t.mesh.position.z,friend:t.team==='blue'}))});
 const missileType=MISSILE_TYPES[missileIndex];
 $('view-name').textContent=view==='rear'?'REAR GUNNER · AUTOPILOT · G TO EXIT':view==='cockpit'?(fleet[$('aircraft').value]?.userData.uncrewed?'REMOTE FLIGHT DECK · 1 TO SWITCH':'COCKPIT · 1 TO SWITCH'):'CHASE · 1 TO SWITCH';
 const neutralized=targets.filter(t=>t.hp<=0).length,defeated=enemies.filter(e=>e.hp<=0).length,wingmen=allies.filter(a=>a.hp>0).length;
 $('objective').textContent=`${neutralized}/${targets.length} INSTALLATIONS${modeId==='team'?` · ${defeated}/${enemies.length} ENEMY JETS`:''}`;
 $('team-status').textContent=modeId==='team'?`BLUE TEAM · YOU + ${wingmen}/${allies.length} WINGMEN`:'SOLO RAID';
 $('telemetry').innerHTML=`${Math.round(speed*3.6)} <small>KM/H</small><br>${Math.round(pos.y)} <small>M ALTITUDE</small><br>${Math.max(0,Math.round(hull/MAX_HULL*100))}% <small>HULL · 6× ARMOR</small><br>${Math.round(T.MathUtils.euclideanModulo(-yaw*180/Math.PI,360))}° <small>HEADING</small>`;
 $('weapons').innerHTML=`FIREPOWER <b>6×</b><br>GUN <b>${view==='rear'||profile().gunDamage>0?'∞':'—'}</b><br>BOMBS <b>${bombs}</b><br>${missileType.name} <b>${view==='rear'?rearMissiles:missileStock[missileIndex]||0}</b> · N SWITCH<br>FLARES <b>${flareState.charges}</b> · F ${flareState.cooldown>0?`(${flareState.cooldown.toFixed(1)}s)`:'READY'}`;
 $('lock').textContent=locked?(lockTime>=MISSILE_TYPES[missileIndex].lock?`TARGET ${Math.ceil(locked.hp/locked.maxHp*100)}% · M TO FIRE`:'ACQUIRING '+missileType.name):'';$('reticle').style.borderColor=lockTime>=MISSILE_TYPES[missileIndex].lock?'#ffc36b':'#b1ffcd88';
 const objective=targets.find(t=>t.hp>0)||enemies.find(e=>e.hp>0);
 $('notice').textContent=state==='playing'?(dynamics.fuel+dynamics.reserve<=0?'FUEL EMPTY · ENGINE OUT · GLIDE / R BASE':dynamics.hover?'HOVER · ↑ / ↓ VERTICAL · ← / → YAW · H EXIT':dynamics.stall?'STALL · LOWER NOSE / BOOST':incomingPlayerMissile()?'MISSILE INBOUND · F FLARES · TURN AND BOOST':pos.y<90?'PULL UP · LOW ALTITUDE':objective?`${objective.name||'ENEMY JET'} · ${Math.round(pos.distanceTo(objective.mesh.position))} M`:'AREA CLEAR'):(state==='landing'||state==='takeoff'?sequenceLabel:state==='base'?'HOME BASE · REARMED':missionMode(modeId).name.toUpperCase());
 $('fuel-status').textContent=`FUEL ${Math.ceil(dynamics.fuel)} · TANKS ${Math.ceil(dynamics.reserve)}${dynamics.tanks?' · J DROP':''}`;
 $('gunner-help').style.display=view==='rear'?'block':'none';
 $('cockpit-fuel').textContent=Math.ceil(dynamics.fuel+dynamics.reserve);$('cockpit-missile').textContent=missileType.id.toUpperCase();$('pitch-ladder').style.transform=`translate(-50%,-50%) rotate(${-roll*180/Math.PI}deg) translateY(${pitch*100}px)`;
 $('cockpit-speed').textContent=Math.round(speed*3.6);$('cockpit-alt').textContent=Math.round(pos.y);$('cockpit-hull').textContent=Math.max(0,Math.round(hull/MAX_HULL*100))+'%';$('attitude').style.transform=`rotate(${-(bank+roll)*180/Math.PI}deg) translateY(${pitch*30}px)`;
 drawRadar(radar,{pos,yaw,targets,enemies,allies,shots,locked,time,home});
}
let last=performance.now();
function animate(now){
 requestAnimationFrame(animate);const dt=Math.max(0,Math.min((now-last)/1000,.04));last=now;
 if((state==='landing'||state==='takeoff')&&dt>0){time+=dt;updateSequence(dt)}else if(state==='playing'&&dt>0)updatePlayer(dt);
 const visualDt=state==='paused'?0:dt;vfx.update(visualDt);updateBaseVisuals(time);flareVisuals.sync(flareState);
 const active=fleet[$('aircraft').value];for(const model of Object.values(fleet))model.visible=model===active&&view==='chase';for(const gear of landingGears){gear.visible=gearAmount>.01;gear.scale.y=Math.max(.01,gearAmount)}
 active.position.copy(pos);active.rotation.set(pitch,yaw,bank+roll,'YXZ');updateFlightDetails(active,dynamics,visualDt);cockpitInterior.visible=false;gunnerInterior.visible=view==='rear';updateJetVisuals(active,time,!!(keys.ShiftLeft||keys.ShiftRight||state==='takeoff'),{dt:visualDt,speed,cruise:profile().cruise,maxSpeed:profile().boost,gear:gearAmount,boosting:state==='playing'&&!!(keys.ShiftLeft||keys.ShiftRight),forceExtended:state!=='playing'});
 updateViewCamera(camera,view,active,{pos,forward,yaw,bank,mode:state==='paused'?pausedState:state,dt:visualDt,aim:gunDirection(dynamics,true)},viewChanged);viewChanged=false;environment.update(pos,time);
 marker.visible=state==='playing'&&view==='chase';$('reticle').style.display=state==='playing'||view==='cockpit'||view==='rear'?'block':'none';sound.update({speed,maxSpeed:profile().boost,engine:profile().engine,active:['playing','landing','takeoff'].includes(state)&&(state!=='playing'||dynamics.fuel+dynamics.reserve>0),boost:!!(keys.ShiftLeft||keys.ShiftRight),warning:incomingPlayerMissile(),locked:!!locked&&lockTime>=MISSILE_TYPES[missileIndex].lock});hud();renderer.render(scene,camera);
}
camera.position.set(65,48,990);requestAnimationFrame(animate);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
