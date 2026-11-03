import type {Point} from './expedition';
/** Preserve a readable character size on large monitors without changing world coordinates. */
export function desktopCameraFrame(width:number,height:number,player:Point){
 const w=Math.max(1,Math.round(width)),h=Math.max(1,Math.round(height)),zoom=Math.max(1.1,h/420),anchorY=h<430?.38:.44;
 return {width:w,height:h,zoom,centerX:player.x,centerY:player.y+h/zoom*(.5-anchorY),playerAnchor:{x:w*.5,y:h*anchorY}};
}
