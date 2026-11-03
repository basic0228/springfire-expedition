import type {Point} from './expedition';

/** Camera framing only: the 960×600 simulation and its collision coordinates stay unchanged. */
export function mobileCameraFrame(width:number,height:number,player:Point){
 const w=Math.max(1,Math.round(width)),h=Math.max(1,Math.round(height));
 const zoom=h<430?1:1.15;
 const anchorY=w>h&&h<430?.56:w<=h&&h<480?.46:.42;
 return {width:w,height:h,zoom,centerX:player.x,centerY:player.y+h/zoom*(.5-anchorY),playerAnchor:{x:w*.5,y:h*anchorY}};
}
