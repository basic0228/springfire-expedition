import test from 'node:test';import assert from 'node:assert/strict';import {gameViewport} from '../src/game/viewport';
test('browser magnification keeps the game layout and physically rendered extent stable',()=>{
 for(const scale of [1,1.25,1.65,2,3]){const v=gameViewport(393,720,{width:393/scale,height:720/scale,offsetLeft:23,offsetTop:41,scale},true);assert.equal(v.width,393);assert.equal(v.height,720);assert.ok(Math.abs(v.width*v.renderScale-393/scale)<.001);assert.equal(v.left,23);assert.equal(v.top,41);}
});
test('uses measured visual width despite inconsistent WebKit scale, and follows browser chrome height',()=>{
 const v=gameViewport(393,720,{width:240,height:650/1.65,offsetLeft:0,offsetTop:0,scale:1.65},true);assert.equal(v.width,393);assert.ok(Math.abs(v.width*v.renderScale-240)<.001);assert.ok(Math.abs(v.height*v.renderScale-650/1.65)<.5);
});
test('document surfaces retain browser zoom; inactive viewport values have finite fallbacks',()=>{
 const v=gameViewport(393,720,{width:238,height:436,offsetLeft:0,offsetTop:0,scale:1.65},false);assert.equal(v.width,238);assert.equal(v.height,436);assert.equal(v.renderScale,1);const fallback=gameViewport(393,720,{width:0,height:0,offsetLeft:NaN,offsetTop:NaN,scale:0},true);assert.deepEqual(fallback,{width:393,height:720,renderScale:1,left:0,top:0,browserScale:1});
});
