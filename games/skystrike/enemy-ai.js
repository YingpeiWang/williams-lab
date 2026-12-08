import * as T from './three.module.js';
const nose=new T.Vector3(0,0,-1);
export function resetEnemy(e,index){e.mesh.position.set((index%2?1:-1)*(750+(index%3)*250),300+(index%3)*90,-1700-Math.floor(index/2)*1600);e.direction=new T.Vector3(index%2?-.5:.5,0,1).normalize();e.gunTimer=1+index*.2;e.missileTimer=8+index}
export function steerEnemy(e,pos,playerForward,speed,time,dt,index){
 const distance=e.mesh.position.distanceTo(pos);let goal;
 if(distance<2600){goal=pos.clone().addScaledVector(playerForward,Math.min(distance/650,1.2)*speed);goal.x+=Math.sin(time*1.2+index)*110;goal.y+=Math.sin(time*.8+index)*65}
 else{const a=time*.16+index*1.7;goal=new T.Vector3(Math.sin(a)*1200,350+Math.sin(a*1.7)*120,-3000+Math.cos(a)*1900)}
 goal.y=Math.max(150,goal.y);const desired=goal.sub(e.mesh.position).normalize();const from=new T.Quaternion().setFromUnitVectors(nose,e.direction),to=new T.Quaternion().setFromUnitVectors(nose,desired);from.rotateTowards(to,dt*.7);e.direction.copy(nose).applyQuaternion(from);e.mesh.position.addScaledVector(e.direction,dt*(distance<2600?275:225));e.mesh.position.y=Math.max(130,e.mesh.position.y);e.mesh.quaternion.copy(from);
}
