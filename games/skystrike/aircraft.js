import * as T from './three.module.js';

// Aircraft are authored nose-forward along -Z. All dimensions are game-world units.
const palettes = {
  falcon: { skin: 0x73818a, light: 0x9aa8ad, dark: 0x46545e, marking: 0xc7ced0 },
  wraith: { skin: 0x45525d, light: 0x697782, dark: 0x29343e, marking: 0x9ca9ae },
  enemy: { skin: 0x68695f, light: 0x939183, dark: 0x42463f, marking: 0xc2b8a2 }
};
const shared = {
  nozzle: new T.MeshStandardMaterial({color:0x242a2e, metalness:.85, roughness:.38}),
  nozzleRim: new T.MeshStandardMaterial({color:0x768086, metalness:.85, roughness:.42}),
  black: new T.MeshStandardMaterial({color:0x101a21, roughness:.9}),
  glass: new T.MeshPhysicalMaterial({color:0x123440, metalness:.48, roughness:.12, clearcoat:1, clearcoatRoughness:.07}),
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
function canopy(parent,materials){
  const base=mesh(parent,new T.SphereGeometry(1,24,12),materials.dark,0,2.0,-8.9);base.scale.set(2.3,.65,6.7);
  const glass=mesh(parent,new T.SphereGeometry(1,28,16),shared.glass,0,2.8,-9.5);glass.scale.set(1.87,2.0,5.6);
  stroke(parent,[[0,3.0,-14.9],[0,4.55,-12.6],[0,4.8,-9.5],[0,4.0,-5.6]],materials.skin,.06);
  const hoop=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI;hoop.push([1.78*Math.cos(a),2.8+1.88*Math.sin(a),-7.2])}stroke(parent,hoop,materials.light,.075);
  for(const side of [-1,1])stroke(parent,[[side*.45,2.7,-14.9],[side*1.65,2.6,-12],[side*1.9,2.5,-8.5],[side*1.2,2.4,-4.6]],materials.dark,.1);
}
function wingMarking(parent,x,y,z,material){
  const circle=mesh(parent,new T.RingGeometry(.65,.85,20),material,x,y,z);circle.rotation.x=-Math.PI/2;
  cuboid(parent,2.8,.03,.28,material,x,y,z);cuboid(parent,.28,.04,1.3,material,x,y+.02,z);
}
// Bake fixed detail into one draw call per finish; the exhaust remains independently animated.
function batchStaticDetails(group,exhaust){
  const animated=new Set(exhaust.flatMap(e=>[e.core,e.halo,e.disk]));
  const batches=new Map();group.updateMatrixWorld(true);
  group.traverse(object=>{if(!object.isMesh||animated.has(object))return;let batch=batches.get(object.material);if(!batch){batch=[];batches.set(object.material,batch)}batch.push(object)});
  for(const [material,objects]of batches){
    const parts=objects.map(object=>{const geo=object.geometry.index?object.geometry.toNonIndexed():object.geometry.clone();geo.applyMatrix4(object.matrixWorld);return geo});
    const count=parts.reduce((sum,geo)=>sum+geo.attributes.position.count,0),positions=new Float32Array(count*3),normals=new Float32Array(count*3);let offset=0;
    for(const geo of parts){positions.set(geo.attributes.position.array,offset);normals.set(geo.attributes.normal.array,offset);offset+=geo.attributes.position.array.length;geo.dispose()}
    const merged=new T.BufferGeometry();merged.setAttribute('position',new T.BufferAttribute(positions,3));merged.setAttribute('normal',new T.BufferAttribute(normals,3));
    for(const object of objects){object.removeFromParent();object.geometry.dispose()}
    mesh(group,merged,material);
  }
}
export function createJet(variant='falcon',enemy=false){
  const stealth=variant==='wraith', colors=enemy?palettes.enemy:palettes[stealth?'wraith':'falcon'];
  const m={};for(const k of ['skin','light','dark','marking'])m[k]=new T.MeshStandardMaterial({color:colors[k],roughness:k==='skin'?.48:.6,metalness:k==='skin'?.45:.3,side:k==='marking'?T.DoubleSide:T.FrontSide});
  const g=new T.Group();g.name=enemy?'Interceptor':stealth?'Wraith':'Falcon';const glows=[];
  hull(g,[[-23,.035,.035,0],[-20,1.0,.8,-.05],[-15,2,1.6,0],[-10,2.7,2.0,0],[-4,stealth?4.7:3,2.1,0],[3,stealth?5:3.2,1.95,0],[10,stealth?4.5:2.8,1.7,0],[15,stealth?3.8:2,1.5,0],[17,stealth?3.4:1.8,1.3,0]],m.skin);
  hull(g,[[-23.05,.025,.025,0],[-20.3,.9,.72,-.04],[-17.7,1.45,1.15,0]],m.dark);
  canopy(g,m);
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

export function updateJetVisuals(group,time,boost=false){
  for(const e of group.userData.exhaust||[]){
    const pulse=1+Math.sin(time*47+e.phase)*.07+Math.sin(time*23)*.04;
    const extension=(boost?1.8:.75)*pulse;
    e.core.scale.y=extension;e.halo.scale.y=extension;
    e.core.position.z=e.origin+1.35+2.75*extension;e.halo.position.z=e.origin+1.35+4*extension;
    e.core.material.opacity=boost?.95:.65;e.halo.material.opacity=boost?.36:.2;
  }
}
