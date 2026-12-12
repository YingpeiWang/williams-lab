import * as T from './three.module.js';
// Small original serial stencils; these are game identifiers, not real unit serials.
const digits=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
const cache=new Map();
function stencil(id,light){const key=id+light;if(cache.has(key))return cache.get(key);const n=[...id].reduce((s,c)=>(s*31+c.charCodeAt(0))%1000,0),code=String(n).padStart(3,'0'),w=48,h=24,data=new Uint8Array(w*h*4);
 for(let d=0;d<3;d++)for(let y=0;y<5;y++)for(let x=0;x<3;x++)if(digits[+code[d]][y*3+x]==='1')for(let yy=0;yy<3;yy++)for(let xx=0;xx<3;xx++){const k=((h-1-(5+y*3+yy))*w+6+d*12+x*3+xx)*4;data[k]=data[k+1]=data[k+2]=255;data[k+3]=255}
 const tex=new T.DataTexture(data,w,h);tex.needsUpdate=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;
 const material=new T.MeshStandardMaterial({name:'airframe-serial',map:tex,color:light?0xcbd2cc:0x343d40,roughness:.85,transparent:true,opacity:.78,depthWrite:false});cache.set(key,material);return material;
}
export function addAirframeMarkings(root,id,darkFinish=false){
 root.updateMatrixWorld(true);const skin=[];root.traverse(o=>{if(o.isMesh&&!o.material.transparent)skin.push(o)});const bounds=new T.Box3().setFromObject(root);if(bounds.max.y<7)return;
 const y=bounds.max.y*.64,ray=new T.Raycaster();let added=0;
 for(const side of [-1,1])for(const z of [14,16,19,23]){
  ray.set(new T.Vector3(side*50,y,z),new T.Vector3(-side,0,0));const hit=ray.intersectObjects(skin,false)[0];if(!hit||Math.abs(hit.face.normal.x)<.5)continue;
  const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),normal);
  let supported=true;for(const [u,v]of [[-.8,-.4],[.8,-.4],[.8,.4],[-.8,.4]]){const corner=new T.Vector3(u,v,0).applyQuaternion(q).add(hit.point);ray.set(corner.clone().addScaledVector(normal,.4),normal.clone().negate());const support=ray.intersectObjects(skin,false)[0];if(!support||Math.abs(support.distance-.4)>.1)supported=false}
  if(!supported)continue;const label=new T.Mesh(new T.PlaneGeometry(1.7,.85),stencil(id,darkFinish));label.position.copy(hit.point).addScaledVector(normal,.035);label.quaternion.copy(q);root.add(label);added++;break;
 }root.userData.serialStencils=added;
}
