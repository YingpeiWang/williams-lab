import {BASE_LOCATIONS} from './mission.js?v=systems-20261214';
// Original procedural coastline, in metres. Airport pads stay level for scripted landings.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const hash=(x,z)=>{const v=Math.sin(x*127.1+z*311.7)*43758.5453;return v-Math.floor(v)};
export function noise(x,z){const ix=Math.floor(x),iz=Math.floor(z),fx=smooth(0,1,x-ix),fz=smooth(0,1,z-iz);return (hash(ix,iz)*(1-fx)+hash(ix+1,iz)*fx)*(1-fz)+(hash(ix,iz+1)*(1-fx)+hash(ix+1,iz+1)*fx)*fz}
export function coastX(z){return 2650+Math.sin(z*.00065)*460+Math.sin(z*.0018)*170}
export function terrainHeight(x,z){
 const coast=coastX(z)-x;
 const inland=smooth(100,1100,coast);
 const hills=smooth(1800,4800,-x);
 const ridges=(noise(x*.00055,z*.00055)*.58+noise(x*.0013,z*.0013)*.28+noise(x*.003,z*.003)*.14);
 let h=6+inland*(noise(x*.0009,z*.0009)*23+hills*(140+Math.pow(ridges,1.5)*1550));
 h=(-22)*(1-smooth(-180,100,coast))+h*smooth(-180,100,coast);
 // Broken mountain rings leave low passes but hide valley installations.
 for(const [bx,bz]of BASE_LOCATIONS){const dx=x-bx,dz=z-bz,r=Math.hypot(dx,dz),a=Math.atan2(dz,dx);const pass=smooth(.35,.65,Math.abs(Math.sin(a+.7)));h+=inland*1050*Math.exp(-(((r-1250)/400)**2))*(.3+.7*pass)}
 for(const [bx,bz]of [[0,700],...BASE_LOCATIONS])h=6+(h-6)*smooth(450,850,Math.hypot(x-bx,z-bz));
 const departure=Math.max(Math.abs(x)-300,-1500-z,z-1800,0);h=6+(h-6)*smooth(0,450,departure);
 return h;
}
