import {referenceShape} from './aircraft-reference.js?v=landscape-20261215';
import * as T from './three.module.js';
export function attachFlightDetails(jet,p){
 const m=new T.MeshStandardMaterial({color:p.shape?.color||0x75858f,metalness:.45,roughness:.4}),dark=new T.MeshStandardMaterial({color:0x242b30,metalness:.7,roughness:.35});
 const root=new T.Group();jet.add(root);const controls=[];
 function flap(parent,x,y,z,w,h,d,kind,side=1){const pivot=new T.Group();pivot.position.set(x,y,z);const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.z=d/2;pivot.add(mesh);parent.add(pivot);controls.push({pivot,kind,side});return pivot}
 const shape=p.shape?.wing?referenceShape(jet.userData.variant,p.shape):null;const span=shape?.wing[0]||({a10:27,f22:16.5,f35:14.3}[jet.userData.variant]||21),trail=shape?.wing[3]||9;
 // Moving outer trailing-edge controls remain attached to variable-sweep wings.
 for(const side of [-1,1]){
  const swing=jet.userData.swingWings?.find(w=>w.userData.side===side);
  const trailing=shape?T.MathUtils.lerp(shape.wing[4],shape.wing[3],.72):trail;
  flap(swing||root,side*(swing?(span-(shape.pivot||4))*.72:span*.72),shape?.wingHeight||.12,trailing-1.5-(swing?shape.wing[1]:0),span*.24,.16,1.8,'aileron',side);
  if(!shape?.noTailplane&&!jet.userData.flyingWing)flap(root,side*Math.min(5,(shape?.tailSpan||10)*.55),shape?.tTail?shape.tailHeight:.35,16,Math.min(5,(shape?.tailSpan||10)*.5),.18,2,'elevator',side);
 }
 if(!jet.userData.flyingWing&&(shape?.tails??1)>0){const n=shape?.tails||(['f35','f22','wraith'].includes(jet.userData.variant)?2:1);for(let i=0;i<n;i++)flap(root,n===1?0:(i===0?-1:1)*(shape?.width||3.3),5,15,.18,4,1.3,'rudder')}
 const tanks=new T.Group();for(const side of [-1,1]){const t=new T.Mesh(new T.SphereGeometry(1,16,12),m);t.scale.set(1.5,1.5,7);t.position.set(side*9,-3.6,2);tanks.add(t)}root.add(tanks);
 let nozzle=null,door=null,fan=null;
 if(p.hover){
  nozzle=jet.userData.hoverNozzle;
  const fanHousing=new T.Mesh(new T.CylinderGeometry(2.4,2.4,.35,24),dark);fanHousing.position.set(0,2.8,-3);root.add(fanHousing);
  fan=new T.Group();fan.position.copy(fanHousing.position).add(new T.Vector3(0,.22,0));root.add(fan);
  for(let i=0;i<10;i++){const b=new T.Mesh(new T.BoxGeometry(.3,.1,2),m);b.position.set(Math.sin(i*Math.PI/5)*1.1,0,Math.cos(i*Math.PI/5)*1.1);b.rotation.y=i*Math.PI/5;fan.add(b)}
  door=new T.Group();door.position.set(0,3,-.5);const cover=new T.Mesh(new T.BoxGeometry(5,.18,5),m);cover.position.z=-2.5;door.add(cover);root.add(door);
 }
 jet.userData.flightDetails={root,controls,tanks,nozzle,door,fan};return jet.userData.flightDetails;
}
export function updateFlightDetails(jet,d,dt){const f=jet.userData.flightDetails;if(!f)return;f.tanks.visible=d.tanks;
 for(const c of f.controls){const target=c.kind==='aileron'?(d.controls.roll*c.side-d.controls.pitch*.5)*.4:c.kind==='elevator'?-d.controls.pitch*.4:-d.controls.yaw*.45;const axis=c.kind==='rudder'?'y':'x';c.pivot.rotation[axis]=T.MathUtils.damp(c.pivot.rotation[axis],target,8,dt)}
 if(f.nozzle){f.nozzle.rotation.x=d.hoverBlend*Math.PI/2;f.door.rotation.x=d.hoverBlend*1.35;f.fan.rotation.y+=dt*d.hoverBlend*35;f.fan.visible=d.hoverBlend>.05;
  for(const e of jet.userData.exhaust||[]){e.core.visible=e.halo.visible=d.hoverBlend<.25}}
}
export function createCockpitInterior(camera){
 const g=new T.Group(),shell=new T.MeshStandardMaterial({color:0x171d22,roughness:.75}),metal=new T.MeshStandardMaterial({color:0x454c50,metalness:.65,roughness:.35}),screen=new T.MeshBasicMaterial({color:0x0b3935});
 function box(w,h,d,x,y,z,m=shell){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o}
 box(2.1,.55,.22,0,-.85,-1.35);box(1.7,.07,.36,0,-.56,-1.35);
 for(const x of [-.53,.53]){box(.68,.39,.04,x,-.8,-1.21,metal);box(.6,.32,.02,x,-.8,-1.18,screen);for(let i=0;i<5;i++)box(.035,.035,.03,x-.25+i*.125,-1.025,-1.16,metal)}
 for(const x of [-1,1]){box(.23,.3,1.2,x,-.95,-.7);for(let i=0;i<6;i++)box(.05,.07,.05,x,-.77,-.25-i*.14,metal)}
 const stick=box(.06,.28,.06,.15,-.93,-.65,metal);stick.rotation.x=-.2;
 const arch=new T.Mesh(new T.TorusGeometry(1.45,.035,8,48,Math.PI),metal);arch.position.set(0,-.15,-1.4);g.add(arch);
 camera.add(g);return g;
}
export function createGunnerInterior(camera){
 const root=new T.Group(),steel=new T.MeshStandardMaterial({color:0x303b42,metalness:.7,roughness:.35});
 const ring=new T.Mesh(new T.TorusGeometry(1.1,.045,8,48),steel);ring.position.set(0,-.3,-1.6);root.add(ring);
 for(const side of [-1,1]){const receiver=new T.Mesh(new T.BoxGeometry(.18,.2,.4),steel);receiver.position.set(side*.32,-.48,-.75);root.add(receiver);const barrel=new T.Mesh(new T.CylinderGeometry(.035,.045,.85,10),steel);barrel.rotation.x=Math.PI/2;barrel.position.set(side*.32,-.42,-1.25);root.add(barrel)}
 camera.add(root);return root;
}
