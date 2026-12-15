'use strict';
// Pixel primitives. One world pixel is 1/400 of a landscape viewport's height.
const round = Math.round, clamp = (n,l,h) => Math.min(h,Math.max(l,n));
function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
class Art {
  constructor(w,h,canvas=document.createElement('canvas')){
    this.el=canvas;
    canvas.width=this.w=round(w);
    canvas.height=this.h=round(h);
    this.c=canvas.getContext('2d');
    this.c.imageSmoothingEnabled=false;
  }
  r(x,y,w,h,color) {
    this.c.fillStyle=color;
    this.c.fillRect(round(x),round(y),round(w),round(h));
  }
  p(x,y,color,n=1){this.r(x,y,n,n,color)}
  l(x,y,u,v,color,n=1){
    const len=Math.max(1,Math.ceil(Math.abs(x-u)),Math.ceil(Math.abs(y-v)));
    for(let i=0;i<=len;i++)this.p(x+(u-x)*i/len,y+(v-y)*i/len,color,n);
  }
  poly(coords,col) {
    const ys=coords.filter((_,i)=>i%2), max=Math.max(...ys);
    for(let y=Math.min(...ys);y<max;y++){
      const xs=[];
      for(let j=coords.length-2,i=0;i<coords.length;j=i,i+=2){
        let y0=coords[j+1],y1=coords[i+1];
        if((y0>y)!=(y1>y))xs.push(round(coords[j]+(coords[i]-coords[j])*(y-y0)/(y1-y0)));
      }
      xs.sort((a,b)=>a-b);
      for(let i=0;i<xs.length;i+=2)this.r(xs[i],y,xs[i+1]-xs[i]+1,1,col);
    }
  }
  e(x,y,a,b,col) {
    for(let i=-Math.floor(b);i<=b;i++){
      const dx=round(a*Math.sqrt(1-i*i/(b*b || 1)));
      this.r(x-dx,y+i,dx*2+1,1,col);
    }
  }
  grad(y,y2,...colors){
    const g=this.c.createLinearGradient(0,y,0,y2);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  glow(x,y,r,col){
    const g=this.c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    this.r(x-r,y-r,r*2,r*2,g);
  }
  put(pic,x,y,w=pic.w,h=pic.h) {
    this.c.drawImage(pic.el,round(x),round(y),round(w),round(h));
  }
  stamp(pic,x,base,scale=1){
    const w=round(pic.w*scale),h=round(pic.h*scale);
    this.put(pic,round(x)-Math.floor(w/2),base-h,w,h);
  }
}
function sparkle(a,x,y,k=2,col='#fffac7'){
  a.r(x-k,y,k*2+1,1,col);a.r(x,y-k,1,k*2+1,col);
  if(k>=3)a.r(x-1,y-1,3,3,col);
  a.p(x,y,'#ffffff');
}
