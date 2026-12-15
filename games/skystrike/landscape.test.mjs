import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {LAKES,terrainHeight,waterLevel,surfaceHeight,protectedGround} from './terrain.js';
import {shorelineRadius} from './landscape-data.js';
import {createTerrainMeshes,addLandscape} from './landscape.js';
import {BASE_LOCATIONS} from './mission.js';
assert.equal(LAKES.length,10);
for(const l of LAKES){assert(terrainHeight(l.x,l.z)<l.level-5);assert.equal(waterLevel(l.x,l.z),l.level);assert.equal(surfaceHeight(l.x,l.z),l.level);assert(!protectedGround(l.x,l.z));for(let i=0;i<32;i++){const a=i/32*Math.PI*2,r=shorelineRadius(l,a),x=l.x+Math.cos(a)*l.rx*r,z=l.z+Math.sin(a)*l.rz*r;assert(Math.abs(terrainHeight(x,z)-l.level)<.01,'Shoreline meets water level')}}
for(const [x,z]of [[0,700],...BASE_LOCATIONS]){assert.equal(terrainHeight(x,z),6);assert.equal(waterLevel(x,z),null)}
const scene=new T.Scene(),material=new T.MeshStandardMaterial();createTerrainMeshes(scene,material);const result=addLandscape(scene,material);assert.equal(result.waters.length,10);assert(result.counts.pines>1000&&result.counts.broadleaf>500&&result.counts.grass>1000);
const matrix=new T.Matrix4(),pos=new T.Vector3();
for(const mesh of scene.children){if(mesh.geometry){const p=mesh.geometry.attributes.position;for(const v of p.array)assert(Number.isFinite(v));}if(mesh.isInstancedMesh){for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,matrix);pos.setFromMatrixPosition(matrix);assert(!protectedGround(pos.x,pos.z),'Vegetation stays clear of bases and runway');assert.equal(waterLevel(pos.x,pos.z),null,'Vegetation stays out of lakes')}}}
for(const water of result.waters){assert(water.geometry.attributes.normal.getY(0)>.99,'Water faces upward')}
console.log('Landscape checks passed:',result.counts,'; 10 closed shorelines, dry base pads, water collision surface, finite meshes and protected vegetation placement.');
