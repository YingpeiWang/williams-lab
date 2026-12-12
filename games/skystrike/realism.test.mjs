import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {smoothSections,airfoilGeometry,recessedIntake} from './airframe-surfaces.js';
import {createJet,updateJetVisuals} from './aircraft.js';
import {createSquadronJet} from './squadron.js';
const rings=[[-10,.1,.2],[-6,2,1.8],[0,3,2],[8,1,.8]];
const smoothed=smoothSections(rings);assert(smoothed.length>rings.length);for(const p of smoothed){const i=Math.min(rings.length-2,rings.findLastIndex(r=>r[0]<=p[0]));for(let k=1;k<3;k++)assert(p[k]>=Math.min(rings[i][k],rings[i+1][k])-1e-6&&p[k]<=Math.max(rings[i][k],rings[i+1][k])+1e-6,'Smoothed profiles stay inside each section envelope')}
for(const side of [-1,1]){
 const g=airfoilGeometry([[0,0,-4,6,.6],[side*10,1,2,7,.3],[side*15,2,5,7,.15]]),p=g.attributes.position,n=g.attributes.normal;
 const half=p.count/2;let upper=0,lower=0,count=0;for(let i=1;i<half-1;i++)if(i%11>1&&i%11<9){upper+=n.getY(i);lower+=n.getY(i+half);count++}assert(upper/count>.6&&lower/count<-.6,'Airfoil faces point outward on both wings');assert(Math.abs(p.getY(5)-p.getY(5+half))>.4,'Wing has a curved section');
}
const inlet=new T.Group(),m={skin:new T.MeshStandardMaterial(),light:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial(),black:new T.MeshStandardMaterial()};recessedIntake(inlet,m,{depth:3});const lip=inlet.children[1].geometry.attributes.normal;let facing=0;for(let i=0;i<lip.count;i++)facing+=lip.getZ(i);assert(facing/lip.count<-.8,'Intake lip faces forward');
assert(new T.Box3().setFromObject(inlet).getSize(new T.Vector3()).z>=3,'Inlet has real depth');
for(const id of ['f16','f14','a10','f22','f35','mig15','xb70','future6']){
 const jet=createJet(id);if(id!=='future6')assert(jet.userData.serialStencils>=1,`${id} has supported tail stencils`);
 for(const e of jet.userData.exhaust){updateJetVisuals(jet,1,false);const opacity=e.core.material.opacity,length=e.core.scale.y;updateJetVisuals(jet,1,true);assert(e.core.material.opacity>opacity*5&&e.core.scale.y>length*5,'Boost flame is distinct from restrained cruise exhaust')}
 jet.traverse(o=>{if(o.isMesh&&o.material.customProgramCacheKey().startsWith('classic-livery')){const shader={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};o.material.onBeforeCompile(shader);assert(shader.vertexShader.includes('paintNormal=normal;'));assert(shader.fragmentShader.includes('float seam='));assert(shader.uniforms.liveryA)}});
}
for(const team of ['blue','red']){
 const jet=createSquadronJet(team),camera=new T.PerspectiveCamera();jet.updateMatrixWorld(true);camera.position.set(0,0,300);camera.updateMatrixWorld(true);jet.update(camera);assert(jet.levels[0].object.visible&&!jet.levels[1].object.visible,'Nearby aircraft use detailed models');camera.position.z=2000;camera.updateMatrixWorld(true);jet.update(camera);assert(!jet.levels[0].object.visible&&jet.levels[1].object.visible,'Distant aircraft use lightweight models');
}
console.log(`Realism checks passed: smooth envelopes, airfoil geometry/normals, recessed inlet normals/depth, fitted stencils, exhaust states, paint shader composition, and AI detail transitions (Three ${T.REVISION}).`);
