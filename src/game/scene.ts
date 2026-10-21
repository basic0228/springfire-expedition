import Phaser from 'phaser';
import { Combat, blankInput, type Input } from './combat';
import { AudioEngine } from './audio';
export type Snapshot = ReturnType<Combat['snapshot']>;
export class Arena extends Phaser.Scene {
  model=new Combat();soundFx=new AudioEngine();paused=false;keys!:Record<string,Phaser.Input.Keyboard.Key>;
  ink!:Phaser.GameObjects.Graphics;label!:Phaser.GameObjects.Text;phaseLabel!:Phaser.GameObjects.Text;
  onSnapshot:(s:Snapshot,paused:boolean)=>void=()=>{};lastPublish=0;mouseAttack=false;
  dodgeRequested=false;skillRequested=false;attackRequested=false;pauseRequested=false;
  constructor(){super('Arena');}
  create(){
    this.ink=this.add.graphics();
    this.label=this.add.text(480,34,'',{fontFamily:'Malgun Gothic, sans-serif',fontSize:'17px',color:'#f6e9ff',align:'center'}).setOrigin(.5);
    this.phaseLabel=this.add.text(480,555,'임시 제작 표현 · 전투 능력과 적은 게임용 창작',{fontFamily:'Malgun Gothic, sans-serif',fontSize:'12px',color:'#aab0cf'}).setOrigin(.5);
    this.keys=this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,SPACE,ESC') as Record<string,Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.addCapture(['SPACE','UP','DOWN','LEFT','RIGHT']);
    this.input.keyboard!.on('keydown-SPACE',(event:KeyboardEvent)=>{if(!event.repeat&&this.model.active&&!this.paused)this.dodgeRequested=true;});
    this.input.keyboard!.on('keydown-K',(event:KeyboardEvent)=>{if(!event.repeat&&this.model.active&&!this.paused)this.skillRequested=true;});
    this.input.keyboard!.on('keydown-J',(event:KeyboardEvent)=>{if(!event.repeat&&this.model.active&&!this.paused)this.attackRequested=true;});
    this.input.keyboard!.on('keydown-ESC',(event:KeyboardEvent)=>{if(!event.repeat)this.pauseRequested=true;});
    this.input.on('pointerdown',()=>{if(this.model.active&&!this.paused){this.mouseAttack=true;this.soundFx.unlock();}});
    this.input.on('pointerup',()=>{this.mouseAttack=false;});
    this.game.events.on(Phaser.Core.Events.BLUR,this.blur,this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{this.game.events.off(Phaser.Core.Events.BLUR,this.blur,this);this.soundFx.dispose();});
    this.publish();
  }
  blur(){if(this.model.active){this.paused=true;this.clearInput();this.publish();}}
  clearInput(){if(this.keys)for(const key of Object.values(this.keys))key.reset();this.mouseAttack=false;this.dodgeRequested=false;this.skillRequested=false;this.attackRequested=false;this.pauseRequested=false;}
  start(){this.model.begin();this.paused=false;this.clearInput();this.soundFx.unlock();this.publish();}
  pause(){if(this.model.active){this.paused=!this.paused;this.clearInput();this.soundFx.unlock();this.publish();}}
  publish(){this.onSnapshot(this.model.snapshot(),this.paused);}
  update(time:number,delta:number){
    if(this.pauseRequested){this.pauseRequested=false;this.pause();}
    if(this.model.active&&!this.paused&&this.keys){
      const k=this.keys;const input:Input={x:Number(k.D.isDown||k.RIGHT.isDown)-Number(k.A.isDown||k.LEFT.isDown),y:Number(k.S.isDown||k.DOWN.isDown)-Number(k.W.isDown||k.UP.isDown),attack:k.J.isDown||this.mouseAttack||this.attackRequested,dodge:this.dodgeRequested,skill:this.skillRequested};
      // Substeps preserve warning timing when rendering is slower than 60 fps.
      let remaining=Math.min(delta/1000,.1);
      while(remaining>0){const dt=Math.min(remaining,1/120);this.model.tick(dt,input);this.dodgeRequested=false;this.skillRequested=false;this.attackRequested=false;input.dodge=false;input.skill=false;input.attack=k.J.isDown||this.mouseAttack;remaining-=dt;for(const event of this.model.events){this.soundFx.play(event);if(event==='hit')this.cameras.main.shake(90,.003);}if(!this.model.active)break;}
    }
    this.draw(time);
    if(time-this.lastPublish>80){this.lastPublish=time;this.publish();}
  }
  star(g:Phaser.GameObjects.Graphics,x:number,y:number,points:number,inner:number,outer:number){ const vertices=[];for(let i=0;i<points*2;i++){const a=i*Math.PI/points-Math.PI/2,r=i%2?inner:outer;vertices.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r});}g.fillPoints(vertices,true); }
  ribbon(g:Phaser.GameObjects.Graphics,x:number,y:number,color:number,scale=1){
    g.fillStyle(color,1);g.fillTriangle(x,y,x-16*scale,y-10*scale,x-14*scale,y+9*scale);g.fillTriangle(x,y,x+16*scale,y-10*scale,x+14*scale,y+9*scale);g.fillCircle(x,y,4*scale);
  }
  hero(x:number,y:number,color:number,alpha=1,small=false){
    const g=this.ink,s=small?.7:1;g.fillStyle(0x080d1c,.24*alpha);g.fillEllipse(x,y+25*s,52*s,17*s);
    // Abstract temporary mascot: no official image or traced sprite is used.
    g.fillStyle(color,.24*alpha);g.fillEllipse(x-22*s,y+5*s,25*s,18*s);g.fillEllipse(x+22*s,y+5*s,25*s,18*s);
    g.fillStyle(0xfff0f5,alpha);g.fillRoundedRect(x-20*s,y-20*s,40*s,44*s,16*s);
    g.fillStyle(color,alpha);g.fillTriangle(x-18*s,y+24*s,x+18*s,y+24*s,x,y+5*s);
    g.fillStyle(0x443a5e,alpha);g.fillCircle(x-7*s,y-4*s,2*s);g.fillCircle(x+7*s,y-4*s,2*s);
    g.lineStyle(2,0x443a5e,alpha);g.lineBetween(x-3*s,y+4*s,x+3*s,y+4*s);this.ribbon(g,x,y-23*s,color,s);
    if(!small){g.lineStyle(4,0xe1bdde,alpha);g.lineBetween(x+19,y+13,x+39,y-16);g.fillStyle(0xffe8a3,alpha);this.star(g,x+39,y-16,5,4,9);}
  }
  draw(time:number){
    if(!this.ink)return;const g=this.ink,m=this.model;g.clear();
    g.fillGradientStyle(0x202544,0x202544,0x111c32,0x111c32,1);g.fillRect(0,0,960,580);
    for(let i=0;i<45;i++){const x=(i*139+35)%960,y=(i*91+33)%580;g.fillStyle(0xc5b9ef,.15+Math.sin(time*.0008+i)*.08);g.fillCircle(x,y,i%3===0?2:1);}
    g.lineStyle(2,0x9480ba,.3);g.strokeRoundedRect(33,66,894,475,60);
    g.lineStyle(1,0xa88bc6,.15);g.strokeEllipse(480,300,750,410);g.strokeEllipse(480,300,560,300);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;g.fillStyle(0xada3ce,.25);this.star(g,480+365*Math.cos(a),300+194*Math.sin(a),4,3,7);}
    if(!m.active&&m.phase!=='victory'&&m.phase!=='defeat'){this.hero(480,340,0xffb4d7);this.hero(407,370,0xaad9ff,.8,true);this.hero(553,370,0xffe49d,.8,true);this.label.setText('');return;}
    for(const h of m.hazards){
      const active=h.warn<=0,c=active?0xffe09a:0xff749d;g.fillStyle(c,active?.42:.17);g.lineStyle(active?4:2,c,.95);
      if(h.kind==='circle'){g.fillCircle(h.x,h.y,h.size);g.strokeCircle(h.x,h.y,h.size);g.lineStyle(2,c,.8);g.strokeCircle(h.x,h.y,h.size*(1-Math.max(0,h.warn)/1.2));}
      else if(h.kind==='row'){g.fillRect(34,h.y-h.size,892,h.size*2);g.strokeRect(34,h.y-h.size,892,h.size*2);}
      else{g.fillRect(h.x-h.size,67,h.size*2,472);g.strokeRect(h.x-h.size,67,h.size*2,472);}
    }
    for(const e of m.enemies){
      const boss=e.boss,r=boss?43:21,open=e.vulnerable>0;
      g.fillStyle(0x080b20,.3);g.fillEllipse(e.x,e.y+r,r*2.6,20);
      g.fillStyle(open?0xb493c9:0x65557d,1);g.fillCircle(e.x,e.y,r);
      g.lineStyle(3,open?0xffe7a4:0xa18eb7,.9);g.strokeCircle(e.x,e.y,r);
      g.fillStyle(0xf7dcec,1);g.fillEllipse(e.x-r*.35,e.y-3,7,boss?17:7);g.fillEllipse(e.x+r*.35,e.y-3,7,boss?17:7);
      if(boss){g.lineStyle(3,0xffb4d7,.8);g.strokeTriangle(e.x-r,e.y-r+5,e.x,e.y-r-27,e.x+r,e.y-r+5);this.ribbon(g,e.x,e.y+r,0xd3a2d3,1.2);}
      g.fillStyle(0x14192e,1);g.fillRoundedRect(e.x-r,e.y-r-16,r*2,5,2);
      g.fillStyle(open?0xffdf9d:0xd5b1ee,1);g.fillRoundedRect(e.x-r,e.y-r-16,r*2*Math.max(0,e.hp/e.max),5,2);
    }
    const flicker=m.invulnerable>0&&m.dodging<=0?(Math.sin(time*.035)>0?.45:1):1;
    if(m.dodging>0){g.lineStyle(3,0x99ecd6,.8);g.strokeCircle(m.x,m.y,34);g.lineBetween(m.x-m.dx*60,m.y-m.dy*60,m.x,m.y);}
    this.hero(m.x,m.y,0xffb4d7,flicker);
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
    this.label.setText(m.phase==='boss'?(m.boss?.vulnerable?'빈틈 · 가까이 다가가 반격!':m.hazards.some(h=>h.warn>0)?(m.pattern%2?'원형 낙하 · 원 바깥으로!':'십자 파동 · 띠 바깥으로!'):'마법 잔향과 대치 중'):m.kills>=12?'결계의 중심이 모습을 드러낸다…':'훈련용 마법 잔상 · 붉은 원을 피하세요');
    this.label.setColor(m.boss?.vulnerable?'#ffe49d':'#f6e9ff');
  }
}

