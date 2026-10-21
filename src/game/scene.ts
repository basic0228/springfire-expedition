import Phaser from 'phaser';
import { Combat, type Input } from './combat';
import {BattlePresenter} from './presenter';
import {FocusGuard} from './focus-guard';
import { AudioEngine } from './audio';
export type Snapshot = ReturnType<Combat['snapshot']>;
export class Arena extends Phaser.Scene {
  model=new Combat();soundFx=new AudioEngine();paused=false;keys!:Record<string,Phaser.Input.Keyboard.Key>;
  presenter!:BattlePresenter;focusGuard?:FocusGuard;cleaned=false;lastSuspendReason='';
  static liveScenes=0;
  graphicsOnly=false;
  onSnapshot:(s:Snapshot,paused:boolean)=>void=()=>{};lastPublish=0;mouseAttack=false;
  dodgeRequested=false;skillRequested=false;attackRequested=false;pauseRequested=false;
  constructor(){super('Arena');}
  preload(){BattlePresenter.preload(this);}
  create(){
    this.cleaned=false;Arena.liveScenes++;
    this.presenter=new BattlePresenter(this);
    this.presenter.forceGraphics=this.graphicsOnly;
    this.keys=this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,SPACE,ESC') as Record<string,Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.addCapture(['SPACE','UP','DOWN','LEFT','RIGHT']);
    this.input.keyboard!.on('keydown-SPACE',(event:KeyboardEvent)=>{if(!event.repeat&&this.model.active&&!this.paused)this.dodgeRequested=true;});
    this.input.keyboard!.on('keydown-K',(event:KeyboardEvent)=>{if(!event.repeat&&this.model.active&&!this.paused)this.skillRequested=true;});
    this.input.keyboard!.on('keydown-J',(event:KeyboardEvent)=>{if(!event.repeat&&this.model.active&&!this.paused)this.attackRequested=true;});
    this.input.keyboard!.on('keydown-ESC',(event:KeyboardEvent)=>{if(!event.repeat)this.pauseRequested=true;});
    this.input.on('pointerdown',()=>{if(this.model.active&&!this.paused){this.mouseAttack=true;this.soundFx.unlock();}});
    this.input.on('pointerup',()=>{this.mouseAttack=false;});
    this.focusGuard=new FocusGuard(reason=>{this.lastSuspendReason=reason;this.blur();});
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,this.cleanup,this);
    this.events.once(Phaser.Scenes.Events.DESTROY,this.cleanup,this);
    this.publish();
  }
  cleanup(){if(this.cleaned)return;this.cleaned=true;Arena.liveScenes--;this.clearInput();this.focusGuard?.dispose();this.input.keyboard?.removeAllListeners();this.input.removeAllListeners('pointerdown');this.input.removeAllListeners('pointerup');this.presenter?.destroy();this.soundFx.dispose();}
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
    this.presenter.draw(this.model,time);
    if(time-this.lastPublish>80){this.lastPublish=time;this.publish();}
  }
}
