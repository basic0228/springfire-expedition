import assert from 'node:assert/strict';import type {Page} from 'playwright';

/** Check the actual camera projection and interactive surfaces, not just page overflow. */
export async function assertTouchViewport(page:Page){
 const geometry=await page.evaluate(()=>{const s=(window as any).__SPRINGFIRE_CAMPAIGN__,v=window.visualViewport;const box=(selector:string)=>{const r=document.querySelector(selector)!.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};return {renderScale:s.viewport?.renderScale||1,viewport:{x:v?.offsetLeft||0,y:v?.offsetTop||0,w:v?.width||innerWidth,h:v?.height||innerHeight},canvas:box('canvas'),camera:s.cameraView,stick:(()=>{const stick=document.querySelector('.touch-stick')!.getBoundingClientRect(),base=document.querySelector('.stick-base')!.getBoundingClientRect();return {x:base.x+base.width/2-stick.x-stick.width/2,y:base.y+base.height/2-stick.y-stick.height/2};})(),moving:Math.hypot(s.touchInput.move.x,s.touchInput.move.y)>0,controls:[...document.querySelectorAll<HTMLElement>('.mobile-controls button,.touch-game>header button')].filter(el=>el.offsetWidth&&getComputedStyle(el).visibility!=='hidden').map(el=>{const r=el.getBoundingClientRect();return {name:el.dataset.touch||el.dataset.action,x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};})};});
 const {viewport:v,canvas:c,camera,renderScale:f}=geometry;
 assert.ok(camera?.mobile,'Touch play must use the follow camera');
 assert.ok(Math.abs(c.x-v.x)<=1&&Math.abs(c.y-v.y)<=1&&Math.abs(c.w-v.w)<=1&&Math.abs(c.h-v.h)<=1,'Canvas must fill the visible browser viewport');
 for(const control of geometry.controls){assert.ok(control.w/f>=43.9&&control.h/f>=43.9,'Touch size: '+control.name);assert.ok(control.x>=v.x-1&&control.y>=v.y-1&&control.right<=v.x+v.w+1&&control.bottom<=v.y+v.h+1,'Unreachable touch control: '+control.name);}
 for(let i=0;i<geometry.controls.length;i++)for(const b of geometry.controls.slice(i+1)){
  const a=geometry.controls[i];assert.ok(Math.min(a.right,b.right)-Math.max(a.x,b.x)<=1||Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)<=1,'Overlapping controls: '+a.name+' / '+b.name);
 }
 const health=await page.locator('.team').boundingBox();assert.ok(health);
 assert.ok(!geometry.controls.filter(b=>['field-map','story-replay','menu'].includes(b.name||'')).some(b=>Math.min(health.x+health.width,b.right)-Math.max(health.x,b.x)>1&&Math.min(health.y+health.height,b.bottom)-Math.max(health.y,b.y)>1),'Health must not overlap header controls');
 if(!geometry.moving)assert.ok(Math.abs(geometry.stick.x)<=1&&Math.abs(geometry.stick.y)<=1,'Idle stick must stay centered after responsive changes');
 const at=camera.playerScreen;assert.ok(at&&at.x>0&&at.y>0&&at.x<c.w/f&&at.y<c.h/f,'Player must stay visible');
 const hud=await page.locator('.team,.topline,.mission,.combat-feedback').evaluateAll(els=>els.filter(el=>(el as HTMLElement).offsetHeight&&getComputedStyle(el).visibility!=='hidden').map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom};}));
 assert.ok(!hud.some(b=>at.x*f+c.x>b.x&&at.x*f+c.x<b.right&&at.y*f+c.y>b.y&&at.y*f+c.y<b.bottom),'HUD notices must leave the player projection clear');
 assert.ok(!geometry.controls.some(b=>at.x*f+c.x>b.x-8&&at.x*f+c.x<b.right+8&&at.y*f+c.y>b.y-8&&at.y*f+c.y<b.bottom+8),'Controls must leave the player projection clear');
 return geometry;
}
