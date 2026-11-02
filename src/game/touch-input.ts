import type {Point} from './expedition';

export type TouchPreferences={mode:'auto'|'on'|'off';stick:'floating'|'fixed'};
export const TOUCH_PREFERENCES_KEY='springfire.touch.options.v1';
export function readTouchPreferences(storage:Pick<Storage,'getItem'>|null):TouchPreferences{
  try{const p=JSON.parse(storage?.getItem(TOUCH_PREFERENCES_KEY)||'{}');return {mode:['auto','on','off'].includes(p?.mode)?p.mode:'auto',stick:p?.stick==='fixed'?'fixed':'floating'};}
  catch{return {mode:'auto',stick:'floating'};}
}
export function unit(v:Point):Point{const n=Math.hypot(v.x,v.y);return Number.isFinite(n)&&n>0?{x:v.x/n,y:v.y/n}:{x:0,y:0};}
export type TouchState={move:Point;attack:boolean;aim?:Point};
export type TouchAction={kind:'attack'|'dodge'|'skill'|'extra'|'ultimate'|'mushroom'|'interact-start'|'interact-end'|'hero';direction?:Point;hero?:0|1|2};
export type AimPreview={kind:'skill'|'extra'|'ultimate';direction:Point};
export class TouchInput{
  moveOwner:number|null=null;attackOwner:number|null=null;
  origin:Point={x:0,y:0};position:Point={x:0,y:0};attackOrigin:Point={x:0,y:0};
  private movement:Point={x:0,y:0};private aiming:Point={x:1,y:0};
  snapshot():TouchState{return {move:{...this.movement},attack:this.attackOwner!==null,aim:this.attackOwner!==null?{...this.aiming}:undefined};}
  startMove(id:number,p:Point,center:Point,layout:TouchPreferences['stick']){if(this.moveOwner!==null||this.attackOwner===id)return false;this.moveOwner=id;this.origin={...(layout==='floating'?p:center)};this.position={...p};this.update(id,p);return true;}
  startAttack(id:number,p:Point,facing:Point){if(this.attackOwner!==null||this.moveOwner===id)return false;this.attackOwner=id;this.attackOrigin={...p};this.aiming=unit(facing);if(!Math.hypot(this.aiming.x,this.aiming.y))this.aiming={x:1,y:0};return true;}
  update(id:number,p:Point){if(id===this.moveOwner){this.position={...p};const v={x:p.x-this.origin.x,y:p.y-this.origin.y};this.movement=Math.hypot(v.x,v.y)>=12?unit(v):{x:0,y:0};return true;}
    if(id===this.attackOwner){const v={x:p.x-this.attackOrigin.x,y:p.y-this.attackOrigin.y};if(Math.hypot(v.x,v.y)>=10)this.aiming=unit(v);return true;}return false;}
  release(id:number){let changed=false;if(id===this.moveOwner){this.moveOwner=null;this.movement={x:0,y:0};changed=true;}if(id===this.attackOwner){this.attackOwner=null;changed=true;}return changed;}
  reset(){this.moveOwner=null;this.attackOwner=null;this.movement={x:0,y:0};}
}
