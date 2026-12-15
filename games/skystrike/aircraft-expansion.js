// Original game interpretations. Ratios below tune visual silhouettes, not engineering dimensions.
// Future aircraft are explicitly fictional designs.
const real=(id,name,base,ratio,shape={},layout=null)=>({id,name,base,ratio,shape,layout});
export const REAL_ADDITIONS=[
 real('u2','U-2 Dragon Lady','f104',1.66,{nose:23,width:1.8,wing:[40,-2,-1,4,5],tTail:false,tailHeight:9,tipMissiles:false}),
 real('er2','NASA ER-2','f104',1.64,{nose:24,width:1.9,wing:[42,-2,-1,4,5],tTail:false,tailHeight:9.4,tipMissiles:false}),
 real('wb57','NASA WB-57','f5',1.92,{nose:22,width:2.6,wing:[42,-3,1,7,7],tTail:false,tailHeight:10,engines:2,engineSpacing:7,tipMissiles:false},'tandem'),
 real('f86','F-86 Sabre','f5',.97,{wing:[18,-4,4,7,6],nose:21,width:2.4,engines:1,tails:1,intake:'nose',noseCone:false,tipMissiles:false,tailHeight:8}),
 real('f100','F-100 Super Sabre','f5',.63,{wing:[16,-5,5,8,7],nose:25,width:2.5,engines:1,intake:'nose',noseCone:false,tipMissiles:false,tailHeight:10}),
 real('f101','F-101 Voodoo','f4',.60,{wing:[16,0,8,11,8],nose:29,tTail:true,tailHeight:10,dihedral:0,tailDroop:0}),
 real('f102','F-102 Delta Dagger','mirage',.71,{wing:[18,-10,10,11,10],nose:26,width:2.9,tailHeight:12}),
 real('f105','F-105 Thunderchief','f16',.56,{wing:[16,-3,7,10,8],nose:30,width:3,intake:'side',tipMissiles:false,tailHeight:11}),
 real('f106','F-106 Delta Dart','mirage',.56,{wing:[17,-12,10,11,10],nose:30,width:2.8,tailHeight:12.2}),
 real('f8','F-8 Crusader','a7',.66,{wing:[18,-4,5,9,8],nose:25,width:2.5,blunt:false,wingHeight:1.7,tailHeight:10}),
 real('a4','A-4 Skyhawk','a7',.67,{wing:[16,-5,8,9,9],nose:21,width:2.15,intake:'side',blunt:false,tailHeight:10}),
 real('f111','F-111 Aardvark','f14',.86,{nose:31,width:4.2,tails:1,tailHeight:12,engineSpacing:2.1},'side-by-side'),
 real('yf23','YF-23 Black Widow II','su57',.66,{wing:[23,-9,3,12,7],nose:29,width:4.6,cant:5,tailHeight:8,noTailplane:true,lex:false,flatExhaust:true}),
 real('yf32','Boeing X-32','f117',.66,{nose:21,width:4.3,tails:2,cant:2,engines:1,intake:'chin',faceted:false,flatExhaust:false,wing:[22,-10,9,11,9]}),
 real('fa50','KAI FA-50 Golden Eagle','f16',.69,{nose:21.3,width:2.35,intake:'side',wing:[18,-4,5,8,7],tailHeight:9.3}),
 real('kf21','KAI KF-21 Boramae','su57',.66,{nose:26.5,width:3.7,engineSpacing:2.25,wing:[21,-6,4,10,8],tailHeight:9.4,cant:1.8}),
 real('tejas','HAL Tejas','mirage',.62,{nose:20.5,width:2.3,wing:[19,-9,8,10,9],tailHeight:9.2}),
 real('jf17','JF-17 Thunder','f16',.64,{nose:22.6,width:2.5,intake:'side',wing:[18,-4,5,9,8],tailHeight:9.7}),
 real('mirage3','Mirage III','mirage',.55,{nose:27,width:2.4,wing:[21,-11,10,11,10],tailHeight:10.8}),
 real('miragef1','Mirage F1','f5',.54,{nose:24.8,width:2.4,engines:1,wingHeight:1.6,wing:[18,-2,5,8,7],tailHeight:10.6}),
 real('superetendard','Super Etendard','a7',.65,{nose:22,width:2.5,intake:'side',blunt:false,wing:[18,-4,6,9,8],tailHeight:9.6}),
 real('draken','Saab 35 Draken','mirage',.61,{nose:24.5,width:2.8,wing:[22,-11,9,11,10],doubleDelta:true,tailHeight:10.2}),
 real('viggen','Saab 37 Viggen','gripen',.65,{nose:24,width:3.1,canards:9,wing:[22,-7,8,12,11],tailHeight:11.8,tipMissiles:false}),
 real('hunter','Hawker Hunter','f5',.73,{nose:24,width:2.4,engines:1,wing:[18,-4,5,9,7],tipMissiles:false,tailHeight:9.5}),
 real('jaguar','SEPECAT Jaguar','f1',.52,{nose:27.5,width:2.35,wing:[18,-3,5,8,7],tailHeight:9.8}),
 real('su17','Su-17 Fitter','mig21',.73,{nose:28,width:2.7,wing:[23,-4,1,6,8],swing:true,tailHeight:11.3}),
 real('su24','Su-24 Fencer','tornado',.77,{nose:30,width:4.2,engineSpacing:2.15,tailHeight:11.5},'side-by-side'),
 real('su25','Su-25 Frogfoot','harrier',.92,{nose:21,width:3.4,harrier:false,engines:2,engineSpacing:3.2,wing:[22,-2,2,8,8],wingHeight:1.2,dihedral:-.8,tailHeight:9.5}),
 real('su47','Su-47 Berkut','su27',.73,{nose:29.5,width:4,wing:[23,0,-10,-5,9],canards:9,tailHeight:9.8,sting:3}),
 real('mig15','MiG-15','mig21',.99,{nose:20,width:2.7,noseCone:false,wing:[19,-3,4,7,6],tailHeight:9}),
 real('mig17','MiG-17','mig21',.86,{nose:22,width:2.5,noseCone:false,wing:[19,-4,5,8,7],tailHeight:9.5}),
 real('mig19','MiG-19','mig21',.72,{nose:24.7,width:2.7,engines:2,engineSpacing:1.2,engineRadius:1.1,noseCone:false,wing:[19,-4,6,9,8],tailHeight:10.1}),
 real('mig23','MiG-23 Flogger','tornado',.81,{nose:26,width:3.3,engines:1,intake:'side',tailHeight:12.1},'single'),
 real('mig25','MiG-25 Foxbat','mig31',.64,{nose:29.2,width:4.3,wing:[22,-2,6,12,10],tailHeight:12.8},'single'),
 real('mig35','MiG-35','mig29',.68,{nose:24.4,width:3.5,wing:[21,-6,4,10,8],tailHeight:10.1,engineSpacing:2.8})
];
const futureNames=['Aurora','Specter','Valkyrie','Nightshade','Phoenix','Tempest','Eclipse','Nova','Obsidian','Starling','Revenant','Thunderbolt X','Aether','Sentinel','Ghostwing','Vortex','Nighthalo','Stratos','Peregrine','Nebula','Silverfang','Firecrest','Voidrunner','Zenith'];
const futureBases=['j20','su57','f117','gripen','f14','typhoon'];
export const FUTURE_ADDITIONS=futureNames.map((name,i)=>({id:'future'+(i+1),name:`XF-${70+i} ${name}`,base:futureBases[i%6],ratio:.62+(i%5)*.095,future:true,
 shape:{nose:25+(i%7)*1.3,width:3.2+(i%4)*.5,wing:[24,-9+(i%3),i%4===0?-12:3+i%5,i%4===0?-5:11+i%3,8+i%3],
  tails:i%5===0?0:i%3===0?1:2,tailHeight:6.5+(i%4)*1.1,cant:2+(i%4),canards:i%3===0?9.5:0,
  engines:i%6===5?4:i%4===1?1:2,engineSpacing:i%6===5?1.8:2.7,engineRadius:i%6===5?1.05:1.6,
  noTailplane:i%2===0,lex:i%4===1,internal:true,swing:i%6===4,faceted:i%6===2,flatExhaust:i%6===2,intake:i%4===1?'chin':'side',tipMissiles:false,concept:true,glowColor:[0x56d9ff,0xb18aff,0xffae55,0x69ffd6][i%4]},
 layout:i%6===4?'tandem':'bubble'}));
