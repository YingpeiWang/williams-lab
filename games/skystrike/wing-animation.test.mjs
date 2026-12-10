import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {createJet,updateJetVisuals} from './aircraft.js';
import {AIRCRAFT} from './aircraft-profiles.js';
for(const id of ['f14','tornado']){
 const p=AIRCRAFT[id],angles=[];
 for(const fps of [30,60,120]){
  const jet=createJet(id),flight={dt:1/fps,speed:p.boost,cruise:p.cruise,maxSpeed:p.boost,gear:0,boosting:true};
  let previous=0;
  for(let i=0;i<fps*5;i++){
   updateJetVisuals(jet,i/fps,true,flight);
   const a=jet.userData.wingMotion.angle;
   assert(a>=previous-1e-9&&a<=jet.userData.sweepMax,'Sweep is monotonic and within hinge limits');
   assert(a-previous<.02,'No sudden hinge jumps');previous=a;
   const [left,right]=jet.userData.swingWings;assert(Math.abs(left.rotation.y+right.rotation.y)<1e-9,'Both wings stay synchronized');
   for(const wing of jet.userData.swingWings)for(const mount of wing.userData.pylons||[])assert(Math.abs(mount.rotation.y+wing.rotation.y)<1e-9,'Pylons stay aligned with the fuselage');
  }
  angles.push(jet.userData.wingMotion.angle);assert(angles.at(-1)>jet.userData.sweepMax*.98);
  updateJetVisuals(jet,6,false,{...flight,dt:0,gear:1});assert.equal(jet.userData.wingMotion.angle,angles.at(-1),'Pause freezes the mechanism');
  for(let i=0;i<fps*7;i++)updateJetVisuals(jet,6+i/fps,false,{...flight,gear:1});
  assert(jet.userData.wingMotion.angle<.002,'Landing extends the wings smoothly');
 }
 assert(Math.max(...angles)-Math.min(...angles)<1e-8,'Frame rate does not change sweep timing');
 console.log(`${id}: synchronized, bounded, smooth, frame-rate independent wing sweep and landing extension passed.`);
}

// Reproduce the reported Tomcat problem through rendered wing geometry, not just a target angle.
const tomcat=createJet('f14'),p=AIRCRAFT.f14;
const flight={dt:1/60,cruise:p.cruise,maxSpeed:p.boost,gear:0};
function run(seconds,speed,boosting){for(let i=0;i<seconds*60;i++)updateJetVisuals(tomcat,i/60,boosting,{...flight,speed,boosting})}
function span(){tomcat.updateMatrixWorld(true);const b=new T.Box3();for(const w of tomcat.userData.swingWings)b.expandByObject(w);return b.getSize(new T.Vector3()).x}
const openSpan=span();
run(30,p.cruise,false);assert.equal(tomcat.userData.wingMotion.angle,0,'Normal cruise keeps Tomcat wings fully spread');assert.equal(span(),openSpan);
run(5,p.cruise,true);assert.equal(tomcat.userData.wingMotion.angle,0,'Holding boost cannot sweep wings before speed builds');
run(8,p.boost,true);assert(span()<openSpan*.8,'Sustained high-speed boost visibly sweeps the wings');
run(8,p.boost,false);assert(Math.abs(span()-openSpan)<.02,'Releasing boost reopens wings even while speed is still high');
run(30,p.cruise,false);assert(Math.abs(span()-openSpan)<.001,'Wings remain spread after boost cooldown');
console.log('Tomcat cruise, boost threshold, visible sweep, and reopening regression checks passed.');
