import * as T from './three.module.js';
import {updateFlightCamera} from './flight-handling.js?v=landscape-20261215';
export function toggleView(view){return view==='cockpit'?'chase':'cockpit'}
export function cockpitEye(aircraft){const c=aircraft.userData.cockpit;if(!c)return new T.Vector3(0,3,-10);const t=.38,z=T.MathUtils.lerp(c.front,c.rear,t),skin=c.roofSamples.reduce((best,p)=>Math.abs(p[2]-z)<Math.abs(best[2]-z)?p:best,c.roofSamples[0]);return new T.Vector3(0,skin[1]+c.rise*.6,z)}
export function updateViewCamera(camera,view,aircraft,args,switched=false){
 const cockpit=view==='cockpit',rear=view==='rear',fov=cockpit?78:65,near=cockpit||rear?.15:1;
 if(camera.fov!==fov||camera.near!==near){camera.fov=fov;camera.near=near;camera.updateProjectionMatrix()}
 if(rear){camera.position.copy(args.pos).add(new T.Vector3(0,4,12).applyQuaternion(aircraft.quaternion));camera.up.set(0,1,0).applyQuaternion(aircraft.quaternion);camera.lookAt(camera.position.clone().addScaledVector(args.aim||new T.Vector3(0,0,1).applyQuaternion(aircraft.quaternion),100));delete camera.userData.flightFocus}
 else if(cockpit){if(args.dt<=0&&!switched)return;camera.position.copy(cockpitEye(aircraft).applyQuaternion(aircraft.quaternion).add(args.pos));camera.quaternion.copy(aircraft.quaternion);camera.up.set(0,1,0).applyQuaternion(aircraft.quaternion);delete camera.userData.flightFocus}
 else{if(switched){delete camera.userData.flightFocus;camera.up.set(0,1,0)}updateFlightCamera(camera,{...args,dt:switched?1:args.dt})}
}
