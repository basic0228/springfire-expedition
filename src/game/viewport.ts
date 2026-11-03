export type VisibleArea={width:number;height:number;offsetLeft:number;offsetTop:number;scale:number};
/** Keep the game's logical width stable even when browser magnification bypasses guards.
 * Derive the rendering ratio from measured widths; width*scale is inaccurate in some WebKit versions.
 */
export function gameViewport(layoutWidth:number,layoutHeight:number,visible:VisibleArea|undefined,compensate:boolean){
 const valid=(n:number|undefined,fallback:number)=>typeof n==='number'&&Number.isFinite(n)&&n>0?n:fallback;
 const width=valid(visible?.width,valid(layoutWidth,1)),height=valid(visible?.height,valid(layoutHeight,1));
 const logicalWidth=compensate?valid(layoutWidth,width):width,renderScale=compensate?width/logicalWidth:1;
 const left=Number.isFinite(visible?.offsetLeft)?visible!.offsetLeft:0,top=Number.isFinite(visible?.offsetTop)?visible!.offsetTop:0;
 return {width:Math.round(logicalWidth),height:Math.max(1,Math.round(height/renderScale)),renderScale,left,top,browserScale:valid(visible?.scale,1)};
}
