import * as T from './three.module.js';
export const FLARE_CAPACITY=12;
export function createFlareState(){return{charges:FLARE_CAPACITY,cooldown:0,decoys:[],serial:0}}
export function deployFlares(state,owner,velocity,right){
 if(!owner.player||owner.hp<=0||state.charges<=0||state.cooldown>0)return [];
 state.charges--;state.cooldown=1.8;const emitted=[];
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const d={id:++state.serial,position:owner.mesh.position.clone().addScaledVector(right,side*5),velocity:velocity.clone().multiplyScalar(.38).addScaledVector(right,side*(45+i*24)),life:3.5,age:0};d.velocity.y-=10+i*8;state.decoys.push(d);emitted.push(d);
 }return emitted;
}
export function stepFlares(state,dt){state.cooldown=Math.max(0,state.cooldown-dt);for(const d of state.decoys){d.age+=dt;d.life-=dt;d.position.addScaledVector(d.velocity,dt);d.velocity.multiplyScalar(Math.exp(-dt*.4));d.velocity.y-=18*dt}state.decoys=state.decoys.filter(d=>d.life>0)}
export function selectFlare(missile,player,decoys){
 if(missile.type!=='sam'||missile.target!==player||missile.guidanceLost||missile.decoy)return null;
 const origin=missile.mesh.position;if(origin.distanceToSquared(player.mesh.position)>1400**2)return null;
 const heading=missile.v.clone().normalize();let best=null,score=Infinity;
 for(const d of decoys){const offset=d.position.clone().sub(origin),distance=offset.length();if(d.life<=.4||distance>1500||offset.normalize().dot(heading)<.25)continue;const rank=distance*(1+d.age*.2);if(rank<score){best=d;score=rank}}
 return best;
}
export function missileAim(missile){
 if(missile.decoy){if(missile.decoy.life>0)return missile.decoy.position;missile.guidanceLost=true;missile.life=Math.min(missile.life,1.2);return null}
 return !missile.guidanceLost&&missile.target?.hp>0?missile.target.mesh.position:null;
}
export function createFlareVisuals(scene){
 const geo=new T.SphereGeometry(1,8,6),visuals=new Map();
 function sync(state){const alive=new Set(state.decoys);for(const [d,m]of visuals)if(!alive.has(d)){scene.remove(m);m.material.dispose();visuals.delete(d)}for(const d of state.decoys){let m=visuals.get(d);if(!m){m=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffdd91,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));scene.add(m);visuals.set(d,m)}m.position.copy(d.position);m.scale.setScalar(3.5+Math.sin(d.age*37+d.id)*.5);m.material.opacity=Math.min(1,d.life/.7)}}
 function clear(){for(const m of visuals.values()){scene.remove(m);m.material.dispose()}visuals.clear()}
 return{sync,clear};
}
