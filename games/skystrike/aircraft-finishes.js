import * as T from './three.module.js';
import {REFERENCES} from './aircraft-reference.js?v=su57-fix-20261215';
// Object-space paint avoids stretched textures and keeps camouflage attached to moving wings.
export function applyLivery(material,id){
 const ref=REFERENCES[id];if(!ref)return;
 const previous=material.onBeforeCompile;
 material.color.set(0xffffff);material.roughness=ref.pattern===4?.34:.68;material.metalness=ref.pattern===4?.72:.12;
 if(id==='su57'){material.roughness=.5;material.metalness=.28}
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
   ${id==='su57'?`
   // Mirrored, stair-stepped dorsal islands from the supplied model photograph.
   // Keep pale wing margins and the belly; this is painted silver, not polished chrome.
   vec2 cell=floor(vec2(abs(p.x),p.z)/vec2(.85,.75));
   vec2 q=(cell+.5)*vec2(.85,.75);
   float felonPatchEdge=(fract(sin(dot(cell,vec2(17.13,43.71)))*43758.54)-.5)*1.5;
   float spine=step(q.x,1.6+step(-6.0,q.y)*1.5+felonPatchEdge*.35)*step(-13.0,q.y)*step(q.y,15.0);
   float wing=step(4.0,q.x)*step(q.x,13.5)*step(1.0+q.x*.22+felonPatchEdge,q.y)*step(q.y,10.0+q.x*.18+felonPatchEdge);
   float aft=step(5.0,q.x)*step(q.x,10.0+felonPatchEdge)*step(14.0+felonPatchEdge,q.y)*step(q.y,18.0);
   float shoulder=step(q.x,5.7+felonPatchEdge)*step(-6.0+q.x*.5,q.y)*step(q.y,13.0);
   float upper=smoothstep(-.05,.45,normalize(paintNormal).y);
   paint=mix(paint,liveryC,shoulder*upper);
   paint=mix(paint,liveryB,max(spine,max(wing,aft))*upper);
   `:''}

   ${['er2','wb57'].includes(id)?'paint=mix(paint,vec3(.025,.16,.38),smoothstep(.25,.4,abs(p.x))*(1.0-smoothstep(2.0,2.4,abs(p.x)))*smoothstep(-.1,.1,p.y)*(1.0-smoothstep(.7,.9,p.y)));':''}
   ${id==='f104'?'paint=mix(paint,vec3(.78),smoothstep(3.3,4.0,abs(p.x)));':''}
   diffuseColor.rgb*=paint;
  `);
 };
 material.customProgramCacheKey=()=>`classic-livery-${id}`;
}
