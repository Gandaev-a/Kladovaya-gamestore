'use strict';
// The skyline is a theatrical panorama. Buildings are separate sprites so the
// spires can frame the road in both portrait and landscape.
const ink='#242456', shade='#615990', lilac='#978aca', ice='#c3d6fc', light='#fff9ee',
 rose='#ffcab6', gold='#ffb555', lit='#ffef9f', aqua='#40d4dd', teal='#1486ae', sea='#125587';
function crescent(a,x,y){
  a.l(x,y,x,y+6,gold);
  a.p(x,y+3,lit,2);a.r(x-1,y,3,1,lit);
  a.r(x-2,y-2,1,2,gold);a.p(x+1,y-1,lit);
  a.p(x-1,y-3,lit);
}
function arch(a,x,y,w,h,frame,col){
  a.r(x-w,y+2,2*w+1,h-2,frame);
  a.r(x-w+1,y+1,w*2-1,h-1,frame);a.p(x,y,frame);
  a.r(x-w+1,y+3,2*w-1,h-4,col);a.p(x,y+2,col);
}
function minaret(a,x,y,h,s=1){
  crescent(a,x,y);
  a.poly([x-4,y+27,x,y+5,x+4,y+27],ink);
  a.poly([x-2,y+26,x,y+6,x+2,y+26],teal);
  a.l(x,y+7,x+s*3,y+25,aqua);
  a.r(x-3,y+28,7,h-28,lilac);a.r(x-1,y+27,4,h-27,ice);a.r(x+1,y+28,2,h-28,light);
  for(let i=0;i<2;i++){
    let b=y+26+i*12;
    a.r(x-4,b,9,10,shade);a.r(x-3,b+1,7,9,rose);
    a.r(x,b+1,4,9,light);
    for(let j=-2;j<=2;j+=2){
      a.r(x+j,b+4,1,5,ink);a.r(x+j,b+5,1,3,j===0?lit:gold);
    }
    a.r(x-5,b,11,2,sea);a.r(x-4,b-1,9,1,light);
    a.r(x-5,b+9,11,2,lilac);a.r(x-4,b+9,9,1,light);
    a.r(x-3,b+11,7,1,shade);
  }
  for(let i=0;i<3;i++){
    const b=y+55+i*13;
    a.r(x,b,1,4,shade);a.r(x-3,b+8,7,1,lilac);a.r(x-1,b+7,5,1,light);
  }
  a.r(x-4,y+h-15,9,15,ice);a.r(x-4,y+h-15,3,15,lilac);
  a.r(x+2,y+h-15,2,15,light);a.r(x-4,y+h-15,9,1,teal);
}
function kupol(a,x,y,r) {
  // Turquoise enamel with a scale pattern, gilded finial and snow.
  crescent(a,x,y-r-10);
  a.p(x-1,y-r-4,gold,3);a.p(x,y-r-4,lit);
  for(let i=0;i<=r;i++){
    const w=round(r*Math.sqrt(1-(1-i/r)**2));
    a.r(x-w,y-r+i,w*2+1,1,sea);
    a.r(x-w*.64,y-r+i,w*1.57,1,teal);
    a.r(x+w*.24,y-r+i,w*.54,1,'#23b8cb');
    a.r(x+w*.59,y-r+i,w*.21,1,aqua);
    if(i<2)a.r(x-w,y-r+i,w*2+1,1,light);
    if(i%3===0)for(let j=-w+2;j<w-1;j+=4)a.p(x+j,y-r+i,j>0?ice:aqua);
  }
  a.r(x-r,y,r*2+1,2,ink);
  a.r(x-r,y,r*2,1,aqua);
}
function mosque(){
  const a=new Art(125,139);
  for(const x of [30,94])minaret(a,x,15,111);
  a.r(17,96,92,42,lilac);a.r(27,82,70,43,ice);
  for(const x of [24,100]){
    a.r(x-6,77,13,35,light);a.r(x-6,78,4,34,lilac);
    for(let i=-1;i<=1;i++)arch(a,x+i*4,78,1,10,shade,lit);
    kupol(a,x,77,6);
  }
  kupol(a,62,70,22);
  for(let i=-2;i<=2;i++){
    let x=62+i*8,y=69+Math.abs(i)*2;
    a.poly([x-6,y+5,x,y-4,x+6,y+5],ice);
    a.l(x,y-5,x+6,y+4,light,2);
    a.poly([x-3,y+6,x,y-1,x+3,y+6],ink);
  }
  a.e(62,95,34,22,sea);a.e(62,94,32,22,aqua);a.e(62,95,31,22,ice);
  for(let i of [-2,2,-1,1,0]){
    const x=62+i*13,y=76+Math.abs(i)*5;
    a.poly([x-11,120,x-11,y+10,x,y-3,x+11,y+10,x+11,120],shade);
    a.poly([x-10,119,x-10,y+11,x,y-2,x+10,y+10,x+10,119],ice);
    a.l(x-11,y+8,x,y-4,teal,2);a.l(x,y-4,x+10,y+8,sea,2);
    a.l(x-10,y+6,x,y-5,light,2);a.l(x,y-5,x+10,y+6,light,2);
    a.poly([x,y-1,x+9,y+10,x+9,119,x,119],light);
    for(let j=-1;j<2;j++){
      const b=y+4+Math.abs(j)*6;
      arch(a,x+j*5,b,2,117-b,shade,ink);
      a.r(x+j*5,b+4,1,113-b,gold);
      a.r(x+j*5,b+7,1,109-b,lit);
      a.r(x+j*5-1,104,3,1,shade);a.r(x+j*5-1,110,3,1,shade);
    }
    a.r(x-7,117,15,2,lilac);
  }
  for(let x of [11,113])minaret(a,x,4,129);
  a.r(7,119,111,20,shade);a.r(8,121,109,18,lilac);
  for(let x=10;x<118;x+=8){
    a.r(x,121,7,18,ice);arch(a,x+3,123,2,9,shade,gold);a.r(x+3,126,1,4,lit);
    a.r(x+6,121,1,16,light);
  }
  a.r(6,119,113,2,light);a.r(6,132,113,2,light);
  for(let x of [7,20,38,53,71,86,104,117]){
    a.r(x-2,107,5,14,lilac);a.r(x,107,3,14,light);
    a.poly([x-3,108,x,101,x+3,108],teal);a.p(x,101,gold);
  }
  return a;
}
function tower(red){
  const a=new Art(63,154),x=31;
  const dark=red?'#732f50':shade, mid=red?'#be5150':lilac, face=red?'#ea7650':ice, rim=red?'#ffad6c':rose;
  function level(w,y,h,n){
    a.r(x-w,y,2*w+1,h,dark);a.r(x-w+2,y,w*2-2,h,mid);
    a.r(x-w,y,w*1.37,h,face);a.r(x-w+1,y,2,h,rim);
    a.r(x+round(.36*w),y,2,h,dark);
    a.r(x-w,y,2*w+1,2,dark);
    for(let i=0;i<n;i++){
      const u=x-w+round((.5+i)*w*1.35/n);
      arch(a,u,y+4,w<10?1:2,h-7,dark,ink);
      a.r(u,y+7,1,h-11,gold);a.r(u,y+8,1,h-14,lit);
      if(w>12)a.r(u-3,y+4,1,h-5,rim);
    }
    a.r(x+w-3,y+4,1,h-6,dark);
    a.r(x-w-2,y-1,w*2+5,2,dark);a.r(x-w-1,y-2,w*2+3,2,lilac);
    a.r(x-w-2,y-2,w*1.4,2,light);a.r(x-w-1,y-3,w*2+3,1,light);
    a.r(x-w-1,y+h-2,w*2+3,2,rim);
  }
  if(red){
    crescent(a,x,4);
    a.l(x,9,x,15,ink);a.p(x-1,10,gold,3);
    a.poly([x-7,49,x,12,x+7,49],ink);
    a.poly([x-6,49,x,14,x+2,49],sea);a.l(x-6,48,x,14,aqua);
    level(6,50,12,2);level(9,62,15,2);level(12,77,15,2);level(16,92,18,3);
    level(21,110,20,4);level(27,130,24,4);
    arch(a,x-7,132,6,24,dark,ink);
    a.l(x-13,151,x-13,139,rim);
  }else{
    sparkle(a,x,8,4,gold);a.l(x,10,x,19,gold);
    a.poly([x-12,65,x,14,x+12,65],shade);
    a.poly([x-12,65,x,14,x+4,65],light);
    a.l(x-11,63,x,15,rose,2);
    level(12,66,21,3);level(16,87,27,3);level(25,114,40,4);
    a.e(x-4,99,11,11,light);a.e(x-4,99,10,10,ink);a.e(x-4,99,8,8,gold);a.e(x-4,99,7,7,'#343064');
    a.l(x-4,99,x-4,93,light);a.l(x-4,99,x,102,light);
    arch(a,x-7,123,9,31,shade,ink);
  }
  return a;
}
function theatre(){
  const a=new Art(128,70);
  a.r(0,27,128,43,lilac);a.r(0,26,128,3,light);a.r(7,21,114,5,ice);
  for(let i=0;i<15;i++)arch(a,8+i*8,33,3,25,shade,gold);
  a.r(20,25,88,41,shade);
  for(let i=0;i<7;i++){
    a.r(26+i*12,32,5,22,gold);a.r(27+i*12,33,3,20,lit);
    a.r(25+i*12,44,7,2,midnight);
  }
  for(let x=22;x<=106;x+=12){
    a.r(x-2,26,5,35,ice);a.r(x-2,26,2,35,light);
    a.r(x-3,29,7,2,rose);a.r(x-3,59,7,3,light);
  }
  a.poly([12,25,64,5,116,25],light);a.poly([20,24,64,8,108,24],lilac);
  a.l(14,26,114,26,light,2);
  a.e(64,17,5,5,rose);a.e(64,17,4,4,gold);
  a.r(16,62,96,2,light);a.r(11,66,106,2,ice);
  return a;
}
const midnight='#292959';
function wall(a,x0,x1,y,slope,s){
  for(let i=x0;i<x1;i++){
    const y0=y+round((i-x0)*slope),h=(i-x0)%round(7*s)<4*s?round(4*s):0;
    a.r(i,y0-h,1,22+h,lilac);
    a.r(i,y0-h,1,2,light);a.r(i,y0-h+2,1,4+h,ice);
    a.r(i,y0+7,1,1,rose);
    if((i-x0)%round(12*s)<2*s)a.r(i,y0+10,1,3,shade);
  }
}
function cloudBand(a,rand,y,density,height,colors){
  const w=a.w;
  const noise=Array.from({length:Math.ceil(w/8)+3},()=>rand());
  function value(x,k){
    const t=x/k,j=Math.floor(t);
    return noise[j]+(noise[j+1]-noise[j])*(t-j);
  }
  const spans=[];
  for(let x=0;x<w;x++){
    let n=(.46*value(x,49)+.39*value(x,18)+.15*value(x,8));
    let h=Math.max(0,round((n-density)*height));
    const b=round(y+4*Math.sin(x/90)+value(x,22)*3);
    spans.push([b,h]);
  }
  for(let x=0;x<w;x++){
    let [b,h]=spans[x];if(!h)continue;
    a.r(x,b-h,1,h+1,colors[0]);
    const d=round(h*(.5+.35*value(x,12)));
    a.r(x,b-d,1,d+1,colors[1]);a.r(x,b-round(h*.22),1,round(h*.22)+1,colors[2]);
    if(value(x,14)>.48)a.r(x,b+3,1,1,colors[2]);
  }
}
function panorama(w,H){
  const a=new Art(w,H),rand=randomSource(9543),m=round(w/2),base=H-179;
  a.r(0,0,w,H,a.grad(0,H,'#101447','#293483','#5750aa','#9669c2','#f999a2','#ffda98'));
  a.c.save();a.c.translate(0,base);
  a.glow(m,177,106,'#ffb566be');a.glow(m,173,46,'#fff2b0fe');
  for(let i=0;i<w*.53;i++){
    let x=round(rand()*w),y=round(rand()*(120+base))-base;
    if(i%38===0)sparkle(a,x,y,1,'#c4daff');
    else a.p(x,y,['#c8dafe','#bdaffb','#9485e2','#8684d7'][i%4]);
  }
  if(w>370)moon(a,m-Math.min(w*.428,295),54);
  cloudBand(a,rand,88,.43,77,['#7661b7','#8d69c0','#b17bce']);
  cloudBand(a,rand,113,.38,61,['#9863b6','#c277bc','#ffadb3']);
  cloudBand(a,rand,136,.33,54,['#ce79ab','#ff9caf','#ffc29e']);
  for(let i=0;i<w*.08;i++){
    const x=rand()*w,y=105+rand()*45;
    a.r(x,y,rand()*17+3,1,y<121?'#ffafbd88':'#ffceac99');
  }
  // Lit windows and layers of haze in the distance.
  for(let k=0;k<3;k++){
    const col=['#c37da3','#97669e','#685491'][k];
    for(let x=0;x<w;){
      const b=round(rand()*10+4),y=round(152+9*k-rand()*19+9*Math.max(0,1-Math.abs(x-m)/65));
      a.r(x,y,b,179-y,col);
      if(rand()<.4)a.r(x+2,y-3,b-4,3,col);
      if(rand()<.22){a.l(x+2,y-10,x+2,y,col);a.p(x+2,y-10,gold)}
      for(let j=x+1;j<x+b-1;j+=3)for(let i=y+2;i<177;i+=4)
        if(rand()<.4)a.r(j,i,1,2,rand()<.4?lit:'#ffa478');
      x+=b+1;
    }
  }
  const s=Math.min(1,w/530),q=clamp(w/630,.49,.89);
  const L=m-round(Math.min(w*.298,214)),R=m+round(Math.min(w*.305,219));
  a.stamp(mosque(),L,w<370?167:162,q);
  a.stamp(theatre(),R+round(66*q),165,q*.94);
  a.stamp(tower(true),R,w<370?169:163,q*.94);
  const end=m-26;
  a.poly([0,151,L,153,end,172,end,179,0,179],ice);
  a.poly([w,151,R,153,m+30,172,m+30,179,w,179],ice);
  wall(a,0,L,151,0,q);
  wall(a,L,end,151,18/(end-L),q);
  wall(a,m+32,R,169,-17/(R-m-32),q);
  a.stamp(tower(false),m+round((R-m)*(w<370?.51:.676)),170,Math.max(.30,s*.59));
  for(let x=L+round(q*49);x<end-4;x+=round(q*46)){
    let y=round(151+18*(x-L)/(end-L));
    a.r(x-6,y-9,13,20,lilac);a.r(x-6,y-9,8,20,ice);
    a.r(x-4,y-5,1,3,shade);a.r(x,y-5,1,3,shade);
    a.poly([x-8,y-9,x,y-24,x+8,y-9],sea);a.l(x-8,y-10,x,y-24,light);a.p(x,y-25,gold);
  }
  a.r(0,154,w,25,a.grad(154,179,'#ffc4bf00','#ffbfd044'));
  for(let i=0;i<w;){
    const len=Math.abs(i-m),ht=Math.min(1,len/95)*rand()*24+12;
    if(len>26)a.stamp(pines[1],i,181,ht/174);
    i+=3+round(rand()*3);
  }
  a.c.restore();
  return a;
}

function moon(a,x,y){
    a.glow(x,y,31,'#ffce9466');a.glow(x,y,21,'#ffe9b354');
    for(let i=-12;i<=12;i++){
      let dx=round(Math.sqrt(144-i*i));
      for(let j=-dx;j<=dx;j++)if((j-5)**2+(i+4)**2>121)a.p(x+j,y+i,i>8?'#ffd18c':'#fff4be');
    }
    sparkle(a,x+8,y-4,2,lit);
}