export const ADDITIONS=[...REAL_ADDITIONS,...FUTURE_ADDITIONS];
export function expandAircraft(base){return Object.fromEntries(ADDITIONS.map((a,i)=>{
 const b=base[a.base],shape={...b.shape,...a.shape};if(a.shape.engines===1)shape.engineSpacing=0;
 const category=a.future?'Future concepts':i<11?'US classics & prototypes':i<15?'Asian jets':i<22?'European classics':'Russian classics';
 const recon=['u2','er2','wb57'].includes(a.id);
 return[a.id,Object.freeze({...b,name:a.name,category:recon?'Reconnaissance & high altitude':category,ceiling:recon?22000:16000,endurance:recon?1500:900,fuelBurn:recon?.7:1,role:recon?'High-altitude reconnaissance (arcade armed)':a.future?'Fictional advanced fighter':b.role,
 description:a.future?'Original futuristic design with angular surfaces, illuminated trim, and an arcade combat loadout.':'Original stylized interpretation with its own wing proportions, cockpit, and representative finish. Arcade loadout.',shape:Object.freeze(shape),
 cruise:recon?190:a.future?265+(i%5)*12:b.cruise,boost:recon?330:a.future?440+(i%6)*18:b.boost,agility:a.future?1.05+(i%5)*.1:b.agility,
 bombs:a.future?14+(i%4)*4:b.bombs,missiles:a.future?18+(i%5)*2:b.missiles})];
}))}
export function expandReferences(base){return Object.fromEntries(ADDITIONS.map((a,i)=>{
 const b=base[a.base],colors=a.future?[[0x243545,0x4e697b,0x243545],[0xc3ced2,0x657b8b,0xc3ced2],[0x3b293f,0x6d5276,0x3b293f],[0x354843,0x779786,0x354843]][i%4]:b.colors;
 const recon=['u2','er2','wb57'].includes(a.id),rc=a.id==='u2'?0x20252b:0xf0f1e9;
 return[a.id,{...b,span:a.ratio,length:1,approximate:true,colors:recon?[rc,rc,rc]:colors,under:recon?rc:a.future?0x607685:b.under,pattern:a.future?2:b.pattern,
 scheme:recon?(a.id==='u2'?'Reconnaissance black':'NASA white / blue research finish'):a.future?'Original future-concept finish':`Representative ${b.scheme.toLowerCase()}`,insignia:a.future?'future':b.insignia}];
}))}
export function expandCockpits(base){return Object.fromEntries(ADDITIONS.map(a=>{
 const b=base[a.base],layout=a.layout||b[4],front=a.shape.nose?Math.max(-a.shape.nose+5,b[0]):b[0];
 return[a.id,[front,Math.min(-6,front+(layout==='tandem'?12.5:layout==='side-by-side'?9:8.5)),layout==='side-by-side'?2.05:Math.min(b[2],(a.shape.width||3)*.52),b[3],layout]];
}))}
