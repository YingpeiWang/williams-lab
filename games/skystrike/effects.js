import * as T from './three.module.js';
const white=new T.MeshStandardMaterial({color:0xd6d8ce,metalness:.55,roughness:.35});
const nose=new T.MeshStandardMaterial({color:0x373c3b,metalness:.2,roughness:.5});
const olive=new T.MeshStandardMaterial({color:0x45513b,metalness:.45,roughness:.55});
const steel=new T.MeshStandardMaterial({color:0x40464b,metalness:.8,roughness:.4});
const fire=new T.MeshBasicMaterial({color:0xffb46a,transparent:true,opacity:.9,depthWrite:false});
const tracer=new T.MeshBasicMaterial({color:0xffe8a0});
const redTracer=new T.MeshBasicMaterial({color:0xff6740});
const axis=new T.Vector3(0,0,-1);
function mesh(geo,mat,group,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);group.add(m);return m}
function tube(group,r,length,material,z=0){const m=mesh(new T.CylinderGeometry(r,r,length,12),material,group,0,0,z);m.rotation.x=Math.PI/2;return m}
function cone(group,r,length,material,z,back=false){const m=mesh(new T.ConeGeometry(r,length,16),material,group,0,0,z);m.rotation.x=back?Math.PI/2:-Math.PI/2;return m}
const models={};
function buildWeapon(type){const g=new T.Group();
 if(type==='missile'){
  tube(g,.65,8,white);cone(g,.65,2.4,nose,-5.2);tube(g,.72,.35,steel,-2.7);tube(g,.69,.25,steel,2.5);
  for(let i=0;i<4;i++){const f=new T.Group();f.rotation.z=i*Math.PI/2;g.add(f);const shape=new T.Shape();shape.moveTo(.5,0);shape.lineTo(2.15,2);shape.lineTo(2.15,3.6);shape.lineTo(.5,3.3);shape.closePath();const fin=mesh(new T.ExtrudeGeometry(shape,{depth:.08,bevelEnabled:false}),white,f);fin.rotation.x=Math.PI/2;fin.position.z=.3;fin.name='steering-fin';}
  cone(g,.5,5,fire,6.4,true);tube(g,.7,.6,steel,4.1);
 }else if(type==='bomb'){
  const body=mesh(new T.SphereGeometry(1.65,16,12),olive,g);body.scale.set(1,1,3);tube(g,.8,2.8,olive,4.3);
  for(let i=0;i<4;i++){const fin=mesh(new T.BoxGeometry(.14,3.5,2.5),olive,g,0,0,4.9);fin.rotation.z=i*Math.PI/2;}
  tube(g,1.6,.24,new T.MeshStandardMaterial({color:0xc7ae58,roughness:.5}),-1.7);
 }else{const m=mesh(new T.CylinderGeometry(.24,.24,type==='gun'?13:8,5),type==='gun'?tracer:redTracer,g);m.rotation.x=Math.PI/2;}
 return g;
}
export function createProjectileModel(type){models[type]??=buildWeapon(type);return models[type].clone(true)}
export function orientProjectile(group,velocity){if(velocity.lengthSq()>0)group.quaternion.setFromUnitVectors(axis,velocity.clone().normalize())}
function particleTexture(smoke=false){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');const gradient=ctx.createRadialGradient(64,64,0,64,64,64);gradient.addColorStop(0,smoke?'rgba(255,255,255,.6)':'rgba(255,255,255,1)');gradient.addColorStop(.25,'rgba(255,255,255,.8)');gradient.addColorStop(.6,'rgba(255,255,255,.25)');gradient.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);if(smoke){const pixels=ctx.getImageData(0,0,128,128);for(let i=3;i<pixels.data.length;i+=4)pixels.data[i]*=.65+Math.random()*.35;ctx.putImageData(pixels,0,0);}return new T.CanvasTexture(c)}
export function createEffects(scene){
 const flameMap=particleTexture(),smokeMap=particleTexture(true),particles=[],rings=[],lights=[],scars=[];
 const shardGeo=new T.BoxGeometry(1,1,1),shardMat=new T.MeshStandardMaterial({color:0x3e3d38,roughness:.9});
 function removeParticle(p){scene.remove(p.mesh);if(p.mesh.isSprite)p.mesh.material.dispose()}
 function puff(position,velocity,size,life,color,kind='smoke'){
  if(particles.length>=360)removeParticle(particles.shift());
  const material=new T.SpriteMaterial({map:kind==='fire'?flameMap:smokeMap,color,transparent:true,depthWrite:false,blending:kind==='fire'?T.AdditiveBlending:T.NormalBlending,rotation:Math.random()*Math.PI*2});
  const sprite=new T.Sprite(material);sprite.position.copy(position);sprite.scale.setScalar(size);scene.add(sprite);particles.push({mesh:sprite,v:velocity.clone(),size,life,total:life,kind});
 }
 function explosion(position,size=35){
  const p=position.clone();p.y=Math.max(p.y,16);
  for(let i=0;i<14;i++){let dir=new T.Vector3(Math.random()-.5,Math.random()*.7,Math.random()-.5).normalize();puff(p.clone().addScaledVector(dir,Math.random()*size*.25),dir.multiplyScalar(size*(.4+Math.random()*.5)),size*(.6+Math.random()*.7),.5+Math.random()*.9,i%2?0xffa136:0xffe1a1,'fire')}
  for(let i=0;i<17;i++){let dir=new T.Vector3(Math.random()-.5,.3+Math.random()*.6,Math.random()-.5);puff(p.clone().addScaledVector(dir,size*.3),dir.multiplyScalar(size*.3),size*(.5+Math.random()),5+Math.random()*5,Math.random()>.5?0x373b3a:0x62615b)}
  for(let i=0;i<15;i++){const shard=new T.Mesh(shardGeo,shardMat);shard.position.copy(p);shard.scale.set(1+Math.random()*3,.7+Math.random()*2,2+Math.random()*3);scene.add(shard);particles.push({mesh:shard,v:new T.Vector3((Math.random()-.5)*size*2,Math.random()*size*1.4,(Math.random()-.5)*size*2),size:1,life:2+Math.random()*2,total:4,kind:'debris'})}
  const glow=new T.PointLight(0xffb469,size*65,size*7,1.8);glow.position.copy(p);scene.add(glow);lights.push({mesh:glow,life:.45,total:.45,power:size*65});while(lights.length>3)scene.remove(lights.shift().mesh);
  if(position.y<80){const ring=new T.Mesh(new T.RingGeometry(.8,1,64),new T.MeshBasicMaterial({color:0xcebb95,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(p.x,13.2,p.z);scene.add(ring);rings.push({mesh:ring,life:1.6,size});
   const scar=new T.Mesh(new T.CircleGeometry(size*.65,32),new T.MeshBasicMaterial({color:0x242722,transparent:true,opacity:.7,depthWrite:false}));scar.rotation.x=-Math.PI/2;scar.position.set(p.x,13,p.z);scene.add(scar);scars.push(scar);while(scars.length>24){const old=scars.shift();scene.remove(old);old.geometry.dispose();old.material.dispose()}
  }
 }
 function trail(position,velocity,dt,shot){shot.trailClock=(shot.trailClock||0)+dt;while(shot.trailClock>.035){shot.trailClock-=.035;const p=position.clone().addScaledVector(velocity,-shot.trailClock);puff(p,new T.Vector3(1,3,0),3.4,1.7,0xc7c7bd)}}
 function update(dt){
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;if(p.life<=0){removeParticle(p);particles.splice(i,1);continue}p.mesh.position.addScaledVector(p.v,dt);const age=1-p.life/p.total;
   if(p.kind==='debris'){p.v.y-=45*dt;p.mesh.rotation.x+=dt*4;p.mesh.rotation.z+=dt*2;if(p.mesh.position.y<14)p.life=0}
   else{p.v.multiplyScalar(Math.exp(-dt*.3));p.mesh.material.opacity=p.kind==='fire'?Math.pow(1-age,1.5):Math.min(age*8,1)*(1-age)*.65;p.mesh.scale.setScalar(p.size*(1+age*(p.kind==='fire'?1.8:2.8)));if(p.kind==='smoke')p.v.y+=dt*3;else p.mesh.material.color.lerp(new T.Color(0xe43b10),dt*2)}
  }
  for(let i=rings.length-1;i>=0;i--){const p=rings[i];p.life-=dt;p.mesh.scale.setScalar((1.6-p.life)*p.size*2);p.mesh.material.opacity=Math.max(0,p.life/1.6)*.4;if(p.life<=0){scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();rings.splice(i,1)}}
  for(let i=lights.length-1;i>=0;i--){const l=lights[i];l.life-=dt;l.mesh.intensity=l.power*Math.max(0,l.life/l.total);if(l.life<=0){scene.remove(l.mesh);lights.splice(i,1)}}
 }
 function clear(){particles.forEach(removeParticle);particles.length=0;for(const item of [...rings,...lights])scene.remove(item.mesh);rings.forEach(r=>{r.mesh.geometry.dispose();r.mesh.material.dispose()});rings.length=lights.length=0;for(const s of scars){scene.remove(s);s.geometry.dispose();s.material.dispose()}scars.length=0}
 return{explosion,trail,update,clear};
}
