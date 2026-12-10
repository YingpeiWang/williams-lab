import * as T from './three.module.js';
// Critically damped hydraulic motion, integrated analytically so 30/60/120 fps agree.
export function updateWingMotion(group,{dt=1/60,speed=0,cruise=250,maxSpeed=450,gear=0,forceExtended=false,boosting=false}={}){
 const wings=group.userData.swingWings||[];if(!wings.length)return;
 const motion=group.userData.wingMotion||(group.userData.wingMotion={angle:0,velocity:0});
 const tomcat=group.userData.variant==='f14';
 const startSpeed=tomcat?cruise+(maxSpeed-cruise)*.2:cruise*.88;
 // Normal Tomcat flight commands fully spread wings, including boost cooldown.
 const fraction=forceExtended||gear>.02||(tomcat&&!boosting)?0:T.MathUtils.smoothstep(speed,startSpeed,maxSpeed*.94);
 const target=fraction*(group.userData.sweepMax||Math.PI*.25),step=T.MathUtils.clamp(dt,0,.1),omega=1.35;
 if(step>0){const offset=motion.angle-target,term=motion.velocity+omega*offset,decay=Math.exp(-omega*step);motion.angle=target+(offset+term*step)*decay;motion.velocity=(motion.velocity-omega*term*step)*decay;}
 for(const wing of wings){wing.rotation.y=-wing.userData.side*motion.angle;for(const pylon of wing.userData.pylons||[])pylon.rotation.y=-wing.rotation.y;}
 group.userData.sweepDegrees=(group.userData.variant==='f14'?20:25)+motion.angle*180/Math.PI;
}
