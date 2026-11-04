import Phaser from 'phaser';import {arcPoints} from './arc-geometry';

/** Phaser samples every arc 100 times, including each 2px health-bar corner.
 * Keep the same paths with error-bounded vertices instead of re-triangulating
 * hundreds of redundant points per shape on every WebGL frame. */
export class FieldGraphics extends Phaser.GameObjects.Graphics{
 arc(x:number,y:number,radius:number,start:number,end:number,anticlockwise=false,overshoot=0):this{
  if(overshoot!==0)return super.arc(x,y,radius,start,end,anticlockwise,overshoot);
  // LINE_TO also starts an empty path in both Phaser renderers. It preserves an
  // existing center-to-rim segment, so filled attack sectors keep their area.
  for(const p of arcPoints(x,y,radius,start,end,anticlockwise))this.lineTo(p.x,p.y);
  return this;
 }
}
export const fieldGraphics=(scene:Phaser.Scene)=>scene.add.existing(new FieldGraphics(scene));
