import * as T from './three.module.js';
import {createCockpit} from './cockpits.js?v=hangar44-20261211';
import {REFERENCES} from './aircraft-reference.js?v=hangar44-20261211';
import {applyLivery} from './aircraft-finishes.js?v=hangar44-20261211';

// Dedicated meshes for piston fighters, the flying wing, and the Blackbird.
// All dimensions and weapons are scaled for this arcade world.
export function createSpecialAircraft(id,enemy,h){
 const {mesh,cuboid,tube,stroke,panel,hull,wingMarking,engine,bomb,batchStaticDetails,finishPaint,shared}=h;
 const g=new T.Group(),glows=[],ref=REFERENCES[id],m={};
 for(const [name,color]of Object.entries({skin:enemy?0x68695f:ref.colors[0],light:0x85918b,dark:0x252c2c,marking:0xddd9bf}))m[name]=new T.MeshStandardMaterial({color,roughness:.7,metalness:.17});
 for(const key of ['skin','light']){finishPaint(m[key]);if(!enemy)applyLivery(m[key],id)}
 const rubber=new T.MeshStandardMaterial({color:0x202323,roughness:.85});
 const yellow=new T.MeshStandardMaterial({color:0xd5b548,roughness:.7});
 const red=new T.MeshStandardMaterial({color:0x922e2e,roughness:.75});
 // Triangulation preserves concave trailing edges on the B-2.
 function planform(parent,outline,material,thickness=.38,y=0){
  const shape=new T.Shape();outline.forEach(([x,z],i)=>shape[i?'lineTo':'moveTo'](x,-z));shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false,steps:1,curveSegments:16});geo.rotateX(-Math.PI/2);
  return mesh(parent,geo,material,0,y-thickness/2,0);
 }
 if(id==='spitfire'||id==='hurricane'){
  const spit=id==='spitfire',span=38*ref.span/ref.length/2;
  g.name=spit?'Supermarine Spitfire':'Hawker Hurricane';
  hull(g,[[-18,1.05,1.15],[-16,1.7,1.65],[-11,1.9,2.1],[-7,1.8,2.2],[-2,1.65,2.25],[3,1.45,1.9],[8,.95,1.35],[13,.5,.85],[17,.13,.4]],m.skin,32);
  createCockpit(g,m,shared.glass,id);
  for(const side of [-1,1]){
   const outline=[[side*1,-8]];
   if(spit){for(let i=1;i<=22;i++){const a=-Math.PI/2+i/22*Math.PI;outline.push([side*(1+(span-1)*Math.cos(a)),-1+7*Math.sin(a)])}}
   else outline.push([side*7,-7.7],[side*(span-2),-4.1],[side*span,-2.6],[side*(span-.15),.2],[side*(span-1.7),2.3],[side*7,5.7],[side*1,6]);
   planform(g,outline,m.skin,.42,-.65);
   const markX=side*span*.65;wingMarking(g,markX,-.4,-.7,m.marking,'raf');
   stroke(g,[[side*6,-.4,3.8],[side*(span-3),-.4,spit?2.8:1.5]],m.dark,.045);
   // Wing-mounted barrels and red fabric gun-port patches.
   for(let k=0;k<4;k++){const x=side*(6.5+k*.9),z=spit?-1-7*Math.sqrt(1-((Math.abs(x)-1)/(span-1))**2):-7.7+(Math.abs(x)-7)*.24;tube(g,.08,.08,.8,shared.black,x,-.63,z-.2,8);cuboid(g,.42,.025,.55,red,x,-.41,z+.2)}
   const tail=[];for(let i=0;i<=16;i++){const a=-Math.PI/2+i/16*Math.PI;tail.push([side*(.3+6.7*Math.cos(a)),13.2+3*Math.sin(a)])}planform(g,tail,m.skin,.25,.35);
   // Merlin exhaust stacks and a recessed carburetor intake.
   for(let k=0;k<6;k++){const stack=tube(g,.18,.23,.65,shared.nozzle,side*1.8,.5,-14.7+k*.65,8);stack.rotation.set(0,0,side*Math.PI/2)}
   if(spit&&side>0||!spit&&side<0)cuboid(g,2.4,1.25,3.8,m.skin,side*7,-1.45,1.8);
   if(spit&&side<0)cuboid(g,1.65,.8,2.5,m.skin,side*6,-1.2,1.6);
   if(!spit)for(let k=0;k<6;k++)stroke(g,[[side*1.3,1.3,3+k*.55],[side*.5,.7,12+k*.2]],m.light,.035);
  }
  panel(g,[[0,.5,10],[0,3.8,11],[0,5.5,13],[0,5.9,14.5],[0,5.2,16],[0,3.2,17.5],[0,.5,17]],[.25,0,0],m.skin);
  // RAF fin flash: visible from either side.
  const flashWhite=new T.MeshStandardMaterial({color:0xd8d8cf,roughness:.8}),flashBlue=new T.MeshStandardMaterial({color:0x263c5a,roughness:.8});
  for(const side of [-1,1])for(const [i,mat]of [red,flashWhite,flashBlue].entries())cuboid(g,.03,1.65,.48,mat,side*.145,3.55,13.4+i*.5);
  cuboid(g,1.3,.75,2.5,m.dark,0,-1.8,-13);
  tube(g,.08,.04,1.5,m.dark,0,3.2,1,8).rotation.x=0;
  const prop=new T.Group();prop.position.z=-18.4;g.add(prop);
  const spinner=mesh(prop,new T.ConeGeometry(1.15,2.2,32),m.dark,0,0,-.8);spinner.rotation.x=-Math.PI/2;
  for(let i=0;i<3;i++){
   const blade=new T.Group();blade.rotation.z=i*Math.PI*2/3;prop.add(blade);
   const leaf=mesh(blade,new T.SphereGeometry(1,12,8),rubber,.3,3.25,0);leaf.scale.set(.54,2.8,.14);leaf.rotation.z=-.1;
   const tip=mesh(blade,new T.SphereGeometry(1,10,6),yellow,.56,5.7,0);tip.scale.set(.34,.43,.15);
  }
  const blur=mesh(prop,new T.RingGeometry(1.2,6.1,64),new T.MeshBasicMaterial({color:0xaca99b,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}),0,0,.03);blur.castShadow=false;
  g.userData.propeller=prop;g.userData.propellerBlur=blur;g.userData.taildragger=true;
  g.userData.wingShape=spit?'elliptical':'tapered';g.userData.gunPorts=8;
 }else if(id==='b2'){
  g.name='B-2 Spirit';
  hull(g,[[-19,.06,.08],[-16,2.7,1.35],[-11,4.9,2.5],[-6,6,2.25],[2,6.3,1.6],[9,4.9,.65],[17,.1,.15]],m.skin,32);
  createCockpit(g,m,shared.glass,id);
  const span=36*ref.span/ref.length/2;
  for(const side of [-1,1]){
   planform(g,[[0,-19],[side*span,8],[side*(span-1.2),9.1],[side*26,7],[side*21,11.7],[side*13.5,10],[side*8,17],[0,13]],m.skin,.7);
   hull(g,[[-10,.7,.3],[-7,2.7,.75],[-2,2.6,.95],[5,2.2,.5],[9,1,.15]],m.skin,20).position.x=side*7;
   // Twin recessed inlets and paired flat outlets on each upper wing root.
   for(const x of [5.9,8.2]){cuboid(g,1.8,.5,2.5,m.dark,side*x,1.05,-5.8);cuboid(g,1.7,.08,1.1,shared.black,side*x,1.32,-6.3);cuboid(g,1.85,.15,2.4,shared.nozzle,side*x,.63,7.2)}
   panel(g,[[side*.8,-1.6,-5],[side*4.7,-1.6,-5],[side*4.7,-1.6,4],[side*.8,-1.6,4]],[0,.1,0],m.dark);
   for(const x of [17,26,34])stroke(g,[[side*x,.4,2],[side*(x+5),.4,6.7]],m.dark,.05);
   wingMarking(g,side*25,.4,1.8,m.marking,'us');
  }
  g.userData.flyingWing=true;
 }else{
  g.name='SR-71 Blackbird';
  hull(g,[[-36,.02,.02],[-29,1,1.1],[-22,1.7,1.8],[-14,2,2.2],[-4,2.1,2.0],[10,1.8,1.55],[19,1.2,.8],[24,.1,.1]],m.skin,32);
  createCockpit(g,m,shared.glass,id);
  for(const side of [-1,1]){
   planform(g,[[0,-35],[side*2.3,-28],[side*4.7,-11],[side*6.5,-2],[side*15.5,15],[side*15.3,20],[side*3.5,20],[0,23]],m.skin,.4);
   const x=side*8.5;
   hull(g,[[-15,1.8,1.8],[-11,2.3,2.2],[0,2.45,2.25],[12,2.15,2.1],[19,1.8,1.8]],m.skin,28).position.x=x;
   const inlet=mesh(g,new T.CircleGeometry(1.7,32),shared.black,x,0,-15.05);inlet.rotation.y=Math.PI;
   const spike=mesh(g,new T.ConeGeometry(1.1,5.4,24),m.dark,x,0,-16.4);spike.rotation.x=-Math.PI/2;
   mesh(g,new T.TorusGeometry(1.8,.1,8,32),m.light,x,0,-15);
   panel(g,[[x,1.2,6],[x-side*2.2,8,12],[x-side*2.2,7.7,16],[x,1.2,20]],[.3,0,0],m.skin);
   engine(g,x,0,19.5,1.8,glows);
   stroke(g,[[side*2,.15,-27],[side*4.3,.25,-11],[side*6,.25,-3]],m.light,.045);
   wingMarking(g,side*12.4,.28,13,m.marking,'us');
   const stripe=new T.MeshStandardMaterial({color:0x843c32,roughness:.75});stroke(g,[[side*5,.27,-7],[side*6,.27,-2],[side*13.9,.27,14]],stripe,.06);
  }
  g.userData.chinedFuselage=true;
 }
 g.userData.exhaust=glows;g.userData.variant=id;g.userData.scheme=ref.scheme;
 batchStaticDetails(g,glows);return g;
}
