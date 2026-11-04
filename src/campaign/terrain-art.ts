// Presentation only. This painter never changes movement data or game randomness.
export const PRACTICE_AREA={x:310,y:470,radius:80} as const;
export const SHORE_MARGIN=18;
export type WaterTheme='pond'|'river';
const WATER_COLORS={pond:['#649d90','#397f83','#5a9d91'],river:['#5b9c8d','#2b7b80','#438a83']} as const;
export function paintWater(ctx:CanvasRenderingContext2D,w:number,h:number,seed:number,theme:WaterTheme='pond',artwork?:HTMLImageElement){
 const m=SHORE_MARGIN,W=w+2*m,H=h+2*m;let state=seed>>>0||1;
 const rnd=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296;};
 ctx.clearRect(0,0,W,H);ctx.save();
 // Wet core follows the exact rectangular collision footprint. Soft banks sit outside it.
 ctx.beginPath();ctx.rect(m,m,w,h);ctx.clip();
 const colors=WATER_COLORS[theme],water=ctx.createLinearGradient(m,m,m+w*.55,m+h);water.addColorStop(0,colors[0]);water.addColorStop(.45,colors[1]);water.addColorStop(1,colors[2]);ctx.fillStyle=water;ctx.fillRect(m,m,w,h);
 // Reuse inspected water-only patches from the already loaded scenery. The small
 // pond uses one patch so reflected petals do not become a repeating motif.
 if(artwork){
  const sample=theme==='river'?{x:.23,y:.42,w:.17,h:.06}:{x:.57,y:.315,w:.10,h:.045};
  const sx=artwork.width*sample.x,sy=artwork.height*sample.y,sw=artwork.width*sample.w,sh=artwork.height*sample.h;
  const tw=sample.w*960,th=sample.h*(theme==='river'?700:600);ctx.save();ctx.globalAlpha=theme==='river'?.92:.76;
  if(theme==='pond')ctx.drawImage(artwork,sx,sy,sw,sh,m,m,w,h);
  else for(let row=0;row*th<h;row++)for(let col=0;col*tw<w;col++){const flipX=col%2===1,flipY=row%2===1;ctx.save();ctx.translate(m+col*tw+(flipX?tw:0),m+row*th+(flipY?th:0));ctx.scale(flipX?-1:1,flipY?-1:1);ctx.drawImage(artwork,sx,sy,sw,sh,0,0,tw,th);ctx.restore();}ctx.restore();
 }
 for(let i=0;i<130;i++){const x=m+rnd()*w,y=m+rnd()*h;ctx.fillStyle=i%3===0?'rgba(209,214,170,.05)':'rgba(18,79,96,.045)';ctx.beginPath();ctx.ellipse(x,y,3+rnd()*17,1+rnd()*5,rnd()*.6,0,Math.PI*2);ctx.fill();}
 for(let i=0;i<9;i++){const x=m+8+rnd()*(w-36),y=m+10+rnd()*(h-20),len=12+rnd()*24;ctx.strokeStyle=i%2?'rgba(231,230,188,.18)':'rgba(166,198,181,.28)';ctx.lineWidth=.8+rnd();ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+len*.45,y-3,x+len,y);ctx.stroke();}
 ctx.restore();
 ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
 const bank=['#a98f5e','#81784e','#6f804d','#baa16b','#657347'];
 const perimeter=2*(w+h),point=(t:number)=>t<w?{x:m+t,y:m,nx:0,ny:-1}:t<w+h?{x:m+w,y:m+t-w,nx:1,ny:0}:t<2*w+h?{x:m+2*w+h-t,y:m+h,nx:0,ny:1}:{x:m,y:m+perimeter-t,nx:-1,ny:0};
 for(let t=0;t<perimeter;t+=4){const p=point(t),d=1+rnd()*5;ctx.globalAlpha=.55+rnd()*.3;ctx.fillStyle=bank[Math.floor(rnd()*bank.length)];ctx.beginPath();ctx.ellipse(p.x+p.nx*d,p.y+p.ny*d,5+rnd()*6,3+rnd()*5,rnd()*Math.PI,0,Math.PI*2);ctx.fill();}
 ctx.globalAlpha=1;
 for(let i=0;i<22;i++){const p=point(rnd()*perimeter),d=1+rnd()*5,x=p.x+p.nx*d,y=p.y+p.ny*d,rx=4+rnd()*5,ry=2.5+rnd()*3;ctx.fillStyle='rgba(63,72,48,.2)';ctx.beginPath();ctx.ellipse(x+1,y+2,rx+1,ry+1,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=['#92937c','#b7b49a','#7c8771'][i%3];ctx.beginPath();ctx.ellipse(x,y,rx,ry,-.3,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(230,219,172,.55)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x-rx*.5,y-ry*.45);ctx.lineTo(x+rx*.4,y-ry*.65);ctx.stroke();}
 for(let i=0;i<18;i++){const p=point(rnd()*perimeter),d=7+rnd()*4,x=p.x+p.nx*d,y=p.y+p.ny*d;ctx.strokeStyle=i%2?'rgba(97,116,65,.85)':'rgba(132,143,78,.9)';ctx.lineWidth=1.1;for(let j=-1;j<=1;j++){ctx.beginPath();ctx.moveTo(x,y+3);ctx.quadraticCurveTo(x+j*3,y-2,x+j*4,y-5-rnd()*7);ctx.stroke();}}ctx.restore();
}
