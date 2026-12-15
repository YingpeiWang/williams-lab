// Original fictional landscape. Water bodies stay clear of bases and the departure corridor.
export const WATER_BODIES=[
 {name:'Prairie Lake',x:-3600,z:1400,rx:850,rz:500,depth:38,phase:.2},
 {name:'Highland Lake',x:-5700,z:-7000,rx:900,rz:600,depth:58,phase:1.2},
 {name:'Silver Basin',x:-4200,z:-11300,rx:1000,rz:650,depth:65,phase:2.1},
 {name:'Coastal Lake',x:1300,z:3100,rx:600,rz:400,depth:25,phase:.7},
 {name:'Departure Pond',x:1100,z:-700,rx:260,rz:180,depth:12,phase:1.6},
 {name:'Meadow Pond',x:-1700,z:1700,rx:180,rz:130,depth:9,phase:.6},
 {name:'Pine Pond',x:-4500,z:-1300,rx:170,rz:120,depth:11,phase:2.6},
 {name:'Ridge Pond',x:-5900,z:-3600,rx:230,rz:160,depth:16,phase:.9},
 {name:'Valley Pond',x:-3200,z:-7000,rx:200,rz:140,depth:13,phase:2.3},
 {name:'Southern Pond',x:1300,z:-11200,rx:220,rz:160,depth:12,phase:1.9}
];
export function shorelineRadius(lake,angle){return 1+.085*Math.sin(angle*3+lake.phase)+.045*Math.sin(angle*7-lake.phase)}
export function lakeDistance(lake,x,z){const dx=(x-lake.x)/lake.rx,dz=(z-lake.z)/lake.rz;return Math.hypot(dx,dz)/shorelineRadius(lake,Math.atan2(dz,dx))}
