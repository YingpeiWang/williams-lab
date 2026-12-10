import * as T from './three.module.js';

export function createFlightMotion(){return {pitchRate:0,yawRate:0,rollRate:0}}
export function resetFlightMotion(motion){motion.pitchRate=motion.yawRate=motion.rollRate=0}
function axis(value){return T.MathUtils.clamp(value||0,-1,1)}
function rateStep(current,target,response,dt){
 const decay=Math.exp(-response*dt);
 return {rate:target+(current-target)*decay,travel:target*dt+(current-target)*(1-decay)/response};
}
// Arcade flight assists: filtered angular velocity and bank coordinated with the turn.
// These are aircraft-specific game responses, not a real aerodynamic flight model.
export function stepFlightAttitude(attitude,motion,input,profile,speed,dt){
 if(dt<=0)return attitude;
 const agility=profile.agility;
 const response=3.8+agility*2;
 const authority=T.MathUtils.clamp(Math.sqrt(profile.cruise/Math.max(speed,profile.cruise*.5)),.8,1.1);
 const pitch=rateStep(motion.pitchRate,axis(input.pitch)*.7*agility*authority,response,dt);
 const yaw=rateStep(motion.yawRate,axis(input.turn)*.7*agility*authority,response*.85,dt);
 const roll=rateStep(motion.rollRate,axis(input.roll)*2.4*agility,response*1.15,dt);
 motion.pitchRate=pitch.rate;motion.yawRate=yaw.rate;motion.rollRate=roll.rate;
 attitude.pitch=T.MathUtils.clamp(attitude.pitch+pitch.travel,-1.1,1.1);
 if((attitude.pitch>=1.1&&motion.pitchRate>0)||(attitude.pitch<=-1.1&&motion.pitchRate<0))motion.pitchRate=0;
 attitude.yaw+=yaw.travel;
 attitude.roll=T.MathUtils.euclideanModulo(attitude.roll+roll.travel+Math.PI,Math.PI*2)-Math.PI;
 const bankTarget=T.MathUtils.clamp(motion.yawRate/(.7*agility)*.82,-.9,.9);
 attitude.bank=T.MathUtils.damp(attitude.bank,bankTarget,3.5+agility,dt);
 return attitude;
}

export function updateFlightCamera(camera,{pos,forward,yaw,bank=0,mode='playing',dt}){
 if(dt<=0)return;
 const cinematic=['ready','takeoff','landing','base'].includes(mode);
 const offset=cinematic?new T.Vector3(62,29,100).applyAxisAngle(new T.Vector3(0,1,0),yaw):forward.clone().multiplyScalar(-88).add(new T.Vector3(0,25,0));
 camera.position.lerp(pos.clone().add(offset),1-Math.exp(-dt*5.5));
 const focus=pos.clone().addScaledVector(forward,cinematic?90:155);
 if(!camera.userData.flightFocus)camera.userData.flightFocus=focus.clone();
 camera.userData.flightFocus.lerp(focus,1-Math.exp(-dt*8));
 // A small coordinated tilt adds a sense of the turn while keeping the horizon readable.
 const up=new T.Vector3(0,1,0).applyAxisAngle(forward,cinematic?0:T.MathUtils.clamp(-bank*.1,-.09,.09));
 camera.up.lerp(up,1-Math.exp(-dt*4)).normalize();
 camera.lookAt(camera.userData.flightFocus);
}
