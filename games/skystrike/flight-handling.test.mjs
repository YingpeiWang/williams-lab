import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {AIRCRAFT} from './aircraft-profiles.js';
import {createFlightMotion,resetFlightMotion,stepFlightAttitude,updateFlightCamera} from './flight-handling.js';
const pose=()=>({pitch:0,yaw:0,bank:0,roll:0});
for(const [id,p]of Object.entries(AIRCRAFT)){
 const outcomes=[];
 for(const fps of [30,60,120]){
  const a=pose(),m=createFlightMotion(),dt=1/fps;
  stepFlightAttitude(a,m,{pitch:1,turn:1,roll:1},p,p.cruise,dt);
  assert(m.yawRate>0&&m.yawRate<.7*p.agility*.3,'Turn input ramps in');
  for(let i=1;i<fps*2;i++)stepFlightAttitude(a,m,{turn:1,roll:1},p,p.cruise,dt);
  assert(a.bank>.5&&a.yaw>0,'Aircraft banks into its turn');
  outcomes.push({...a});
  const before=m.yawRate;stepFlightAttitude(a,m,{turn:-1},p,p.cruise,dt);assert(m.yawRate>0&&m.yawRate<before,'Reversal does not snap angular velocity');
  for(let i=0;i<fps*4;i++)stepFlightAttitude(a,m,{},p,p.cruise,dt);
  assert(Math.abs(m.yawRate)<.00001&&Math.abs(m.rollRate)<.00001&&Math.abs(a.bank)<.001,'Controls settle when released');
  const frozen=JSON.stringify({a,m});stepFlightAttitude(a,m,{pitch:1,turn:1},p,p.boost,0);assert.equal(JSON.stringify({a,m}),frozen,'Paused attitude is unchanged');
  for(let i=0;i<fps*6;i++)stepFlightAttitude(a,m,{pitch:1},p,p.cruise,dt);assert(a.pitch<=1.1&&m.pitchRate===0);
  for(let i=0;i<fps*12;i++)stepFlightAttitude(a,m,{pitch:-1,turn:1,roll:-1},p,p.boost,dt);assert(a.pitch>=-1.1);assert(Object.values(a).every(Number.isFinite));
  resetFlightMotion(m);assert.deepEqual(m,createFlightMotion());
 }
 for(const a of outcomes){assert(Math.abs(a.yaw-outcomes[0].yaw)<1e-8,'Turn arc is frame-rate independent');assert(Math.abs(a.roll-outcomes[0].roll)<1e-8);assert(Math.abs(a.bank-outcomes[0].bank)<.002)}
}
const slow=pose(),fast=pose(),m1=createFlightMotion(),m2=createFlightMotion();
for(let i=0;i<300;i++){stepFlightAttitude(slow,m1,{turn:1},AIRCRAFT.f22,AIRCRAFT.f22.cruise,1/60);stepFlightAttitude(fast,m2,{turn:1},AIRCRAFT.f22,AIRCRAFT.f22.boost,1/60)}
assert(fast.yaw<slow.yaw,'Boost produces broader, smoother turns');
const camera=new T.PerspectiveCamera(65,16/9,1,24000),position=new T.Vector3(0,400,0),forward=new T.Vector3(0,.3,-1).normalize();camera.position.set(0,425,88);
for(let i=0;i<600;i++){position.addScaledVector(forward,4);updateFlightCamera(camera,{pos:position,forward,yaw:0,bank:.7,mode:'playing',dt:1/60});assert(camera.position.toArray().every(Number.isFinite));assert(camera.quaternion.toArray().every(Number.isFinite));assert(camera.up.y>.98,'Chase camera keeps a readable horizon')}
assert(camera.position.distanceTo(position)<150,'Chase camera keeps up with the aircraft');
const cameraBefore=[...camera.position.toArray(),...camera.quaternion.toArray()];updateFlightCamera(camera,{pos:new T.Vector3(5000,5000,5000),forward,yaw:1,dt:0});assert.deepEqual([...camera.position.toArray(),...camera.quaternion.toArray()],cameraBefore);
console.log('All 102 aircraft: smooth inputs, reversal, release, pitch limits, pause, frame-rate consistency, boost turns, and chase-camera checks passed.');
const {resetEnemy,steerEnemy}=await import('./enemy-ai.js');
let banked=false;
for(let i=0;i<12;i++){
 const e={mesh:new T.Group()};resetEnemy(e,i);
 for(let n=0;n<300;n++){
  steerEnemy(e,new T.Vector3(500,400,-3000),new T.Vector3(0,0,-1),250,n/60,1/60,i);
  assert(Number.isFinite(e.bank)&&Math.abs(e.bank)<=.9);
  const nose=new T.Vector3(0,0,-1).applyQuaternion(e.mesh.quaternion);
  assert(nose.dot(e.direction)>.999999,'Visual bank preserves enemy aim and flight direction');
  if(Math.abs(e.bank)>.1)banked=true;
 }
}
assert(banked,'Enemy turns visibly bank');
console.log('All 12 enemy aircraft bank smoothly without changing their aim or flight paths.');
