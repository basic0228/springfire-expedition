import Phaser from 'phaser';
import {Combat,RULES,type Hazard} from './combat';
import {ASSET_MANIFEST,type AssetId} from './asset-manifest';
import {DANGER_COLORS,hatchSegments,viewCues,type AttackCue} from '../ui/view-cues';
/** All visual state is disposable. Combat remains the sole owner of hitboxes and time. */
export class BattlePresenter {
  background:Phaser.GameObjects.Graphics;ink:Phaser.GameObjects.Graphics;
  fills:Phaser.GameObjects.Graphics;effects:Phaser.GameObjects.Graphics;outlines:Phaser.GameObjects.Graphics;markers:Phaser.GameObjects.Graphics;
  layers:Phaser.GameObjects.Graphics[];label:Phaser.GameObjects.Text;phaseLabel:Phaser.GameObjects.Text;playerTag:Phaser.GameObjects.Text;
  bossTag:Phaser.GameObjects.Text;hitTag:Phaser.GameObjects.Text;
  images=new Map<string,Phaser.GameObjects.Image>();forceGraphics=false;playerState:AssetId='player-idle';lastX=480;lastY=400;fallbacks=0;
  constructor(private readonly scene:Phaser.Scene){
    this.background=scene.add.graphics().setDepth(0);this.fills=scene.add.graphics().setDepth(1);
    this.ink=scene.add.graphics().setDepth(3);this.effects=scene.add.graphics().setDepth(4);
    this.outlines=scene.add.graphics().setDepth(5);this.markers=scene.add.graphics().setDepth(6);
    this.layers=[this.background,this.fills,this.ink,this.effects,this.outlines,this.markers];
    this.label=scene.add.text(480,34,'',{fontFamily:'Malgun Gothic,sans-serif',fontSize:'18px',fontStyle:'bold',color:'#F1E8D5',stroke:'#0c1023',strokeThickness:5,backgroundColor:'#141a31',padding:{x:12,y:5}}).setOrigin(.5).setDepth(8);
    this.phaseLabel=scene.add.text(480,555,'황혼 성문 · 배경에는 방어 목표나 출구 판정이 없습니다',{fontFamily:'Malgun Gothic,sans-serif',fontSize:'12px',color:'#C2C8C9',stroke:'#11182b',strokeThickness:3}).setOrigin(.5).setDepth(8);
    this.playerTag=scene.add.text(0,0,'전위대장',{fontFamily:'Malgun Gothic,sans-serif',fontSize:'11px',color:'#F1E8D5',stroke:'#0b1226',strokeThickness:3}).setOrigin(.5).setDepth(8).setVisible(false);
    this.bossTag=scene.add.text(0,0,'◆ 기력 베기 피해 증가',{fontFamily:'Malgun Gothic,sans-serif',fontSize:'14px',fontStyle:'bold',color:'#D1B16D',stroke:'#10162b',strokeThickness:5,backgroundColor:'#151a2f',padding:{x:6,y:3}}).setOrigin(.5).setDepth(8).setVisible(false);
    this.hitTag=scene.add.text(0,0,'기력 베기 적중',{fontFamily:'Malgun Gothic,sans-serif',fontSize:'13px',fontStyle:'bold',color:'#F1E8D5',stroke:'#10162b',strokeThickness:4}).setOrigin(.5).setDepth(9).setVisible(false);
  }
  static preload(scene:Phaser.Scene){
    for(const asset of Object.values(ASSET_MANIFEST)){
      if(!asset.url)continue;
      if(asset.format==='svg')scene.load.svg(asset.id,asset.url,{width:asset.nativeWidth,height:asset.nativeHeight});
      else scene.load.image(asset.id,asset.url);
    }
  }
  image(id:AssetId,instance:string,x:number,y:number,alpha=1){
    if(this.forceGraphics||!this.scene.textures.exists(id)){this.fallbacks++;return false;}
    const asset=ASSET_MANIFEST[id];let image=this.images.get(instance);
    if(!image){image=this.scene.add.image(x,y,id).setDepth(3);this.images.set(instance,image);}
    image.setTexture(id).setPosition(x,y+asset.groundOffsetY).setOrigin(asset.originX,asset.originY).setDisplaySize(asset.width,asset.height).setAlpha(alpha).setVisible(true);
    return true;
  }
  hazard(h:Hazard,time:number){
    const active=h.warn<=0,color=active?DANGER_COLORS.active:DANGER_COLORS.warning;
    const shape=(g:Phaser.GameObjects.Graphics,fill=false)=>{
      if(h.kind==='circle'){if(fill)g.fillCircle(h.x,h.y,h.size);else g.strokeCircle(h.x,h.y,h.size);}
      else if(h.kind==='row'){if(fill)g.fillRect(0,h.y-h.size,960,h.size*2);else g.strokeRect(0,h.y-h.size,960,h.size*2);}
      else{if(fill)g.fillRect(h.x-h.size,0,h.size*2,580);else g.strokeRect(h.x-h.size,0,h.size*2,580);}
    };
    this.fills.fillStyle(color,active?.32:.15);shape(this.fills,true);
    this.fills.lineStyle(active?3:2,color,active?.55:.3);
    for(const [x1,y1,x2,y2] of hatchSegments(h))this.fills.lineBetween(x1,y1,x2,y2);
    this.outlines.lineStyle(8,0x0a1023,.8);shape(this.outlines);
    this.outlines.lineStyle(active?5:3,color,1);shape(this.outlines);
    if(h.kind==='circle'&&!active){this.outlines.lineStyle(1,0xf1e8d5,.65);this.outlines.strokeCircle(h.x,h.y,h.size*(1-Math.max(0,h.warn)/1.2));}
    const x=h.kind==='row'?50:h.x,y=h.kind==='column'?90:h.y;
    this.outlines.fillStyle(0x10162b,.95);this.outlines.fillCircle(x,y,13);
    this.outlines.lineStyle(3,color,1);this.outlines.lineBetween(x,y-7,x,y+2);this.outlines.fillStyle(color,1);this.outlines.fillCircle(x,y+7,2);
  }
  diagnostics(){return {mode:this.forceGraphics?'graphics':'assets',loaded:Object.keys(ASSET_MANIFEST).filter(id=>this.scene.textures.exists(id)),missing:Object.keys(ASSET_MANIFEST).filter(id=>!this.scene.textures.exists(id)),visibleImages:[...this.images.values()].filter(i=>i.visible).length,fallbackEntities:this.fallbacks,playerState:this.playerState};}
  destroy(){for(const image of this.images.values())image.destroy();this.images.clear();for(const layer of this.layers)layer.destroy();this.label.destroy();this.phaseLabel.destroy();this.playerTag.destroy();this.bossTag.destroy();this.hitTag.destroy();}
  human(g:Phaser.GameObjects.Graphics,x:number,y:number,scale:number,role:string,alpha=1){
    const boss=role==='commander',cloak=role==='archer'?0x648078:0xa62f37;
    g.fillStyle(cloak,alpha);g.fillTriangle(x-20*scale,y-22*scale,x+23*scale,y+20*scale,x-28*scale,y+24*scale);
    g.fillStyle(0x29323b,alpha);g.fillRect(x-14*scale,y+8*scale,10*scale,22*scale);g.fillRect(x+5*scale,y+8*scale,10*scale,22*scale);
    g.fillStyle(boss?0x343943:0x59636b,alpha);g.fillRoundedRect(x-20*scale,y-22*scale,40*scale,36*scale,3*scale);
    g.lineStyle(1.5*scale,0xc2c8c9,alpha);for(let row=0;row<4;row++)g.lineBetween(x-17*scale,y+(-17+row*8)*scale,x+17*scale,y+(-17+row*8)*scale);
    g.fillStyle(0xc89c78,alpha);g.fillRoundedRect(x-12*scale,y-47*scale,24*scale,26*scale,6*scale);
    g.fillStyle(boss?0x343943:0x59636b,alpha);g.fillRoundedRect(x-16*scale,y-53*scale,32*scale,14*scale,5*scale);
    g.lineStyle(2*scale,0x29323b,alpha);g.lineBetween(x-8*scale,y-35*scale,x-3*scale,y-35*scale);g.lineBetween(x+3*scale,y-35*scale,x+8*scale,y-35*scale);g.lineBetween(x-3*scale,y-26*scale,x+3*scale,y-26*scale);
    g.lineStyle(3*scale,0xd1b16d,alpha);g.lineBetween(x+26*scale,y-36*scale,x+26*scale,y+30*scale);
    if(role==='standard'){g.fillStyle(0xa62f37,alpha);g.fillRect(x+27*scale,y-33*scale,17*scale,22*scale);}
    else if(role==='archer'){g.lineStyle(2*scale,0xd1b16d,alpha);g.strokeEllipse(x+26*scale,y-4*scale,16*scale,50*scale);}
    else{g.fillStyle(0xc2c8c9,alpha);g.fillTriangle(x+21*scale,y-35*scale,x+26*scale,y-49*scale,x+31*scale,y-35*scale);}
  }
  hero(x:number,y:number,color:number,alpha=1,small=false){
    const g=this.ink,s=small?.7:1;g.fillStyle(0x182027,.3*alpha);g.fillEllipse(x,y+25*s,52*s,17*s);
    const role=small?(color===0x648078?'archer':'standard'):'captain';
    const slot:AssetId=small?(role==='archer'?'support-archer':'support-standard'):this.playerState;
    if(!this.image(slot,small?slot:'player',x,y,alpha))this.human(g,x,y,s,role,alpha);
  }
  draw(m:Combat,time:number,attack:AttackCue|null=null){
    if(!this.ink)return;this.fallbacks=0;for(const layer of this.layers)layer.clear();for(const image of this.images.values())image.setVisible(false);let g=this.background;
    this.bossTag.setVisible(false);this.hitTag.setVisible(false);
    const cues=viewCues(m,attack);
    const moved=Math.hypot(m.x-this.lastX,m.y-this.lastY)>.01;this.lastX=m.x;this.lastY=m.y;
    this.playerState=m.effects.some(e=>e.kind==='hit')?'player-hurt':m.dodging>0?'player-dodge':m.effects.some(e=>e.kind==='attack')?'player-attack':m.active&&moved?'player-move':'player-idle';
    g.fillGradientStyle(0x29323b,0x29323b,0x4b4542,0x4b4542,1);g.fillRect(0,0,960,580);
    g.fillStyle(0xc27d46,.18);g.fillRect(0,0,960,125);
    g.fillStyle(0x343943,1);g.fillRect(0,40,960,88);
    for(let x=0;x<960;x+=68){g.fillRect(x,12,35,40);g.lineStyle(1,0x59636b,.7);g.strokeRect(x,45,68,80);}
    g.fillStyle(0x59636b,1);g.fillRect(378,18,204,133);g.fillStyle(0x20272f,1);g.fillRoundedRect(414,48,132,125,42);
    g.lineStyle(5,0xc27d46,.6);g.strokeRoundedRect(410,45,140,130,42);
    for(const x of [300,660]){g.lineStyle(4,0xd1b16d,.8);g.lineBetween(x,12,x,140);g.fillStyle(0xa62f37,.9);g.fillTriangle(x+3,22,x+43,31,x+3,92);}
    g.lineStyle(1,0xc2c8c9,.09);for(let y=160;y<550;y+=52){g.lineBetween(36,y,924,y);for(let x=48;x<920;x+=92)g.lineBetween(x+(y%3)*11,y,x+(y%3)*11,y+40);}
    g.lineStyle(2,0xd1b16d,.22);g.strokeRoundedRect(33,66,894,475,20);
    if(!m.active&&m.phase!=='victory'&&m.phase!=='defeat'){this.hero(480,340,0xa62f37);this.hero(407,370,0x648078,.8,true);this.hero(553,370,0xd1b16d,.8,true);this.label.setText('');return;}
    for(const h of m.hazards)this.hazard(h,time);
    g=this.ink;
    for(const e of m.enemies){
      const boss=e.boss,r=boss?43:21,open=e.vulnerable>0;
      g.fillStyle(0x080b20,.3);g.fillEllipse(e.x,e.y+r,r*2.6,20);
      if(!this.image(e.boss?'boss-commander':'mob-raider','enemy-'+e.id,e.x,e.y))this.human(g,e.x,e.y,boss?1.4:.7,boss?'commander':'raider');
      const bars=this.markers;bars.lineStyle(open?4:2,open?0xd1b16d:0x59636b,.9);bars.strokeCircle(e.x,e.y,r+4);
      const barY=e.y-(boss?91:37);bars.fillStyle(0x29323b,1);bars.fillRoundedRect(e.x-r,barY,r*2,5,2);
      bars.fillStyle(open?0xd1b16d:0xc27d46,1);bars.fillRoundedRect(e.x-r,barY,r*2*Math.max(0,e.hp/e.max),5,2);
      if(boss&&open){
        const bx=e.x+65,by=e.y-18;bars.fillStyle(DANGER_COLORS.opening,1);bars.fillPoints([{x:bx,y:by-9},{x:bx+8,y:by},{x:bx,y:by+9},{x:bx-8,y:by}],true);
        this.bossTag.setPosition(Math.max(95,Math.min(865,e.x)),Math.max(85,e.y-111)).setVisible(true);
      }
    }
    const flicker=m.invulnerable>0&&m.dodging<=0?(Math.sin(time*.035)>0?.45:1):1;
    if(m.dodging>0){g.lineStyle(3,0xc2c8c9,.8);g.strokeCircle(m.x,m.y,34);g.lineBetween(m.x-m.dx*60,m.y-m.dy*60,m.x,m.y);}
    this.hero(m.x,m.y,0xa62f37,flicker);
    this.markers.lineStyle(m.invulnerable>0?3:2,m.invulnerable>0?0xffffff:0xc2c8c9,.9);this.markers.strokeCircle(m.x,m.y,RULES.playerRadius);
    this.playerTag.setPosition(m.x,m.y+44).setVisible(m.active);
    g=this.effects;
    for(const e of m.effects){
      const p=1-e.life/e.max;
      if(e.kind==='attack'){
        const tx=e.targetX!,ty=e.targetY!,a=Math.atan2(ty-e.y,tx-e.x);
        g.lineStyle(5*(1-p)+1,0xc2c8c9,1-p);g.lineBetween(e.x,e.y,tx,ty);
        g.lineStyle(2,0xd1b16d,1-p);g.lineBetween(tx-Math.cos(a-.6)*9,ty-Math.sin(a-.6)*9,tx,ty);g.lineBetween(tx-Math.cos(a+.6)*9,ty-Math.sin(a+.6)*9,tx,ty);
      }else if(e.kind==='bond'){
        this.hero(m.x-66,m.y-20,0x648078,1-p,true);this.hero(m.x+66,m.y-20,0xd1b16d,1-p,true);
        g.lineStyle(3*(1-p)+1,0xd1b16d,(1-p)*.6);g.strokeRect(40,72,880,460);
        for(const target of m.enemies){g.lineStyle(2,0xc2c8c9,1-p);g.lineBetween(target.x-14,target.y-22,target.x,target.y);g.lineBetween(target.x-5,target.y,target.x,target.y);}
      }else{
        g.lineStyle(3,0xc27d46,1-p);g.lineBetween(e.x-12-p*12,e.y+23,e.x+12+p*12,e.y+23);
      }
    }
    if(attack?.kind==='hit'){
      const r=attack.targetId===m.boss?.id?48:27,x=attack.x,y=attack.y;
      this.markers.lineStyle(3,0xf1e8d5,1);for(const s of [-1,1]){this.markers.lineBetween(x+s*r,y-12,x+s*r,y+12);this.markers.lineBetween(x+s*r,y-12,x+s*(r-8),y-12);}
      this.hitTag.setPosition(Math.max(65,Math.min(895,x)),Math.max(80,y-37)).setVisible(true);
    }
    this.label.setText(cues.message);
    this.label.setColor(cues.danger==='active'?'#FFB54A':cues.danger==='warning'?'#FF7952':'#F1E8D5');
  }
}
