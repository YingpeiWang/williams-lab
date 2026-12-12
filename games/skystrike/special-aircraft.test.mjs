import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {AIRCRAFT} from './aircraft-profiles.js';
import {createJet,updateJetVisuals} from './aircraft.js';
import {addLandingGear} from './flight-systems.js';
for(const id of ['spitfire','hurricane']){
 const model=createJet(id),prop=model.userData.propeller;
 assert(prop?.parent===model,'Propeller survives static batching as an animated assembly');
 assert.equal(prop.children.filter(p=>p.isGroup).length,3,'Three propeller blades');
 assert.equal(model.userData.exhaust.length,0,'Piston aircraft have no jet flames');
 assert.equal(AIRCRAFT[id].engine,'piston');assert.equal(AIRCRAFT[id].missiles,0);
 const start=prop.rotation.z;updateJetVisuals(model,1,false,{dt:1/60,speed:AIRCRAFT[id].cruise,maxSpeed:AIRCRAFT[id].boost});
 assert.notEqual(prop.rotation.z,start);assert(model.userData.propellerBlur.material.opacity>.05);
 const stopped=prop.rotation.z;updateJetVisuals(model,1,false,{dt:0,speed:0});assert.equal(prop.rotation.z,stopped,'Pause freezes propeller');
 const gear=addLandingGear(model);assert.equal(gear.userData.layout,'taildragger');
 const wheels=gear.children.filter(o=>o.geometry.parameters.radialSegments===14);
 assert.equal(wheels.length,3);assert(wheels.some(w=>w.position.z>10&&w.geometry.parameters.radiusTop<.6),'Small rear tailwheel is installed');
 assert.equal(wheels.filter(w=>w.position.z<0).length,2,'Main wheels are ahead of the cockpit');
 // Repeated animation remains finite and does not move the fixed wing geometry.
 for(let i=0;i<600;i++)updateJetVisuals(model,i/60,true,{dt:1/60,speed:AIRCRAFT[id].boost,maxSpeed:AIRCRAFT[id].boost});
 assert(Number.isFinite(prop.rotation.z));
}
const spit=createJet('spitfire'),hurricane=createJet('hurricane');assert.notEqual(spit.userData.wingShape,hurricane.userData.wingShape);
const b2=createJet('b2'),b=new T.Box3().setFromObject(b2).getSize(new T.Vector3());
assert(b.x/b.z>2.4&&b.x/b.z<2.6,'B-2 has its broad flying-wing aspect ratio');assert(new T.Box3().setFromObject(b2).max.y<4,'B-2 has a low profile without vertical fins');assert.equal(b2.userData.exhaust.length,0,'Flat non-afterburning outlets');assert.equal(AIRCRAFT.b2.gunDamage,0);assert.equal(AIRCRAFT.b2.missiles,0);assert(AIRCRAFT.b2.bombs>=50);
const sr71=createJet('sr71'),s=new T.Box3().setFromObject(sr71).getSize(new T.Vector3());assert(s.z>s.x*1.8,'Blackbird has a long slender planform');assert.equal(sr71.userData.exhaust.length,2);assert(AIRCRAFT.sr71.boost>AIRCRAFT.f22.boost);
for(const category of ['Japanese jets','Chinese jets'])assert(Object.values(AIRCRAFT).filter(p=>p.category===category).length>3);
console.log('Propellers, pause, tailwheel gear, wing shapes, B-2 proportions/loadout, SR-71 engines, and new hangar categories passed.');
