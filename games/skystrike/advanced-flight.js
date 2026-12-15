import * as T from './three.module.js';
const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1);
export const GRAVITY=9.81;
export function createDynamics(){return {q:new T.Quaternion(),velocity:new T.Vector3(),rates:new T.Vector3(),fuel:900,reserve:450,tanks:true,hover:false,hoverBlend:0,stall:false,controls:{pitch:0,roll:0,yaw:0},gunYaw:0,gunPitch:0}}
export function resetDynamics(d,profile,extra=true){d.q.identity();d.velocity.set(0,0,0);d.rates.set(0,0,0);d.fuel=profile.endurance||900;d.reserve=extra?450:0;d.tanks=extra;d.hover=false;d.hoverBlend=0;d.gunYaw=d.gunPitch=0;d.stall=false}
export function syncDynamics(d,pitch,yaw,roll,speed){d.q.setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));d.velocity.set(0,0,-speed).applyQuaternion(d.q);d.rates.set(0,0,0)}
export function jettisonTanks(d){d.reserve=0;d.tanks=false}
export function gunDirection(d,rear=false){return new T.Vector3(0,0,rear?1:-1).applyEuler(new T.Euler(rear?d.gunPitch:0,rear?d.gunYaw:0,0,'YXZ')).applyQuaternion(d.q).normalize()}
export function stepDynamics(d,pos,input,p,dt,{boost=false,autopilot=false,heightAt=()=>0}={}){
 if(dt<=0)return;dt=Math.min(dt,.1);
 const sub=Math.ceil(dt/.01),h=dt/sub;
 for(let i=0;i<sub;i++){
  const fuel=d.fuel+d.reserve>0,burn=h*(d.hover?2.5:boost?3.2:1)*(p.fuelBurn||1);
  if(fuel){const fromTank=Math.min(d.reserve,burn);d.reserve-=fromTank;d.fuel=Math.max(0,d.fuel-(burn-fromTank))}
  d.hoverBlend=T.MathUtils.damp(d.hoverBlend,d.hover&&p.hover&&fuel?1:0,1.4,h);
  let controls={pitch:input.pitch||0,roll:input.roll||0,yaw:input.turn||0};
  if(autopilot){const f=new T.Vector3(0,0,-1).applyQuaternion(d.q),safe=Math.max(...[0,800,1600,2400,3200].map(a=>heightAt(pos.x+f.x*a,pos.z+f.z*a)))+1000;
   const targetPitch=T.MathUtils.clamp((safe-pos.y)/1200,-.12,.65),heading=Math.atan2(-f.x,-f.z)+.055*h;
   const target=new T.Quaternion().setFromEuler(new T.Euler(targetPitch,heading,0,'YXZ'));d.q.rotateTowards(target,h*.8);controls={pitch:0,roll:0,yaw:0};
  }else if(d.hoverBlend>.8){const e=new T.Euler().setFromQuaternion(d.q,'YXZ');const target=new T.Quaternion().setFromEuler(new T.Euler(0,e.y+(input.turn||0)*h*.5,0,'YXZ'));d.q.rotateTowards(target,h*1.5)}
  d.controls=controls;
  const velocity=d.velocity.length(),density=Math.exp(-Math.max(0,pos.y)/11000),ceiling=p.ceiling||15000;
  const authority=T.MathUtils.clamp(velocity/(p.cruise*.55),.12,1)*T.MathUtils.clamp(density*2,.3,1);
  const rates=new T.Vector3(controls.pitch*.65*p.agility,controls.yaw*.42*p.agility,controls.roll*1.8*p.agility);
  d.rates.lerp(rates,1-Math.exp(-h*5));
  if(!autopilot&&d.hoverBlend<.8){d.q.multiply(new T.Quaternion().setFromAxisAngle(X,d.rates.x*h*authority));d.q.multiply(new T.Quaternion().setFromAxisAngle(Y,d.rates.y*h*authority));d.q.multiply(new T.Quaternion().setFromAxisAngle(Z,d.rates.z*h*authority));d.q.normalize()}
  const forward=new T.Vector3(0,0,-1).applyQuaternion(d.q),up=Y.clone().applyQuaternion(d.q),right=X.clone().applyQuaternion(d.q);
  const desired=(boost?p.boost:p.cruise)*(d.tanks?.94:1),along=d.velocity.dot(forward),drag=.045+(d.tanks?.008:0);
  // Simplified aerodynamic forces: body-frame lift, sideslip damping, drag, thrust and world gravity.
  // Assisted and game-balanced; not an engineering flight model.
  const air=d.velocity.clone().normalize(),alpha=Math.asin(T.MathUtils.clamp(-air.dot(up),-1,1));
  d.stall=velocity<p.cruise*.32||Math.abs(alpha)>.45;
  const liftNormal=up.clone().addScaledVector(air,-up.dot(air)).normalize();
  const trim=GRAVITY*Math.pow(velocity/p.cruise,2)*Math.max(.12,density)*(1+Math.min(4,Math.max(-2,alpha*18)));
  const lift=T.MathUtils.clamp(trim*(d.stall?.35:1),-40,65);
  const force=forward.clone().multiplyScalar(fuel?Math.max(0,(desired-along)*.65+desired*drag)*Math.max(.05,1-Math.max(0,pos.y-ceiling)/4000):0);
  force.addScaledVector(d.velocity,-drag).addScaledVector(liftNormal,lift).addScaledVector(right,-d.velocity.dot(right)*.8);force.y-=GRAVITY;
  if(d.hoverBlend>0){force.multiplyScalar(1-d.hoverBlend);const hv=d.velocity.clone().multiplyScalar(-1.4);hv.y=((input.pitch||0)*18-d.velocity.y)*1.5;if(!fuel)hv.y=-GRAVITY;force.addScaledVector(hv,d.hoverBlend)}
  d.velocity.addScaledVector(force,h);pos.addScaledVector(d.velocity,h);
 }
}
