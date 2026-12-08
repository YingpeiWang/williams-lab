import * as T from './three.module.js';

// Reusable scenery materials and geometry keep the four installations affordable.
const material=(color,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const palette={asphalt:material(0x30383b),concrete:material(0x969a8d),joint:material(0x5a625b),roof:material(0x63746e,.63,.3),wall:material(0xa4aa9b),metal:material(0x556660,.55,.45),dark:material(0x202b2d),glass:new T.MeshStandardMaterial({color:0x365764,roughness:.23,metalness:.45}),stripe:material(0xd3c6a2),yellow:material(0xd0a84c),tank:material(0x9da79f,.48,.55),sand:material(0x7e795c),crate:material(0x50604b),black:material(0x171c1d),red:material(0x914b3e),light:new T.MeshBasicMaterial({color:0xecc98b}),blueLight:new T.MeshBasicMaterial({color:0x81bde4})};
const unitBox=new T.BoxGeometry(1,1,1);
const rotors=[];
function tube(parent,top,bottom,height,mat,x,y,z,segments=16){const m=new T.Mesh(new T.CylinderGeometry(top,bottom,height,segments),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function archRoof(parent,radius,depth,bottom){const vertices=[],indices=[],n=24;for(let i=0;i<=n;i++){const a=i/n*Math.PI;for(const z of [-depth/2,depth/2])vertices.push(Math.cos(a)*radius,bottom+Math.sin(a)*radius,z)}for(let i=0;i<n;i++){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();const m=new T.Mesh(geo,palette.roof);m.material=palette.roof;m.castShadow=true;m.receiveShadow=true;parent.add(m);const shape=new T.Shape();shape.moveTo(radius,bottom);for(let i=1;i<=24;i++){const a=i/24*Math.PI;shape.lineTo(Math.cos(a)*radius,bottom+Math.sin(a)*radius)}shape.closePath();for(const end of [-1,1]){const cap=new T.Mesh(new T.ShapeGeometry(shape),palette.wall);cap.position.z=end*depth/2;if(end<0)cap.rotation.y=Math.PI;parent.add(cap)}return m}
function line(parent,points,color=0x6e7b75){const m=new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),new T.LineBasicMaterial({color}));parent.add(m)}
function label(parent,text,w,h,x,y,z){if(typeof document==='undefined')return;const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#313c3d';ctx.fillRect(0,0,512,128);ctx.fillStyle='#ddd9bb';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 70px sans-serif';ctx.fillText(text,256,66);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,roughness:1}));m.position.set(x,y,z);parent.add(m)}

export function createBase(scene,x,z,name,friendly=false){
 const batches=new Map();
 function box(parent,w,h,d,mat,px,py,pz,ry=0){let materials=batches.get(parent);if(!materials){materials=new Map();batches.set(parent,materials)}let matrices=materials.get(mat);if(!matrices){matrices=[];materials.set(mat,matrices)}const matrix=new T.Matrix4().compose(new T.Vector3(px,py,pz),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry),new T.Vector3(w,h,d));matrices.push(matrix)}
 const runwayX=friendly?0:145;
 const terrain=new T.Group();terrain.position.set(x,12,z);scene.add(terrain);
 box(terrain,490,2,650,palette.concrete,0,-1,0);
 box(terrain,70,.3,600,palette.asphalt,runwayX,.2,0);
 box(terrain,270,.35,28,palette.asphalt,-5,.3,160);
 box(terrain,35,.35,490,palette.asphalt,-195,.3,0);
 for(let i=0;i<15;i++)box(terrain,2,.1,18,palette.stripe,runwayX,.42,-278+i*39);
 for(const side of [-1,1]){
  box(terrain,1.2,.1,570,palette.stripe,runwayX+side*30,.45,0);
  for(let i=0;i<13;i++){box(terrain,1.2,.8,1.2,palette.blueLight,runwayX+side*39,1,-280+i*46);}
  for(let i=0;i<5;i++)box(terrain,4,.1,32,palette.stripe,runwayX+side*(5+i*5),.45,-250);
 }
 for(let i=0;i<8;i++)box(terrain,23,.11,.7,palette.yellow,-120+i*31,.49,160);
 for(let i=0;i<9;i++)box(terrain,.35,.1,310,palette.joint,-220+i*40,.1,-100);
 for(let i=0;i<6;i++)box(terrain,360,.1,.35,palette.joint,-30,.1,-240+i*55);
 // Two wire rails and closely spaced poles define the secure perimeter.
 for(const px of [-240,240]){for(let pz=-310;pz<=310;pz+=20)box(terrain,.65,8,.65,palette.metal,px,4,pz);for(const h of [3,7])box(terrain,.25,.25,620,palette.metal,px,h,0);}
 for(const pz of [-310,310]){for(let px=-240;px<=240;px+=20)if(!friendly||Math.abs(px)>45)box(terrain,.65,8,.65,palette.metal,px,4,pz);for(const h of [3,7]){if(friendly){for(const side of [-1,1])box(terrain,195,.25,.25,palette.metal,side*142.5,h,pz)}else box(terrain,480,.25,.25,palette.metal,0,h,pz)}}
 const tower=(px,pz)=>{for(const dx of [-7,7])for(const dz of [-7,7])box(terrain,1.4,23,1.4,palette.metal,px+dx,11,pz+dz);box(terrain,21,2,21,palette.concrete,px,23,pz);box(terrain,18,8,18,palette.wall,px,28,pz);box(terrain,19,3,19,palette.glass,px,30,pz);box(terrain,24,1,24,palette.roof,px,33,pz);};tower(-220,-280);tower(220,280);
 function truck(px,pz,angle=0){const g=new T.Group();g.position.set(px,0,pz);g.rotation.y=angle;terrain.add(g);box(g,10,5,24,palette.crate,0,6,0);box(g,10,7,8,palette.metal,0,8,-8);box(g,8,3,.3,palette.glass,0,9,-12.2);box(g,10,1,9,palette.dark,0,12,-8);for(const a of [-1,1])for(const zz of [-8,7]){const wheel=tube(g,2.7,2.7,2,palette.black,a*5.3,3,zz,10);wheel.rotation.z=Math.PI/2;}}truck(-185,90);truck(-160,185,Math.PI/2);truck(-210,-180);
 for(let i=0;i<9;i++){box(terrain,10,8,18,palette.crate,-213+(i%3)*15,4,-55+Math.floor(i/3)*25);box(terrain,10.5,.7,18.5,palette.metal,-213+(i%3)*15,8,-55+Math.floor(i/3)*25);}
 const targets=[];
 for(let i=0;i<3;i++){
  const target=new T.Group();const px=friendly?-120:-110+i*90;const pz=friendly?-145+i*140:(i%2)*100;target.position.set(x+px,12,z+pz);scene.add(target);
  box(target,78,1,94,palette.joint,0,.7,0);
  if(i===0){
   // Hardened aircraft shelter with curved roof, ribs, sliding door and vents.
   box(target,62,18,74,palette.wall,0,10,0);archRoof(target,31,74,19);
   box(target,55,26,1.5,palette.dark,0,14,38);
   for(let j=0;j<8;j++)box(target,6.2,25,.8,palette.metal,-23+j*6.6,14,39);
   for(let zz=-36;zz<=36;zz+=9){const points=[];for(let a=0;a<=24;a++)points.push([Math.cos(a/24*Math.PI)*31.3,19+Math.sin(a/24*Math.PI)*31.3,zz]);line(target,points,0x99a29b)}
   for(const xx of [-23,23]){box(target,8,5,2,palette.dark,xx,25,-38);box(target,8,.5,2.2,palette.metal,xx,25,-39)}
   label(target,name+' / 01',35,7,0,34,39.5);
  }else if(i===1){
   // Bunded fuel depot: metal storage vessels, pipework and a pump house.
   for(const xx of [-25,25])box(target,2,5,70,palette.concrete,xx,3,0);
   for(const zz of [-35,35])box(target,52,5,2,palette.concrete,0,3,zz);
   for(const xx of [-13,13])for(const zz of [-18,18]){
    tube(target,10.5,10.5,25,palette.tank,xx,14,zz,24);
    tube(target,0,10.5,4,palette.metal,xx,28.5,zz,24);
    tube(target,11,11,1,palette.metal,xx,6,zz,24);tube(target,11,11,1,palette.metal,xx,22,zz,24);
    tube(target,1,1,7,palette.dark,xx,33,zz,8);
   }
   box(target,8,7,11,palette.wall,-35,4,15);
   for(const xx of [-13,13]){const pipe=tube(target,1.2,1.2,55,palette.red,xx,6,0,8);pipe.rotation.x=Math.PI/2;}
   label(target,'FUEL',21,6,0,8,36.2);
  }else{
   // Control center with glazed observation deck and rotating radar antenna.
   box(target,50,18,45,palette.wall,0,10,0);box(target,54,2,49,palette.roof,0,20,0);
   box(target,19,34,19,palette.concrete,8,36,-4);box(target,28,11,27,palette.glass,8,52,-4);box(target,31,2,30,palette.roof,8,59,-4);
   for(const xx of [-5,8,21]){box(target,.7,11,27.5,palette.metal,xx,52,-4)}
   for(let j=0;j<5;j++)box(target,6,5,.5,palette.glass,-18+j*9,12,22.7);
   box(target,8,11,.6,palette.dark,-12,6,23);box(target,14,5,12,palette.metal,-12,24,-8);
   tube(target,1.2,1.8,18,palette.metal,8,69,-4,8);
   const radar=new T.Group();radar.position.set(8,79,-4);target.add(radar);
   const dish=new T.Mesh(new T.SphereGeometry(11,20,10,0,Math.PI*2,0,.65),new T.MeshStandardMaterial({color:0x81958b,side:T.DoubleSide,roughness:.65,metalness:.3}));dish.rotation.x=Math.PI/2;dish.scale.set(1,.45,1);radar.add(dish);
   box(radar,24,2,1,palette.metal,0,0,0);box(radar,1,10,1,palette.metal,0,3,4);rotors.push(radar);
   tube(target,.3,.5,23,palette.metal,-20,33,-18,8);box(target,1.4,1.4,1.4,palette.light,-20,45,-18);
   label(target,name,24,6,0,17,23.1);
  }
  if(!friendly)targets.push({mesh:target,hp:100,r:47,ground:true,name});
 }
 for(const [parent,materials]of batches)for(const [mat,matrices]of materials){const mesh=new T.InstancedMesh(unitBox,mat,matrices.length);matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh)}
 return targets;
}
export function updateBaseVisuals(time){for(let i=0;i<rotors.length;i++)rotors[i].rotation.y=time*.5+i*1.7}
