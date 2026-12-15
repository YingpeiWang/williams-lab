import * as T from './three.module.js';
export const MISSILE_TYPES=[
 {id:'ir',name:'IR / HEAT',range:3200,cone:.72,lock:.25,speed:650,turn:2.2,damage:750,life:12,color:0xffb46a,ground:false},
 {id:'radar',name:'RADAR / LONG RANGE',range:6500,cone:.88,lock:.9,speed:1050,turn:1.0,damage:850,life:18,color:0x7dccff,ground:false},
 {id:'strike',name:'GROUND STRIKE',range:4800,cone:.82,lock:.65,speed:450,turn:1.4,damage:1400,life:20,color:0xaaff88,ground:true}
];
export function lineOfSight(a,b,heightAt){const distance=a.distanceTo(b),steps=Math.ceil(distance/80);for(let i=1;i<steps;i++){const t=i/steps,x=T.MathUtils.lerp(a.x,b.x,t),z=T.MathUtils.lerp(a.z,b.z,t);if(T.MathUtils.lerp(a.y,b.y,t)<heightAt(x,z)+3)return false}return true}
export function acquireMissileTarget(type,targets,pos,direction,previous,heightAt){
 const valid=t=>t?.hp>0&&!!t.ground===type.ground&&pos.distanceTo(t.mesh.position)<type.range&&t.mesh.position.clone().sub(pos).normalize().dot(direction)>type.cone&&lineOfSight(pos,t.mesh.position.clone().add(new T.Vector3(0,20,0)),heightAt);
 if(valid(previous))return previous;return targets.filter(valid).sort((a,b)=>b.mesh.position.clone().sub(pos).normalize().dot(direction)-a.mesh.position.clone().sub(pos).normalize().dot(direction))[0]||null;
}
export function stepGuidedMissile(s,dt,heightAt){
 const type=s.missileType||MISSILE_TYPES[0],speed=s.v.length();
 if(s.target?.hp>0&&lineOfSight(s.mesh.position,s.target.mesh.position.clone().add(new T.Vector3(0,20,0)),heightAt)){
  const aim=s.target.mesh.position.clone().add(new T.Vector3(0,s.target.ground?15:0,0));
  if(!s.target.ground&&s.target.direction)aim.addScaledVector(s.target.direction,Math.min(1.5,s.mesh.position.distanceTo(aim)/type.speed)*(s.target.speed||250)*.7);
  const from=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,-1),s.v.clone().normalize()),to=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,-1),aim.sub(s.mesh.position).normalize());
  const local=aim.clone().normalize().applyQuaternion(from.clone().invert());s.finPitch=T.MathUtils.clamp(local.y,-.45,.45);s.finYaw=T.MathUtils.clamp(-local.x,-.45,.45);s.finDeflection=Math.min(.5,from.angleTo(to));from.rotateTowards(to,type.turn*dt);s.v.set(0,0,-T.MathUtils.damp(speed,type.speed,2,dt)).applyQuaternion(from);
 }else{s.v.y-=9.81*dt;s.finDeflection=s.finPitch=s.finYaw=0}
}
