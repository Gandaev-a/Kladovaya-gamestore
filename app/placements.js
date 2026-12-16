'use strict';
// Local, non-interactive artwork. The pack and its order icon share the same wrapper.
function packetArt(small){
  const w=small?25:49,h=small?22:36,a=new Art(w,h);
  a.r(1,1,w-2,h-2,edge);
  a.r(2,2,w-4,h-4,'#08728a');a.r(2,3,w-6,h-7,'#0cc7bb');
  for(const y of [0,h-5]){
    a.r(0,y,w,5,edge);a.r(1,y+1,w-2,3,'#0491a0');
    a.r(1,y+1,w-2,1,'#73ffe3');
    for(let i=3;i<w-1;i+=3)a.r(i,y+1,1,3,'#13c6b6');
  }
  a.r(2,small?6:8,w-4,small?10:20,cream);
  function orange(x,y){
    a.e(x,y,3,3,'#fa6219');a.e(x-1,y-1,2,2,'#ffb828');
    a.p(x-2,y-2,cream);a.r(x,y-4,3,2,'#009272');
  }
  if(small)orange(12,11);
  else{
    orange(7,14);orange(41,14);
    letters(a,'ВАША',13,10,edge);
    letters(a,'РЕКЛАМА',4,19,edge);
  }
  return a;
}
const adPack=packetArt(false),adIcon=packetArt(true);

function crateLabel(a,x,y){
  a.r(x-23,y,47,19,'#9b4128');a.r(x-22,y,45,18,cream);
  for(const dx of [-17,17])a.p(x+dx-1,y+3,'#bc7952',2);
  letters(a,'ВАША',x-11,y+1,edge);
  letters(a,'РЕКЛАМА',x-20,y+10,edge);
}
function honeySign(a){
  for(const x of [88,168]){
    a.r(x,0,3,9,edge);a.r(x+1,0,1,9,gold);
  }
  a.r(77,6,105,19,edge);a.r(80,4,99,23,edge);
  a.r(79,7,101,15,'#d76119');a.r(81,6,97,18,gold);
  a.r(81,7,97,2,lit);a.r(82,9,95,13,'#392047');
  for(const x of [87,171])sparkle(a,x,15,2,sun);
  letters(a,'ВАША РЕКЛАМА',94,12,cream);
  for(const x of [85,159,165]){
    a.r(x,23,3,x===159?6:4,'#ffad17');a.p(x,24,lit);
  }
}
function billboardArt(){
  const a=new Art(73,39);
  a.r(0,5,73,33,edge);a.r(2,4,69,35,edge);
  a.r(2,6,69,29,brandOrange);a.r(3,6,67,28,sun);
  a.r(4,7,65,26,a.grad(7,33,'#444a9c','#191944'));
  letters(a,'ТУТ БУДЕТ',10,11,cream);
  letters(a,'РЕКЛАМА',16,22,sun);
  for(const x of [9,63])sparkle(a,x,25,2,'#65ffe5');
  // Snow cap and two lights on the lower rail.
  a.r(1,4,71,3,ice);a.r(3,2,67,3,light);
  for(const [x,w] of [[6,13],[25,9],[51,16]])a.r(x,1,w,3,light);
  for(const x of [5,23,64])a.r(x,6,3,3,ice);
  for(const x of [15,53]){
    a.r(x-1,34,7,4,edge);a.r(x,34,5,2,lit);a.glow(x+2,34,7,'#ffc44288');
  }
  return a;
}
const adBoard=billboardArt();
function drawBillboard(a,v,{side,progress}){
  const scale=Math.min(2,v.w/210),w=round(adBoard.w*scale),h=round(adBoard.h*scale);
  // Keep the entire face beside the road until it passes the camera.
  const exit=Math.max(0,(progress-.78)/.22)**2;
  const gap=round((7-5*progress)*scale-(w+8)*exit);
  const x=side>0?v.w-gap-w:gap,cx=x+Math.floor(w/2);
  const bottom=v.H+round(-6+20*progress),foot=streetY(v,.22+.10*progress);
  const post=round(3*scale);
  a.e(cx,foot,post*3,3,'#17194275');
  a.r(cx-post,bottom,2*post,foot-bottom,edge);
  a.r(cx-post+1,bottom,post,foot-bottom,'#656eab');
  a.r(cx-post+1,bottom,1,foot-bottom,ice);
  a.r(cx-2*post,foot-5,4*post,6,edge);
  a.r(cx-2*post,foot-5,4*post,2,light);
  a.put(adBoard,x,bottom-h,w,h);
}
