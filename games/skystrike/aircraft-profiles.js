import {EXTRA_AIRCRAFT} from './aircraft-catalog.js?v=landscape-20261215';
// Arcade balancing values, not real-world aircraft performance specifications.
export const AIRCRAFT = Object.freeze({
 ...EXTRA_AIRCRAFT,
 a10: Object.freeze({name:'A-10 Warthog',role:'Armored ground attack',description:'Straight wings, twin high-mounted turbofans, and a heavy rotary cannon.',cruise:155,boost:220,agility:.75,damageTaken:.55,gunDamage:18,gunInterval:.045,bombs:18,missiles:8,engine:'turbofan'}),
 f22: Object.freeze({name:'F-22 Raptor',role:'Fast air superiority',description:'Diamond wings, canted twin tails, and two flat exhaust nozzles.',cruise:270,boost:470,agility:1.25,damageTaken:.9,gunDamage:14,gunInterval:.065,bombs:8,missiles:18,engine:'afterburner'}),
 f35: Object.freeze({name:'F-35B Lightning II',hover:true,role:'Balanced multirole',description:'STOVL variant with animated lift fan, swiveling rear nozzle and H hover mode.',cruise:235,boost:410,agility:1.05,damageTaken:.85,gunDamage:16,gunInterval:.075,bombs:12,missiles:14,engine:'afterburner'}),
 falcon: Object.freeze({name:'Falcon',role:'Agile multirole',description:'Original lightweight single-engine jet.',cruise:220,boost:390,agility:1,damageTaken:1,gunDamage:14,gunInterval:.075,bombs:12,missiles:12,engine:'afterburner'}),
 wraith: Object.freeze({name:'Wraith',role:'Armored strike',description:'Original twin-engine strike jet.',cruise:220,boost:390,agility:.75,damageTaken:.7,gunDamage:14,gunInterval:.075,bombs:12,missiles:12,engine:'afterburner'})
});
export function aircraftProfile(id){return AIRCRAFT[id]||AIRCRAFT.falcon}
