import type {Page,CDPSession} from 'playwright';
export type Point={x:number;y:number};
export class TouchDriver{
 private points=new Map<number,Point>();private interacting=false;private movementOrigin:Point|undefined;private attackOrigin:Point|undefined;
 constructor(public page:Page,private cdp:CDPSession){}
 async center(selector:string){const b=await this.page.locator(selector).boundingBox();if(!b)throw Error('Missing touch control '+selector);return {x:b.x+b.width/2,y:b.y+b.height/2};}
 private async send(type:'touchStart'|'touchMove'|'touchEnd'|'touchCancel'){await this.cdp.send('Input.dispatchTouchEvent',{type,touchPoints:[...this.points].map(([id,p])=>({id,...p,radiusX:4,radiusY:4,force:1}))});}
 async down(id:number,p:Point){this.points.set(id,p);await this.send('touchStart');}
 async drag(id:number,p:Point){if(!this.points.has(id))throw Error('Unowned test pointer');this.points.set(id,p);await this.send('touchMove');}
 async up(id:number){if(!this.points.has(id))return;const p=this.points.get(id)!;await this.cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[{id,...p,radiusX:4,radiusY:4,force:0}]});this.points.delete(id);if(id===1)this.movementOrigin=undefined;if(id===2){this.attackOrigin=undefined;this.interacting=false;}}
 async releaseAll(){if(this.points.size){this.points.clear();await this.send('touchEnd');}this.movementOrigin=undefined;this.attackOrigin=undefined;this.interacting=false;}
 async cancel(){if(this.points.size){this.points.clear();await this.send('touchCancel');}this.movementOrigin=undefined;this.attackOrigin=undefined;this.interacting=false;}
 async movement(v:Point){const n=Math.hypot(v.x,v.y);if(n<.01){await this.up(1);return;}if(!this.movementOrigin){this.movementOrigin=await this.center('[data-touch=move]');await this.down(1,this.movementOrigin);}await this.drag(1,{x:this.movementOrigin.x+v.x/n*38,y:this.movementOrigin.y+v.y/n*38});}
 async attack(vector:Point){if(!this.attackOrigin){this.attackOrigin=await this.center('[data-touch=attack]');await this.down(2,this.attackOrigin);}const n=Math.hypot(vector.x,vector.y)||1;await this.drag(2,{x:this.attackOrigin.x+vector.x/n*36,y:this.attackOrigin.y+vector.y/n*36});}
 async frame(movement:Point,aim?:Point){
  const moving=Math.hypot(movement.x,movement.y)>0;
  if(!moving)await this.up(1);
  else if(!this.movementOrigin){this.movementOrigin=await this.center('[data-touch=move]');await this.down(1,this.movementOrigin);}
  if(!aim)await this.up(2);
  else if(!this.attackOrigin){this.attackOrigin=await this.center('[data-touch=attack]');await this.down(2,this.attackOrigin);}
  let changed=false;
  const update=(id:number,p:Point)=>{const old=this.points.get(id);if(!old||Math.hypot(old.x-p.x,old.y-p.y)>.1){this.points.set(id,p);changed=true;}};
  if(moving&&this.movementOrigin){const n=Math.hypot(movement.x,movement.y);update(1,{x:this.movementOrigin.x+movement.x/n*38,y:this.movementOrigin.y+movement.y/n*38});}
  if(aim&&this.attackOrigin){const n=Math.hypot(aim.x,aim.y)||1;update(2,{x:this.attackOrigin.x+aim.x/n*36,y:this.attackOrigin.y+aim.y/n*36});}
  if(changed)await this.send('touchMove');
 }
 async tap(selector:string){await this.up(2);const c=await this.center(selector);await this.down(2,c);await this.up(2);}
 async aim(selector:string,vector?:Point,distance=48){await this.up(2);const c=await this.center(selector);await this.down(2,c);if(vector){const n=Math.hypot(vector.x,vector.y)||1;await this.drag(2,{x:c.x+vector.x/n*distance,y:c.y+vector.y/n*distance});}await this.up(2);}
 async interact(on:boolean){if(on){await this.up(1);if(!this.interacting){await this.up(2);const c=await this.center('[data-touch=interact]');await this.down(2,c);this.interacting=true;}}else if(this.interacting)await this.up(2);}
}
