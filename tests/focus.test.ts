import test from 'node:test';
import assert from 'node:assert/strict';
import {FocusGuard} from '../src/game/focus-guard';
test('PQ02 blur, hidden and pagehide suspend, visible change does not resume',()=>{
 const w=new EventTarget(),d=Object.assign(new EventTarget(),{hidden:false});const reasons:string[]=[];
 const guard=new FocusGuard(reason=>reasons.push(reason),w,d);
 w.dispatchEvent(new Event('blur'));d.dispatchEvent(new Event('visibilitychange'));
 assert.deepEqual(reasons,['window-blur']);
 d.hidden=true;d.dispatchEvent(new Event('visibilitychange'));w.dispatchEvent(new Event('pagehide'));
 assert.deepEqual(reasons,['window-blur','document-hidden','page-hide']);
 guard.dispose();guard.dispose();w.dispatchEvent(new Event('blur'));d.dispatchEvent(new Event('visibilitychange'));
 assert.equal(reasons.length,3);assert.equal(FocusGuard.active,0);
});
test('PQ02 ten listener ownership cycles leave only the current guard active',()=>{
 const w=new EventTarget(),d=Object.assign(new EventTarget(),{hidden:true});let suspensions=0;
 for(let i=0;i<10;i++){
  const g=new FocusGuard(()=>suspensions++,w,d);assert.equal(FocusGuard.active,1);
  w.dispatchEvent(new Event('blur'));g.dispose();assert.equal(FocusGuard.active,0);
  w.dispatchEvent(new Event('blur'));
 }
 assert.equal(suspensions,10);
});

