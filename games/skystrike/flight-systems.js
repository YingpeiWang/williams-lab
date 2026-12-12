import * as T from './three.module.js';
export const SEEKER={range:3200,cone:.80,retainCone:.72,lockSeconds:.25,tracking:8.5};
export function acquireTarget(targets,pos,forward,previous){
 const valid=(t,cone)=>{if(!t||t.hp<=0)return false;const d=t.mesh.position.clone().sub(pos);return d.length()<SEEKER.range&&d.normalize().dot(forward)>cone};
 if(valid(previous,SEEKER.retainCone))return previous;
 let best=null,score=SEEKER.cone;for(const t of targets){if(!valid(t,SEEKER.cone))continue;const dot=t.mesh.position.clone().sub(pos).normalize().dot(forward);if(dot>score){best=t;score=dot}}return best;
}
export function createLanding(start,forward){
 const approach=new T.Vector3(0,180,1500),c1=start.clone().addScaledVector(forward,400);c1.y=Math.max(150,c1.y);
 const transit=new T.CubicBezierCurve3(start.clone(),c1,new T.Vector3(0,300,2100),approach);
 return {kind:'landing',elapsed:0,transit,duration:T.MathUtils.clamp(start.distanceTo(approach)/650,3,14)+11};
}
export function createTakeoff(start=new T.Vector3(0,18,900)){return{kind:'takeoff',elapsed:0,start:start.clone(),duration:10}}
export function sampleFlight(sequence,elapsed){
 const t=T.MathUtils.clamp(elapsed,0,sequence.duration);let position,tangent,gear=1,label;
 if(sequence.kind==='landing'){
  const transitTime=sequence.duration-11;
  if(t<transitTime){const u=t/transitTime;position=sequence.transit.getPoint(u);position.y=Math.max(25,position.y);tangent=sequence.transit.getTangent(u);gear=T.MathUtils.smoothstep(u,.6,.95);label='RETURNING TO BASE · AUTOPILOT'}
  else if(t<transitTime+7){const u=(t-transitTime)/7;const curve=new T.CubicBezierCurve3(new T.Vector3(0,180,1500),new T.Vector3(0,110,1250),new T.Vector3(0,18,980),new T.Vector3(0,18,900));position=curve.getPoint(u);tangent=curve.getTangent(u);label='LANDING · GEAR DOWN'}
  else{const u=(t-transitTime-7)/4;position=new T.Vector3(0,18,900-120*(2*u-u*u));tangent=new T.Vector3(0,0,-1);label='TOUCHDOWN · BRAKING'}
 }else{
  if(t<5){const u=t/5;position=new T.Vector3(0,18,T.MathUtils.lerp(sequence.start.z,450,u*u));tangent=new T.Vector3(0,0,-1);label='TAKEOFF · ACCELERATING'}
  else{const u=(t-5)/5;position=new T.Vector3(0,18+220*u*u,450-950*u);tangent=new T.Vector3(0,440*u,-950).normalize();gear=1-T.MathUtils.smoothstep(u,.15,.65);label='TAKEOFF · CLIMBING'}
 }
 return{position,yaw:Math.atan2(-tangent.x,-tangent.z),pitch:sequence.kind==='takeoff'?Math.max(0,Math.asin(tangent.y)):Math.asin(tangent.y)*.4,gear,label,done:t>=sequence.duration};
}
export function addLandingGear(jet){
 const g=new T.Group(),metal=new T.MeshStandardMaterial({color:0x8d9699,metalness:.65,roughness:.3}),rubber=new T.MeshStandardMaterial({color:0x15191b,roughness:.9});
 const taildragger=!!jet.userData.taildragger;
 const mounts=taildragger?[[-4.2,-4],[4.2,-4],[0,14.7]]:jet.userData.flyingWing?[[0,-10],[-7,4],[7,4]]:[[0,-9],[-3.2,5],[3.2,5]];
 for(const [x,z]of mounts){
  const tail=taildragger&&z>10,length=tail?2.4:3.6,radius=tail?.52:.95;
  const strut=new T.Mesh(new T.CylinderGeometry(.22,.28,length,8),metal);strut.position.set(x,tail?-3.6:-3.5,z);g.add(strut);
  const wheel=new T.Mesh(new T.CylinderGeometry(radius,radius,tail?.45:.65,14),rubber);wheel.rotation.z=Math.PI/2;wheel.position.set(x,tail?-5:-5.4,z);g.add(wheel);
 }
 g.userData.layout=taildragger?'taildragger':'tricycle';jet.add(g);return g;
}
