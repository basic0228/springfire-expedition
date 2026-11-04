import type Phaser from 'phaser';import type {Effect,Enemy,Arrow} from './expedition';import {fieldGraphics} from './field-graphics';
import {effectDuration,feedbackLabel,visibleFeedback,FEEDBACK_LIMITS,HERO_FEEDBACK_COLORS} from './combat-feedback';
type Slot={id:number,text:Phaser.GameObjects.Text,effect?:Effect};
export class CombatFeedbackView{
 private graphics:Phaser.GameObjects.Graphics;private slots:Slot[];private updates=0;
 constructor(scene:Phaser.Scene){this.graphics=fieldGraphics(scene).setDepth(24);this.slots=Array.from({length:FEEDBACK_LIMITS.labels},()=>({id:-1,text:scene.add.text(0,0,'',{fontFamily:'sans-serif',fontSize:'13px',fontStyle:'bold',stroke:'#142f29',strokeThickness:3}).setOrigin(.5).setDepth(25).setVisible(false)}));}
 clear(){for(const s of this.slots){s.id=-1;s.effect=undefined;s.text.setVisible(false);}this.graphics.clear();}
 private star(x:number,y:number,r:number,color:number,alpha:number){const g=this.graphics;g.lineStyle(2,color,alpha);g.lineBetween(x-r,y,x+r,y);g.lineBetween(x,y-r,x,y+r);g.lineStyle(1,0xfff8db,alpha);g.lineBetween(x-r*.45,y-r*.45,x+r*.45,y+r*.45);g.lineBetween(x-r*.45,y+r*.45,x+r*.45,y-r*.45);}
 paint(effects:Effect[],enemies:Enemy[],arrows:Arrow[],reduced:boolean,bounds?:{left:number,right:number,top:number,bottom:number}){const g=this.graphics;g.clear();const placed:{x:number,y:number,w:number,h:number}[]=[];const chosen=visibleFeedback(effects),ids=new Set(chosen.map(e=>e.id));for(const s of this.slots)if(!ids.has(s.id)){s.id=-1;s.effect=undefined;s.text.setVisible(false);}
  for(const e of chosen){const label=feedbackLabel(e)!;let slot=this.slots.find(s=>s.id===e.id);if(!slot){slot=this.slots.find(s=>s.id===-1)!;slot.id=e.id;slot.text.setText(label.text).setColor('#'+label.color.toString(16).padStart(6,'0')).setVisible(true);this.updates++;}slot.effect=e;const life=Math.min(1,e.time/effectDuration(e.kind,e.text)),rise=reduced?0:(1-life)*16,offset=e.kind==='hit'?(e.targetRadius||0)>=30?112:58:68;const half=slot.text.width/2,x=bounds?Math.max(bounds.left+half,Math.min(bounds.right-half,e.x)):e.x;let y=bounds?Math.max(bounds.top,Math.min(bounds.bottom,e.y-offset-rise)):e.y-offset-rise;for(let n=0;n<12;n++){const overlap=placed.find(r=>Math.abs(r.x-x)<(r.w+slot.text.width)/2+6&&Math.abs(r.y-y)<(r.h+slot.text.height)/2+4);if(!overlap)break;const above=overlap.y-(overlap.h+slot.text.height)/2-6;y=bounds&&above<bounds.top?overlap.y+(overlap.h+slot.text.height)/2+6:above;}placed.push({x,y,w:slot.text.width,h:slot.text.height});slot.text.setPosition(x,y).setAlpha(Math.min(1,life*2.5));
  }
  for(const e of effects){const life=Math.min(1,e.time/effectDuration(e.kind,e.text)),p=reduced?.6:1-life,color=HERO_FEEDBACK_COLORS[e.hero??0];
   if(e.kind==='hit'){if(e.blocked){g.lineStyle(2,0xd7d8cf,life).strokeRoundedRect(e.x-11,e.y-16,22,28,7);g.lineBetween(e.x-7,e.y+8,e.x+7,e.y-8);}else if((e.damage||0)>0){this.star(e.x,e.y-14,10+p*8,e.skill?color:0xfff0bc,life);if(e.skill)g.lineStyle(2,color,life*.7).strokeCircle(e.x,e.y-14,14+p*12);}continue;}
   if(e.kind==='shield'){g.lineStyle(3,0x84e2e1,life*.8).strokeEllipse(e.x,e.y-12,78+p*14,90+p*14);for(const side of [-1,1])g.fillStyle(0xe5ffff,life*.7).fillCircle(e.x+side*(30+p*10),e.y-16,3);}
   if(e.kind==='slash'&&e.text){const r=e.text==='산마루 함성'?128:e.text==='물결 밀기'?96:e.text==='봄볕 돌진'?90:96;g.lineStyle(3,color,life*.8).beginPath().arc(e.x,e.y,r,e.angle-.65,e.angle+.65).strokePath();g.lineStyle(1,0xfff7cf,life*.7).beginPath().arc(e.x,e.y,r-9,e.angle-.5,e.angle+.5).strokePath();}
   if(e.kind==='arrow'&&e.text){if(e.text.startsWith('별비 ')){g.lineStyle(2,color,life*.65).strokeCircle(e.x,e.y,20+p*62);for(let n=0;n<4;n++){const a=n*Math.PI/2;this.star(e.x+Math.cos(a)*(18+p*25),e.y+Math.sin(a)*(18+p*25),5,color,life);}}else this.star(e.x+Math.cos(e.angle)*22,e.y+Math.sin(e.angle)*22-12,10,color,life);}
  }
  for(const e of enemies)if(e.mark>0)this.star(e.x+e.r+9,e.y-28,7,0xe2c4ff,.95);
  for(const a of arrows)if(a.skill){g.lineStyle(2,0xe2c4ff,.75).lineBetween(a.x-a.dx*28,a.y-a.dy*28,a.x,a.y);this.star(a.x,a.y,4,0xfff3c4,.85);}
 }
 snapshot(){return {poolSize:this.slots.length,textUpdates:this.updates,labels:this.slots.filter(s=>s.id!==-1).map(s=>({id:s.id,text:s.text.text,x:s.text.x,y:s.text.y,hero:s.effect?.hero,skill:s.effect?.skill,damage:s.effect?.damage,blocked:s.effect?.blocked}))};}
}
