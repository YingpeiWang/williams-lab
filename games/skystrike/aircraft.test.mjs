import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {EXTRA_AIRCRAFT} from './aircraft-catalog.js';
import {AIRCRAFT,aircraftProfile} from './aircraft-profiles.js';
import {createJet,updateJetVisuals} from './aircraft.js';
import {addLandingGear,createTakeoff,sampleFlight} from './flight-systems.js';
const signatures=new Set();
assert.equal(Object.keys(AIRCRAFT).length,102);
for(const id of Object.keys(AIRCRAFT)){
 const p=aircraftProfile(id);assert.equal(p,AIRCRAFT[id]);assert(p.boost>p.cruise&&p.cruise>0);assert(p.bombs>0&&p.missiles>=0);assert(p.damageTaken>0&&p.damageTaken<=1);
 const model=createJet(id);assert.equal(model.userData.variant,id);
 let meshes=0,vertices=0,sum=0;
 model.traverse(o=>{if(o.isMesh){meshes++;const a=o.geometry.attributes.position;vertices+=a.count;for(const v of a.array){assert(Number.isFinite(v));sum+=Math.abs(v)}}});
 assert(meshes>0&&meshes<60,'Batched model stays within the draw-call budget');assert(vertices>1000);
 const sig=vertices+':'+sum.toFixed(2);assert(!signatures.has(sig),'Each aircraft has distinct geometry');signatures.add(sig);
 assert.equal(model.userData.exhaust.length,EXTRA_AIRCRAFT[id]?(EXTRA_AIRCRAFT[id].shape.flatExhaust?0:EXTRA_AIRCRAFT[id].shape.engines):{a10:0,f22:2,f35:1,falcon:1,wraith:2}[id]);
 if(model.userData.swingWings?.length){assert.equal(model.userData.swingWings.length,2);updateJetVisuals(model,0,true,{speed:p.boost,gear:1});assert(model.userData.swingWings.every(w=>w.rotation.y===0),'Wings stay extended during takeoff');updateJetVisuals(model,1,true,{speed:p.boost,cruise:p.cruise,maxSpeed:p.boost,boosting:true});assert(model.userData.swingWings.every(w=>Math.abs(w.rotation.y)>0))}
 const glazing=[];model.traverse(o=>{if(o.isMesh&&o.material.name.startsWith('canopy-glass-'))glazing.push(o)});
 if(model.userData.uncrewed)assert.equal(glazing.length,0,'Uncrewed X-43 has no invented canopy');
 else {
 assert(glazing.length>0,`${id} has separately shaded cockpit glazing`);
 const cockpitBounds=new T.Box3();for(const o of glazing){o.geometry.computeBoundingBox();cockpitBounds.union(o.geometry.boundingBox)}
 assert(cockpitBounds.max.y>2.5,`${id} canopy projects above the fuselage`);
 assert(cockpitBounds.max.z<0,`${id} cockpit stays forward of the wings`);
 if(!['f117','b2'].includes(id)){let roofCount=0,normalY=0;for(const o of glazing){const p=o.geometry.attributes.position,n=o.geometry.attributes.normal;for(let i=0;i<p.count;i++)if(p.getY(i)>cockpitBounds.max.y-.3){roofCount++;normalY+=n.getY(i)}}assert(roofCount>0&&normalY/roofCount>.5,`${id} glass normals face outward`)}
 }
 const gear=addLandingGear(model);for(const t of [0,.5,2,10]){updateJetVisuals(model,t,true);const pose=sampleFlight(createTakeoff(),t);gear.scale.y=Math.max(.01,pose.gear);model.position.copy(pose.position);model.updateMatrixWorld(true);model.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))}
 const bounds=new T.Box3().setFromObject(model);assert(bounds.getSize(new T.Vector3()).x>15);
 console.log(`${p.name}: ${meshes} meshes, ${vertices} vertices; geometry, engines, and gear passed.`);
}
assert.equal(aircraftProfile('unknown'),AIRCRAFT.falcon);
assert(AIRCRAFT.a10.gunDamage/AIRCRAFT.a10.gunInterval>AIRCRAFT.f22.gunDamage/AIRCRAFT.f22.gunInterval);
assert(AIRCRAFT.a10.damageTaken<AIRCRAFT.f22.damageTaken);
assert(AIRCRAFT.f22.boost>AIRCRAFT.f35.boost);
