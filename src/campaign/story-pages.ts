import type {StoryLine} from './story';import {controlCopy} from '../game/control-copy';
export type TextPage={text:string,start:number};
export type StoryPage={text?:string,notice?:string,steps?:{title:string,detail:string,index:number}[],anchor:number};
/** Keep sentences/words together where possible; every code point is retained. */
export function splitStoryText(text:string,fits:(text:string)=>boolean):TextPage[]{
 const chars=Array.from(text.trim()),pages:TextPage[]=[];let start=0;
 while(start<chars.length){while(/\s/u.test(chars[start]||'')&&start<chars.length)start++;if(start>=chars.length)break;let low=1,high=chars.length-start,best=0;
  while(low<=high){const mid=Math.floor((low+high)/2);if(fits(chars.slice(start,start+mid).join('').trimEnd())){best=mid;low=mid+1;}else high=mid-1;}
  best=Math.max(1,best);let cut=best;
  if(start+best<chars.length){const prefix=chars.slice(start,start+best).join(''),sentences=[...prefix.matchAll(/[.!?。！？](?:\s|$)/gu)],sentence=sentences.at(-1);const sentenceCut=sentence?Array.from(prefix.slice(0,sentence.index!+sentence[0].length)).length:0;if(sentenceCut>=best*.35)cut=sentenceCut;else{for(let i=best-1;i>=Math.floor(best*.45);i--)if(/\s/u.test(chars[start+i])){cut=i+1;break;}}}
  pages.push({text:chars.slice(start,start+cut).join('').trim(),start});start+=cut;
 }
 return pages.length?pages:[{text:'',start:0}];
}
const limit=(value:string,base:number)=>value.endsWith('%')?parseFloat(value)*base/100:value.endsWith('px')?parseFloat(value):Infinity;
/** Measure with the actual scoped fonts/grid, independent of the current page's shorter height. */
export function paginateStoryLine(line:StoryLine,touch:boolean,area:HTMLElement,box:HTMLElement,puzzle=false):StoryPage[]{
 const full=controlCopy(line.text,touch);if(puzzle)return [{text:full,anchor:0}];
 const css=getComputedStyle(area),boxCss=getComputedStyle(box),padY=parseFloat(css.paddingTop)+parseFloat(css.paddingBottom),padX=parseFloat(css.paddingLeft)+parseFloat(css.paddingRight);
 const width=Math.max(40,area.clientWidth-padX),parentLimit=limit(boxCss.maxHeight,box.parentElement?.clientHeight||innerHeight),chrome=box.clientHeight-area.clientHeight+parseFloat(boxCss.borderTopWidth)+parseFloat(boxCss.borderBottomWidth);
 const height=Math.max(24,Math.min(limit(css.maxHeight,innerHeight),parentLimit-chrome)-padY-4);
 const scopes=[...box.attributes].filter(a=>a.name.startsWith('data-v-')).map(a=>a.name);
 const el=<T extends keyof HTMLElementTagNameMap>(tag:T,className='')=>{const node=document.createElement(tag);node.className=className;for(const attr of scopes)node.setAttribute(attr,'');return node;};
 const measure=el('div');Object.assign(measure.style,{position:'fixed',left:'0',top:'0',width:width+'px',visibility:'hidden',pointerEvents:'none',zIndex:'-1'});measure.setAttribute('aria-hidden','true');box.append(measure);
 const textFits=(value:string,notice=false)=>{measure.replaceChildren();const p=el('p',notice?'mission-notice':'story-line'+(line.kind==='mission'?' instruction-copy':''));Object.assign(p.style,{minHeight:'0',maxHeight:'none',margin:'0',overflow:'visible'});p.textContent=value;measure.append(p);return p.offsetHeight<=height-(notice?8:0);};
 const stepsFit=(steps:{title:string,detail:string,index:number}[])=>{measure.replaceChildren();const ol=el('ol','mission-steps');ol.style.setProperty('--mission-cols',String(steps.length));for(const step of steps){const li=el('li'),title=el('strong'),detail=el('span');title.textContent=step.title;detail.textContent=step.detail;li.append(title,detail);ol.append(li);}measure.append(ol);return ol.offsetHeight<=height;};
 try{if(!line.mission)return splitStoryText(full,value=>textFits(value)).map(page=>({...page,anchor:page.start}));
  const result:StoryPage[]=[];if(line.mission.notice)for(const page of splitStoryText(controlCopy(line.mission.notice,touch),value=>textFits(value,true)))result.push({notice:page.text,anchor:-1000000+page.start});
  const steps=line.mission.steps.map((step,index)=>({...step,detail:controlCopy(step.detail,touch),index}));let index=0;
  while(index<steps.length){let count=Math.min(3,steps.length-index);while(count>0&&!stepsFit(steps.slice(index,index+count)))count--;if(count){result.push({steps:steps.slice(index,index+count),anchor:index*1000000});index+=count;}else{const step=steps[index];for(const page of splitStoryText(step.detail,value=>stepsFit([{...step,detail:value}])))result.push({steps:[{...step,detail:page.text}],anchor:index*1000000+page.start});index++;}}
  return result.length?result:[{text:full,anchor:0}];
 }finally{measure.remove();}
}
