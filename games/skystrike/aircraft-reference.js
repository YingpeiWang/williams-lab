import {expandReferences} from './aircraft-expansion.js?v=landscape-20261215';
// Representative dimensions/proportions and classic schemes, not a particular serial number.
// span and length in metres; used to correct model planforms without altering arcade performance.
export const REFERENCES={
 a10:{span:17.53,length:16.26,scheme:'European One green / charcoal',colors:[0x4b5949,0x3f5146,0x555b59],under:0x626b61,pattern:1,insignia:'us'},
 f22:{span:13.56,length:18.9,scheme:'Two-tone Raptor gray',colors:[0x929b9f,0x606b72,0x79858b],under:0x9fa8ab,pattern:2,insignia:'us'},
 f35:{span:10.7,length:15.67,scheme:'Dark gray with lighter panel edging',colors:[0x626c74,0x727d84,0x626c74],under:0x6b757c,pattern:0,insignia:'us'},
 f14:{span:19.55,length:19.1,scheme:'Classic gull gray / white, black and yellow tails',colors:[0xa9aaa4,0xa9aaa4,0xa9aaa4],under:0xe1e1d8,pattern:3,insignia:'us',tail:0x161b20},
 f15:{span:13.05,length:19.44,scheme:'Ghost gray air superiority',colors:[0x9aa5ac,0x798b99,0x9aa5ac],under:0xb0b9bd,pattern:2,insignia:'us'},
 f16:{span:9.96,length:15.06,scheme:'Three-tone tactical gray',colors:[0x727e89,0x4e5c68,0xa2adb3],under:0xb0b8bc,pattern:2,insignia:'us'},
 f18:{span:13.62,length:18.31,scheme:'US Navy ghost gray',colors:[0x929da5,0x788891,0x929da5],under:0xb5bdc0,pattern:2,insignia:'us'},
 f4:{span:11.7,length:19.2,scheme:'Southeast Asia tan / two greens',colors:[0xa89570,0x5c6848,0x354a3c],under:0xc5c8bd,pattern:1,insignia:'us'},
 f5:{span:8.13,length:14.45,scheme:'Tactical tan / green camouflage',colors:[0x9f8c64,0x606b4c,0x3c5040],under:0xb7beb7,pattern:1,insignia:'us'},
 f104:{span:6.68,length:16.66,scheme:'Natural metal with white wings',colors:[0xb8c1c6,0xa9b3bb,0xc8ced1],under:0xbcc5cb,pattern:4,insignia:'us'},
 f117:{span:13.2,length:20.09,scheme:'Matte black stealth finish',colors:[0x20252a,0x20252a,0x20252a],under:0x252a2e,pattern:0,insignia:'us'},
 harrier:{span:9.25,length:14.12,scheme:'Marine gray / green camouflage',colors:[0x626d72,0x475d51,0x626d72],under:0x929da0,pattern:2,insignia:'us'},
 a6:{span:16.15,length:16.64,scheme:'Navy gull gray over white',colors:[0xaaa9a0,0xaaa9a0,0xaaa9a0],under:0xe0e0d6,pattern:3,insignia:'us'},
 a7:{span:11.81,length:14.06,scheme:'Navy gull gray over white',colors:[0xa4a7a1,0xa4a7a1,0xa4a7a1],under:0xdedfd6,pattern:3,insignia:'us'},
 su27:{span:14.7,length:21.94,scheme:'Classic three-tone Flanker blue',colors:[0x9fb9c5,0x6595b2,0x476c88],under:0xc1d1d6,pattern:1,insignia:'star'},
 su33:{span:14.7,length:21.19,scheme:'Naval blue camouflage',colors:[0x7da9bf,0x527e9d,0xb2c7ce],under:0xb4cbd5,pattern:1,insignia:'star'},
 su35:{span:15.3,length:21.9,scheme:'Blue-gray Flanker camouflage',colors:[0x8ba6b5,0x526c81,0xadc1cc],under:0xb1c6ce,pattern:1,insignia:'star'},
 su57:{span:14.1,length:20.1,scheme:'Gray digital camouflage',colors:[0xb0b9bf,0x5b6b78,0x81929f],under:0xc3ccd0,pattern:5,insignia:'star'},
 mig21:{span:7.15,length:14.7,scheme:'Natural metal / green intake cone',colors:[0xbcc5c9,0xa6b2b8,0xc5cdd1],under:0xb7c2c8,pattern:4,insignia:'star'},
 mig29:{span:11.36,length:17.32,scheme:'Gray / green Fulcrum camouflage',colors:[0x939e9c,0x526f62,0x939e9c],under:0xb7c4c6,pattern:2,insignia:'star'},
 mig31:{span:13.46,length:22.69,scheme:'Interceptor gray',colors:[0xa6afb4,0xa6afb4,0xa6afb4],under:0xb5bfc4,pattern:0,insignia:'star'},
 rafale:{span:10.9,length:15.3,scheme:'French blue-gray',colors:[0x8c969b,0x8c969b,0x8c969b],under:0xa0aaaf,pattern:0,insignia:'france'},
 typhoon:{span:10.95,length:15.96,scheme:'RAF air-defense gray',colors:[0x9ca5a9,0x9ca5a9,0x9ca5a9],under:0xb3bdc0,pattern:0,insignia:'raf'},
 gripen:{span:8.4,length:14.1,scheme:'Swedish two-tone gray',colors:[0x8a969b,0x64737a,0x8a969b],under:0xb2bec3,pattern:2,insignia:'sweden'},
 mirage:{span:9.13,length:14.36,scheme:'French blue / gray camouflage',colors:[0xb0b9bf,0x5d809c,0xb0b9bf],under:0xc4cdd1,pattern:2,insignia:'france'},
 tornado:{span:13.91,length:16.72,scheme:'RAF green / gray wraparound',colors:[0x657077,0x475e48,0x657077],under:0x5d6a62,pattern:2,insignia:'raf'},
 j10:{span:9.75,length:16.9,scheme:'PLAAF tactical gray',colors:[0xa0a8ac,0x7a8993,0xa0a8ac],under:0xb3bec4,pattern:2,insignia:'china'},
 j20:{span:13.5,length:20.4,scheme:'Two-tone stealth gray',colors:[0x8c969b,0x596873,0x8c969b],under:0xa0adb4,pattern:2,insignia:'china'},
 f1:{span:7.88,length:17.86,scheme:'JASDF green / tan camouflage',colors:[0x6a7950,0x354c3d,0x9b8b5d],under:0xb0b7ae,pattern:1,insignia:'japan'},
 f2:{span:11.1,length:15.5,scheme:'JASDF two-tone ocean blue',colors:[0x46829b,0x1f3f60,0x46829b],under:0x8eafbd,pattern:2,insignia:'japan'},
 f15j:{span:13.05,length:19.44,scheme:'JASDF air-defense gray',colors:[0xa9b1b5,0x7e919e,0xa9b1b5],under:0xbfc7ca,pattern:2,insignia:'japan'},
 f4ej:{span:11.7,length:19.2,scheme:'JASDF maritime blue camouflage',colors:[0x4e7e9b,0x243f5f,0x4e7e9b],under:0x9aaeb6,pattern:2,insignia:'japan'},
 j7:{span:7.15,length:14.88,scheme:'PLAAF natural metal / green cone',colors:[0xb8c2c6,0xa1afb5,0xc6cdd0],under:0xb7c2c8,pattern:4,insignia:'china'},
 j8:{span:9.34,length:21.52,scheme:'PLAAF light interceptor gray',colors:[0xc2c8c7,0xc2c8c7,0xc2c8c7],under:0xd1d6d3,pattern:0,insignia:'china'},
 j11:{span:14.7,length:21.9,scheme:'PLAAF pale tactical gray',colors:[0xa4b0b8,0x7c8f9c,0xa4b0b8],under:0xc1cbd0,pattern:2,insignia:'china'},
 j15:{span:14.7,length:21.9,scheme:'PLAN carrier gray',colors:[0xb2bcc0,0x8f9da6,0xb2bcc0],under:0xc7cfd1,pattern:2,insignia:'china'},
 j16:{span:14.7,length:21.9,scheme:'PLAAF dark tactical gray',colors:[0x747f88,0x52616d,0x747f88],under:0x8c9ba6,pattern:2,insignia:'china'},
 jh7:{span:12.8,length:21,scheme:'PLAAF blue-gray strike finish',colors:[0x8b9ba7,0x657886,0x8b9ba7],under:0xb3c2ca,pattern:2,insignia:'china'},
 spitfire:{span:11.23,length:9.12,scheme:'RAF dark earth / dark green over sky',colors:[0x8b7650,0x405541,0x8b7650],under:0xb3bda2,pattern:2,insignia:'raf'},
 hurricane:{span:12.19,length:9.84,scheme:'RAF temperate land camouflage',colors:[0x937b51,0x42563d,0x937b51],under:0xb8c0a3,pattern:2,insignia:'raf'},
 b2:{span:52.12,length:20.9,scheme:'Dark charcoal stealth finish',colors:[0x353d44,0x353d44,0x353d44],under:0x2c3339,pattern:0,insignia:'us'},
 sr71:{span:16.94,length:32.73,scheme:'Blackbird iron-black finish',colors:[0x20272c,0x20272c,0x20272c],under:0x272d31,pattern:0,insignia:'us'},
 xb70:{span:32,length:56.6,scheme:'Valkyrie white / dark engine pack',colors:[0xe7e7df,0xe7e7df,0xe7e7df],under:0xcfd1cb,pattern:0,insignia:'us'},
 x43:{span:1.52,length:3.66,scheme:'Hyper-X charcoal / bronze belly',colors:[0x252c32,0x252c32,0x252c32],under:0x343b41,pattern:0,insignia:'us'},
 falcon:{scheme:'Original Falcon gray',colors:[0x73818a,0x586873,0x73818a],under:0x9aa8ad,pattern:2,insignia:'us'},
 wraith:{scheme:'Original Wraith charcoal',colors:[0x45525d,0x29343e,0x45525d],under:0x697782,pattern:2,insignia:'us'}
};
Object.assign(REFERENCES,expandReferences(REFERENCES));
// Override after expanding the catalog: this photo-inspired finish belongs only to the Su-57.
REFERENCES.su57={...REFERENCES.su57,scheme:'Light silver with dark silver stepped dorsal camouflage',colors:[0xc9cdd0,0x414b54,0x828d96],under:0xc7cdd1,pattern:6};
export function referenceShape(id,shape){
 const ref=REFERENCES[id],s={...shape,wing:[...shape.wing]};
 // Keep the authored nose/tail coordinates; correct the span-to-length relationship.
 const length=shape.nose+19+(shape.sting?shape.sting+2:0);
 s.wing[0]=length*ref.span/ref.length*.5;
 s.tailSpan=s.tTail?Math.min(5.5,s.wing[0]*.52):s.wing[0]*.49;
 s.canards=shape.canards?Math.min(shape.canards,s.wing[0]*.48):0;
 if(s.swing){s.pivot=s.width*1.25;const out=s.wing[0]-s.pivot;const base=id==='f14'?20:25;s.wing[2]=s.wing[1]+Math.tan(base*Math.PI/180)*out;s.wing[3]=s.wing[2]+4;s.sweepMax=(id==='f14'?48:42)*Math.PI/180}
 if(id==='f104'){s.tailHeight=9;s.width=1.65}
 if(id==='f117'){s.width=5;s.wing=[s.wing[0],-13,10,14,9];s.tailHeight=6.3;s.cant=4}
 return s;
}
