import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {AIRCRAFT} from './aircraft-profiles.js';
import {createJet} from './aircraft.js';
import {toggleView,updateViewCamera,cockpitEye} from './viewpoints.js';
import {createFlareState,deployFlares,stepFlares,selectFlare,missileAim} from './countermeasures.js';
import {missionMode,missionWon,selectOpponent,collisionTargets,BASE_LOCATIONS} from './mission.js';
import {createSquadronJet,resetWingman,chooseWingmanTarget,steerWingman} from './squadron.js';
import {terrainHeight} from './terrain.js';
const actor=(team,x=0,y=400,z=0)=>({team,hp:700,mesh:{position:new T.Vector3(x,y,z)},direction:new T.Vector3(0,0,-1),speed:260});
const player={...actor('blue'),player:true},ally=actor('blue',100),enemy=actor('red',0,400,-800),ground={...actor('red',400,12,-1200),ground:true};
assert.deepEqual([missionMode('team').bases,missionMode('team').enemies,missionMode('team').allies],[6,24,8]);
assert(!missionWon('team',[{hp:0}],[{hp:1}]));assert(missionWon('solo',[{hp:0}],[{hp:1}]));assert(missionWon('team',[{hp:0}],[{hp:0}]));assert(!missionWon('solo',[],[]));
assert.equal(selectOpponent(ally,[player,enemy]),enemy);assert.equal(selectOpponent(enemy,[player,ally]),player);
assert(collisionTargets('blue',player,[ally],[ground],[enemy]).every(t=>t.team==='red'));assert(collisionTargets('red',player,[ally],[ground],[enemy]).every(t=>t.team==='blue'));
for(const [x,z]of BASE_LOCATIONS)assert.equal(terrainHeight(x,z),6,'All base pads lie on level terrain');
const flare=createFlareState();assert.equal(deployFlares(flare,ally,new T.Vector3(),new T.Vector3(1,0,0)).length,0);assert.equal(flare.charges,12);
assert.equal(deployFlares(flare,player,new T.Vector3(0,0,-260),new T.Vector3(1,0,0)).length,6);assert.equal(flare.charges,11);
assert.equal(deployFlares(flare,player,new T.Vector3(),new T.Vector3(1,0,0)).length,0,'Cooldown prevents spam');
const missile={type:'sam',target:player,mesh:{position:new T.Vector3(0,400,800)},v:new T.Vector3(0,0,-440),life:8};
assert(selectFlare(missile,player,flare.decoys));assert.equal(selectFlare({...missile,target:ally},player,flare.decoys),null,'Wingmen cannot benefit from player decoys');assert.equal(selectFlare({...missile,type:'missile'},player,flare.decoys),null,'Friendly missiles ignore flares');
missile.decoy=selectFlare(missile,player,flare.decoys);assert.equal(missileAim(missile),missile.decoy.position);
const before=flare.decoys[0].position.clone();stepFlares(flare,0);assert(flare.decoys[0].position.equals(before));stepFlares(flare,4);assert.equal(flare.decoys.length,0);assert.equal(missileAim(missile),null);assert(missile.guidanceLost);assert(missile.life<=1.2);
flare.charges=0;assert.equal(deployFlares(flare,player,new T.Vector3(),new T.Vector3(1,0,0)).length,0);
for(const id of Object.keys(AIRCRAFT)){
 const plane=createJet(id);plane.position.set(100,450,-600);plane.rotation.set(.35,.6,1.1,'YXZ');const camera=new T.PerspectiveCamera();
 const args={pos:plane.position,forward:new T.Vector3(0,0,-1).applyQuaternion(plane.quaternion),yaw:.6,bank:1.1,mode:'playing',dt:1/60};
 updateViewCamera(camera,'cockpit',plane,args,true);assert(camera.position.distanceTo(cockpitEye(plane).applyQuaternion(plane.quaternion).add(plane.position))<1e-6);assert(camera.quaternion.angleTo(plane.quaternion)<1e-6,`${id} cockpit follows roll and pitch`);
 const frozen=camera.position.clone();updateViewCamera(camera,'cockpit',plane,{...args,dt:0,pos:new T.Vector3()},false);assert(camera.position.equals(frozen));
 updateViewCamera(camera,toggleView('cockpit'),plane,args,true);assert.equal(camera.fov,65);assert(camera.position.distanceTo(plane.position)>70);assert.equal(toggleView('chase'),'cockpit');
}
for(let i=0;i<8;i++){
 const a={mesh:createSquadronJet('blue',i),hp:700,team:'blue'};resetWingman(a,i);a.target=chooseWingmanTarget(a,[enemy],[ground],i);assert(a.target);const start=a.mesh.position.clone();
 for(let f=0;f<600;f++)steerWingman(a,player,1/60,i);assert(a.mesh.position.distanceTo(start)>500);assert(a.mesh.position.toArray().every(Number.isFinite));assert(a.mesh.position.y>=135);const frozen=a.mesh.position.clone();steerWingman(a,player,0,i);assert(a.mesh.position.equals(frozen));
 assert(a.mesh.isLOD);let count=0;a.mesh.levels[1].object.traverse(o=>{if(o.isMesh)count++});assert(count<=3,'Distant team aircraft stay within their draw-call budget');
}
console.log('102 cockpit/chase cameras; player-only flare inventory, cooldown, decoy capture/expiry; team targeting, victory, terrain pads, wingman movement, and friendly-fire filters passed.');
