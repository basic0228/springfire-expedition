export type AssetId='player-idle'|'player-move'|'player-attack'|'player-dodge'|'player-hurt'|'support-hachiware'|'support-usagi'|'mob-wisp'|'boss-ribbon-wisp'|'icon-heart'|'icon-bond';
export type VisualAsset={id:AssetId;url?:string;format:'svg'|'png';nativeWidth:number;nativeHeight:number;width:number;height:number;originX:number;originY:number;groundOffsetY:number};
/** Only existing files enter the loader. Absent art never causes a network request. */
// Separate files also avoid Phaser 3 SVGFile treating Vite's percent-encoded data URI as base64.
const files=import.meta.glob('/src/assets/second-pass/*.{svg,png}',{eager:true,query:'?url&no-inline',import:'default'}) as Record<string,string>;
const slot=(id:AssetId,native:number,width:number,height:number,groundOffsetY:number,icon=false):VisualAsset=>{
 const svg=files['/src/assets/second-pass/'+id+'.svg'],png=files['/src/assets/second-pass/'+id+'.png'];
 return {id,url:svg||png,format:svg?'svg':'png',nativeWidth:native,nativeHeight:native,width,height,originX:.5,originY:icon?.5:1,groundOffsetY};
};
export const ASSET_MANIFEST:Record<AssetId,VisualAsset>={
 'player-idle':slot('player-idle',128,76,76,27),'player-move':slot('player-move',128,76,76,27),
 'player-attack':slot('player-attack',128,76,76,27),'player-dodge':slot('player-dodge',128,76,76,27),
 'player-hurt':slot('player-hurt',128,76,76,27),
 'support-hachiware':slot('support-hachiware',128,58,58,21),'support-usagi':slot('support-usagi',128,58,58,21),
 'mob-wisp':slot('mob-wisp',96,58,58,25),'boss-ribbon-wisp':slot('boss-ribbon-wisp',256,136,136,52),
 'icon-heart':slot('icon-heart',32,22,22,0,true),'icon-bond':slot('icon-bond',32,22,22,0,true)
};
export const assetUrl=(id:AssetId)=>ASSET_MANIFEST[id].url;

