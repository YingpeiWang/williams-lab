import * as T from './three.module.js';
import {EXTRA_AIRCRAFT} from './aircraft-catalog.js';
import {REFERENCES,referenceShape} from './aircraft-reference.js';
import {applyLivery} from './aircraft-finishes.js';
import {updateWingMotion} from './wing-animation.js?v=tomcat-open-20261209';

// Aircraft are authored nose-forward along -Z. All dimensions are game-world units.
const palettes = {
  falcon: { skin: 0x73818a, light: 0x9aa8ad, dark: 0x46545e, marking: 0xc7ced0 },
  wraith: { skin: 0x45525d, light: 0x697782, dark: 0x29343e, marking: 0x9ca9ae },
  enemy: { skin: 0x68695f, light: 0x939183, dark: 0x42463f, marking: 0xc2b8a2 }
};
const shared = {
  nozzle: new T.MeshStandardMaterial({color:0x242a2e, metalness:.85, roughness:.29}),
  nozzleRim: new T.MeshStandardMaterial({color:0x768086, metalness:.85, roughness:.32}),
  black: new T.MeshStandardMaterial({color:0x101a21, roughness:.9}),
  glass: new T.MeshPhysicalMaterial({color:0x436675, envMapIntensity:1.8, metalness:.65, roughness:.085, clearcoat:1, clearcoatRoughness:.07}),
  missile: new T.MeshStandardMaterial({color:0xc3c6bd, metalness:.3, roughness:.48}),
  tip: new T.MeshStandardMaterial({color:0x444f50, metalness:.5, roughness:.25}),
  amber: new T.MeshStandardMaterial({color:0xa99048, roughness:.6}),
  red: new T.MeshBasicMaterial({color:0xff5646}),
  green: new T.MeshBasicMaterial({color:0x67ffbb})
};
const V=(x,y,z)=>new T.Vector3(x,y,z);
function mesh(parent, geometry, material, x=0,y=0,z=0){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cuboid(parent,w,h,d,material,x=0,y=0,z=0){return mesh(parent,new T.BoxGeometry(w,h,d),material,x,y,z)}
function tube(parent,r1,r2,length,material,x,y,z,segments=20){const m=mesh(parent,new T.CylinderGeometry(r1,r2,length,segments),material,x,y,z);m.rotation.x=Math.PI/2;return m}
function stroke(parent,points,material,radius=.035){const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));return mesh(parent,new T.TubeGeometry(curve,Math.max(1,points.length*4),radius,4,false),material)}
function panel(parent,points,thickness,material){
  const normal=V(...points[1]).sub(V(...points[0])).cross(V(...points[2]).sub(V(...points[0])));
  if(normal.dot(V(...thickness))<0)points=[...points].reverse();
  const vertices=[];const indices=[];const n=points.length;
  for(const offset of [-.5,.5])for(const p of points)vertices.push(p[0]+thickness[0]*offset,p[1]+thickness[1]*offset,p[2]+thickness[2]*offset);
  for(let i=1;i<n-1;i++){indices.push(0,i+1,i,n,n+i,n+i+1)}
  for(let i=0;i<n;i++){let j=(i+1)%n;indices.push(i,j,n+j,i,n+j,n+i)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();return mesh(parent,geo,material);
}
function hull(parent,rings,material,segments=24){
  const verts=[],indices=[];
  for(const [z,rx,ry,cy=0]of rings)for(let j=0;j<segments;j++){const a=j/segments*Math.PI*2;verts.push(Math.cos(a)*rx,cy+Math.sin(a)*ry,z)}
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<segments;j++){let k=i*segments+j,l=i*segments+(j+1)%segments;indices.push(k,l,k+segments,l,l+segments,k+segments)}
  for(let j=1;j<segments-1;j++){indices.push(0,j+1,j);let k=(rings.length-1)*segments;indices.push(k,k+j,k+j+1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();return mesh(parent,geo,material);
}
function missile(parent,x,y,z,scale=1){
  const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);parent.add(g);
  tube(g,.27,.27,5.8,shared.missile,0,0,0,12);tube(g,.27,.035,1.8,shared.tip,0,0,-3.8,12);
  tube(g,.285,.285,.18,shared.amber,0,0,-1.5,12);
  for(let i=0;i<4;i++){const fin=panel(g,[[0,0,1.5],[.8,0,2.8],[.8,0,3.2],[0,0,2.8]],[0,.06,0],shared.missile);fin.rotation.z=i*Math.PI/2}
  tube(g,.17,.2,.15,shared.nozzle,0,0,2.95,12);return g;
}
function engine(parent,x,y,z,radius,glows){
  tube(parent,radius*.95,radius*1.14,2.6,shared.nozzle,x,y,z,24);
  const rim=mesh(parent,new T.TorusGeometry(radius*.97,.11,6,24),shared.nozzleRim,x,y,z+1.35);
  mesh(parent,new T.CircleGeometry(radius*.86,24),shared.black,x,y,z+1.37);
  // Petal seams and overlapping nozzle plates make the exhaust readable from behind.
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;stroke(parent,[[x+Math.cos(a)*radius*1.1,y+Math.sin(a)*radius*1.1,z-1.05],[x+Math.cos(a)*radius*.95,y+Math.sin(a)*radius*.95,z+1.28]],shared.nozzleRim,.035)}
  const coreMaterial=new T.MeshBasicMaterial({color:0xafd9ff,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending});
  const haloMaterial=new T.MeshBasicMaterial({color:0x598bff,transparent:true,opacity:.25,depthWrite:false,blending:T.AdditiveBlending});
  const core=tube(parent,.08,radius*.66,5.5,coreMaterial,x,y,z+3.6,16);
  const halo=tube(parent,.04,radius*.9,8,haloMaterial,x,y,z+4.8,16);
  const disk=mesh(parent,new T.CircleGeometry(radius*.75,24),coreMaterial,x,y,z+1.4);
  glows.push({core,halo,disk,origin:z,phase:glows.length*1.6});
}
function canopy(parent,materials,glassMaterial=shared.glass,variant='falcon'){
  const tandem=['f14','f4','mig31','tornado'].includes(variant),sideBySide=variant==='a6';
  const bubble=['f16','f22','f35','harrier'].includes(variant);
  const baseY=2.5,height=bubble?3.05:sideBySide?2.65:tandem?2.8:2.85;
  const width=sideBySide?1.95:1.88,front=-15.3,back=-4.1;
  // Raised sill follows the upper fuselage; the glazed arch starts above it.
  hull(parent,[[front-.35,.18,.12,2.25],[front+1.1,1.5,.28,2.32],[-10.2,width+.28,.32,2.34],[-6,width+.12,.28,2.32],[back+.45,.45,.1,2.2]],materials.skin,20);
  const rows=[{t:0,w:.16,h:.08},{t:.12,w:.66,h:.43},{t:.27,w:.95,h:.88},{t:.46,w:1,h:1},{t:.69,w:.97,h:.93},{t:.87,w:.7,h:.56},{t:1,w:.12,h:.06}];
  const verts=[],indices=[],segments=20;
  for(const r of rows)for(let j=0;j<=segments;j++){const angle=j/segments*Math.PI;verts.push(Math.cos(angle)*width*r.w,baseY+Math.sin(angle)*height*r.h,T.MathUtils.lerp(front,back,r.t))}
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<segments;j++){const k=i*(segments+1)+j,n=k+segments+1;indices.push(k,k+1,n,k+1,n+1,n)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
  const glazing=glassMaterial.clone();glazing.name=`canopy-glass-${variant}`;glazing.metalness=.3;glazing.roughness=.095;glazing.clearcoat=1;glazing.envMapIntensity=1.8;glazing.transparent=true;glazing.opacity=.84;glazing.depthWrite=false;
  mesh(parent,geo,glazing);
  // Window seals and windshield bows follow the same arch as the glass.
  for(const side of [-1,1])stroke(parent,rows.map(r=>[side*width*r.w,baseY+.015,T.MathUtils.lerp(front,back,r.t)]),materials.dark,.075);
  function bow(index,radius=.075){const r=rows[index],points=[];for(let i=0;i<=20;i++){const angle=i/20*Math.PI;points.push([Math.cos(angle)*(width*r.w+.025),baseY+Math.sin(angle)*(height*r.h+.025),T.MathUtils.lerp(front,back,r.t)])}stroke(parent,points,materials.skin,radius)}
  bow(1,.085);if(tandem)bow(3,.09);if(!bubble)bow(5,.07);
  if(sideBySide)stroke(parent,rows.slice(0,4).map(r=>[0,baseY+height*r.h+.035,T.MathUtils.lerp(front,back,r.t)]),materials.skin,.065);
  // Recessed cockpit tub and visible seat/headrest silhouettes give the canopy depth.
  cuboid(parent,width*1.55,.18,7.4,shared.black,0,baseY+.08,-9.5);
  const seats=sideBySide?[[-.75,-9],[.75,-9]]:tandem?[[0,-11.2],[0,-7.4]]:[[0,-9.2]];
  for(const [x,z]of seats){const seat=cuboid(parent,.85,1.35,1.05,shared.black,x,baseY+.85,z);seat.rotation.x=-.12;cuboid(parent,.62,.38,.48,materials.dark,x,baseY+1.7,z+.08)}
  parent.userData.canopy={variant,baseY,height,layout:sideBySide?'side-by-side':tandem?'tandem':'single'};
}
function oldWingMarking(parent,x,y,z,material){
  const circle=mesh(parent,new T.RingGeometry(.65,.85,20),material,x,y,z);circle.rotation.x=-Math.PI/2;
  cuboid(parent,2.8,.03,.28,material,x,y,z);cuboid(parent,.28,.04,1.3,material,x,y+.02,z);
}
function wingMarking(parent,x,y,z,material,style='us'){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);
 const paint=c=>new T.MeshStandardMaterial({color:c,roughness:.7});
 const white=paint(0xdcded7),blue=paint(0x253e61),red=paint(0xa53230),yellow=paint(0xd6b647);
 const disk=(r,m,h=0)=>{const o=mesh(g,new T.CircleGeometry(r,24),m,0,h,0);o.rotation.x=-Math.PI/2};
 const star=(r,m,h=0)=>{const shape=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,rr=i%2?r*.43:r;shape[i?'lineTo':'moveTo'](Math.cos(a)*rr,Math.sin(a)*rr)}shape.closePath();const o=mesh(g,new T.ShapeGeometry(shape),m,0,h,0);o.rotation.x=-Math.PI/2};
 if(style==='star'||style==='china'){star(1.2,white);star(1.04,red,.025);if(style==='china'){cuboid(g,3.5,.02,.4,yellow);cuboid(g,3.3,.025,.2,red,0,.03,0)}}
 else if(['france','raf','sweden'].includes(style)){
  disk(1.15,style==='france'?red:blue);disk(.78,style==='sweden'?yellow:white,.02);disk(.38,style==='france'?blue:style==='sweden'?blue:red,.04);
 }else{disk(.95,blue);cuboid(g,3.4,.025,.6,blue);cuboid(g,3,.03,.3,white,0,.02,0);star(.82,white,.05)}
}
// Bake fixed detail into one draw call per finish; the exhaust remains independently animated.
function batchStaticDetails(group,exhaust){
  const animated=new Set(exhaust.flatMap(e=>[e.core,e.halo,e.disk]));
  for(const part of [...(group.userData.swingWings||[]),...(group.userData.pylons||[])])part.traverse(o=>{if(o.isMesh)animated.add(o)});
  const batches=new Map();group.updateWorldMatrix(true,true);const inverse=group.matrixWorld.clone().invert();
  group.traverse(object=>{if(!object.isMesh||animated.has(object))return;let batch=batches.get(object.material);if(!batch){batch=[];batches.set(object.material,batch)}batch.push(object)});
  for(const [material,objects]of batches){
    const parts=objects.map(object=>{const geo=object.geometry.index?object.geometry.toNonIndexed():object.geometry.clone();geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,object.matrixWorld));return geo});
    const count=parts.reduce((sum,geo)=>sum+geo.attributes.position.count,0),positions=new Float32Array(count*3),normals=new Float32Array(count*3);let offset=0;
    for(const geo of parts){positions.set(geo.attributes.position.array,offset);normals.set(geo.attributes.normal.array,offset);offset+=geo.attributes.position.array.length;geo.dispose()}
    const merged=new T.BufferGeometry();merged.setAttribute('position',new T.BufferAttribute(positions,3));merged.setAttribute('normal',new T.BufferAttribute(normals,3));
    for(const object of objects){object.removeFromParent();object.geometry.dispose()}
    mesh(group,merged,material);
  }
}
function finishPaint(material){
  material.envMapIntensity=.8;
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 paintPosition;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npaintPosition=position;');
    shader.fragmentShader='varying vec3 paintPosition;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float grain=fract(sin(dot(floor(paintPosition*38.0),vec3(12.9898,78.233,37.719)))*43758.5453);
      float panels=sin(paintPosition.z*1.8+paintPosition.x*.5)*sin(paintPosition.x*2.4);
      diffuseColor.rgb*=.97+grain*.045+panels*.025;
    `);
  };
  material.customProgramCacheKey=()=> 'aircraft-weathered-paint-v1';
  return material;
}
function modelMaterials(variant,enemy){
  const colors=enemy?palettes.enemy:({a10:{skin:0x777e73,light:0x999f93,dark:0x424a43,marking:0xd0d2c3},f22:{skin:0x737e88,light:0x939da5,dark:0x48545e,marking:0xb6bfc2},f35:{skin:0x55616e,light:0x7b8793,dark:0x343f4a,marking:0xa4b0b8}})[variant];
  const m={};for(const key of ['skin','light','dark','marking'])m[key]=new T.MeshStandardMaterial({color:colors[key],roughness:key==='skin'?.55:.65,metalness:key==='skin'?.32:.18});
  for(const key of ['skin','light']){finishPaint(m[key]);if(!enemy)applyLivery(m[key],variant);}
  m.glass=new T.MeshPhysicalMaterial({color:variant==='a10'?0x476a74:0xa08c5b,envMapIntensity:1.7,metalness:.68,roughness:.085,clearcoat:1,clearcoatRoughness:.06});return m;
}
function navigationLight(parent,x,y,z,side){const lamp=mesh(parent,new T.SphereGeometry(.19,8,6),side<0?shared.red:shared.green,x,y,z);lamp.castShadow=false;}
function bomb(parent,x,y,z){const g=new T.Group();g.position.set(x,y,z);parent.add(g);const body=mesh(g,new T.SphereGeometry(1,12,8),shared.tip);body.scale.set(.65,.65,2.3);tube(g,.35,.5,1.3,shared.tip,0,0,2.1,10);for(let i=0;i<4;i++){const fin=cuboid(g,.08,1.65,1.1,shared.tip,0,0,2.5);fin.rotation.z=i*Math.PI/2;}tube(g,.66,.66,.14,shared.amber,0,0,-.9,12);}
function fanPod(parent,x,y,z,m){
  // A-10 turbofans have open inlet lips, visible fan blades, and cold exhausts.
  const pod=new T.Group();pod.position.set(x,y,z);parent.add(pod);
  hull(pod,[[-5.8,2.18,2.18],[-5.1,2.65,2.65],[-1,2.7,2.7],[3.5,2.35,2.35],[5.3,1.8,1.8]],m.skin,28);
  const lip=mesh(pod,new T.TorusGeometry(2.17,.28,8,28),m.light,0,0,-5.85);
  const inlet=mesh(pod,new T.CircleGeometry(2.16,28),shared.black,0,0,-5.94);inlet.rotation.y=Math.PI;
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2;const blade=panel(pod,[[.35,0,-5.97],[1.92,.30,-5.97],[1.77,.62,-5.97],[.42,.19,-5.97]],[0,0,.05],shared.nozzleRim);blade.rotation.z=a;}
  const hub=mesh(pod,new T.SphereGeometry(.5,12,8),shared.nozzleRim,0,0,-6.02);hub.scale.z=.8;
  mesh(pod,new T.TorusGeometry(1.77,.16,6,24),shared.nozzleRim,0,0,5.32);
  mesh(pod,new T.CircleGeometry(1.64,24),shared.black,0,0,5.35);
  const cone=mesh(pod,new T.ConeGeometry(.78,1.7,16),shared.nozzleRim,0,0,5.65);cone.rotation.x=Math.PI/2;
  for(const zz of [-3.9,1.2,3.6]){const ring=mesh(pod,new T.TorusGeometry(zz<2?2.65:2.31,.035,4,24),m.dark,0,0,zz);}
}
function rectangularEngine(parent,x,z,glows,m){
  // Two-dimensional vectoring exhaust: flat, wide nozzle lips, not round tubes.
  cuboid(parent,4.55,2.45,3.8,shared.nozzle,x,0,z);
  cuboid(parent,4.1,1.7,.15,shared.black,x,0,z+1.98);
  for(const yy of [-1,1]){
    const lip=cuboid(parent,4.75,.25,3.6,shared.nozzleRim,x,yy*1.07,z+.1);lip.rotation.x=yy*.08;
    for(let i=0;i<7;i++)cuboid(parent,.05,.035,3.1,shared.black,x-1.9+i*.63,yy*1.23,z+.2);
  }
  for(const side of [-1,1])cuboid(parent,.2,2.3,3.7,m.dark,x+side*2.23,0,z);
  const coreMaterial=new T.MeshBasicMaterial({color:0xb5d5ff,transparent:true,opacity:.7,depthWrite:false,blending:T.AdditiveBlending});
  const haloMaterial=new T.MeshBasicMaterial({color:0x789fff,transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending});
  const core=mesh(parent,new T.ConeGeometry(1,5,4),coreMaterial,x,0,z+4.5);core.rotation.x=Math.PI/2;core.rotation.y=Math.PI/4;core.scale.set(1.7,1,.6);
  const halo=mesh(parent,new T.ConeGeometry(1,7.4,4),haloMaterial,x,0,z+5.7);halo.rotation.x=Math.PI/2;halo.rotation.y=Math.PI/4;halo.scale.set(2.3,1,.9);
  const disk=cuboid(parent,3.65,1.18,.03,coreMaterial,x,0,z+2.08);
  glows.push({core,halo,disk,origin:z+.7,phase:glows.length*1.6});
}
function createA10(enemy){
  const g=new T.Group(),m=modelMaterials('a10',enemy);g.name='A-10 Warthog';
  hull(g,[[-21.2,.9,1.15,-.2],[-19.8,2.05,1.65,-.15],[-15,2.7,2.2],[-9,2.9,2.5],[-1,3.1,2.7],[6,2.7,2.3],[12,1.9,1.7],[19,.65,.9],[21,.2,.4]],m.skin);
  const noseCap=mesh(g,new T.SphereGeometry(1,16,10),m.dark,0,-.2,-20.4);noseCap.scale.set(1.7,1.35,1.2);
  const cockpit=new T.Group();cockpit.position.set(0,.6,-1.1);cockpit.scale.set(.9,1,1);g.add(cockpit);canopy(cockpit,m,m.glass,'a10');
  for(const side of [-1,1]){
    const sx=x=>side*x;
    // The Warthog's broad, almost unswept wing is its defining planform.
    panel(g,[[sx(2.5),-.55,-2.8],[sx(23),-.55,-1.5],[sx(24),-.55,.5],[sx(23.4),-.55,6.1],[sx(3),-.55,6.7]],[0,.75,0],m.skin);
    panel(g,[[sx(4),-.1,4.7],[sx(22.4),-.1,4.3],[sx(22.1),-.1,6],[sx(4),-.1,6.4]],[0,.18,0],m.light);
    stroke(g,[[sx(3.4),-.12,-1.8],[sx(22.3),-.12,-.7]],m.dark,.055);
    stroke(g,[[sx(4),.02,4.5],[sx(22.3),.02,4.2]],m.dark,.05);
    for(const xx of [8,15,21])stroke(g,[[sx(xx),-.1,-.8],[sx(xx),-.1,4.3]],m.dark,.035);
    wingMarking(g,sx(16),-.1,1.7,m.marking);
    // Long main gear sponsons under the inner wings.
    const gearFairing=mesh(g,new T.SphereGeometry(1,14,10),m.skin,sx(6),-1.7,1);gearFairing.scale.set(1.5,1.3,5.5);
    for(const xx of [6.8,10.8,14.8,19.5]){cuboid(g,.42,1.7,3.5,m.dark,sx(xx),-1.6,1.5);if(xx<16)bomb(g,sx(xx),-2.75,1.0);else missile(g,sx(xx),-2.7,1.4,.95)}
    cuboid(g,1.1,2,5,m.skin,sx(4.1),2.7,8);fanPod(g,sx(5.3),4.15,8.1,m);
    panel(g,[[sx(.5),1.3,13.5],[sx(9),1.3,13.8],[sx(9.2),1.3,19.5],[sx(.5),1.3,20.5]],[0,.55,0],m.skin);
    panel(g,[[sx(8.7),1.4,12.8],[sx(8.7),8.3,14.6],[sx(8.7),8.6,19.6],[sx(8.7),1.4,20.6]],[.45,0,0],m.skin);
    stroke(g,[[sx(8.96),2.1,18.9],[sx(8.96),7.9,18.7]],m.dark,.06);
    cuboid(g,.05,1.25,2,m.marking,sx(8.96),6.2,16.7);
    navigationLight(g,sx(23.5),-.2,4.8,side);
  }
  // Seven visible cannon barrels and the offset nose opening.
  tube(g,.62,.62,2.8,shared.nozzle,-.48,-.9,-21.4,16);
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2;tube(g,.14,.14,2.0,shared.black,-.48+Math.cos(a)*.38,-.9+Math.sin(a)*.38,-22.1,8)}
  cuboid(g,.22,2.2,1.8,m.dark,0,3,0);
  g.userData.exhaust=[];g.userData.variant='a10';batchStaticDetails(g,[]);return g;
}
function createStealthFighter(variant,enemy){
  const raptor=variant==='f22',g=new T.Group(),m=modelMaterials(variant,enemy),glows=[];g.name=raptor?'F-22 Raptor':'F-35 Lightning II';
  const width=raptor?5.3:4.4;
  hull(g,[[-23,.035,.035],[-20,1.3,.7],[-15,2.4,1.5],[-9,3.2,2.15],[-3,width,raptor?2.1:2.8],[4,width,raptor?2:2.7],[10,raptor?4.8:3.5,2.05],[15,raptor?4.5:2.6,1.8],[18,raptor?3.8:2.4,1.6]],m.skin,28);
  hull(g,[[-23.05,.03,.03],[-20.1,1.27,.68],[-16.8,1.99,1.21]],m.dark,24);
  const cockpit=new T.Group();cockpit.position.y=raptor?.05:.55;cockpit.scale.set(raptor?.88:1.02,1,raptor?1.03:.95);g.add(cockpit);canopy(cockpit,m,m.glass,variant);
  for(const side of [-1,1]){
    const sx=x=>side*x,tip=raptor?22.5:18.5;
    // Faceted chine and clipped trapezoidal wing blend into the engine shoulders.
    panel(g,[[sx(1.8),.45,-15.4],[sx(4.3),.45,-10],[sx(8),.45,-1],[sx(4.8),.45,7]],[0,.55,0],m.skin);
    panel(g,[[sx(4),.1,-7.8],[sx(tip),.1,5.8],[sx(tip-3.2),.1,11],[sx(4.8),.1,6.3]],[0,.48,0],m.skin);
    panel(g,[[sx(7),.4,5],[sx(tip-1.6),.4,7.7],[sx(tip-3.3),.4,10.7],[sx(7),.4,7]],[0,.12,0],m.light);
    stroke(g,[[sx(4.5),.4,-6.5],[sx(tip-1),.4,5.8]],m.dark,.035);
    stroke(g,[[sx(6.8),.48,4.9],[sx(tip-1.8),.48,7.6]],m.dark,.035);
    wingMarking(g,sx(raptor?13:11.5),.47,4,m.marking);
    // Angular intake lips, dark recessed throats, and inlet diverter bulges.
    panel(g,[[sx(2.9),1,-7.8],[sx(5.4),.4,-6.7],[sx(5.0),-2.4,-6.5],[sx(2.6),-2.25,-7.2]],[0,0,.35],m.light);
    panel(g,[[sx(3.1),.65,-8.02],[sx(5.05),.16,-7.15],[sx(4.7),-1.9,-7],[sx(2.95),-1.85,-7.7]],[0,0,.05],shared.black);
    hull(g,[[-6.7,1.5,1.4,-.85],[-2,1.8,1.7,-.65],[6,raptor?2:1.2,1.6,-.35]],m.skin,16).position.x=sx(3.5);
    // Rear horizontal stabilizers and canted twin vertical tails.
    panel(g,[[sx(2.8),.3,9],[sx(raptor?12.7:11),.3,14],[sx(raptor?11.3:9.7),.3,20],[sx(3),.3,17]],[0,.45,0],m.skin);
    const bx=raptor?4.4:3.3,tx=raptor?7.4:6.1;
    panel(g,[[sx(bx),1.3,6.2],[sx(tx),raptor?10:8.8,11.2],[sx(tx+.3),raptor?9.7:8.6,15.2],[sx(bx+.3),1.3,17.8]],[.38,0,0],m.skin);
    stroke(g,[[sx(bx+.7),2.9,15.9],[sx(tx),raptor?9:7.9,14.2]],m.dark,.045);
    panel(g,[[sx(bx+1.5),5,10.6],[sx(tx-.3),7.6,12],[sx(tx-.2),7.4,13.2],[sx(bx+1.5),4.8,12.1]],[.42,0,0],m.light);
    // Closed internal weapons bays retain the clean stealth silhouette.
    panel(g,[[sx(.4),-2.55,-5],[sx(2.9),-2.55,-3],[sx(2.9),-2.55,6],[sx(.4),-2.55,5]],[0,.12,0],m.dark);
    stroke(g,[[sx(.5),-2.64,-4],[sx(1),-2.64,-3.5],[sx(1.5),-2.64,-4],[sx(2.5),-2.64,-3.5]],m.light,.04);
    navigationLight(g,sx(tip-.4),.4,6.3,side);
    if(raptor){hull(g,[[1,2.1,1.9],[7,2.25,1.85],[15,2.2,1.5]],m.skin,20).position.x=sx(2.8);rectangularEngine(g,sx(2.8),17,glows,m)}
  }
  if(!raptor){
    // Single broad, serrated circular nozzle identifies the Lightning II from aft.
    engine(g,0,0,17.4,2.45,glows);
    for(let i=0;i<20;i++){const a=i/20*Math.PI*2;const p=panel(g,[[0,-.18,0],[.25,0,.6],[0,.18,0]],[.06,0,0],shared.nozzleRim);p.position.set(Math.cos(a)*2.5,Math.sin(a)*2.5,18.5);p.rotation.z=a;}
    // Small dorsal vents and underside electro-optical sensor housing.
    for(let i=0;i<5;i++)cuboid(g,1.5,.05,.18,m.dark,0,2.8,-1.5+i*.35);
    const sensor=mesh(g,new T.OctahedronGeometry(.7),m.glass,0,-1.7,-14.1);sensor.scale.set(.85,.65,1.5);
  }
  cuboid(g,1.3,.1,3.7,m.light,0,-1.85,-10);
  tube(g,.12,.12,1.6,shared.black,raptor?-2.2:2.2,1.25,-12.9,8);
  g.userData.exhaust=glows;g.userData.variant=variant;batchStaticDetails(g,glows);
  const halfSpan=raptor?16.5:14.3,original=raptor?22.5:18.5;
  g.traverse(o=>{if(!o.isMesh||glows.some(e=>[e.core,e.halo,e.disk].includes(o)))return;const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i);if(Math.abs(x)>6)a.setX(i,Math.sign(x)*(6+(Math.abs(x)-6)*(halfSpan-6)/(original-6)))}a.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere()});
  return g;
}

// Reusable construction primitives with aircraft-specific planforms and structural features.
function createCatalogJet(variant,enemy){
 const spec=EXTRA_AIRCRAFT[variant],s=referenceShape(variant,spec.shape),g=new T.Group(),glows=[];g.name=spec.name;
 const color=new T.Color(enemy?palettes.enemy.skin:s.color),m={};
 for(const [key,scale]of Object.entries({skin:1,light:1.2,dark:.56,marking:1.5}))m[key]=new T.MeshStandardMaterial({color:color.clone().multiplyScalar(scale),roughness:.52,metalness:.3,flatShading:!!s.faceted});
 finishPaint(m.skin);finishPaint(m.light);if(!enemy){applyLivery(m.skin,variant);applyLivery(m.light,variant)}
 m.tail=REFERENCES[variant].tail?new T.MeshStandardMaterial({color:REFERENCES[variant].tail,roughness:.8}):m.skin;
 const w=s.width,n=s.nose,spacing=s.engineSpacing||0,radius=s.engineRadius||(s.engines===2?1.5:1.8);
 hull(g,[[-n,s.blunt?.55:.035,s.blunt?.45:.035],[-n+4,w*.45,1],[-14,w*.7,1.7],[-8,w*.9,2.1],[-1,w,2.25],[8,w,2.0],[15,w*.8,1.6],[18,w*.65,1.4]],m.skin,s.faceted?4:24);
 if(s.intake!=='nose')hull(g,[[-n-.04,.03,.03],[-n+3,w*.34,.75],[-n+6,w*.58,1.3]],m.dark,s.faceted?4:24);
 const cockpit=new T.Group();cockpit.position.set(0,s.faceted?.15:.3,-1);cockpit.scale.set(s.cockpitWidth||.95,1,s.cockpit||1);g.add(cockpit);
 if(s.faceted){
  const glass=new T.MeshPhysicalMaterial({name:'canopy-glass-f117',color:0x344c58,metalness:.35,roughness:.1,clearcoat:1,envMapIntensity:1.8,flatShading:true});
  hull(cockpit,[[-15.5,.15,.1,2.6],[-12,1.7,2.15,2.8],[-8,2,2.25,2.8],[-4.8,1.5,.15,2.6]],glass,4);
  stroke(cockpit,[[0,2.7,-15.5],[0,4.98,-12],[0,5.08,-8],[0,2.75,-4.8]],m.skin,.09);
  for(const side of [-1,1]){stroke(cockpit,[[side*.15,2.6,-15.5],[side*1.7,2.8,-12],[side*2,2.8,-8],[side*1.5,2.6,-4.8]],m.dark,.1);stroke(cockpit,[[side*1.7,2.8,-12],[0,4.98,-12]],m.skin,.07)}
 }else{canopy(cockpit,m,shared.glass,variant);}

 const swingWings=[];
 for(const side of [-1,1]){
  const sx=x=>side*x,[span,rootZ,tipZ,tipBack,rootBack]=s.wing,root=s.pivot||w*.75,tipY=s.dihedral||0;
  const wing=new T.Group();wing.position.set(sx(root),s.harrier?1.5:0,rootZ);g.add(wing);
  panel(wing,[[0,0,0],[sx(span-root),tipY,tipZ-rootZ],[sx(span-root-.5),tipY,tipBack-rootZ],[0,0,rootBack-rootZ]],[0,.38,0],m.skin);
  const mid=span*.55;stroke(wing,[[sx(mid-root),.24,(rootBack-rootZ)*.72],[sx(span-root-1),tipY+.24,tipBack-rootZ-1]],m.dark,.045);
  panel(wing,[[sx(mid-root),.27,(rootBack-rootZ)*.72],[sx(span-root-1),tipY+.27,tipBack-rootZ-1],[sx(span-root-1.1),tipY+.27,tipBack-rootZ-.2],[sx(mid-root),.27,rootBack-rootZ-.4]],[0,.05,0],m.light);
  wingMarking(wing,sx(span*.64-root),.3,((tipZ+tipBack)*.5-rootZ)*.7,m.marking,REFERENCES[variant].insignia);
  navigationLight(wing,sx(span-root),tipY+.2,tipZ-rootZ+.3,side);
  if(s.tipMissiles)missile(wing,sx(span-root),tipY-.3,(tipZ+tipBack)/2-rootZ,.9);
  if(s.swing){
   wing.userData.side=side;wing.userData.pylons=[];swingWings.push(wing);
   const pivot=mesh(g,new T.CylinderGeometry(1.4,1.4,.45,24),m.light,sx(root),.1,rootZ+1.5);
   panel(g,[[sx(w*.5),.3,rootZ-3],[sx(root+2.5),.3,rootZ+1],[sx(root+2),.3,rootBack+1],[sx(w*.5),.3,rootBack]],[0,.5,0],m.skin);
   if(variant==='tornado')for(const fraction of [.35,.68]){const mount=new T.Group();mount.position.set(sx((span-root)*fraction),-1,4);wing.add(mount);cuboid(mount,.4,1.2,3.4,m.dark);missile(mount,0,-1,0,.9);wing.userData.pylons.push(mount)}
  }
  if(s.lex)panel(g,[[sx(w*.6),.25,-15],[sx(w+1),.25,-9],[sx(w+5),.25,1],[sx(w),.25,5]],[0,.4,0],m.skin);
  if(s.canards)panel(g,[[sx(w*.7),1.2,-13],[sx(s.canards),1.2,-9],[sx(s.canards-.8),1.2,-6],[sx(w),1.2,-7]],[0,.22,0],m.light);
  if(!s.noTailplane){const yy=s.tTail?s.tailHeight:0,spanTail=s.tailSpan;panel(g,[[sx(1),yy,10],[sx(spanTail),yy+(s.tailDroop||0),15],[sx(spanTail-1),yy+(s.tailDroop||0),19],[sx(1),yy,17]],[0,.32,0],m.skin)}
  if(s.intake!=='nose'&&s.intake!=='chin'){
   const ix=sx(w*.85);cuboid(g,s.harrier?2.7:2.4,2.6,6,m.dark,ix,-.6,-6);cuboid(g,s.harrier?2.35:2.05,2.2,.12,shared.black,ix,-.6,-9.1);cuboid(g,2.5,.2,.6,m.light,ix,.8,-9);
  }
  if(!s.internal){const px=s.swing?sx(w+1):sx(s.wing[0]*.5);cuboid(g,.4,1.1,4,m.dark,px,-.8,3);missile(g,px,-1.6,2.7,.95);bomb(g,sx(w+1.3),-2,7)}
  else panel(g,[[sx(.3),-2.25,-5],[sx(w*.7),-2.25,-3],[sx(w*.7),-2.25,8],[sx(.3),-2.25,8]],[0,.1,0],m.dark);
 }
 if(s.sting)hull(g,[[16,.8,.6],[21,.6,.4],[21+s.sting,.08,.08]],m.skin,12);
 for(let i=0;i<s.tails;i++){
  const side=s.tails===2?(i===0?-1:1):0,bx=side*(spacing||w*.6),tx=bx+side*(s.cant||0),height=s.tailHeight;
  panel(g,[[bx,1.2,7],[tx,height,12],[tx,height-.3,15],[bx,1.2,18]],[.35,0,0],m.tail);
  if(variant==='f14'){const gold=new T.MeshStandardMaterial({color:0xd2af3e,roughness:.6});panel(g,[[tx,height-1.5,11.9],[tx,height-.4,12.4],[tx,height-.5,14.8],[tx,height-1.6,15]],[.4,0,0],gold)}
  stroke(g,[[bx+.2,2,16.5],[tx+.2,height-1,14.4]],m.dark,.05);
  panel(g,[[tx,height-2,12],[tx,height-.8,12.5],[tx,height-.9,14.3],[tx,height-2,14.6]],[.4,0,0],m.dark);
 }
 if(s.intake==='chin'){cuboid(g,w*1.6,2.6,6,m.skin,0,-1.6,-8);const opening=mesh(g,new T.CircleGeometry(1,24),shared.black,0,-1.6,-11.1);opening.rotation.y=Math.PI;opening.scale.set(w*.7,1.1,1)}
 if(s.intake==='nose'){
  const lip=mesh(g,new T.TorusGeometry(1.6,.2,8,28),m.light,0,0,-n+.5);
  const mouth=mesh(g,new T.CircleGeometry(1.5,24),shared.black,0,0,-n+.4);mouth.rotation.y=Math.PI;
  const cone=mesh(g,new T.ConeGeometry(.95,3.6,20),new T.MeshStandardMaterial({color:0x315f42,roughness:.55}),0,0,-n-.6);cone.rotation.x=-Math.PI/2;
 }
 if(s.harrier){for(const side of [-1,1])for(const z of [-3,7]){const nozzle=tube(g,.8,.95,1.7,shared.nozzle,side*(w+.5),-.8,z);nozzle.rotation.set(0,0,side*Math.PI/2);cuboid(g,.2,2,1,m.dark,side*s.wing[0]*.8,-1.2,6)}}
 for(let i=0;i<s.engines;i++){const x=s.engines===1?0:(i===0?-spacing:spacing);
  if(s.flatExhaust){cuboid(g,3.3,1,3,shared.nozzle,x,0,17.8);cuboid(g,2.8,.5,.1,shared.black,x,0,19.35)}
  else{if(s.engines===2)hull(g,[[0,radius*1.2,radius,-.3],[9,radius*1.2,radius,-.3],[16,radius,radius*.9,-.3]],m.skin,20).position.x=x;engine(g,x,-.2,17.5,radius,glows)}
 }
 for(const side of [-1,1]){stroke(g,[[side*w*.7,1.5,-5],[side*w*.8,1.5,4],[side*w*.7,1.2,11]],m.dark,.035);for(let i=0;i<5;i++)cuboid(g,.7,.05,.14,m.dark,side*w*.6,2.1,-2+i*.4)}
 tube(g,.11,.11,1.4,shared.black,-w*.6,.4,-14,8);
 g.userData.exhaust=glows;g.userData.variant=variant;g.userData.swingWings=swingWings;g.userData.sweepMax=s.sweepMax;g.userData.scheme=REFERENCES[variant].scheme;
 for(const wing of swingWings){for(const pylon of wing.userData.pylons||[])batchStaticDetails(pylon,[]);batchStaticDetails(wing,[])}
 batchStaticDetails(g,glows);return g;
}

export function createJet(variant='falcon',enemy=false){
  if(EXTRA_AIRCRAFT[variant])return createCatalogJet(variant,enemy);
  if(variant==='a10')return createA10(enemy);
  if(variant==='f22'||variant==='f35')return createStealthFighter(variant,enemy);
  const stealth=variant==='wraith', colors=enemy?palettes.enemy:palettes[stealth?'wraith':'falcon'];
  const m={};for(const k of ['skin','light','dark','marking'])m[k]=new T.MeshStandardMaterial({color:colors[k],roughness:k==='skin'?.48:.6,metalness:k==='skin'?.45:.3,side:k==='marking'?T.DoubleSide:T.FrontSide});
  const g=new T.Group();g.name=enemy?'Interceptor':stealth?'Wraith':'Falcon';const glows=[];
  hull(g,[[-23,.035,.035,0],[-20,1.0,.8,-.05],[-15,2,1.6,0],[-10,2.7,2.0,0],[-4,stealth?4.7:3,2.1,0],[3,stealth?5:3.2,1.95,0],[10,stealth?4.5:2.8,1.7,0],[15,stealth?3.8:2,1.5,0],[17,stealth?3.4:1.8,1.3,0]],m.skin);
  hull(g,[[-23.05,.025,.025,0],[-20.3,.9,.72,-.04],[-17.7,1.45,1.15,0]],m.dark);
  finishPaint(m.skin);finishPaint(m.light);if(!enemy){applyLivery(m.skin,variant);applyLivery(m.light,variant)}
  canopy(g,m,shared.glass,variant);
  // Dorsal spine and swept leading-edge extensions blend the cockpit into the wing roots.
  for(const side of [-1,1]){
    const sx=x=>side*x;
    panel(g,[[sx(1.8),.3,-14],[sx(3),.3,-8],[sx(stealth?8:6),.3,1],[sx(3),.3,7]],[0,.45,0],m.skin);
    const wing=stealth?[[sx(3.1),0,-8],[sx(21.5),0,8],[sx(15.7),0,12],[sx(4),0,6]]:[[sx(2.5),0,-4],[sx(20),0,7],[sx(18.5),0,10.6],[sx(3),0,7.8]];
    panel(g,wing,[0,.42,0],m.skin);
    // Trailing-edge flaps have their own bevel and fine hinge lines.
    panel(g,[[sx(5),.06,5.8],[sx(17),.06,8.6],[sx(16.7),.06,10.4],[sx(5),.06,7.8]],[0,.18,0],m.light);
    stroke(g,[[sx(4),.27,-2.8],[sx(18.5),.27,7.1]],m.dark,.027);
    stroke(g,[[sx(5),.23,5.8],[sx(17),.23,8.6]],m.dark,.03);
    wingMarking(g,sx(11),.32,3.5,m.marking);
    panel(g,[[sx(2),.3,10],[sx(11.5),.3,14.8],[sx(10.5),.3,18.5],[sx(2),.3,16.5]],[0,.35,0],m.skin);
    stroke(g,[[sx(3),.53,13.3],[sx(10),.53,16.1]],m.dark,.03);
    // Recessed, dark intake mouths sit beneath the leading edge.
    const ix=sx(stealth?3.7:2.2);
    cuboid(g,2.9,2.7,7,m.dark,ix,-1.6,-2.6);
    cuboid(g,2.45,2.1,.18,shared.black,ix,-1.4,-6.2);
    cuboid(g,2.9,.2,.5,m.light,ix,-.15,-6.2);
    cuboid(g,.18,2.7,.7,m.light,ix+side*1.4,-1.4,-6.1);
    for(const x of [8.2,13.2]){cuboid(g,.34,1.7,3.8,m.dark,sx(x),-1.0,3);missile(g,sx(x),-2.1,2.5,x>10?.85:1.05)}
    const nav=mesh(g,new T.SphereGeometry(.18,8,6),side<0?shared.red:shared.green,sx(stealth?21:19.5),.15,8.4);
    nav.castShadow=false;
    // Panel joints and a restrained wing-root stencil.
    stroke(g,[[sx(2.8),1.1,-2],[sx(3),1.1,6],[sx(2.5),1.1,10]],m.dark,.035);
    for(let i=0;i<4;i++)cuboid(g,.5,.04,.13,m.marking,sx(4.3),.52,i*.28-2);
  }
  if(stealth){
    for(const side of [-1,1]){
      panel(g,[[side*3.2,.8,8],[side*5.8,8.8,12.5],[side*6.4,8.2,16.1],[side*3.4,.8,17]],[.35,0,0],m.skin);
      stroke(g,[[side*3.7,2.1,15.5],[side*5.5,7.6,14.8]],m.dark,.04);
      hull(g,[[5,1.95,1.7,-.1],[10,2.0,1.7,-.1],[15.5,1.7,1.45,-.1]],m.dark).position.x=side*2.4;
      engine(g,side*2.4,-.1,16.4,1.47,glows);
    }
  }else{
    panel(g,[[0,1.5,6.5],[0,10,12.3],[0,10,15],[0,1.5,17.5]],[.42,0,0],m.skin);
    panel(g,[[0,7.9,12],[0,9.5,12.5],[0,9.5,14.7],[0,7.9,15.2]],[.46,0,0],m.dark);
    stroke(g,[[.25,2.4,15.5],[.25,8.5,14.1]],m.dark,.035);
    for(const side of [-1,1])panel(g,[[side*1.3,-1.4,9],[side*2,-4.2,13],[side*2,-4.2,15],[side*1.3,-1.4,16]],[.2,0,0],m.dark);
    engine(g,0,0,16.8,1.76,glows);
  }
  // Recessed gun port, nose probe, antenna, and landing gear doors.
  tube(g,.12,.12,1.8,shared.black,-1.7,.5,-14.4,8);
  tube(g,.035,.065,2.2,shared.nozzle,0,0,-23.8,6);
  panel(g,[[0,1.8,2],[0,3,3],[0,1.8,4]],[.1,0,0],m.dark);
  cuboid(g,1.6,.08,4,m.light,0,-1.95,-9);
  g.userData.exhaust=glows;g.userData.variant=stealth?'wraith':'falcon';batchStaticDetails(g,glows);return g;
}

export function updateJetVisuals(group,time,boost=false,flight={}){
  updateWingMotion(group,flight);
  for(const e of group.userData.exhaust||[]){
    const pulse=1+Math.sin(time*47+e.phase)*.07+Math.sin(time*23)*.04;
    const extension=(boost?1.8:.75)*pulse;
    e.core.scale.y=extension;e.halo.scale.y=extension;
    e.core.position.z=e.origin+1.35+2.75*extension;e.halo.position.z=e.origin+1.35+4*extension;
    e.core.material.opacity=boost?.95:.65;e.halo.material.opacity=boost?.36:.2;
  }
}
