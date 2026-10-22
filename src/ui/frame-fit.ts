/** CSS/display size only. Phaser's logical game remains 960x580. */
export function fitFrame(availableWidth:number,viewportHeight:number,panelTop:number,chromeHeight:number,bottomReserve=22){
 const height=Math.max(1,viewportHeight-panelTop-chromeHeight-bottomReserve);
 const width=Math.max(1,Math.floor(Math.min(availableWidth,height*960/580+2)));
 return {width,arenaWidth:Math.max(1,width-2),arenaHeight:Math.max(1,width-2)*580/960};
}
