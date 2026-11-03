/** Own multi-touch gestures only while the live battlefield owns the surface.
 * Keep single taps (including header clicks) and document/panel scrolling native.
 */
export function guardPlayGestures(surface:HTMLElement,active:()=>boolean){
 const gesture=(event:Event)=>{if(active()&&event.cancelable)event.preventDefault();};
 const pinch=(event:TouchEvent)=>{if(event.touches.length>1)gesture(event);};
 const options={capture:true,passive:false};
 surface.addEventListener('touchstart',pinch,options);
 surface.addEventListener('touchmove',pinch,options);
 surface.addEventListener('gesturestart',gesture,options);
 surface.addEventListener('gesturechange',gesture,options);
 return ()=>{
  surface.removeEventListener('touchstart',pinch,true);
  surface.removeEventListener('touchmove',pinch,true);
  surface.removeEventListener('gesturestart',gesture,true);
  surface.removeEventListener('gesturechange',gesture,true);
 };
}
