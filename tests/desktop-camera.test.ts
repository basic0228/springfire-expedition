import test from 'node:test';import assert from 'node:assert/strict';import {desktopCameraFrame} from '../src/game/desktop-camera';
test('desktop camera follows the player and keeps the vertical world span stable on monitors',()=>{
 for(const [width,height] of [[1366,768],[1892,920],[1680,1050]]){const a=desktopCameraFrame(width,height,{x:110,y:430}),b=desktopCameraFrame(width,height,{x:210,y:430});assert.ok(Math.abs(height/a.zoom-420)<.00001);assert.equal(b.centerX-a.centerX,100);assert.equal(a.playerAnchor.x,width/2);assert.equal(a.playerAnchor.y,height*.44);}
});
test('short keyboard windows reserve space below the player for reachable action controls',()=>{const v=desktopCameraFrame(568,320,{x:110,y:430});assert.equal(v.zoom,1.1);assert.equal(v.playerAnchor.y,121.6);});
