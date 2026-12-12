import * as T from './three.module.js';
// Shape-preserving cubic sections keep round airframes smooth without overshooting noses or shoulders.
export function smoothSections(rings,subdivisions=4){
 if(rings.length<3)return rings;
 const value=(i,k)=>rings[i][k]??0;
 function slope(i,k){if(i===0)return (value(1,k)-value(0,k))/(rings[1][0]-rings[0][0]);if(i===rings.length-1)return (value(i,k)-value(i-1,k))/(rings[i][0]-rings[i-1][0]);const a=(value(i,k)-value(i-1,k))/(rings[i][0]-rings[i-1][0]),b=(value(i+1,k)-value(i,k))/(rings[i+1][0]-rings[i][0]);return a*b<=0?0:2*a*b/(a+b)}
 const out=[];
 for(let i=0;i<rings.length-1;i++){const span=rings[i+1][0]-rings[i][0];if(span<=0)return rings;for(let j=0;j<subdivisions;j++){const t=j/subdivisions,t2=t*t,t3=t2*t,r=[T.MathUtils.lerp(rings[i][0],rings[i+1][0],t)];for(let k=1;k<4;k++){const a=value(i,k),b=value(i+1,k);r.push(T.MathUtils.clamp((2*t3-3*t2+1)*a+(t3-2*t2+t)*span*slope(i,k)+(-2*t3+3*t2)*b+(t3-t2)*span*slope(i+1,k),Math.min(a,b),Math.max(a,b)))}out.push(r)}}out.push([...rings.at(-1)]);return out;
}
// Stations: [span X, height Y, leading Z, trailing Z, maximum thickness].
export function airfoilGeometry(stations){
 const chord=[0,.02,.06,.12,.22,.35,.5,.68,.84,.94,1],p=[],idx=[],width=chord.length,rows=stations.length,side=Math.sign(stations.at(-1)[0]-stations[0][0]);
 for(const surface of [1,-1])for(const [x,y,front,rear,thick]of stations)for(const u of chord){const shape=5*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u*u*u-.1036*u**4);p.push(x,y+thick*.08*Math.sin(Math.PI*u)+surface*thick*shape,T.MathUtils.lerp(front,rear,u))}
 for(let surface=0;surface<2;surface++)for(let r=0;r<rows-1;r++)for(let c=0;c<width-1;c++){const a=surface*rows*width+r*width+c,b=a+width,tri=[a,a+1,b,a+1,b+1,b];if((surface===0?1:-1)*side<0)for(let k=0;k<6;k+=3)[tri[k+1],tri[k+2]]=[tri[k+2],tri[k+1]];idx.push(...tri)}
 // Close the wing root and tip while retaining thin leading and trailing edges.
 for(const r of [0,rows-1])for(let c=0;c<width-1;c++){const a=r*width+c,b=a+rows*width;const tri=[a,b,a+1,a+1,b,b+1];if((r===0?-1:1)*side<0)for(let k=0;k<6;k+=3)[tri[k+1],tri[k+2]]=[tri[k+2],tri[k+1]];idx.push(...tri)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();g.userData.airfoil=true;return g;
}
export function recessedIntake(parent,materials,{x=0,y=0,z=0,width=2.6,height=2.5,depth=3,oval=false}){
 const count=32,shape=(r,i,zz)=>{const a=i/count*Math.PI*2,power=oval?1:.42;return[x+Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**power*width*.5*r,y+Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**power*height*.5*r,z+zz]};
 function band(a,b,material,reverse=false){const p=[],ix=[];for(const [r,zz]of[a,b])for(let i=0;i<count;i++)p.push(...shape(r,i,zz));for(let i=0;i<count;i++){const n=(i+1)%count,tri=[i,n,i+count,n,n+count,i+count];if(reverse)for(let k=0;k<6;k+=3)[tri[k+1],tri[k+2]]=[tri[k+2],tri[k+1]];ix.push(...tri)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();const m=new T.Mesh(geo,material);m.castShadow=m.receiveShadow=true;parent.add(m)}
 band([1,0],[1.04,depth],materials.skin);band([.85,.04],[1,0],materials.light);band([.85,.04],[.7,depth],materials.dark,true);
 const p=[x,y,z+depth],ix=[];for(let i=0;i<count;i++)p.push(...shape(.7,i,depth));for(let i=0;i<count;i++)ix.push(0,(i+1)%count+1,i+1);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();parent.add(new T.Mesh(geo,materials.black));
}
