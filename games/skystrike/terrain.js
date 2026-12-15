import {WATER_BODIES,lakeDistance} from './landscape-data.js?v=landscape-20261215';
import {BASE_LOCATIONS} from './mission.js?v=landscape-20261215';
// Original procedural coastline, in metres. Airport pads stay level for scripted landings.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const hash=(x,z)=>{const v=Math.sin(x*127.1+z*311.7)*43758.5453;return v-Math.floor(v)};
export function noise(x,z){const ix=Math.floor(x),iz=Math.floor(z),fx=smooth(0,1,x-ix),fz=smooth(0,1,z-iz);return (hash(ix,iz)*(1-fx)+hash(ix+1,iz)*fx)*(1-fz)+(hash(ix,iz+1)*(1-fx)+hash(ix+1,iz+1)*fx)*fz}
export function coastX(z){return 2650+Math.sin(z*.00065)*460+Math.sin(z*.0018)*170}
export function rawTerrainHeight(x,z){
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

export const LAKES=WATER_BODIES.map(l=>({...l,level:Math.max(5,rawTerrainHeight(l.x,l.z)-3)}));
export function terrainHeight(x,z){let h=rawTerrainHeight(x,z);for(const l of LAKES){if(Math.abs(x-l.x)>l.rx*1.5||Math.abs(z-l.z)>l.rz*1.5)continue;const r=lakeDistance(l,x,z);if(r>=1.4)continue;const basin=l.level-l.depth*Math.max(0,1-r*r);h=basin+(h-basin)*smooth(1,1.4,r)}return h}
export function waterLevel(x,z){for(const l of LAKES){if(Math.abs(x-l.x)<=l.rx*1.15&&Math.abs(z-l.z)<=l.rz*1.15&&lakeDistance(l,x,z)<=1)return l.level}return x>coastX(z)?-8:null}
export function surfaceHeight(x,z){return Math.max(terrainHeight(x,z),waterLevel(x,z)??-Infinity)}
export function protectedGround(x,z){return [[0,700],...BASE_LOCATIONS].some(([bx,bz])=>Math.hypot(x-bx,z-bz)<650)||Math.abs(x)<430&&z>-1700&&z<2000}
export function biomeAt(x,z){const h=terrainHeight(x,z);if(waterLevel(x,z)!==null)return 'water';if(protectedGround(x,z))return 'clearing';if(LAKES.some(l=>Math.abs(x-l.x)<l.rx*1.35&&Math.abs(z-l.z)<l.rz*1.35&&lakeDistance(l,x,z)<1.16))return 'shore';if(h>1250)return 'rock';const forest=noise(x*.00055+37,z*.00055-21)*.7+noise(x*.0016,z*.0016)*.3;return forest>.5?'forest':'prairie'}
