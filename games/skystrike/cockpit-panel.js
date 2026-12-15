// Original cockpit artwork drawn from primitives; no photograph is used as a texture.
// Instruments use live game state. Coordinates scale together to preserve the panel layout.
export function createCockpitPanel(canvas){
 const ctx=canvas.getContext('2d'),back=document.createElement('canvas'),bg=back.getContext('2d');let width=0,height=0,last=-Infinity,layout;
 const ink='#b9c6c5',green='#a8f5b0';
 function rect(c,x,y,w,h,fill,stroke){c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.strokeRect(x,y,w,h)}}
 function label(c,t,x,y,size=10,color=ink,align='left'){c.font=`${size}px monospace`;c.fillStyle=color;c.textAlign=align;c.fillText(t,x,y)}
 function line(c,points,color,width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 function bolt(c,x,y,r=3){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle='#727b7d';c.fill();c.strokeStyle='#11181d';c.stroke();line(c,[[x-r*.5,y+r*.3],[x+r*.5,y-r*.3]],'#1e282c')}
 function poly(c,points,fill,stroke='#11181c',weight=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();c.lineWidth=weight;c.strokeStyle=stroke;c.stroke()}
 function bezel(x,y,w,h,title){rect(bg,x-12,y-19,w+24,h+35,'#0d1419','#798285');rect(bg,x-5,y-5,w+10,h+10,'#3b4447','#121b20');rect(bg,x,y,w,h,'#061514');label(bg,title,x+3,y-8,8);for(let i=0;i<5;i++){const xx=x+(i+.5)*w/5;rect(bg,xx-4,y+h+10,8,7,'#afb6b3','#101719');rect(bg,xx-4,y-16,8,5,'#677273')}for(let i=0;i<5;i++){const yy=y+(i+.5)*h/5;rect(bg,x-11,yy-3,5,6,'#a5aeac');rect(bg,x+w+6,yy-3,5,6,'#a5aeac')}for(const xx of [x-8,x+w+8])for(const yy of [y-15,y+h+28])bolt(bg,xx,yy,2)}
 function dial(c,x,y,r,value,title,max=100){c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle='#0b1113';c.fill();c.strokeStyle='#a0a69e';c.lineWidth=2;c.stroke();for(let i=0;i<13;i++){const a=-Math.PI*.75+i*Math.PI*1.5/12;line(c,[[Math.sin(a)*r*.75,-Math.cos(a)*r*.75],[Math.sin(a)*r*.9,-Math.cos(a)*r*.9]],'#b8c2b5',1)}const a=-Math.PI*.75+Math.max(0,Math.min(1,value/max))*Math.PI*1.5;line(c,[[0,0],[Math.sin(a)*r*.7,-Math.cos(a)*r*.7]],'#f3eee0',2);bolt(c,0,0,2);label(c,title,0,r*.48,7,ink,'center');c.restore()}
 function staticPanel(w,h){back.width=w;back.height=h;const scale=Math.min(w/1100,h/700),ox=w/2-550*scale,oy=h-700*scale;layout={scale,ox,oy};bg.setTransform(scale,0,0,scale,ox,oy);bg.clearRect(-ox/scale,-oy/scale,w/scale,h/scale);
  // The enclosure widens to fill landscape displays; the instruments keep their proportions.
  const left=-ox/scale,right=(w-ox)/scale,top=-oy/scale;
  poly(bg,[[left,700],[left,580],[170,510],[300,438],[800,438],[930,510],[right,580],[right,700]],'#313b3d','#0b1215',6);
  poly(bg,[[240,700],[269,464],[303,426],[797,426],[831,464],[860,700]],'#455051','#11191c',7);
  poly(bg,[[280,443],[303,416],[797,416],[820,443]],'#141d22','#5b6568',3);
  // Three multifunction displays, a central keypad and standby gauges.
  bezel(310,478,145,124,'FLIGHT / ATTITUDE');bezel(645,478,145,124,'TACTICAL / RADAR');bezel(480,559,140,118,'MOVING MAP');
  rect(bg,477,445,146,91,'#232e33','#8b9696');for(let r=0;r<4;r++)for(let col=0;col<7;col++){rect(bg,484+col*19,451+r*16,14,12,col>4?'#404e61':'#87938e','#18242a');label(bg,String((r*7+col)%10),491+col*19,460+r*16,7,'#edf5dc','center')}
  rect(bg,484,519,132,12,'#07151b','#131a1e');label(bg,'UFC  COM1   NAV   IFF',489,528,7,'#97cbb3');
  for(const side of [-1,1]){const x=side<0?160:850;
   poly(bg,[[x,700],[x+13,517],[x+82,490],[x+95,700]],'#78847e','#1c272a',3);
   for(let r=0;r<7;r++){rect(bg,x+21,530+r*22,60,19,r%2?'#303b3d':'#495657');label(bg,['POWER','LIGHTS','COMMS','ENGINE','FUEL','ECS','ARM'][r],x+24,536+r*22,5,'#d2d8c8');for(let col=0;col<4;col++){const xx=x+29+col*13,yy=544+r*22;rect(bg,xx-3,yy-3,6,6,'#131e22');line(bg,[[xx,yy],[xx+(r%2?2:-2),yy-5]],'#d2d8d4',2)}}
   for(let r=0;r<4;r++)bolt(bg,x+17,550+r*39,3);
  }
  for(const x of [280,820])for(const y of [458,615,671])bolt(bg,x,y,4);
  // Olive seat bolsters and center stick, visible at the bottom of the pilot's view.
  poly(bg,[[310,700],[320,641],[360,627],[431,681],[443,700]],'#697363','#333e35',4);
  poly(bg,[[790,700],[780,641],[740,627],[669,681],[657,700]],'#697363','#333e35',4);
  rect(bg,533,665,34,35,'#172025','#63716f');rect(bg,537,647,26,25,'#273438','#8b9991');
  for(let i=0;i<8;i++)rect(bg,510+i*10,689,10,9,i%2?'#181b16':'#cfbf60');
  label(bg,'EJECTION',550,685,6,'#d2c693','center');
  // Canopy bow and side rails: layered metal and rubber seals with visible fasteners.
  function arch(color,lw,offset=0){bg.beginPath();bg.moveTo(left+9,540);bg.bezierCurveTo(left+24,top+70,390,top+9+offset,550,top+9+offset);bg.bezierCurveTo(710,top+9+offset,right-24,top+70,right-9,540);bg.strokeStyle=color;bg.lineWidth=lw;bg.stroke()}
  arch('#0c141b',27);arch('#697579',17);arch('#27363e',11);arch('#a4b0ad',2,-5);
  for(const side of [-1,1])for(let i=1;i<8;i++){const t=i/10,u=1-t;const x=u*u*u*(left+9)+3*u*u*t*(left+24)+3*u*t*t*390+t*t*t*550,y=u*u*u*540+3*u*u*t*(top+70)+3*u*t*t*(top+9)+t*t*t*(top+9);bolt(bg,side<0?x:1100-x,y,3)}
  for(const side of [-1,1]){const x=side<0?left+85:right-85;poly(bg,[[x-25,top+94],[x-13,top+49],[x+28,top+32],[x+33,top+75]],'#101b2e','#56646b',4)}
 }
 function screen(c,x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();rect(c,x,y,w,h,'#071513');c.translate(x,y)}
 function update(s){if(s.time-last<.08&&width===s.width&&height===s.height)return;last=s.time;const dpr=Math.min(s.dpr||1,1.5);if(width!==s.width||height!==s.height){width=s.width;height=s.height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);staticPanel(canvas.width,canvas.height)}
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(back,0,0);const {scale,ox,oy}=layout;ctx.setTransform(scale,0,0,scale,ox,oy);
  // Left display: attitude, speed and altitude, all live.
  screen(ctx,310,478,145,124);ctx.save();ctx.translate(72,54);ctx.rotate(-s.roll);ctx.translate(0,s.pitch*50);rect(ctx,-150,-150,300,150,'#385d77');rect(ctx,-150,0,300,150,'#705c41');line(ctx,[[-150,0],[150,0]],'#dfdbc0',2);for(let i=-3;i<=3;i++)line(ctx,[[-18,i*15],[18,i*15]],'#dcebd6');ctx.restore();line(ctx,[[43,54],[62,54],[72,59],[82,54],[101,54]],'#ffdd8c',2);rect(ctx,0,102,145,22,'#0b1917');label(ctx,`${Math.round(s.speed*3.6)} KM/H`,4,114,9,green);label(ctx,`${Math.round(s.altitude)} M`,141,114,9,green,'right');ctx.restore();
  // Right display: actual relative contacts; the rings indicate range, not decoration.
  screen(ctx,645,478,145,124);ctx.save();ctx.translate(72,62);ctx.strokeStyle='#4d7965';ctx.lineWidth=.7;for(const r of [20,39,57]){ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke()}line(ctx,[[-60,0],[60,0]],'#3b6653');line(ctx,[[0,-57],[0,57]],'#3b6653');for(const t of s.contacts||[]){const dx=t.x-s.x,dz=t.z-s.z,rx=(dx*Math.cos(s.yaw)-dz*Math.sin(s.yaw))/80,rz=(dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw))/80;if(Math.hypot(rx,rz)<56)rect(ctx,rx-2,rz-2,4,4,t.friend?'#63dce7':'#ffd67c')}poly(ctx,[[-3,4],[0,-4],[3,4]],green,green,1);ctx.restore();label(ctx,'RANGE 4.5 KM',5,11,8,green);label(ctx,s.missile,5,118,8,green);ctx.restore();
  // Center display: live local terrain map, with contact and aircraft markers.
  screen(ctx,480,559,140,118);for(let row=0;row<24;row++)for(let col=0;col<28;col++){const x=s.x+(col-14)*115,z=s.z+(row-12)*115,h=s.heightAt(x,z);rect(ctx,col*5,row*5,5,5,(s.waterAt?.(x,z)!=null||h<0)?'#254e65':h>850?'#7a7962':h>350?'#65754d':'#39583f')}
  for(const t of s.contacts||[]){const x=70+(t.x-s.x)/23,z=60+(t.z-s.z)/23;if(x>0&&x<140&&z>0&&z<118)rect(ctx,x-1.5,z-1.5,3,3,t.friend?'#6ae1e1':'#ffcb72')}
  ctx.save();ctx.translate(70,60);ctx.rotate(-s.yaw);poly(ctx,[[0,-7],[-4,5],[0,3],[4,5]],'#e5ffe7','#14372d',1);ctx.restore();label(ctx,'NAV / TERRAIN',4,10,8,'#d9f2b0');label(ctx,`${Math.round(((-s.yaw*180/Math.PI)%360+360)%360)}°`,135,112,9,'#e1f6be','right');ctx.restore();
  dial(ctx,331,636,18,s.fuel,'FUEL',s.capacity);dial(ctx,389,636,18,s.speed,'SPD',s.maxSpeed);dial(ctx,706,636,18,s.hull,'HULL',100);dial(ctx,764,636,18,s.altitude,'ALT',24000);
  // An animated grip gives pitch/roll inputs a visible physical response.
  ctx.save();ctx.translate(550+(s.controls?.roll||0)*5,651+(s.controls?.pitch||0)*4);ctx.rotate(-(s.controls?.roll||0)*.1);poly(ctx,[[-14,10],[-13,-17],[-20,-28],[-16,-45],[10,-47],[17,-35],[12,-16],[13,10]],'#232d31','#87918e',2);rect(ctx,-9,-42,12,9,'#57615e');rect(ctx,9,-31,6,7,'#a74735');for(let i=0;i<3;i++)line(ctx,[[-8,-15+i*7],[9,-15+i*7]],'#0c1417',2);ctx.restore();
 }
 return {update,resize(){width=0;last=-Infinity}};
}
