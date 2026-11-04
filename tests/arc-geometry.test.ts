import test from 'node:test';import assert from 'node:assert/strict';import {arcPoints,ARC_ERROR} from '../src/game/arc-geometry';
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≈ '+b);
test('rendered circles retain their center, radius and a sub-pixel chord error',()=>{
 for(const r of [2,8,24,38,45,80,128,300]){const points=arcPoints(120,230,r,0,Math.PI*2);close(points[0].x,120+r);close(points[0].y,230);close(points.at(-1)!.x,120+r);close(points.at(-1)!.y,230);
  for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];close(Math.hypot(a.x-120,a.y-230),r);const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};assert.ok(r-Math.hypot(mid.x-120,mid.y-230)<=ARC_ERROR+1e-8);}
 }
});
test('rounded health corners and attack arcs retain exact endpoints and winding',()=>{
 for(const [start,end,back]of [[-Math.PI/2,0,false],[0,Math.PI/2,false],[Math.PI,Math.PI/2,true],[.7,-.7,false],[-.7,.7,true]]as const){const r=24,p=arcPoints(100,200,r,start,end,back);close(p[0].x,100+Math.cos(start)*r);close(p[0].y,200+Math.sin(start)*r);close(p.at(-1)!.x,100+Math.cos(end)*r);close(p.at(-1)!.y,200+Math.sin(end)*r);const a=p[0],b=p[1],cross=(a.x-100)*(b.y-200)-(a.y-200)*(b.x-100);assert.ok(back?cross<0:cross>0);}
 assert.ok(arcPoints(0,0,2,-Math.PI/2,0).length<=5,'Tiny health-bar corners use only the necessary vertices');
});
test('zero-length and full-revolution arcs remain finite and preserve the renderer sweep rules',()=>{
 for(const radius of [0,2,300])for(const [start,end,back]of [[0,0,false],[0,Math.PI*4,false],[0,-Math.PI*4,true]]as const){const points=arcPoints(10,20,radius,start,end,back);assert.ok(points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));close(points[0].x,10+radius);close(points.at(-1)!.x,10+radius);close(points.at(-1)!.y,20);}
});
