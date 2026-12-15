import * as T from './three.module.js';
import {terrainHeight,coastX,noise} from './terrain.js?v=systems-20261214';

function canvasTexture(size,paint){const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex}
export function improveEnvironment(scene,renderer,sun,materials){
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 sun.color.set(0xffedcf);sun.intensity=2.8;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 sun.shadow.camera.left=sun.shadow.camera.bottom=-700;sun.shadow.camera.right=sun.shadow.camera.top=700;sun.shadow.camera.near=100;sun.shadow.camera.far=6000;sun.shadow.normalBias=.65;sun.shadow.bias=-.00015;
 scene.add(sun.target);scene.fog=new T.FogExp2(0xb6cbd4,.000085);
 for(const child of scene.children)if(child.isHemisphereLight){child.intensity=1.1;child.color.set(0xc6dff5);child.groundColor.set(0x656951)}
 const sunOffset=new T.Vector3(-1600,2300,-900);
 const skyMaterial=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{altitude:{value:0},sunDir:{value:sunOffset.clone().normalize()}},vertexShader:`varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`
 varying vec3 vDir;uniform vec3 sunDir;uniform float altitude;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.0),f.x),f.y);}
 void main(){vec3 d=normalize(vDir);float h=pow(max(d.y,0.0),.42);vec3 c=mix(vec3(.62,.75,.83),vec3(.065,.23,.48),h);float s=max(dot(d,sunDir),0.0);c+=vec3(1.0,.70,.36)*pow(s,28.0)*.18;c+=vec3(1.0,.87,.64)*smoothstep(.99965,.99985,s)*3.0;
 vec2 p=d.xz/max(d.y+.1,.08)*2.5;float wisps=noise(p*vec2(.8,3.0))*.65+noise(p*vec2(2.0,7.0))*.35;float cloud=smoothstep(.58,.86,wisps)*smoothstep(.08,.4,d.y)*.35;c=mix(c,vec3(.85,.90,.94),cloud);c=mix(c,c*vec3(.16,.23,.38),smoothstep(7000.0,26000.0,altitude)*smoothstep(.05,.8,d.y));gl_FragColor=vec4(c,1.0);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const sky=new T.Mesh(new T.SphereGeometry(18000,32,24),skyMaterial);sky.frustumCulled=false;scene.add(sky);
 // A filtered sky/ground reflection map gives aircraft their metal and glass highlights.
 const reflectionScene=new T.Scene();reflectionScene.add(new T.Mesh(new T.SphereGeometry(100,32,16),skyMaterial));
 const ground=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshBasicMaterial({color:0x66705a}));ground.rotation.x=-Math.PI/2;ground.position.y=-40;reflectionScene.add(ground);
 const pmrem=new T.PMREMGenerator(renderer),reflection=pmrem.fromScene(reflectionScene,.04,.1,300);scene.environment=reflection.texture;scene.environmentIntensity=.7;pmrem.dispose();ground.geometry.dispose();ground.material.dispose();reflectionScene.children[0].geometry.dispose();
 const extent=52000,segments=384,geo=new T.PlaneGeometry(extent,extent,segments,segments);geo.rotateX(-Math.PI/2);geo.translate(0,0,-3500);
 const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,terrainHeight(p.getX(i),p.getZ(i)));geo.computeVertexNormals();
 const terrainMap=canvasTexture(1024,(ctx,n)=>{const image=ctx.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const wx=(x/n-.5)*extent,wz=(y/n-.5)*extent-3500,h=terrainHeight(wx,wz),grain=noise(wx*.07,wz*.07),field=noise(Math.floor(wx/170),Math.floor(wz/230));
  let r=65+field*34,g=81+field*30,b=44+field*24;const rock=T.MathUtils.smoothstep(h,180,950);r=T.MathUtils.lerp(r,127,rock);g=T.MathUtils.lerp(g,126,rock);b=T.MathUtils.lerp(b,113,rock);
  if(wx>coastX(wz)-100){r=161;g=155;b=123}const v=.88+grain*.2;const i=(y*n+x)*4;image.data[i]=r*v;image.data[i+1]=g*v;image.data[i+2]=b*v;image.data[i+3]=255;
 }ctx.putImageData(image,0,0);});terrainMap.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 materials.land.map=terrainMap;materials.land.color.set(0xffffff);materials.land.roughness=1;
 const terrain=new T.Mesh(geo,materials.land);terrain.receiveShadow=true;scene.add(terrain);
 // Fine two-axis ripples remain cheap enough for integrated graphics.
 const ripple=canvasTexture(256,(ctx,n)=>{const image=ctx.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,a=x/n*Math.PI*16,b=y/n*Math.PI*12;image.data[i]=128+Math.sin(a+Math.sin(b)*1.2)*22;image.data[i+1]=128+Math.cos(b+Math.sin(a)*.8)*22;image.data[i+2]=250;image.data[i+3]=255}ctx.putImageData(image,0,0)});ripple.colorSpace=T.NoColorSpace;ripple.wrapS=ripple.wrapT=T.RepeatWrapping;ripple.repeat.set(220,220);
 materials.water.color.set(0x246977);materials.water.metalness=.48;materials.water.roughness=.25;materials.water.normalMap=ripple;materials.water.normalScale=new T.Vector2(.55,.55);materials.water.envMapIntensity=1.1;
 const sea=new T.Mesh(new T.PlaneGeometry(100000,100000),materials.water);sea.rotation.x=-Math.PI/2;sea.position.y=-8;scene.add(sea);
 // Soft, shaded cumulus clusters, rendered as a small number of billboards.
 const cloudMap=canvasTexture(128,(ctx,n)=>{for(const [x,y,r]of [[.29,.57,.28],[.49,.42,.32],[.69,.53,.27],[.48,.65,.35]]){const g=ctx.createRadialGradient(n*x,n*y,0,n*x,n*y,n*r);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.5,'rgba(235,242,250,.65)');g.addColorStop(1,'rgba(175,193,210,0)');ctx.fillStyle=g;ctx.fillRect(0,0,n,n)}});
 const clouds=[];for(let i=0;i<42;i++){const m=new T.SpriteMaterial({map:cloudMap,color:i%3?0xf8f5ee:0xdbe5eb,transparent:true,opacity:.62,depthWrite:false,fog:true});const cloud=new T.Sprite(m);cloud.position.set((noise(i,2)-.5)*22000,2300+noise(i,7)*700,-11500+noise(i,9)*18000);cloud.scale.set(1500+noise(i,12)*1800,600+noise(i,14)*550,1);clouds.push({mesh:cloud,x:cloud.position.x});scene.add(cloud)}
 // Instanced tree patches provide scale cues without hundreds of draw calls.
 const trees=new T.InstancedMesh(new T.ConeGeometry(1,2.8,6),new T.MeshStandardMaterial({color:0x344b32,roughness:1}),6500),dummy=new T.Object3D();let count=0;
 for(let i=0;i<24000&&count<6500;i++){const x=-5700+noise(i,31)*7900,z=-10000+noise(i,51)*12200,h=terrainHeight(x,z);if(h<14||h>1100||noise(x*.001,z*.001)<.48)continue;const size=6+noise(i,80)*10;dummy.position.set(x,h+size*1.4,z);dummy.scale.set(size*.65,size,size*.65);dummy.rotation.y=i;dummy.updateMatrix();trees.setMatrixAt(count,dummy.matrix);trees.setColorAt(count,new T.Color().setHSL(.26+noise(i,90)*.08,.25,.18+noise(i,91)*.12));count++}trees.count=count;trees.receiveShadow=true;scene.add(trees);const trunks=new T.InstancedMesh(new T.CylinderGeometry(.09,.12,2.7,5),new T.MeshStandardMaterial({color:0x584531}),count);for(let i=0;i<count;i++){trees.getMatrixAt(i,dummy.matrix);trunks.setMatrixAt(i,dummy.matrix)}scene.add(trunks);
 return {heightAt:terrainHeight,update(pos,time=0){sky.position.copy(pos);skyMaterial.uniforms.altitude.value=pos.y;scene.fog.density=.000085*Math.exp(-Math.max(0,pos.y-2000)/9000);sun.position.copy(pos).add(sunOffset);sun.target.position.copy(pos);ripple.offset.set(time*.003,time*.0015);for(const cloud of clouds)cloud.mesh.position.x=cloud.x+Math.sin(time*.006)*90;}};
}
