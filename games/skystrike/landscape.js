import * as T from './three.module.js';
import {LAKES,terrainHeight,biomeAt,noise,protectedGround} from './terrain.js?v=landscape-20261215';
import {shorelineRadius} from './landscape-data.js?v=landscape-20261215';
export function createTerrainMeshes(scene,material,extent=52000,segments=384){
 const step=extent/segments,minX=-extent/2,minZ=-3500-extent/2;
 const patches=LAKES.map(l=>({x0:minX+Math.floor((l.x-l.rx*1.48-minX)/step)*step,x1:minX+Math.ceil((l.x+l.rx*1.48-minX)/step)*step,z0:minZ+Math.floor((l.z-l.rz*1.48-minZ)/step)*step,z1:minZ+Math.ceil((l.z+l.rz*1.48-minZ)/step)*step}));
 function prepare(geo,bounds=null){const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let y=terrainHeight(x,z);if(bounds){const vertical=Math.abs(x-bounds.x0)<.02||Math.abs(x-bounds.x1)<.02,horizontal=Math.abs(z-bounds.z0)<.02||Math.abs(z-bounds.z1)<.02;if(vertical){const lo=minZ+Math.floor((z-minZ)/step)*step;y=T.MathUtils.lerp(terrainHeight(x,lo),terrainHeight(x,lo+step),(z-lo)/step)}if(horizontal){const lo=minX+Math.floor((x-minX)/step)*step;y=T.MathUtils.lerp(terrainHeight(lo,z),terrainHeight(lo+step,z),(x-lo)/step)}}p.setY(i,y);uv.setXY(i,(x-minX)/extent,1-(z-minZ)/extent)}geo.computeVertexNormals();const mesh=new T.Mesh(geo,material);mesh.receiveShadow=true;scene.add(mesh);return mesh}
 const geo=new T.PlaneGeometry(extent,extent,segments,segments);geo.rotateX(-Math.PI/2);geo.translate(0,0,-3500);const p=geo.attributes.position,index=geo.index.array,keep=[];
 for(let i=0;i<index.length;i+=3){const ids=[index[i],index[i+1],index[i+2]],x=ids.reduce((sum,j)=>sum+p.getX(j),0)/3,z=ids.reduce((sum,j)=>sum+p.getZ(j),0)/3;if(!patches.some(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1))keep.push(...ids)}geo.setIndex(keep);prepare(geo);
 for(const r of patches){const g=new T.PlaneGeometry(r.x1-r.x0,r.z1-r.z0,Math.round((r.x1-r.x0)/step)*8,Math.round((r.z1-r.z0)/step)*8);g.rotateX(-Math.PI/2);g.translate((r.x0+r.x1)/2,0,(r.z0+r.z1)/2);prepare(g,r)}
 return patches;
}
export function addLandscape(scene,waterMaterial){
 const water=waterMaterial.clone();water.color.set(0x337e82);water.metalness=.2;water.roughness=.23;water.transparent=true;water.opacity=.93;
 if(water.normalMap){water.normalMap=water.normalMap.clone();water.normalMap.repeat.set(6,6)}
 const waters=[];
 for(const l of LAKES){const positions=[l.x,l.level+.12,l.z],uv=[.5,.5],indices=[],n=128;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,r=shorelineRadius(l,a);positions.push(l.x+Math.cos(a)*l.rx*r,l.level+.12,l.z+Math.sin(a)*l.rz*r);uv.push(.5+Math.cos(a)*r*.5,.5+Math.sin(a)*r*.5);if(i<n)indices.push(0,i+2,i+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();const mesh=new T.Mesh(g,water);mesh.name=l.name;scene.add(mesh);waters.push(mesh)}
 const dummy=new T.Object3D();
 const pine=new T.InstancedMesh(new T.ConeGeometry(1,2.8,7),new T.MeshStandardMaterial({color:0xffffff,roughness:1}),11000);
 const broad=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:1}),6000);
 const trunks=new T.InstancedMesh(new T.CylinderGeometry(.08,.13,2.5,5),new T.MeshStandardMaterial({color:0x64503e,roughness:1}),17000);
 const grass=new T.InstancedMesh(new T.ConeGeometry(.7,2,3),new T.MeshStandardMaterial({color:0xd0bd78,roughness:1}),8000);
 const rocks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0x96998a,roughness:1}),1200);
 let np=0,nb=0,nt=0,ng=0,nr=0;
 // Sample dense groves and leave open prairie corridors between them.
 for(let i=0;i<85000;i++){const x=-8000+noise(i,31)*10400,z=-12500+noise(i,51)*17000,biome=biomeAt(x,z),h=terrainHeight(x,z);if(protectedGround(x,z)||biome==='water'||h<0)continue;
  if(biome==='forest'&&nt<17000){const deciduous=h<500&&noise(i,18)>.4,mesh=deciduous?broad:pine,id=deciduous?nb:np;if(id>=mesh.instanceMatrix.count)continue;const size=6+noise(i,80)*12;
   dummy.position.set(x,h+size*1.1,z);dummy.scale.set(size,size,size);dummy.rotation.set(0,i,0);dummy.updateMatrix();trunks.setMatrixAt(nt++,dummy.matrix);
   dummy.position.y=h+size*(deciduous?1.65:1.5);dummy.scale.set(size*(deciduous?.85:.65),size*(deciduous?.9:1.05),size*(deciduous?.85:.65));dummy.updateMatrix();mesh.setMatrixAt(id,dummy.matrix);mesh.setColorAt(id,new T.Color().setHSL(deciduous?.22+noise(i,91)*.08:.31,.3,.19+noise(i,90)*.15));if(deciduous)nb++;else np++;
  }else if(biome==='prairie'&&ng<8000){const size=.4+noise(i,13)*.6;dummy.position.set(x,h+size,z);dummy.scale.set(1.3,size,1.3);dummy.rotation.set(0,i,0);dummy.updateMatrix();grass.setMatrixAt(ng++,dummy.matrix);
  }else if((biome==='shore'||biome==='rock')&&nr<1200){const size=2+noise(i,28)*6;dummy.position.set(x,h+size*.25,z);dummy.scale.set(size,size*.55,size*.75);dummy.rotation.set(.2,i,.1);dummy.updateMatrix();rocks.setMatrixAt(nr++,dummy.matrix)}
 }
 for(const [mesh,count,name]of [[pine,np,'Pine forests'],[broad,nb,'Broadleaf groves'],[trunks,nt,'Tree trunks'],[grass,ng,'Prairie grass'],[rocks,nr,'Shore boulders']]){mesh.count=count;mesh.name=name;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh)}
 return {waters,update(time){if(water.normalMap)water.normalMap.offset.set(time*.009,time*.004)},counts:{pines:np,broadleaf:nb,trunks:nt,grass:ng,rocks:nr}};
}
