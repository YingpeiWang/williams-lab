import * as T from './three.module.js';
const nose=new T.Vector3(0,0,-1);
export function resetEnemy(e,index){e.mesh.position.set((index%2?1:-1)*(750+(index%3)*250),340+(index%3)*100,-1700-Math.floor(index/4)*2100);e.direction=new T.Vector3(index%2?-.5:.5,0,1).normalize();e.gunTimer=1+index*.2;e.missileTimer=8+index;e.mode='patrol';e.bank=0;e.phaseTime=0;e.tailTime=0;e.breakGoal=null}
export function steerEnemy(e,pos,playerForward,speed,time,dt,index){
 const offset=e.mesh.position.clone().sub(pos),distance=offset.length(),behind=offset.dot(playerForward)<-120;
 e.phaseTime+=dt;e.tailTime=behind&&distance<1500?e.tailTime+dt:0;
 if(e.mode==='patrol'&&distance<3200){e.mode='attack';e.phaseTime=0}
 if(e.mode==='attack'&&(distance<350||e.phaseTime>7||e.tailTime>1.5)){
  e.mode='break';e.phaseTime=0;const side=new T.Vector3(-playerForward.z,0,playerForward.x).multiplyScalar(index%2?1:-1);
  e.breakGoal=pos.clone().addScaledVector(playerForward,1100).addScaledVector(side,1300);e.breakGoal.y=350+(index%3)*120;
 }
 let goal;
 if(e.mode==='break'){
  goal=e.breakGoal.clone();if(e.phaseTime>4.5+(index%4)*.5){e.mode=distance<3200?'attack':'patrol';e.phaseTime=0;e.tailTime=0}
 }else if(e.mode==='attack'){
  goal=pos.clone().addScaledVector(playerForward,Math.min(distance/650,1.2)*speed);goal.x+=Math.sin(time*.8+index)*80;goal.y+=Math.sin(time*.6+index)*50;
 }else{const a=time*.16+index*1.7;goal=new T.Vector3((e.patrolCenter?.x||0)+Math.sin(a)*1000,350+Math.sin(a*1.7)*120,(e.patrolCenter?.z??-3000)+Math.cos(a)*1200)}
 const oldYaw=Math.atan2(-e.direction.x,-e.direction.z);goal.y=Math.max(150,goal.y);const desired=goal.sub(e.mesh.position).normalize();const from=new T.Quaternion().setFromUnitVectors(nose,e.direction),to=new T.Quaternion().setFromUnitVectors(nose,desired);from.rotateTowards(to,dt*(e.mode==='break'?1.05:.8));e.direction.copy(nose).applyQuaternion(from);e.mesh.position.addScaledVector(e.direction,dt*(e.mode==='break'?370:e.mode==='attack'?340:250));e.mesh.position.y=Math.max(130,e.mesh.position.y);const heading=Math.atan2(-e.direction.x,-e.direction.z),turn=T.MathUtils.euclideanModulo(heading-oldYaw+Math.PI,Math.PI*2)-Math.PI;const bankTarget=T.MathUtils.clamp(turn/Math.max(dt,.001)*.85,-.9,.9);e.bank=T.MathUtils.damp(e.bank||0,bankTarget,4,dt);e.mesh.quaternion.copy(from).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),e.bank));
}
