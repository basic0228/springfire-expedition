import {GameAudio} from './audio';import {CombatFeedbackView} from './combat-feedback-view';
import Phaser from 'phaser';import {fieldGraphics} from './field-graphics';import {packSprites} from './art';
import {Expedition,type Point,type Enemy} from './expedition';
import {unit,type TouchState,type AimPreview} from './touch-input';
import {mobileCameraFrame} from './mobile-camera';import {desktopCameraFrame} from './desktop-camera';
export const BG=new URL('../assets/springfire/optimized/springfire-background.webp',import.meta.url).href;
export const ATLAS=new URL('../assets/springfire/optimized/springfire-atlas.webp',import.meta.url).href;
export class Field extends Phaser.Scene{
 model=new Expedition();aimMode:'facing'|'pointer'|'touch'='facing';focusSuspended=false;paused=true;muted=true;reduced=false;ready=false;started=false;
 touchEpoch=0;private touchInputData:TouchState={move:{x:0,y:0},attack:false};private touchAimPreview:AimPreview|undefined;
 activeItem:1|2|3=1;fuelChannel:{channel:object,slot:2|3}|undefined;pointerItem:2|3|undefined;pendingAttack=0;pendingSkill=0;pendingSkillHero=0;releaseFace:Point|undefined;releaseAt=0;
 atlasUrl=ATLAS;onSnapshot:(s:any)=>void=()=>{};onReady:()=>void=()=>{};held=new Set<string>();blocked=new Set<string>();aimPoint:Point|undefined;
 art!:Phaser.GameObjects.Image;backdrop:{image:Phaser.GameObjects.Image,dx:number,dy:number}[]=[];private backdropKey='';player!:Phaser.GameObjects.Sprite;lantern!:Phaser.GameObjects.Sprite;g!:Phaser.GameObjects.Graphics;
 mobileView=false;followView=false;private viewWidth=960;private viewHeight=600;
 actors=new Map<number,Phaser.GameObjects.Sprite>();labels=new Map<number,Phaser.GameObjects.Text>();seen=new Set<number>();lastUI=0;audio=new GameAudio();private feedback?:CombatFeedbackView;private feedbackModel?:Expedition;private systemMotion?:MediaQueryList;
 get reducedMotion(){return this.reduced||!!this.systemMotion?.matches;}
 private paintDirty=true;private publishedPhase='';
 constructor(){super('springfire');}
 preload(){this.load.image('field',BG);this.load.image('atlas-raw',ATLAS);}
 create(){this.systemMotion=window.matchMedia('(prefers-reduced-motion: reduce)');this.systemMotion.onchange=()=>this.invalidatePaint();const raw=this.textures.get('atlas-raw').getSourceImage() as HTMLImageElement;
 const packed=packSprites(raw);this.atlasUrl=packed.toDataURL();const packedTexture=this.textures.addCanvas('atlas',packed)!;for(let i=0;i<16;i++)packedTexture.add(String(i),0,(i%4)*256,Math.floor(i/4)*256,256,256);
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(dx||dy)this.backdrop.push({dx,dy,image:this.add.image(480+dx*960,300+dy*600,'field').setDisplaySize(960,600).setFlipX(Math.abs(dx)%2===1).setFlipY(Math.abs(dy)%2===1).setDepth(-10).setVisible(false)});
 this.art=this.add.image(480,300,'field').setDisplaySize(960,600);
 this.g=fieldGraphics(this).setDepth(4);this.feedback=new CombatFeedbackView(this);this.lantern=this.add.sprite(480,355,'atlas',15).setDisplaySize(78,78).setDepth(3);
 this.player=this.add.sprite(155,425,'atlas',0).setDisplaySize(88,88).setDepth(10);
 this.input.keyboard?.on('keydown',this.down,this);this.input.keyboard?.on('keyup',this.up,this);
 this.input.on('pointermove',(p:Phaser.Input.Pointer)=>{if(this.isTouchPointer(p))return;if(!this.paused&&p.x>=0&&p.x<=this.viewWidth&&p.y>=0&&p.y<=this.viewHeight){this.aimPoint=this.screenPoint(p);if(this.held.has('Mouse'))this.aimMode='pointer';}});
 this.input.on('pointerdown',(p:Phaser.Input.Pointer)=>{if(this.isTouchPointer(p))return;if(!this.paused){this.aimPoint=this.screenPoint(p);this.aimMode='pointer';this.held.add('Mouse');this.pendingAttack=.16;}});
 const releasePointer=(p:Phaser.Input.Pointer)=>{if(this.isTouchPointer(p))return;this.held.delete('Mouse');this.blocked.delete('Mouse');};this.input.on('pointerup',releasePointer);this.input.on('pointerupoutside',releasePointer);
 window.addEventListener('blur',this.suspend);document.addEventListener('visibilitychange',this.visibility);
 this.events.once('shutdown',()=>{window.removeEventListener('blur',this.suspend);document.removeEventListener('visibilitychange',this.visibility);if(this.systemMotion)this.systemMotion.onchange=null;this.audio.dispose();});
 this.model.onSound=k=>this.soundNote(k);this.ready=true;this.onReady();this.emit();}
 isTouchPointer(p:Phaser.Input.Pointer){return p.wasTouch||!!(p.event as {sourceCapabilities?:{firesTouchEvents?:boolean}}|undefined)?.sourceCapabilities?.firesTouchEvents;}
 get attackAim(){if(this.touchAimPreview)return this.touchPoint(this.touchAimPreview.direction,192);if(this.touchInputData.attack&&this.touchInputData.aim)return this.touchPoint(this.touchInputData.aim,300);return this.aimMode==='pointer'?this.aimPoint:undefined;}
 setView(mobile:boolean,width=960,height=600,follow=mobile){this.mobileView=mobile;this.followView=follow;this.viewWidth=follow?width:960;this.viewHeight=follow?height:600;this.invalidatePaint();this.frameView();}
 frameView(){const camera=this.cameras?.main;if(!camera)return;camera.setViewport(0,0,this.viewWidth,this.viewHeight);if(this.followView){const frame=(this.mobileView?mobileCameraFrame:desktopCameraFrame)(this.viewWidth,this.viewHeight,this.model);camera.setZoom(frame.zoom).centerOn(frame.centerX,frame.centerY);const key=[this.art.texture.key,this.art.displayWidth,this.art.displayHeight,this.art.x,this.art.y].join('/');if(key!==this.backdropKey||!this.backdrop[0]?.image.visible){for(const tile of this.backdrop)tile.image.setTexture(this.art.texture.key).setDisplaySize(this.art.displayWidth,this.art.displayHeight).setPosition(this.art.x+tile.dx*this.art.displayWidth,this.art.y+tile.dy*this.art.displayHeight).setVisible(true);this.backdropKey=key;}}else{camera.setZoom(1).setScroll(0,0);if(this.backdrop[0]?.image.visible)for(const tile of this.backdrop)tile.image.setVisible(false);}}
 cameraSnapshot(){const c=this.cameras?.main;return {mobile:this.mobileView,follow:this.followView,mode:this.followView?(this.mobileView?'touch':'keyboard'):'map',width:this.viewWidth,height:this.viewHeight,zoom:c?.zoom||1,world:c?{x:c.worldView.x,y:c.worldView.y,w:c.worldView.width,h:c.worldView.height}:null,playerScreen:c?{x:(this.model.x-c.worldView.x)*c.zoom,y:(this.model.y-c.worldView.y)*c.zoom}:null};}
 screenPoint(point:Point){const camera=this.cameras?.main;if(!camera)return {...point};return camera.getWorldPoint(point.x,point.y);}
 touchPoint(direction:Point,range=192):Point{return {x:this.model.x+direction.x*range,y:this.model.y+direction.y*range};}
 touchState():TouchState{return {move:{...this.touchInputData.move},attack:this.touchInputData.attack,aim:this.touchInputData.aim?{...this.touchInputData.aim}:undefined};}
 setTouchInput(input:TouchState){if(this.paused||!this.ready||!this.model.playing){this.touchInputData={move:{x:0,y:0},attack:false};return;}
   const wasAttacking=this.touchInputData.attack;this.touchInputData={move:unit(input.move),attack:!!input.attack,aim:input.aim?unit(input.aim):undefined};
   if(input.attack&&!wasAttacking)this.pendingAttack=.16;
   if(input.attack||Math.hypot(input.move.x,input.move.y)>0)this.aimMode='touch';}
 previewTouchAim(preview:AimPreview|undefined){this.touchAimPreview=this.paused?undefined:preview;}

