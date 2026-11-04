export type PortraitId='hodam'|'yeoul'|'solgit'|'jaekong'|'courier'|'craftsman'|'villager'|'stone-general'|'bronze-turtle'|'guardian'|'mukwoon'|'party'|'yeoul-solgit'|'guide'|'record';
export type PortraitMatch={id:PortraitId,role:'character'|'group'|'guide'|'record'|'unknown'};
export type PortraitArt={kind:'atlas',frame:number}|{kind:'image',src:string}|{kind:'sheet',src:string,frame:number}|{kind:'group',heroes:number[]};
const props=new URL('../assets/springfire/optimized/springfire-props.webp',import.meta.url).href;
export const PORTRAIT_ART:Record<PortraitId,PortraitArt>={
 hodam:{kind:'atlas',frame:0},yeoul:{kind:'atlas',frame:4},solgit:{kind:'atlas',frame:8},
 jaekong:{kind:'image',src:new URL('../assets/springfire/optimized/springfire-jaekong-portrait-v1.webp',import.meta.url).href},
 courier:{kind:'sheet',src:props,frame:4},
 craftsman:{kind:'image',src:new URL('../assets/springfire/optimized/springfire-craftsman-portrait-v1.webp',import.meta.url).href},
 villager:{kind:'image',src:new URL('../assets/springfire/optimized/springfire-villager-portrait-v1.webp',import.meta.url).href},
 'stone-general':{kind:'atlas',frame:14},
 'bronze-turtle':{kind:'sheet',src:new URL('../assets/springfire/optimized/springfire-river-props.webp',import.meta.url).href,frame:2},
 guardian:{kind:'image',src:new URL('../assets/springfire/optimized/springfire-guardian-fixed.webp',import.meta.url).href},
 mukwoon:{kind:'image',src:new URL('../assets/springfire/optimized/springfire-mukwoon.webp',import.meta.url).href},
 party:{kind:'group',heroes:[0,1,2]},'yeoul-solgit':{kind:'group',heroes:[1,2]},
 guide:{kind:'atlas',frame:15},record:{kind:'sheet',src:props,frame:5}
};
const characters:Record<string,PortraitId>={호담:'hodam',여울:'yeoul',솔깃:'solgit',재콩:'jaekong',연락병:'courier',나루장인:'craftsman',나루주민:'villager',돌장군:'stone-general',문지기돌장군:'stone-general',청동거북:'bronze-turtle',파수꾼:'guardian',금빛가지파수꾼:'guardian',묵운:'mukwoon',묵운의기록:'mukwoon',묵운의첫기록:'mukwoon'};
/** Resolve names before legacy hero hints: a joint speaker must never become one hero. */
export function resolveSpeakerPortrait(speaker:string,hero?:number,portrait?:'mukwoon'):PortraitMatch{
 const name=speaker.replace(/\s+/g,'');
 if(characters[name])return {id:characters[name],role:'character'};
 if(name==='원정대')return {id:'party',role:'group'};
 if(name==='여울·솔깃'||name==='솔깃·여울')return {id:'yeoul-solgit',role:'group'};
 if(['원정안내','원정이야기','쉼터'].includes(name))return {id:'guide',role:'guide'};
 if(['기록','여행자기록'].includes(name))return {id:'record',role:'record'};
 if(portrait==='mukwoon')return {id:'mukwoon',role:'character'};
 if(hero===0||hero===1||hero===2)return {id:(['hodam','yeoul','solgit'] as const)[hero],role:'character'};
 return {id:'guide',role:'unknown'};
}
export function atlasPortraitStyle(atlas:string,frame:number){return {backgroundImage:'url('+atlas+')',backgroundSize:'400% 400%',backgroundPosition:(frame%4)*100/3+'% '+Math.floor(frame/4)*100/3+'%'};}
export function portraitStyle(art:PortraitArt,atlas:string){
 if(art.kind==='atlas')return atlasPortraitStyle(atlas,art.frame);
 if(art.kind==='image')return {backgroundImage:'url('+art.src+')',backgroundSize:'contain',backgroundPosition:'center'};
 if(art.kind==='sheet')return {backgroundImage:'url('+art.src+')',backgroundSize:'400% 200%',backgroundPosition:(art.frame%4)*100/3+'% '+Math.floor(art.frame/4)*100+'%'};
 return {backgroundImage:'none'};
}
