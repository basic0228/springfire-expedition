import Phaser from 'phaser';
import { Combat, type Input } from './combat';
import {BattlePresenter} from './presenter';
import {FocusGuard} from './focus-guard';
import { AudioEngine } from './audio';
import {InputReleaseGate} from '../ui/input-release-gate';
import {AttackFeedback,viewCues,type ViewCues} from '../ui/view-cues';
export type Snapshot = ReturnType<Combat['snapshot']> & {view:ViewCues};
export class Arena extends Phaser.Scene {
  model=new Combat();soundFx=new AudioEngine();paused=false;keys!:Record<string,Phaser.Input.Keyboard.Key>;
  presenter!:BattlePresenter;focusGuard?:FocusGuard;cleaned=false;lastSuspendReason='';
  static liveScenes=0;
  graphicsOnly=false;
  readonly releaseGate=new InputReleaseGate();
  readonly attackFeedback=new AttackFeedback();
  onSuspend:(reason:string)=>void=()=>{};
  private readonly heldDown=(event:KeyboardEvent)=>this.releaseGate.down(event.code);
  private readonly heldUp=(event:KeyboardEvent)=>this.releaseGate.up(event.code);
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
    window.addEventListener('keydown',this.heldDown,true);window.addEventListener('keyup',this.heldUp,true);
    this.input.keyboard!.on('keydown-SPACE',(event:KeyboardEvent)=>{if(!event.repeat&&!this.releaseGate.isBlocked('Space')&&this.model.active&&!this.paused)this.dodgeRequested=true;});
    this.input.keyboard!.on('keydown-K',(event:KeyboardEvent)=>{if(!event.repeat&&!this.releaseGate.isBlocked('KeyK')&&this.model.active&&!this.paused)this.skillRequested=true;});
    this.input.keyboard!.on('keydown-J',(event:KeyboardEvent)=>{if(!event.repeat&&!this.releaseGate.isBlocked('KeyJ')&&this.model.active&&!this.paused)this.attackRequested=true;});
    this.input.keyboard!.on('keydown-ESC',(event:KeyboardEvent)=>{if(!event.repeat)this.pauseRequested=true;});
    this.input.on('pointerdown',()=>{if(this.model.active&&!this.paused){this.mouseAttack=true;this.soundFx.unlock();}});
    this.input.on('pointerup',()=>{this.mouseAttack=false;});
    this.focusGuard=new FocusGuard(reason=>{this.lastSuspendReason=reason;this.blur();this.onSuspend(reason);});
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,this.cleanup,this);
    this.events.once(Phaser.Scenes.Events.DESTROY,this.cleanup,this);
    this.publish();
  }
  cleanup(){if(this.cleaned)return;this.cleaned=true;Arena.liveScenes--;this.clearInput();this.releaseGate.reset();window.removeEventListener('keydown',this.heldDown,true);window.removeEventListener('keyup',this.heldUp,true);this.focusGuard?.dispose();this.input.keyboard?.removeAllListeners();this.input.removeAllListeners('pointerdown');this.input.removeAllListeners('pointerup');this.presenter?.destroy();this.soundFx.dispose();}
  blur(){this.clearInput();this.releaseGate.reset();if(this.model.active){this.paused=true;this.publish();}}
  clearInput(){if(this.keys)for(const key of Object.values(this.keys))key.reset();this.mouseAttack=false;this.dodgeRequested=false;this.skillRequested=false;this.attackRequested=false;this.pauseRequested=false;}
  start(){this.releaseGate.blockHeld();this.model.begin();this.paused=false;this.clearInput();this.soundFx.unlock();this.publish();}
  pause(){if(this.model.active){this.paused=!this.paused;if(!this.paused)this.releaseGate.blockHeld();this.clearInput();this.soundFx.unlock();this.publish();}}
  publish(){this.onSnapshot({...this.model.snapshot(),view:viewCues(this.model,this.attackFeedback.read(this.model))},this.paused);}
  update(time:number,delta:number){
    if(this.pauseRequested){this.pauseRequested=false;this.pause();}
    if(this.model.active&&!this.paused&&this.keys){
      const k=this.keys,down=(name:string,code:string)=>k[name].isDown&&!this.releaseGate.isBlocked(code);
      const attackHeld=down('J','KeyJ')||this.mouseAttack;
      const input:Input={x:Number(down('D','KeyD')||down('RIGHT','ArrowRight'))-Number(down('A','KeyA')||down('LEFT','ArrowLeft')),y:Number(down('S','KeyS')||down('DOWN','ArrowDown'))-Number(down('W','KeyW')||down('UP','ArrowUp')),attack:attackHeld||this.attackRequested,dodge:this.dodgeRequested,skill:this.skillRequested};
      // Substeps preserve warning timing when rendering is slower than 60 fps.
      let remaining=Math.min(delta/1000,.1);
      while(remaining>0){const dt=Math.min(remaining,1/120);this.model.tick(dt,input);this.dodgeRequested=false;this.skillRequested=false;this.attackRequested=false;input.dodge=false;input.skill=false;input.attack=attackHeld;remaining-=dt;for(const event of this.model.events){this.soundFx.play(event);if(event==='hit')this.cameras.main.shake(90,.003);}if(!this.model.active)break;}
    }
    this.attackFeedback.observe(this.model);
    this.presenter.draw(this.model,time,this.attackFeedback.read(this.model));
    if(time-this.lastPublish>80){this.lastPublish=time;this.publish();}
  }
}
