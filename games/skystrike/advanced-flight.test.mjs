import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {createDynamics,resetDynamics,syncDynamics,stepDynamics,gunDirection,jettisonTanks} from './advanced-flight.js';
import {AIRCRAFT} from './aircraft-profiles.js';
import {MISSILE_TYPES,acquireMissileTarget,lineOfSight,stepGuidedMissile} from './missile-types.js';
import {terrainHeight} from './terrain.js';
import {BASE_LOCATIONS} from './mission.js';
import {createJet} from './aircraft.js';
import {attachFlightDetails,updateFlightDetails} from './flight-details.js';
const p=AIRCRAFT.f35;
function setup(roll=0){const d=createDynamics();resetDynamics(d,p,false);syncDynamics(d,0,0,roll,p.cruise);return {d,pos:new T.Vector3(0,1000,0)}}
const upright=setup(),banked=setup(Math.PI/2);
for(let i=0;i<60;i++){stepDynamics(upright.d,upright.pos,{pitch:1},p,1/60);stepDynamics(banked.d,banked.pos,{pitch:1},p,1/60)}
const uf=gunDirection(upright.d),bf=gunDirection(banked.d);
assert(uf.y>.3,'Upright pull-up raises nose');assert(Math.abs(bf.x)>.3&&Math.abs(bf.y)<.02,'90-degree-bank pull-up turns horizontally');assert(banked.pos.y<1000,'Gravity acts while banked');
const dead=setup();dead.d.fuel=dead.d.reserve=0;dead.d.velocity.set(0,0,0);stepDynamics(dead.d,dead.pos,{},p,.1);assert(dead.d.velocity.y<-.9,'Engine-out craft accelerates under gravity');
const fuel=setup();fuel.d.reserve=.01;fuel.d.fuel=.02;stepDynamics(fuel.d,fuel.pos,{},p,.1);assert.equal(fuel.d.fuel+fuel.d.reserve,0);resetDynamics(fuel.d,p,true);jettisonTanks(fuel.d);assert.equal(fuel.d.reserve,0);assert.equal(fuel.d.tanks,false);
const hover=setup();hover.d.hover=true;hover.d.velocity.set(0,0,0);hover.d.hoverBlend=1;for(let i=0;i<600;i++)stepDynamics(hover.d,hover.pos,{},p,1/60);assert(Math.abs(hover.pos.y-1000)<1);assert(hover.d.velocity.length()<.1);assert(hover.d.fuel<900);
const high=setup();high.pos.y=21000;for(let i=0;i<120;i++)stepDynamics(high.d,high.pos,{},AIRCRAFT.er2,1/60);assert(high.pos.y>20000,'Reconnaissance altitude is not clamped to 2200 m');
for(const fps of [30,60,120]){const a=setup();for(let i=0;i<fps*3;i++)stepDynamics(a.d,a.pos,{pitch:.2,roll:.1},p,1/fps);assert(a.pos.toArray().every(Number.isFinite));if(fps===30)globalThis.baseline=a.pos;else assert(a.pos.distanceTo(globalThis.baseline)<2,'Substep integration remains consistent across frame rates')}
const mesh=createJet('f35');attachFlightDetails(mesh,p);hover.d.controls={pitch:1,roll:1,yaw:1};updateFlightDetails(mesh,hover.d,1);assert(mesh.userData.flightDetails.nozzle.rotation.x>1.5);assert(mesh.userData.flightDetails.door.rotation.x>1,'Lift fan cover opens upward');assert(mesh.userData.flightDetails.controls[0].pivot.rotation.x!==0);
const target=(ground,z)=>({hp:100,ground,mesh:{position:new T.Vector3(0,500,z)}}),air=target(false,-1000),ground=target(true,-1200),origin=new T.Vector3(0,500,0),forward=new T.Vector3(0,0,-1);
assert.equal(acquireMissileTarget(MISSILE_TYPES[0],[ground,air],origin,forward,null,()=>0),air);assert.equal(acquireMissileTarget(MISSILE_TYPES[2],[ground,air],origin,forward,null,()=>0),ground);assert.equal(acquireMissileTarget(MISSILE_TYPES[1],[air],origin,forward,null,()=>900),null);
assert(!lineOfSight(origin,air.mesh.position,()=>800));
for(const type of MISSILE_TYPES){const s={mesh:{position:origin.clone()},v:new T.Vector3(0,0,-400),target:air,missileType:type};stepGuidedMissile(s,.1,()=>0);assert(s.v.length()>400&&s.v.length()<type.speed+1)}
for(const [x,z] of BASE_LOCATIONS){assert.equal(terrainHeight(x,z),6);assert(Math.max(...[0,1,2,3,4,5].map(a=>terrainHeight(x+Math.cos(a)*1250,z+Math.sin(a)*1250)))>500,'Valley base has high cover')}
console.log('Advanced flight passed: body-axis pitch, gravity, engine-out, fuel, jettison, hover, high-altitude flight, frame rates, moving fins/nozzle, missile classes and terrain cover.');

for(const id of ['a10','f35','u2']){const profile=AIRCRAFT[id],d=createDynamics(),pos=new T.Vector3(0,238,-500);resetDynamics(d,profile);syncDynamics(d,.2,0,0,profile.cruise);for(let i=0;i<3600;i++){stepDynamics(d,pos,{},profile,1/60,{autopilot:true,heightAt:terrainHeight});assert(pos.y>terrainHeight(pos.x,pos.z)+20,`${id} rear autopilot clears departure terrain`)}}
console.log('Rear autopilot cleared 60-second mountain departure scenarios for strike, fighter and reconnaissance aircraft.');
