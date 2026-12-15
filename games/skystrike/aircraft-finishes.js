import * as T from './three.module.js';
import {REFERENCES} from './aircraft-reference.js?v=systems-20261214';
// Object-space paint avoids stretched textures and keeps camouflage attached to moving wings.
export function applyLivery(material,id){
 const ref=REFERENCES[id];if(!ref)return;
 const previous=material.onBeforeCompile;
 material.color.set(0xffffff);material.roughness=ref.pattern===4?.34:.68;material.metalness=ref.pattern===4?.72:.12;
 material.onBeforeCompile=shader=>{
  previous(shader);
  shader.uniforms.liveryA={value:new T.Color(ref.colors[0])};shader.uniforms.liveryB={value:new T.Color(ref.colors[1])};shader.uniforms.liveryC={value:new T.Color(ref.colors[2])};shader.uniforms.liveryUnder={value:new T.Color(ref.under)};
  shader.fragmentShader='uniform vec3 liveryA,liveryB,liveryC,liveryUnder;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=paintPosition;
   ${ref.pattern===5?'p.xz=floor(p.xz/1.1)*1.1;':''}
   float blot=sin(p.x*.24+sin(p.z*.31)*1.8)+sin(p.z*.36+p.x*.11)*.65;
   vec3 paint=liveryA;
   ${[1,2,5].includes(ref.pattern)?'paint=mix(paint,liveryB,smoothstep(-.15,.15,blot));':''}
   ${[1,5].includes(ref.pattern)?'paint=mix(paint,liveryC,smoothstep(.7,1.0,sin(p.x*.36-p.z*.24)+cos(p.z*.16)));':''}
   paint=mix(liveryUnder,paint,smoothstep(-1.1,-.2,p.y));
   ${['er2','wb57'].includes(id)?'paint=mix(paint,vec3(.025,.16,.38),smoothstep(.25,.4,abs(p.x))*(1.0-smoothstep(2.0,2.4,abs(p.x)))*smoothstep(-.1,.1,p.y)*(1.0-smoothstep(.7,.9,p.y)));':''}
   ${id==='f104'?'paint=mix(paint,vec3(.78),smoothstep(3.3,4.0,abs(p.x)));':''}
   diffuseColor.rgb*=paint;
  `);
 };
 material.customProgramCacheKey=()=>`classic-livery-${id}`;
}
