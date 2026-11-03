/** Own gestures for the whole game session, including overlays outside the game root.
 * Combat controls use pointer events: suppress their native touch defaults from the
 * first tap, so rapid taps cannot become Safari double-tap zoom. Native dialog clicks
 * and one-finger scrolling remain available.
 */
export function guardPlayGestures(surface:HTMLElement,active:()=>boolean){
 const doc=surface.ownerDocument;let owned=false;
 const control=(target:EventTarget|null)=>target instanceof Element&&!!target.closest('.mobile-controls [data-touch],.canvas-host');
 const cancel=(event:Event)=>{if(event.cancelable)event.preventDefault();};
 const gesture=(event:Event)=>{if(active()||owned)cancel(event);};
 const start=(event:TouchEvent)=>{owned=owned||active();if(owned&&(event.touches.length>1||control(event.target)))cancel(event);};
 const move=(event:TouchEvent)=>{if((active()||owned)&&event.touches.length>1)cancel(event);};
 const end=(event:TouchEvent)=>{if((active()||owned)&&control(event.target))cancel(event);if(!event.touches.length)owned=false;};
 const options={capture:true,passive:false};
 doc.addEventListener('touchstart',start,options);
 doc.addEventListener('touchmove',move,options);
 doc.addEventListener('touchend',end,options);
 doc.addEventListener('touchcancel',end,options);
 for(const type of ['gesturestart','gesturechange','gestureend'])doc.addEventListener(type,gesture,options);
 return ()=>{
  doc.removeEventListener('touchstart',start,true);doc.removeEventListener('touchmove',move,true);
  doc.removeEventListener('touchend',end,true);doc.removeEventListener('touchcancel',end,true);
  for(const type of ['gesturestart','gesturechange','gestureend'])doc.removeEventListener(type,gesture,true);
 };
}
