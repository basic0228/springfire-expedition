// Test-only deterministic rendering fixtures. Not included in the production build.
import {createApp} from 'vue';import App from '../../src/App.vue';import '../../src/style.css';import {Arena} from '../../src/game/scene';
let arena:Arena;const create=Arena.prototype.create;Arena.prototype.create=function(){arena=this;create.call(this);};
createApp(App).mount('#app');
Object.defineProperty(window,'__QA_CLARITY__',{value:(state:'ready'|'bond'|'cooldown'|'both',pattern=1,stage:'warning'|'active'|'post'='active')=>{
 const m=arena.model;m.enemies=[];m.spawn(true);m.phase='boss';m.boss!.next=99;m.boss!.vulnerable=stage==='warning'?0:2;
 m.bond=state==='ready'||state==='cooldown'?100:47;m.skillCd=state==='cooldown'||state==='both'?.000001:0;
 const base={id:999,x:480,y:380,size:pattern===1?100:38,warn:stage==='warning'?1:0,active:.3,hit:false,owner:m.boss!.id};
 m.hazards=stage==='post'?[]:pattern===1?[{...base,kind:'circle'}]:[{...base,kind:'row'},{...base,id:1000,kind:'column'}];
 arena.paused=true;arena.publish();
 },configurable:true});
