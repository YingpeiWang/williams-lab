// Executes the game controller with mocked DOM, audio, effects, and rendering adapters.
// This checks orchestration; it is not a WebGL/browser rendering test.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from './three.module.js';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'skystrike-game-test-'));
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8'),ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
const makeElement=tag=>{const el={tagName:tag.toUpperCase(),style:{},value:'',textContent:'',innerHTML:'',children:[],events:{},width:220,height:220,classList:{add(){},remove(){},toggle(){}},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},addEventListener(n,f){this.events[n]=f},setAttribute(){},blur(){}};el.getContext=()=>new Proxy({canvas:el},{get:(o,k)=>k in o?o[k]:(()=>{})});return el};
const elements=Object.fromEntries(ids.map(id=>[id,makeElement(id==='radar'?'canvas':'div')]));elements['mission-mode'].value='team';
const events={};let frame;
globalThis.document={body:makeElement('body'),createElement:makeElement,getElementById(id){assert(elements[id],`HTML contains ${id}`);return elements[id]},addEventListener(){},hidden:false};document.body.prepend=()=>{};
globalThis.addEventListener=(name,fn)=>events[name]=fn;globalThis.requestAnimationFrame=fn=>frame=fn;globalThis.innerWidth=1440;globalThis.innerHeight=900;globalThis.devicePixelRatio=1;
const three=new URL('./three.module.js',import.meta.url).href;
fs.writeFileSync(path.join(dir,'three.mjs'),`export * from ${JSON.stringify(three)};export class WebGLRenderer{constructor(){this.domElement={}}setPixelRatio(){}setSize(){}render(){}}`);
fs.writeFileSync(path.join(dir,'environment.mjs'),`export function improveEnvironment(){return {heightAt:()=>6,update(){}}}`);
fs.writeFileSync(path.join(dir,'effects.mjs'),`import * as T from ${JSON.stringify(three)};export function createEffects(){return{explosion(){},trail(){},update(){},clear(){}}}export function createProjectileModel(){return new T.Group()}export function orientProjectile(){}`);
fs.writeFileSync(path.join(dir,'sound.mjs'),`export class FlightAudio{start(){return Promise.resolve()}toggle(){return false}beep(){}burst(){}play(){}update(){}}`);
let source=fs.readFileSync(new URL('./game.js',import.meta.url),'utf8');
source=source.replace(/from ['"](\.\/[^'"]+)['"]/g,(_,p)=>{const name=p.split('?')[0];const mock={'./three.module.js':'three.mjs','./environment.js':'environment.mjs','./effects.js':'effects.mjs','./sound.js':'sound.mjs'}[name];return `from ${JSON.stringify(mock?pathToFileURL(path.join(dir,mock)).href:new URL(p,import.meta.url).href)}`});
source+='\nexport const test={dynamics,get missileIndex(){return missileIndex},get missileStock(){return missileStock},get rearMissiles(){return rearMissiles},reset,updateSequence,updatePlayer,updateCombatants,updateShots,returnToBase,pause,resume,refreshAircraftInfo,projectile,player,pos,forward,flareState,shots,keys,pressed,get state(){return state},get view(){return view},get targets(){return targets},get enemies(){return enemies},get allies(){return allies}};';
fs.writeFileSync(path.join(dir,'game.mjs'),source);
try{
 const {test:g}=await import(pathToFileURL(path.join(dir,'game.mjs')).href);
 assert.equal(elements.aircraft.children.flatMap(g=>g.children).length,105);assert.equal(g.enemies.length,24);assert.equal(g.allies.length,8);assert.equal(g.targets.length,18);
 frame(performance.now()+16);assert(elements['team-status'].textContent.includes('8/8'));
 const key=(code,repeat=false)=>events.keydown({code,repeat,preventDefault(){}});
 key('Digit1');assert.equal(g.view,'cockpit');key('Digit1',true);assert.equal(g.view,'cockpit');frame(performance.now()+32);key('Digit1');assert.equal(g.view,'chase');
 g.reset();assert.equal(g.state,'takeoff');g.updateSequence(10);assert.equal(g.state,'playing');
 for(const code of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']){let prevented=false;events.keydown({code,repeat:false,preventDefault(){prevented=true}});assert(prevented,'Flight arrows prevent scrolling');assert(g.keys[code]);events.keyup({code});assert.equal(g.keys[code],false)}
 const fuelBefore=g.dynamics.fuel+g.dynamics.reserve;key('KeyN');g.updatePlayer(.02);assert.equal(g.missileIndex,1);key('KeyN',true);g.updatePlayer(.02);assert.equal(g.missileIndex,1,'Held N does not cycle repeatedly');events.keyup({code:'KeyN'});assert(g.dynamics.fuel+g.dynamics.reserve<fuelBefore);key('KeyN');g.updatePlayer(.02);assert.equal(g.missileIndex,2);events.keyup({code:'KeyN'});key('KeyN');g.updatePlayer(.02);assert.equal(g.missileIndex,0);events.keyup({code:'KeyN'});
 key('KeyG');assert.equal(g.view,'rear');key('Space');g.updatePlayer(.02);const rearGun=g.shots.find(s=>s.type==='gun'&&s.owner===g.player);assert(rearGun&&rearGun.v.dot(g.forward)<0,'Rear gun fires behind aircraft');events.keyup({code:'Space'});key('ArrowUp');g.updatePlayer(.02);assert(g.dynamics.gunPitch<0);events.keyup({code:'ArrowUp'});key('KeyG');assert.equal(g.view,'chase');
 key('KeyJ');g.updatePlayer(.02);assert.equal(g.dynamics.tanks,false);assert.equal(g.dynamics.reserve,0);events.keyup({code:'KeyJ'});
 const red=g.enemies[0];g.projectile('sam',g.pos.clone().add(new T.Vector3(0,0,700)),new T.Vector3(0,0,-440),g.player,red);
 const sam=g.shots.at(-1);key('KeyF');g.updatePlayer(1/60);assert.equal(g.flareState.charges,11);assert(sam.decoy,'F input diverts an incoming player-targeted missile');
 const a=g.allies[0];g.projectile('sam',a.mesh.position.clone().add(new T.Vector3(0,0,700)),new T.Vector3(0,0,-440),a,red);const allyMissile=g.shots.at(-1);g.updateShots(1/60);assert(!allyMissile.decoy,'AI-targeted missile is not diverted by player flares');
 const allyHull=a.hp;g.projectile('gun',a.mesh.position.clone(),new T.Vector3(),a,g.player);g.updateShots(.01);assert.equal(a.hp,allyHull,'Player bullets do not damage wingmen');
 // Force a clear allied firing pass; the controller must produce a real blue-team shot.
 a.mesh.position.set(0,400,-1500);a.direction.set(0,0,-1);a.target=red;a.breakTime=0;a.gunTimer=0;a.missileTimer=0;red.mesh.position.set(0,400,-2300);red.direction.set(0,0,-1);g.updateCombatants(.005);assert(g.shots.some(s=>s.owner===a&&s.team==='blue'),'Wingmen fire weapons');
 g.pause();const charges=g.flareState.charges;key('KeyF');assert.equal(g.flareState.charges,charges);key('Digit1');frame(performance.now()+48);g.resume();
 red.hp=123;a.hp=456;g.returnToBase();g.updateSequence(100);assert.equal(g.state,'base');assert.equal(g.flareState.charges,12);assert.equal(g.dynamics.reserve,450);assert.equal(g.dynamics.fuel,900);assert.equal(red.hp,123);assert.equal(a.hp,456);assert.equal(g.shots.length,0,'Returning clears missiles and decoys');
 for(const id of ['future1','future6','future24','b2','sr71','spitfire','xb70','x43']){elements.aircraft.value=id;g.refreshAircraftInfo();frame(performance.now()+64);assert(elements['airframe-name'].textContent)}
 elements.aircraft.value='f35';g.refreshAircraftInfo();g.reset();g.updateSequence(10);key('KeyH');g.updatePlayer(.02);assert(g.dynamics.hover);events.keyup({code:'KeyH'});g.pause();const pausedFuel=g.dynamics.fuel+g.dynamics.reserve;frame(performance.now()+80);assert.equal(g.dynamics.fuel+g.dynamics.reserve,pausedFuel);g.resume();key('KeyH');g.updatePlayer(.02);assert(!g.dynamics.hover);events.keyup({code:'KeyH'});
 elements['mission-mode'].value='solo';g.reset();assert.equal(g.targets.length,9);assert.equal(g.enemies.length,12);assert.equal(g.allies.length,0);
 g.updateSequence(10);for(const t of g.targets)t.hp=0;g.updatePlayer(.01);assert.equal(g.state,'ended','Solo mission retains its installation-only victory');
 elements['mission-mode'].value='team';g.reset();g.updateSequence(10);for(const t of [...g.targets,...g.enemies])t.hp=0;g.updatePlayer(.01);assert.equal(g.state,'ended','Team victory completes after both objectives');
 console.log('Game-controller integration passed: 105-option hangar, mode setup, view key/repeat, launch, player flares, friendly fire, wingman weapons, pause, rearm/progress, aircraft switching, and both mission victories.');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