 suspend=()=>{this.focusSuspended=true;this.audio.setHidden(true);this.pause(true);};visibility=()=>{if(document.hidden)this.suspend();};
 move(){if(this.touchInputData.move.x||this.touchInputData.move.y)return {...this.touchInputData.move};return {x:(this.held.has('KeyD')||this.held.has('ArrowRight')?1:0)-(this.held.has('KeyA')||this.held.has('ArrowLeft')?1:0),y:(this.held.has('KeyS')||this.held.has('ArrowDown')?1:0)-(this.held.has('KeyW')||this.held.has('ArrowUp')?1:0)};}
 clear(){this.fuelChannel=undefined;this.pointerItem=undefined;this.touchEpoch++;this.touchInputData={move:{x:0,y:0},attack:false};this.touchAimPreview=undefined;if(this.aimMode==='touch')this.aimMode='facing';this.releaseFace=undefined;this.pendingAttack=0;this.pendingSkill=0;for(const c of this.held)this.blocked.add(c);this.held.clear();}
 pause(value=!this.paused){this.paused=value;if(!value)this.focusSuspended=false;this.clear();this.emit();}
 start(){this.focusSuspended=false;this.started=true;this.paused=false;this.clear();this.emit();}
 restart(all=false){if(all)this.model=new Expedition();else this.model.retry();this.model.onSound=k=>this.soundNote(k);this.start();}
 down(e:KeyboardEvent){if(e.ctrlKey||e.altKey||e.metaKey)return;if(e.code==='Space'&&e.target instanceof HTMLElement&&e.target.closest('button'))return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat||this.blocked.has(e.code)||document.hidden)return;
 if(e.code==='Escape'){if(this.model.playing)this.pause();return;}if(this.paused)return;
 this.held.add(e.code);if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){this.releaseFace=undefined;this.aimMode='facing';const v=this.move(),n=Math.hypot(v.x,v.y);if(n)this.model.face={x:v.x/n,y:v.y/n};}if(e.code==='Space')this.model.dodge(this.move());if(['KeyJ','KeyK','KeyL','KeyU'].includes(e.code)&&!this.held.has('Mouse'))this.aimMode='facing';if(e.code==='KeyJ')this.pendingAttack=.16;if(e.code==='KeyK'){this.pendingSkill=.16;this.pendingSkillHero=this.model.hero;}if(e.code==='KeyH')this.beginItem(1);if(!e.shiftKey){const slot=/^(?:Digit|Numpad)([123])$/.exec(e.code);if(slot)this.beginItem(Number(slot[1]) as 1|2|3);}if(e.code==='KeyE')this.model.interact();if(e.code==='KeyL')(this.model as any).shout?.(this.attackAim);if(e.code==='KeyU')(this.model as any).ultimate?.(this.attackAim);
 if(e.code==='KeyQ')this.model.switchTo(((this.model.hero+(e.shiftKey?2:1))%3) as 0|1|2);this.emit();}
 // Preserve a released diagonal chord for90ms; holding the other axis still turns immediately.
 up(e:KeyboardEvent){const moving=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code),before=this.move(),now=performance.now();if(moving&&!this.paused&&before.x&&before.y){const n=Math.hypot(before.x,before.y);this.releaseFace={x:before.x/n,y:before.y/n};this.releaseAt=now;}this.held.delete(e.code);this.blocked.delete(e.code);if(this.fuelChannel&&!this.itemHeld(this.fuelChannel.slot))this.fuelChannel=undefined;const after=this.move();if(moving&&!this.paused&&!after.x&&!after.y&&this.releaseFace&&now-this.releaseAt<90)this.model.face={...this.releaseFace};}
 soundNote(kind:string){if(!this.muted)this.audio.effect(kind);}
 feedbackSnapshot(){return this.feedback?.snapshot()||{poolSize:0,textUpdates:0,labels:[]};}
 beginItem(slot:1|2|3,pointer=false){if(this.paused||!this.ready||!this.model.playing)return;this.activeItem=slot;const m=this.model as any;if(slot===1)m.consumeMushroom?.();else{if(pointer)this.pointerItem=slot;this.fuelChannel=m.beginFuelUse?.(slot===2?'twig':'leaf')?{channel:m.channel,slot}:undefined;}this.emit();}
 endItem(slot:1|2|3){if(this.pointerItem===slot)this.pointerItem=undefined;if(this.fuelChannel?.slot===slot&&!this.itemHeld(this.fuelChannel.slot))this.fuelChannel=undefined;}
 itemHeld(slot:2|3){return this.pointerItem===slot||this.held.has('Digit'+slot)||this.held.has('Numpad'+slot);}
 get interactionKey(){const fuel=this.fuelChannel;return fuel&&fuel.channel===(this.model as any).channel&&this.itemHeld(fuel.slot)?String(fuel.slot):'E';}
 invalidatePaint(){this.paintDirty=true;}
 emit(){this.invalidatePaint();this.publishedPhase=this.model.phase;this.onSnapshot({...this.model.snapshot(),interactionKey:this.interactionKey,activeItem:this.activeItem,paused:this.paused,ready:this.ready,touchEpoch:this.touchEpoch,cameraView:this.cameraSnapshot(),canvasCount:document.querySelectorAll('canvas').length});}
 update(_time:number,ms:number){if(!this.ready)return;const dt=Math.min(ms/1000,.05),running=!this.paused&&this.model.playing;const move=this.move();if(!this.paused){const previousAttack=this.model.lastAttack;this.model.step(dt,{...move,attack:this.touchInputData.attack||this.held.has('KeyJ')||this.held.has('Mouse')||this.pendingAttack>0,aim:this.attackAim,interact:this.held.has('KeyE')||this.held.has('TouchInteract')||this.interactionKey!=='E'});this.pendingAttack=this.model.lastAttack!==previousAttack?0:Math.max(0,this.pendingAttack-dt);if(this.pendingSkill>0){if(this.model.hero!==this.pendingSkillHero||this.model.skill(this.attackAim))this.pendingSkill=0;else this.pendingSkill=Math.max(0,this.pendingSkill-dt);}}if(running||this.paintDirty){this.paintDirty=false;this.paint(move);this.frameView();}
 if(this.model.elapsed-this.lastUI>.08||this.model.phase!==this.publishedPhase){this.lastUI=this.model.elapsed;this.emit();}}
 missionCue():Point|null{const m=this.model;return (m.phase==='approach'&&m.enemies.length===0)||(m.phase==='defense'&&!m.defenseStarted)||m.phase==='purify'?m.target:null;}
 enemyCaption(e:Enemy):string{return e.mark>0?'✦ 표식':e.type==='boss'?(e.mode==='open'?'매듭 열림':'갑옷 닫힘 · 50%'):e.type==='shield'&&e.open>0?'빈틈':e.objective?'등불 노림':'';}
 paint(move:Point){const m=this.model,g=this.g;g.clear();this.art.clearTint();
 // Preserve the scenery's ground and shadows. Local terrain cues show hazards.
 if(m.phase==='defense'){const at=m.defensePosition;this.lantern.setVisible(true).setPosition(at.x,at.y).setTint(m.lantern>0?0xffffff:0x605345);g.lineStyle(2,0x138575,.7).strokeCircle(at.x,at.y+15,45);}
 else this.lantern.setVisible(m.phase==='ending').setPosition(710,270);
 const t=this.missionCue();if(t){g.fillStyle(0xffcd55,.10+.04*Math.sin(m.elapsed*4)).fillCircle(t.x,t.y,38);g.lineStyle(3,0xffedb2).strokeCircle(t.x,t.y,40);}
 for(let i=0;i<2;i++)if(m.snacks[i]){const p=[{x:150,y:495},{x:810,y:490}][i];g.fillStyle(0x443c2c,.18).fillEllipse(p.x,p.y+9,35,12);for(const offset of [-9,10]){g.fillStyle(0xf5dca3).fillRoundedRect(p.x+offset-3,p.y-7,7,18,3);g.fillStyle(offset<0?0xac7049:0xd9a85a).fillEllipse(p.x+offset,p.y-8,24,17);g.fillStyle(0xf7e6bb,.9).fillCircle(p.x+offset-4,p.y-11,2).fillCircle(p.x+offset+5,p.y-8,2);}}
 const drops=(m as any).leafDrops||[];for(const leaf of drops){g.fillStyle(0x4f4330,.15).fillEllipse(leaf.x,leaf.y+9,24,8);g.fillStyle(0xb98445).fillEllipse(leaf.x,leaf.y,22,12);g.lineStyle(2,0x795333).lineBetween(leaf.x-10,leaf.y+5,leaf.x+8,leaf.y-3);g.lineStyle(1,0xf2cd82).lineBetween(leaf.x-4,leaf.y+2,leaf.x-3,leaf.y-5);if(leaf.twigs){g.lineStyle(4,0x795333).lineBetween(leaf.x-12,leaf.y+5,leaf.x+10,leaf.y-8);g.lineStyle(2,0xd2a163).lineBetween(leaf.x-10,leaf.y+4,leaf.x+8,leaf.y-7);g.lineBetween(leaf.x+2,leaf.y-3,leaf.x+1,leaf.y-11);}}
 for(const drop of (m as any).moneyDrops||[]){const x=drop.x+15,y=drop.y-14;g.fillStyle(0x342d20,.22).fillEllipse(x,y+10,22,7);if(drop.kind==='pouch'){g.fillStyle(0x8f653a).fillTriangle(x-5,y-12,x+5,y-12,x,y-4).fillEllipse(x,y+1,21,22);g.lineStyle(2,0xe8ca82).lineBetween(x-6,y-6,x+6,y-6);g.fillStyle(0xf0c760).fillCircle(x,y+3,4);}else{g.fillStyle(0xf3ca60).fillCircle(x,y,8);g.lineStyle(2,0x96622e).strokeCircle(x,y,8);g.lineStyle(1,0xffedb0).strokeCircle(x,y,5);g.lineBetween(x,y-3,x,y+3);}}

 const living=new Set(m.enemies.map(e=>e.id));
 for(const [id,s] of this.actors)if(!living.has(id)){s.destroy();this.actors.delete(id);this.labels.get(id)?.destroy();this.labels.delete(id);}
 for(const e of m.enemies){let s=this.actors.get(e.id);if(!s){s=this.add.sprite(e.x,e.y,'atlas',e.type==='boss'?14:e.type==='shield'?13:12);this.actors.set(e.id,s);const label=this.add.text(e.x,e.y,'',{fontFamily:'sans-serif',fontSize:'13px',color:'#fff5cf',stroke:'#473c2d',strokeThickness:4}).setOrigin(.5).setDepth(20);this.labels.set(e.id,label);}
 const size=e.type==='boss'?145:e.type==='shield'?80:60;s.setVisible(this.started).setDisplaySize(size,size).setPosition(e.x,e.y-12).setFlipX(e.face.x<0).setDepth(7+e.y/1000).setTint(e.mark>0?0xffcf75:e.type==='boss'&&e.mode==='open'?0xffe8aa:0xffffff);
 g.fillStyle(0x3a3028,.18).fillEllipse(e.x,e.y+22,e.r*2,12);g.fillStyle(0x59493d,.8).fillRoundedRect(e.x-26,e.y-size*.53,52,5,2);g.fillStyle(e.type==='boss'?0x9d6438:0x497c65).fillRoundedRect(e.x-26,e.y-size*.53,52*e.hp/e.max,5,2);
 this.labels.get(e.id)?.setPosition(e.x,e.y-size*.65).setText(this.enemyCaption(e));
 if(e.warning){const w=e.warning;g.lineStyle(3,0xb93732,.95);g.fillStyle(0xd55c41,.17);
 if(w.kind==='circle'){g.fillCircle(w.tx,w.ty,w.r);g.strokeCircle(w.tx,w.ty,w.r);g.lineStyle(2,0xffe0b0,.9);g.strokeCircle(w.tx,w.ty,w.r*(1-w.time/w.total));}
 else{const dx=w.tx-w.x,dy=w.ty-w.y,len=Math.hypot(dx,dy)||1,nx=-dy/len*w.r,ny=dx/len*w.r;const points=[{x:w.x+nx,y:w.y+ny},{x:w.tx+nx,y:w.ty+ny},{x:w.tx-nx,y:w.ty-ny},{x:w.x-nx,y:w.y-ny}];g.fillPoints(points,true).strokePoints(points,true);for(let f=.15;f<1;f+=.2){g.lineBetween(w.x+dx*f+nx,w.y+dy*f+ny,w.x+dx*f-nx,w.y+dy*f-ny);}}
 }}
 for(const a of m.arrows){g.lineStyle(a.skill?4:2,a.skill?0xffc84c:0xfff3c2);g.lineBetween(a.x-a.dx*18,a.y-a.dy*18,a.x,a.y);g.fillStyle(0x9c5f32).fillCircle(a.x,a.y,3);}
 if(this.started&&!this.paused){const p=this.attackAim,v=p?{x:p.x-m.x,y:p.y-m.y}:m.face,n=Math.hypot(v.x,v.y)||1,dx=v.x/n,dy=v.y/n;g.lineStyle(2,0xffe0a0,.95).lineBetween(m.x+dx*22,m.y+dy*22,m.x+dx*42,m.y+dy*42);g.fillStyle(0x946735).fillTriangle(m.x+dx*47,m.y+dy*47,m.x+dx*35-dy*5,m.y+dy*35+dx*5,m.x+dx*35+dy*5,m.y+dy*35-dx*5);}
 if(this.touchAimPreview?.kind==='ultimate'&&m.hero===2&&!this.paused){const p=this.touchPoint(this.touchAimPreview.direction,192);g.lineStyle(3,0xffe0a0,.9).strokeCircle(p.x,p.y,82);}
 const attack=m.elapsed-m.lastAttack<.23||m.elapsed-m.lastSkill<.3;
 let frame=m.hero*4+(m.stun>0?3:attack?2:move.x||move.y?1:0);
 this.player.setVisible(this.started).setFrame(frame).setPosition(m.x+(attack&&!this.reducedMotion?m.face.x*6:0),m.y-15+(!this.reducedMotion&&(move.x||move.y)?Math.sin(m.elapsed*13)*2:0)).setFlipX(m.face.x<0).setAlpha(m.invulnerable?.68:1).setTint(m.hurtGrace>.4?0xffd0ad:0xffffff);
 g.fillStyle(0x443a2b,.23).fillEllipse(m.x,m.y+20,38,12);
 if(m.shield>0){g.lineStyle(3,0x67ceca,.9).strokeEllipse(m.x,m.y-10,77,90);g.lineStyle(1,0xeaffef,.7).strokeEllipse(m.x,m.y-10,83,96);}
 for(const e of m.effects){const a=Math.min(1,e.time/(e.kind==='purify'?1.2:.45));if(e.kind==='slash'){g.lineStyle(e.text?9:5,e.text==='물결 밀기'?0x69ccd5:0xffd577,Math.min(1,a));const shout=e.text==='산마루 함성',r=shout?128:e.text?96:m.hero===1?45:70,angle=shout?Math.acos(.15):.7;g.beginPath();g.arc(e.x,e.y,r,e.angle-angle,e.angle+angle);g.strokePath();}if(e.kind==='switch'||e.kind==='purify'){g.lineStyle(2,e.kind==='purify'?0x75b78a:0xffdc80,Math.min(1,a));g.strokeCircle(e.x,e.y,10+(1-a)*32);}}
 if(this.feedbackModel!==m){this.feedback?.clear();this.feedbackModel=m;}const view=this.cameras.main.worldView,z=this.cameras.main.zoom;this.feedback?.paint(m.effects,m.enemies,m.arrows,this.reducedMotion,{left:view.x+14/z,right:view.right-14/z,top:view.y+Math.min(this.mobileView?190:160,this.viewHeight*(this.mobileView?.32:.25))/z,bottom:view.y+(this.viewHeight-Math.min(this.mobileView?280:180,this.viewHeight*.45))/z});
 }
}
