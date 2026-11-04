import type {Point} from './expedition';

// Bound the chord's distance from the true arc in world pixels. Combat/collision
// still use the original analytic circle, radius and angle.
export const ARC_ERROR=.125;
export function arcPoints(x:number,y:number,radius:number,start:number,end:number,anticlockwise=false):Point[]{
 const full=Math.PI*2;let sweep=end-start;
 if(anticlockwise){if(sweep<-full)sweep=-full;else if(sweep>0)sweep=-full+sweep%full;}
 else if(sweep>full)sweep=full;else if(sweep<0)sweep=full+sweep%full;
 const r=Math.abs(radius),step=r>ARC_ERROR?2*Math.acos(1-ARC_ERROR/r):Math.PI;
 const count=Math.max(1,Math.ceil(Math.abs(sweep)/step)),points:Point[]=[];
 for(let i=0;i<=count;i++){const angle=start+sweep*i/count;points.push({x:x+Math.cos(angle)*radius,y:y+Math.sin(angle)*radius});}
 return points;
}
