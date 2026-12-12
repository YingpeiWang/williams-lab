import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {AIRCRAFT} from './aircraft-profiles.js';
import {createJet} from './aircraft.js';
import {COCKPITS} from './cockpits.js';
assert.deepEqual(Object.keys(COCKPITS).sort(),Object.keys(AIRCRAFT).sort());
for(const id of Object.keys(AIRCRAFT)){
 const jet=createJet(id);jet.updateMatrixWorld(true);
 const body=[],sills=[],glass=[];
 jet.traverse(o=>{if(!o.isMesh)return;const name=o.material.name;if(name==='cockpit-sill')sills.push(o);else if(name.startsWith('canopy-glass-'))glass.push(o);else if(!name.startsWith('cockpit-'))body.push(o)});
 if(jet.userData.uncrewed){assert(jet.userData.cockpit.virtual);assert.equal(glass.length,0);continue}
 const {seams,front,rear,rise}=jet.userData.cockpit;
 assert.equal(seams.length,['faceted','bomber'].includes(jet.userData.cockpit.layout)?10:14);
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 for(const seam of seams){
  const [x,y,z]=seam;ray.set(new T.Vector3(x,40,z),down);const hit=ray.intersectObjects(body,false)[0];
  assert(hit,`${id} rim has fuselage beneath it`);
  assert(y<=hit.point.y+.01&&y>=hit.point.y-.3,`${id} rim intersects skin at ${z}`);
  assert(sills.some(o=>{const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)if(new T.Vector3().fromBufferAttribute(p,i).distanceTo(new T.Vector3(...seam))<1e-4)return true;return false}),`${id} fitted seam exists in rendered geometry`);
 }
 for(const sill of sills){const p=sill.geometry.attributes.position,n=sill.geometry.attributes.normal;for(let i=0;i<p.count;i++)assert(p.getX(i)*n.getX(i)>0,`${id} rim normals face outward`)}
 const bounds=new T.Box3();for(const o of glass){o.geometry.computeBoundingBox();bounds.union(o.geometry.boundingBox)}
 assert(Math.abs(bounds.min.z-front)<1e-4&&Math.abs(bounds.max.z-rear)<1e-4,`${id} glass fits its assigned cockpit length`);
 assert(bounds.getSize(new T.Vector3()).z<16,`${id} glazing stays proportionate to the airframe`);
 const peak=new T.Vector3();let maxY=-Infinity;
 for(const o of glass){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>maxY){maxY=p.getY(i);peak.fromBufferAttribute(p,i)}}
 ray.set(new T.Vector3(peak.x,40,peak.z),down);const roof=ray.intersectObjects(body,false)[0];assert(roof);
 assert(peak.y-roof.point.y>.7&&peak.y-roof.point.y<=rise+.1,`${id} canopy rises visibly without being oversized`);
}
console.log('All 102 cockpit fits passed: connected rims, outward normals, model-specific dimensions, and canopy height.');
