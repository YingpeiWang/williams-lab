import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {SEEKER,acquireTarget,createLanding,createTakeoff,sampleFlight} from './flight-systems.js';
import {resetEnemy,steerEnemy} from './enemy-ai.js';
const pos=new T.Vector3(),f=new T.Vector3(0,0,-1);
const target=(x,z,hp=100)=>({hp,mesh:{position:new T.Vector3(x,0,z)}});
assert.equal(acquireTarget([target(1300,-2500)],pos,f,null)?.hp,100,'Wide off-center target locks');
assert.equal(acquireTarget([target(0,-3500)],pos,f,null),null,'Out-of-range target rejected');
assert.equal(acquireTarget([target(0,500)],pos,f,null),null,'Rear target rejected');
assert.equal(acquireTarget([target(0,-500,0)],pos,f,null),null,'Destroyed target rejected');
const sticky=target(1500,-2500);assert.equal(acquireTarget([sticky,target(0,-500)],pos,f,sticky),sticky,'Lock does not flicker to a new target');
assert(SEEKER.lockSeconds<.7);
for(const start of [new T.Vector3(0,380,-6000),new T.Vector3(2000,25,200),new T.Vector3(0,700,700)]){
 const seq=createLanding(start,f);assert(sampleFlight(seq,0).position.distanceTo(start)<.001);
 let prev=start;for(let t=.02;t<seq.duration;t+=.02){const p=sampleFlight(seq,t);assert(p.position.toArray().every(Number.isFinite));assert(p.position.y>=18);assert(p.position.distanceTo(prev)<45,'No landing teleport');prev=p.position}
 const parked=sampleFlight(seq,seq.duration);assert(parked.done);assert.equal(parked.position.y,18);assert.equal(parked.gear,1);
 const takeoff=createTakeoff(parked.position);assert(sampleFlight(takeoff,0).position.equals(parked.position));const flight=sampleFlight(takeoff,10);assert(flight.done&&flight.position.y>200&&flight.gear===0);
}
const e={mesh:new T.Group()};resetEnemy(e,0);e.mesh.position.set(0,380,600);e.mode='attack';
for(let i=0;i<120;i++)steerEnemy(e,new T.Vector3(0,380,0),f,220,i/60,1/60,0);
assert.equal(e.mode,'break','Tail pursuit breaks off within two seconds');
for(let i=0;i<1200;i++)steerEnemy(e,new T.Vector3(0,380,-i*2),f,220,i/60,1/60,0);
assert(e.mesh.position.toArray().every(Number.isFinite));assert(e.mesh.position.y>=130);
console.log('Missile acquisition, runway animation continuity, and enemy breakaway checks passed.');
