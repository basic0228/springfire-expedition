import Phaser from 'phaser';import {Field} from '../game/field';import {type Point} from '../game/expedition';import {ChapterWorld} from './world';import {type StageId} from './stages';import {type Resume} from './progress';
export const FOREST=new URL('../assets/springfire/springfire-forest.png',import.meta.url).href;
export const TRAIL=new URL('../assets/springfire/springfire-trail.png',import.meta.url).href;
export const PROPS=new URL('../assets/springfire/springfire-props.png',import.meta.url).href;
export class ChapterField extends Field{
 model=new ChapterWorld('P-01');terrain!:Phaser.GameObjects.Graphics;marks=new Map<string,{sprite:Phaser.GameObjects.Sprite,label:Phaser.GameObjects.Text}>();decor:Phaser.GameObjects.Sprite[]=[];miniText!:Phaser.GameObjects.Text;
 preload(){super.preload();this.load.image('forest',FOREST);this.load.image('trail',TRAIL);this.load.image('props-raw',PROPS);}
 create(){super.create();const raw=this.textures.get('props-raw').getSourceImage() as HTMLImageElement;this.textures.addSpriteSheet('props',raw,{frameWidth:Math.floor(raw.width/4),frameHeight:Math.floor(raw.height/2)});this.terrain=this.add.graphics().setDepth(2);this.buildMap();}
 select(stage:StageId,resume:Resume|null,shout:boolean){this.pause(true);for(const s of this.actors.values())s.destroy();for(const s of this.labels.values())s.destroy();this.actors.clear();this.labels.clear();this.model=new ChapterWorld(stage,resume,shout);this.model.onSound=k=>this.soundNote(k);this.lastUI=-1;this.buildMap();}
 buildMap(){if(!this.terrain)return;this.terrain.clear();for(const {sprite,label} of this.marks.values()){sprite.destroy();label.destroy();}this.marks.clear();this.decor.forEach(s=>s.destroy());this.decor=[];
 const c=this.model.config;this.art.setTexture(c.background==='gate'?'field':c.background);
 for(const r of [...c.solids,...c.hazards]){const color=r.kind==='water'?0x5f9b9f:r.kind==='pit'?0x453b39:0x7d8061;this.terrain.fillStyle(color,r.kind==='water'?.8:.55).fillRoundedRect(r.x,r.y,r.w,r.h,12);this.terrain.lineStyle(2,0x4b634d,.8).strokeRoundedRect(r.x,r.y,r.w,r.h,12);
 if(['rock','tree'].includes(r.kind)){this.decor.push(this.add.sprite(r.x+r.w/2,r.y+r.h/2-13,'props',r.kind==='tree'?0:1).setDisplaySize(r.w+30,r.h+45).setDepth(3));}
 if(r.kind==='water'){this.terrain.lineStyle(2,0xd8e2c7,.5);for(let y=r.y+10;y<r.y+r.h;y+=15)this.terrain.lineBetween(r.x+12,y,r.x+r.w-12,y);}
 if(r.kind==='pit'){this.terrain.lineStyle(2,0xd6b98a,.65);for(let x=r.x+5;x<r.x+r.w;x+=18)this.terrain.lineBetween(x,r.y,x+10,r.y+r.h);}}
 if(c.id==='1-1')this.decor.push(this.add.sprite(400,416,'props',6).setDisplaySize(115,62).setDepth(3));
 for(const l of c.landmarks){const frame=l.kind==='courier'?4:l.kind==='mural'?5:l.kind==='exit'||l.id==='gate'?7:l.kind==='ember'?3:2;
 const sprite=this.add.sprite(l.x,l.y-12,'props',frame).setDisplaySize(l.kind==='courier'?75:78,l.kind==='courier'?75:78).setDepth(3.5);
 const label=this.add.text(l.x,l.y+30,l.label,{fontFamily:'sans-serif',fontSize:'11px',color:'#fff7da',stroke:'#453827',strokeThickness:4}).setOrigin(.5).setDepth(15);this.marks.set(l.id,{sprite,label});}
 this.miniText?.destroy();if(c.id==='P-01')this.miniText=this.add.text(310,510,'Space · 회피 표식',{fontSize:'11px',fontFamily:'sans-serif',color:'#456353',backgroundColor:'#fff4d3cc'}).setOrigin(.5).setDepth(5);
 }
 paint(move:Point){super.paint(move);if(!this.terrain)return;const m=this.model;this.lantern.setVisible(m.stageId==='1-2');this.art.setTexture(m.config.background==='gate'?'field':m.config.background);
 for(const l of m.config.landmarks){const a=this.marks.get(l.id);if(!a)continue;const done=m.flags.has(l.id);const show=l.id!=='purify'||['purify','ending'].includes(m.phase);a.sprite.setVisible(show);a.label.setVisible(show).setText((done?'✓ ':'')+l.label+(m.available(l)?' · E':'')).setAlpha(done?.65:1);
 if(['lamp','beacon'].includes(l.kind))a.sprite.setFrame(done?3:2);if(l.kind==='courier')a.sprite.setAlpha(done?.45:1);
 if(l.kind==='purify'){a.sprite.setTexture('atlas',14).setDisplaySize(140,140).setTint(0xffe1a1);a.label.setY(l.y+55);}
 if(m.available(l)&&Math.hypot(m.x-l.x,m.y-l.y)<90){this.g.lineStyle(2,0xffe28a,.9).strokeCircle(l.x,l.y,38);}}
 if(m.stageId==='P-01'){this.g.lineStyle(2,m.optionalDodge?0x5b9b71:0xe7be63,.8).strokeCircle(310,470,42);}
 if(m.channel){const l=m.config.landmarks.find(x=>x.id===m.channel!.id)!;this.g.lineStyle(5,0xffda67).beginPath();this.g.arc(l.x,l.y,45,-Math.PI/2,-Math.PI/2+Math.PI*2*m.channel.time/m.channel.total);this.g.strokePath();}
 }
}
