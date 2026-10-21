import Phaser from 'phaser';
import {BattlePresenter} from '../../src/game/presenter';
import {Combat} from '../../src/game/combat';
class Fixture extends Phaser.Scene {
 model=new Combat();presenter!:BattlePresenter;
 preload(){BattlePresenter.preload(this);}
 create(){
  this.presenter=new BattlePresenter(this);this.model.begin();this.model.spawn(true);this.model.spawn();this.model.phase='boss';this.model.enemies[0].x=600;this.model.enemies[1].x=360;this.model.enemies[1].y=180;this.model.x=450;this.model.y=370;this.model.effects=[];
  this.model.hazards=[{id:99,owner:1,kind:'circle',x:340,y:310,size:100,warn:.6,active:.3,hit:false},{id:100,owner:1,kind:'row',x:480,y:370,size:38,warn:.8,active:.3,hit:false}];
  document.querySelector('#graphics')!.addEventListener('click',()=>{this.presenter.forceGraphics=true;});
  document.querySelector('#asset')!.addEventListener('click',()=>{this.presenter.forceGraphics=false;});
  document.querySelector('#remove')!.addEventListener('click',()=>{if(this.textures.exists('player-idle'))this.textures.remove('player-idle');});
  Object.defineProperty(window,'__QA_PRESENTATION__',{get:()=>({model:this.model.snapshot(),visual:this.presenter.diagnostics()})});
 }
 update(time:number){this.presenter.draw(this.model,time);}
}
new Phaser.Game({type:Phaser.AUTO,parent:'arena',width:960,height:580,scene:Fixture,banner:false,audio:{noAudio:true}});
