import {smoothSections} from './airframe-surfaces.js?v=landscape-20261215';
import {expandCockpits} from './aircraft-expansion.js?v=landscape-20261215';
import * as T from './three.module.js';
// Coordinates match each authored fuselage; these are visual game-model fits.
// [front, rear, half-width, rise above skin, layout]
const BASE_COCKPITS=Object.freeze({
 a10:[-17.8,-8,1.62,1.95,'single'],f22:[-16.8,-7.3,1.55,1.85,'bubble'],f35:[-16.2,-6.6,1.65,1.9,'bubble'],
 falcon:[-16,-7.4,1.5,1.85,'bubble'],wraith:[-16.4,-7.3,1.7,1.65,'single'],
 f14:[-20,-7.7,1.46,1.8,'tandem'],f15:[-17.8,-8.5,1.48,1.75,'single'],f16:[-15.6,-7.6,1.38,2,'bubble'],
 f18:[-17.6,-8,1.48,1.85,'bubble'],f4:[-20.3,-7.4,1.4,1.65,'tandem'],f5:[-17.1,-8.3,1.1,1.65,'single'],
 f104:[-21,-12.3,1.04,1.42,'single'],f117:[-16.2,-7.8,1.67,1.38,'faceted'],harrier:[-14.8,-6.9,1.4,2.05,'bubble'],
 a6:[-15.8,-6.5,2.32,1.65,'side-by-side'],a7:[-14.7,-6.6,1.53,1.72,'single'],
 su27:[-20.5,-11.3,1.5,1.8,'bubble'],su33:[-19.8,-10.9,1.52,1.8,'bubble'],su35:[-21.2,-11.5,1.5,1.8,'bubble'],
 su57:[-18.9,-9.4,1.63,1.65,'bubble'],mig21:[-16.9,-9.5,1.12,1.45,'single'],mig29:[-16.7,-8.6,1.42,1.8,'bubble'],
 mig31:[-23.4,-9.4,1.48,1.65,'tandem'],rafale:[-16.8,-8.6,1.42,1.78,'bubble'],typhoon:[-18.5,-9.5,1.35,1.75,'bubble'],
 gripen:[-15.8,-8,1.22,1.7,'bubble'],mirage:[-18.7,-10,1.33,1.6,'single'],tornado:[-17.7,-6.7,1.55,1.7,'tandem'],
 f1:[-19.2,-10.5,1.15,1.85,'single'],f2:[-16.4,-7.8,1.48,2.05,'bubble'],f15j:[-17.8,-8.5,1.5,1.8,'single'],f4ej:[-20.4,-7.5,1.42,1.75,'tandem'],
 j7:[-17,-9.6,1.1,1.5,'single'],j8:[-22,-13.1,1.27,1.7,'single'],j11:[-20.6,-11.2,1.5,1.85,'bubble'],j15:[-19.8,-10.8,1.53,1.85,'bubble'],j16:[-22,-9,1.56,1.85,'tandem'],jh7:[-22,-9.1,1.45,1.85,'tandem'],
 spitfire:[-8.6,-.8,1.22,1.65,'warbird'],hurricane:[-8,-.6,1.3,1.7,'warbird'],
 b2:[-14.5,-8.2,2.3,1.05,'bomber'],sr71:[-26,-12,1.15,1.5,'tandem'],
 xb70:[-35.5,-25,2.05,1.25,'bomber'],x43:[-18,-10,1,1,'virtual'],
 j10:[-19,-10.1,1.4,1.85,'bubble'],j20:[-22.5,-12.4,1.63,1.65,'bubble']
});
export const COCKPITS=Object.freeze({...BASE_COCKPITS,...expandCockpits(BASE_COCKPITS)});
function finish(source,name){const m=source.clone();m.name=name;m.onBeforeCompile=source.onBeforeCompile;m.customProgramCacheKey=source.customProgramCacheKey;return m}
function geometry(positions,indices){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g}
function add(parent,geo,mat){const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
function tube(parent,points,material,radius=.055){return add(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(12,points.length*6),radius,6,false),material)}
function box(parent,w,h,d,mat,x,y,z){const m=add(parent,new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);return m}
export function createCockpit(root,materials,glassSource,id){
 const [front,rear,halfWidth,baseRise,layout]=COCKPITS[id]||COCKPITS.falcon;
 const rise=baseRise*(['warbird','bomber'].includes(layout)?1:1.2);
 // Sample only the existing fuselage, before any cockpit geometry is attached.
 root.updateWorldMatrix(true,true);const skin=[];root.traverse(o=>{if(o.isMesh)skin.push(o)});
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),left=new T.Vector3(-1,0,0);
 function roof(x,z){ray.set(new T.Vector3(x,40,z),down);return ray.intersectObjects(skin,false)[0]?.point.y??1.3}
 function availableWidth(z){ray.set(new T.Vector3(40,0,z),left);return Math.max(.2,ray.intersectObjects(skin,false)[0]?.point.x??halfWidth)}
 if(layout==='virtual'){const z=(front+rear)/2;root.userData.cockpit={id,layout,front,rear,halfWidth,rise,virtual:true,seams:[],roofSamples:[[0,roof(0,z),z]]};return null}
 const g=new T.Group();g.name=`cockpit-${id}`;root.add(g);
 const sill=finish(materials.skin,'cockpit-sill'),frame=finish(materials.dark,'cockpit-frame'),inside=new T.MeshStandardMaterial({name:'cockpit-interior',color:0x17222a,roughness:.9});
 const glass=glassSource.clone();glass.name=`canopy-glass-${id}`;glass.color.lerp(new T.Color(0x345866),.12);glass.metalness=.12;glass.roughness=.085;glass.ior=1.5;glass.clearcoatRoughness=.04;glass.envMapIntensity=1.35;glass.clearcoat=1;glass.transparent=true;glass.opacity=.78;glass.depthWrite=false;
 const faceted=layout==='faceted'||layout==='bomber';glass.flatShading=faceted;
 const rings=faceted?[[0,.035,.035],[.23,.8,.65],[.48,1,1],[.76,.92,.8],[1,.035,.035]]:[[0,.025,.025],[.12,.5,.45],[.29,.88,.9],[.48,1,1],[.7,.92,.85],[.88,.52,.4],[1,.025,.025]];
 const rows=(faceted?rings:smoothSections(rings,3)).map(([t,w,h])=>{const z=T.MathUtils.lerp(front,rear,t);return {t,z,w:Math.min(halfWidth*w,availableWidth(z)*.78),base:roof(0,z)-.12,h:rise*h}});
 const arcs=faceted?4:24,vertices=[],indices=[];
 for(const r of rows)for(let j=0;j<=arcs;j++){const a=j/arcs*Math.PI;vertices.push(Math.cos(a)*r.w,r.base+Math.sin(a)*r.h,r.z)}
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<arcs;j++){const k=i*(arcs+1)+j,n=k+arcs+1;indices.push(k,k+1,n,k+1,n+1,n)}
 // Seal the windshield ends and underside rather than leaving a hollow arch.
 for(const rowIndex of [0,rows.length-1]){const r=rows[rowIndex],center=vertices.length/3;vertices.push(0,r.base,r.z);for(let j=0;j<arcs;j++){const k=rowIndex*(arcs+1)+j;indices.push(...(rowIndex===0?[center,k+1,k]:[center,k,k+1]))}}
 for(let i=0;i<rows.length-1;i++){const a=i*(arcs+1),b=a+arcs,c=a+arcs+1,d=c+arcs;indices.push(a,c,b,b,c,d)}
 add(g,geometry(vertices,indices),glass);
 const seams=[];
 // Each rim skirt descends into the skin at its actual lateral location.
 for(const side of [-1,1]){
  const v=[],ind=[];
  for(const r of rows){const x=side*(r.w+.045),lower=roof(x,r.z)-.055;v.push(x,r.base+.025,r.z,x,Math.min(lower,r.base-.04),r.z);seams.push([x,Math.min(lower,r.base-.04),r.z]);}
  for(let i=0;i<rows.length-1;i++){const a=i*2;ind.push(...(side>0?[a,a+2,a+1,a+1,a+2,a+3]:[a,a+1,a+2,a+1,a+3,a+2]))}
  add(g,geometry(v,ind),sill);
  tube(g,rows.map(r=>[side*r.w,r.base+.025,r.z]),frame,.045);
 }
 function bow(index){const r=rows[index],points=[];for(let j=0;j<=arcs;j++){const a=j/arcs*Math.PI;points.push([Math.cos(a)*(r.w+.012),r.base+Math.sin(a)*(r.h+.018),r.z])}if(faceted){for(let j=0;j<points.length-1;j++)tube(g,[points[j],points[j+1]],frame,.05)}else tube(g,points,frame,.055)}
 const at=t=>rows.findIndex(r=>Math.abs(r.t-t)<.0001);
 bow(at(faceted?.23:.12));if(layout==='tandem')bow(at(.48));if(layout==='single'||['side-by-side','bomber'].includes(layout)||layout==='warbird')bow(at(faceted?.76:.88));
 if(['side-by-side','bomber'].includes(layout)||layout==='warbird'||faceted)tube(g,rows.filter(r=>faceted||r.t<=.29).map(r=>[0,r.base+r.h+.018,r.z]),frame,.05);
 // A tapered floor follows the fuselage instead of protruding through the windshield.
 const floor=[],floorIndex=[];for(const r of rows){floor.push(-r.w*.84,roof(0,r.z)+.025,r.z,r.w*.84,roof(0,r.z)+.025,r.z)}
 for(let i=0;i<rows.length-1;i++){const a=i*2;floorIndex.push(a,a+2,a+1,a+1,a+2,a+3)}add(g,geometry(floor,floorIndex),inside);
 const seatLocations=layout==='tandem'?[[0,.37],[0,.67]]:['side-by-side','bomber'].includes(layout)?[[-halfWidth*.35,.52],[halfWidth*.35,.52]]:[[0,.51]];
 const helmet=new T.MeshStandardMaterial({name:'cockpit-helmet',color:0x8d9c97,roughness:.72});
 for(const [x,t]of seatLocations){const z=T.MathUtils.lerp(front,rear,t),y=roof(0,z);box(g,.65,rise*.34,.85,inside,x,y+rise*.2,z);box(g,.5,rise*.14,.35,frame,x,y+rise*.43,z+.15);const head=add(g,new T.SphereGeometry(Math.min(.28,rise*.18),12,8),helmet);head.position.set(x,y+rise*.6,z-.1)}
 root.userData.cockpit={id,layout,front,rear,halfWidth,rise,seams,roofSamples:rows.map(r=>[0,roof(0,r.z),r.z])};
 return g;
}
