// Runtime atlas packing: generation is preserved verbatim; crop regions were visually inspected.
// Source sheet is 1254x1254 with uneven row spacing. Normalize into a 4x4 renderer texture.
export function packSprites(image:HTMLImageElement){const c=document.createElement('canvas');c.width=c.height=1024;const ctx=c.getContext('2d')!;
 const rows=[[0,360],[370,650],[665,925],[935,1254]],cols=[[0,308,620,960,1254],[0,312,628,975,1254],[0,318,628,975,1254],[0,312,625,974,1254]];
 for(let r=0;r<4;r++)for(let col=0;col<4;col++){const x=cols[r][col],y=rows[r][0],w=cols[r][col+1]-x,h=rows[r][1]-y,s=Math.min(236/w,236/h);ctx.drawImage(image,x*image.width/1254,y*image.height/1254,w*image.width/1254,h*image.height/1254,col*256+(256-w*s)/2,r*256+(256-h*s)/2,w*s,h*s);}
 return c;
}
