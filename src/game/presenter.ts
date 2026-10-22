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
    this.label=scene.add.text(480,34,'',{fontFamily:'Malgun Gothic,sans-serif',fontSize:'18px',fontStyle:'bold',color:'#f6e9ff',stroke:'#0c1023',strokeThickness:5,backgroundColor:'#141a31',padding:{x:12,y:5}}).setOrigin(.5).setDepth(8);
    this.phaseLabel=scene.add.text(480,555,'임시 제작 표현 · 전투 능력과 적은 게임용 창작',{fontFamily:'Malgun Gothic,sans-serif',fontSize:'12px',color:'#bcc4e7',stroke:'#11182b',strokeThickness:3}).setOrigin(.5).setDepth(8);
    this.playerTag=scene.add.text(0,0,'플레이어',{fontFamily:'Malgun Gothic,sans-serif',fontSize:'11px',color:'#cffff0',stroke:'#0b1226',strokeThickness:3}).setOrigin(.5).setDepth(8).setVisible(false);
    this.bossTag=scene.add.text(0,0,'◆ 스틱 피해 증가',{fontFamily:'Malgun Gothic,sans-serif',fontSize:'14px',fontStyle:'bold',color:'#ffe49d',stroke:'#10162b',strokeThickness:5,backgroundColor:'#151a2f',padding:{x:6,y:3}}).setOrigin(.5).setDepth(8).setVisible(false);
    this.hitTag=scene.add.text(0,0,'스틱 적중',{fontFamily:'Malgun Gothic,sans-serif',fontSize:'13px',fontStyle:'bold',color:'#fff1cb',stroke:'#10162b',strokeThickness:4}).setOrigin(.5).setDepth(9).setVisible(false);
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
    if(h.kind==='circle'&&!active){this.outlines.lineStyle(1,0xffeaf1,.65);this.outlines.strokeCircle(h.x,h.y,h.size*(1-Math.max(0,h.warn)/1.2));}
    const x=h.kind==='row'?50:h.x,y=h.kind==='column'?90:h.y;
    this.outlines.fillStyle(0x10162b,.95);this.outlines.fillCircle(x,y,13);
    this.outlines.lineStyle(3,color,1);this.outlines.lineBetween(x,y-7,x,y+2);this.outlines.fillStyle(color,1);this.outlines.fillCircle(x,y+7,2);
  }
  diagnostics(){return {mode:this.forceGraphics?'graphics':'assets',loaded:Object.keys(ASSET_MANIFEST).filter(id=>this.scene.textures.exists(id)),missing:Object.keys(ASSET_MANIFEST).filter(id=>!this.scene.textures.exists(id)),visibleImages:[...this.images.values()].filter(i=>i.visible).length,fallbackEntities:this.fallbacks,playerState:this.playerState};}
  destroy(){for(const image of this.images.values())image.destroy();this.images.clear();for(const layer of this.layers)layer.destroy();this.label.destroy();this.phaseLabel.destroy();this.playerTag.destroy();this.bossTag.destroy();this.hitTag.destroy();}
  star(g:Phaser.GameObjects.Graphics,x:number,y:number,points:number,inner:number,outer:number){ const vertices=[];for(let i=0;i<points*2;i++){const a=i*Math.PI/points-Math.PI/2,r=i%2?inner:outer;vertices.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r});}g.fillPoints(vertices,true); }
  ribbon(g:Phaser.GameObjects.Graphics,x:number,y:number,color:number,scale=1){
    g.fillStyle(color,1);g.fillTriangle(x,y,x-16*scale,y-10*scale,x-14*scale,y+9*scale);g.fillTriangle(x,y,x+16*scale,y-10*scale,x+14*scale,y+9*scale);g.fillCircle(x,y,4*scale);
  }
  hero(x:number,y:number,color:number,alpha=1,small=false){
    const g=this.ink,s=small?.7:1;g.fillStyle(0x080d1c,.24*alpha);g.fillEllipse(x,y+25*s,52*s,17*s);
    const slot:AssetId=small?(color===0xaad9ff?'support-hachiware':'support-usagi'):this.playerState;
    if(this.image(slot,small?slot:'player',x,y,alpha))return;
    // Per-slot geometric fallback, independent from all combat rules.
    g.fillStyle(color,.24*alpha);g.fillEllipse(x-22*s,y+5*s,25*s,18*s);g.fillEllipse(x+22*s,y+5*s,25*s,18*s);
    g.fillStyle(0xfff0f5,alpha);g.fillRoundedRect(x-20*s,y-20*s,40*s,44*s,16*s);
    g.fillStyle(color,alpha);g.fillTriangle(x-18*s,y+24*s,x+18*s,y+24*s,x,y+5*s);
    g.fillStyle(0x443a5e,alpha);g.fillCircle(x-7*s,y-4*s,2*s);g.fillCircle(x+7*s,y-4*s,2*s);
    g.lineStyle(2,0x443a5e,alpha);g.lineBetween(x-3*s,y+4*s,x+3*s,y+4*s);this.ribbon(g,x,y-23*s,color,s);
    if(!small){g.lineStyle(4,0xe1bdde,alpha);g.lineBetween(x+19,y+13,x+39,y-16);g.fillStyle(0xffe8a3,alpha);this.star(g,x+39,y-16,5,4,9);}
  }
  draw(m:Combat,time:number,attack:AttackCue|null=null){
    if(!this.ink)return;this.fallbacks=0;for(const layer of this.layers)layer.clear();for(const image of this.images.values())image.setVisible(false);let g=this.background;
    this.bossTag.setVisible(false);this.hitTag.setVisible(false);
    const cues=viewCues(m,attack);
    const moved=Math.hypot(m.x-this.lastX,m.y-this.lastY)>.01;this.lastX=m.x;this.lastY=m.y;
    this.playerState=m.effects.some(e=>e.kind==='hit')?'player-hurt':m.dodging>0?'player-dodge':m.effects.some(e=>e.kind==='attack')?'player-attack':m.active&&moved?'player-move':'player-idle';
    g.fillGradientStyle(0x202544,0x202544,0x111c32,0x111c32,1);g.fillRect(0,0,960,580);
    for(let i=0;i<45;i++){const x=(i*139+35)%960,y=(i*91+33)%580;g.fillStyle(0xc5b9ef,.15+Math.sin(time*.0008+i)*.08);g.fillCircle(x,y,i%3===0?2:1);}
    g.lineStyle(2,0x9480ba,.3);g.strokeRoundedRect(33,66,894,475,60);
    g.lineStyle(1,0xa88bc6,.15);g.strokeEllipse(480,300,750,410);g.strokeEllipse(480,300,560,300);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;g.fillStyle(0xada3ce,.25);this.star(g,480+365*Math.cos(a),300+194*Math.sin(a),4,3,7);}
    if(!m.active&&m.phase!=='victory'&&m.phase!=='defeat'){this.hero(480,340,0xffb4d7);this.hero(407,370,0xaad9ff,.8,true);this.hero(553,370,0xffe49d,.8,true);this.label.setText('');return;}
    for(const h of m.hazards)this.hazard(h,time);
    g=this.ink;
    for(const e of m.enemies){
      const boss=e.boss,r=boss?43:21,open=e.vulnerable>0;
      g.fillStyle(0x080b20,.3);g.fillEllipse(e.x,e.y+r,r*2.6,20);
      if(!this.image(e.boss?'boss-ribbon-wisp':'mob-wisp','enemy-'+e.id,e.x,e.y)){
      g.fillStyle(open?0xb493c9:0x65557d,1);g.fillCircle(e.x,e.y,r);
      g.lineStyle(3,open?0xffe7a4:0xa18eb7,.9);g.strokeCircle(e.x,e.y,r);
      g.fillStyle(0xf7dcec,1);g.fillEllipse(e.x-r*.35,e.y-3,7,boss?17:7);g.fillEllipse(e.x+r*.35,e.y-3,7,boss?17:7);
      if(boss){g.lineStyle(3,0xffb4d7,.8);g.strokeTriangle(e.x-r,e.y-r+5,e.x,e.y-r-27,e.x+r,e.y-r+5);this.ribbon(g,e.x,e.y+r,0xd3a2d3,1.2);}
      }
      const bars=this.markers;bars.lineStyle(open?4:2,open?0xffe49d:0xafa1cc,.9);bars.strokeCircle(e.x,e.y,r+4);
      bars.fillStyle(0x14192e,1);bars.fillRoundedRect(e.x-r,e.y-r-16,r*2,5,2);
      bars.fillStyle(open?0xffdf9d:0xd5b1ee,1);bars.fillRoundedRect(e.x-r,e.y-r-16,r*2*Math.max(0,e.hp/e.max),5,2);
      if(boss&&open){
        const bx=e.x+65,by=e.y-18;bars.fillStyle(DANGER_COLORS.opening,1);bars.fillPoints([{x:bx,y:by-9},{x:bx+8,y:by},{x:bx,y:by+9},{x:bx-8,y:by}],true);
        this.bossTag.setPosition(Math.max(95,Math.min(865,e.x)),Math.max(85,e.y-87)).setVisible(true);
      }
    }
    const flicker=m.invulnerable>0&&m.dodging<=0?(Math.sin(time*.035)>0?.45:1):1;
    if(m.dodging>0){g.lineStyle(3,0x99ecd6,.8);g.strokeCircle(m.x,m.y,34);g.lineBetween(m.x-m.dx*60,m.y-m.dy*60,m.x,m.y);}
    this.hero(m.x,m.y,0xffb4d7,flicker);
    this.markers.lineStyle(m.invulnerable>0?3:2,m.invulnerable>0?0xffffff:0x99ecd6,.9);this.markers.strokeCircle(m.x,m.y,RULES.playerRadius);
    this.playerTag.setPosition(m.x,m.y+44).setVisible(m.active);
    g=this.effects;
    for(const e of m.effects){
      const p=1-e.life/e.max;
      if(e.kind==='attack'){g.lineStyle(8*(1-p)+1,e.color,1-p);g.lineBetween(e.x,e.y,e.targetX!,e.targetY!);g.fillStyle(e.color,1-p);this.star(g,e.targetX!,e.targetY!,5,3,14+p*12);}
      else if(e.kind==='bond'){
        this.hero(m.x-66,m.y-20,0xaad9ff,1-p,true);this.hero(m.x+66,m.y-20,0xffe49d,1-p,true);
        g.lineStyle(7*(1-p),0x99ecd6,1-p);g.strokeCircle(e.x,e.y,60+p*380);
        g.lineStyle(3,0xffe49d,1-p);g.lineBetween(m.x-66,m.y-20,m.x,m.y);g.lineBetween(m.x+66,m.y-20,m.x,m.y);
        for(let i=0;i<8;i++){const a=i*Math.PI/4+p;g.fillStyle(i%2?0xaad9ff:0xffe49d,1-p);this.star(g,e.x+Math.cos(a)*p*260,e.y+Math.sin(a)*p*260,5,3,9);}
      }else{g.lineStyle(4,e.color,1-p);g.strokeCircle(e.x,e.y,22+p*80);}
    }
    if(attack?.kind==='hit'){
      const r=attack.targetId===m.boss?.id?48:27,x=attack.x,y=attack.y;
      this.markers.lineStyle(3,0xffefbe,1);for(const s of [-1,1]){this.markers.lineBetween(x+s*r,y-12,x+s*r,y+12);this.markers.lineBetween(x+s*r,y-12,x+s*(r-8),y-12);}
      this.hitTag.setPosition(Math.max(65,Math.min(895,x)),Math.max(80,y-37)).setVisible(true);
    }
    this.label.setText(cues.message);
    this.label.setColor(cues.danger==='active'?'#ffae85':cues.danger==='warning'?'#ffb0c6':'#f6e9ff');
  }
}
