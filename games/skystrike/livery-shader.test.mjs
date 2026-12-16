import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {AIRCRAFT} from './aircraft-profiles.js';
import {createJet} from './aircraft.js';
let checked=0;
for(const id of Object.keys(AIRCRAFT)){
 const materials=new Set();createJet(id).traverse(o=>{if(o.isMesh&&o.material.customProgramCacheKey().startsWith('classic-livery'))materials.add(o.material)});
 for(const material of materials){const shader={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};material.onBeforeCompile(shader);
  // These two paint hooks inject declarations into the same main() scope.
  const color=shader.fragmentShader.split('#include <color_fragment>')[1].split('#include <alphamap_fragment>')[0];
  const declarations=[...color.matchAll(/\b(?:float|vec[234])\s+(\w+)\s*=/g)].map(m=>m[1]);
  assert.equal(new Set(declarations).size,declarations.length,`${id}: paint hooks redeclare a variable in the same GLSL scope`);
  assert.equal(material.transparent,false,`${id}: painted airframe stays opaque`);
  if(id==='su57'){assert(color.includes('shoulder*upper'));assert(color.includes('paintNormal'));assert.equal(shader.uniforms.liveryB.value.getHex(),0x414b54)}checked++;
 }
}
console.log(`Livery shader checks passed for ${checked} materials across ${Object.keys(AIRCRAFT).length} aircraft: unique paint declarations, opaque body surfaces, and retained Su-57 camouflage.`);
