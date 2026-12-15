import {createJet,updateJetVisuals} from './aircraft.js?v=landscape-20261215';
import * as T from './three.module.js';
const nose=new T.Vector3(0,0,-1),axis=new T.Vector3(0,1,0);
// Shared lightweight AI geometry keeps the larger battle affordable.
const parts=[];
function part(geometry,x=0,y=0,z=0,rx=0,ry=0,rz=0){geometry.rotateX(rx);geometry.rotateY(ry);geometry.rotateZ(rz);geometry.translate(x,y,z);parts.push(geometry.index?geometry.toNonIndexed():geometry)}
part(new T.CylinderGeometry(.15,2.7,29,10),0,0,-4,-Math.PI/2);
part(new T.SphereGeometry(1,10,6).scale(2.6,1.8,12),0,0,4);
function fin(points){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.computeVertexNormals();parts.push(g)}
for(const side of [-1,1]){fin([[side*2,0,-8],[side*16,0,7],[side*2,0,9],[side*2,0,9],[side*16,0,7],[side*14,0,10]]);fin([[side*2,0,9],[side*8,0,15],[side*1,0,16]]);fin([[side*2,1,6],[side*4,8,12],[side*3,1,16]]);part(new T.CylinderGeometry(1.2,1.2,7,8),side*2.3,-.3,12,Math.PI/2)}
const count=parts.reduce((n,g)=>n+g.attributes.position.count,0),positions=new Float32Array(count*3),normals=new Float32Array(count*3);let offset=0;
for(const g of parts){positions.set(g.attributes.position.array,offset);normals.set(g.attributes.normal.array,offset);offset+=g.attributes.position.array.length;g.dispose()}
const body=new T.BufferGeometry();body.setAttribute('position',new T.BufferAttribute(positions,3));body.setAttribute('normal',new T.BufferAttribute(normals,3));
const materials={blue:new T.MeshStandardMaterial({color:0x688eaa,roughness:.65,metalness:.3,side:T.DoubleSide}),red:new T.MeshStandardMaterial({color:0x786e65,roughness:.65,metalness:.3,side:T.DoubleSide})};
const canopy=new T.SphereGeometry(1,10,6).scale(1.3,1.7,4),glass=new T.MeshStandardMaterial({color:0x264c61,metalness:.5,roughness:.18});
function lowDetailJet(team,index=0){const g=new T.Group(),m=new T.Mesh(body,materials[team]);m.castShadow=true;g.add(m);const c=new T.Mesh(canopy,glass);c.position.set(0,1.5,-9);g.add(c);const band=new T.Mesh(new T.BoxGeometry(22,.12,.65),new T.MeshBasicMaterial({color:team==='blue'?0x7be9ff:0xd68c6c}));band.position.set(0,.2,7);g.add(band);g.scale.setScalar(1+(index%3)*.035);return g}
const detailedTemplates=new Map();
export function createSquadronJet(team,index=0){
 const key=team+(index%2),variant=team==='blue'?(index%2?'f18':'f15'):(index%2?'su27':'mig29');
 if(!detailedTemplates.has(key)){const model=createJet(variant,team==='red');updateJetVisuals(model,0,false);model.traverse(o=>{o.userData={}});detailedTemplates.set(key,model)}
 const lod=new T.LOD(),detail=detailedTemplates.get(key).clone(true),distant=lowDetailJet(team,index);
 lod.addLevel(detail,0);lod.addLevel(distant,850,.12);lod.userData.variant=variant;return lod;
}
export function resetWingman(a,index){a.mesh.position.set((index%2?1:-1)*(140+Math.floor(index/2)*100),300+(index%3)*55,350+Math.floor(index/2)*120);a.direction=new T.Vector3(0,0,-1);a.bank=0;a.gunTimer=1+index*.15;a.missileTimer=3+index*.3;a.target=null;a.phase=0;a.breakTime=0}
export function chooseWingmanTarget(a,enemies,targets,index){const strike=index%3===0,list=(strike?targets:enemies).filter(t=>t.hp>0),fallback=(strike?enemies:targets).filter(t=>t.hp>0);const choices=list.length?list:fallback;if(!choices.length)return null;const sorted=choices.slice().sort((x,y)=>a.mesh.position.distanceToSquared(x.mesh.position)-a.mesh.position.distanceToSquared(y.mesh.position));return sorted[index%Math.min(3,sorted.length)]}
export function steerWingman(a,player,dt,index){
 if(dt<=0)return;const target=a.target?.hp>0?a.target:null;a.phase+=dt;a.breakTime=Math.max(0,a.breakTime-dt);
 let goal=target?target.mesh.position.clone():player.mesh.position.clone().add(new T.Vector3((index%2?1:-1)*(150+index*20),80,250));
 const distance=a.mesh.position.distanceTo(goal);if(target&&distance<280&&a.breakTime===0)a.breakTime=3.5;
 if(a.breakTime>0){goal.copy(a.mesh.position).addScaledVector(a.direction,650).add(new T.Vector3((index%2?1:-1)*700,160,0))}
 else if(target?.ground)goal.y=180;else if(target?.direction)goal.addScaledVector(target.direction,Math.min(distance/700,1)*320);
 goal.y=Math.max(150,goal.y);const desired=goal.sub(a.mesh.position).normalize(),q=new T.Quaternion().setFromUnitVectors(nose,a.direction),to=new T.Quaternion().setFromUnitVectors(nose,desired),oldYaw=Math.atan2(-a.direction.x,-a.direction.z);
 q.rotateTowards(to,dt*1.0);a.direction.copy(nose).applyQuaternion(q);a.speed=a.breakTime>0?370:target?330:285;a.mesh.position.addScaledVector(a.direction,a.speed*dt);a.mesh.position.y=Math.max(135,a.mesh.position.y);
 const heading=Math.atan2(-a.direction.x,-a.direction.z),turn=T.MathUtils.euclideanModulo(heading-oldYaw+Math.PI,Math.PI*2)-Math.PI;a.bank=T.MathUtils.damp(a.bank,T.MathUtils.clamp(turn/dt*.8,-.9,.9),4,dt);a.mesh.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a.bank));
}
