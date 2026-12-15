'use strict';
// A small pixel version of the badge for the van's rear window.
const brandOrange='#f26322',brandWhite='#fffdf3';
function vanDecal(a){
  const x=16,y=16;
  a.r(x,y,15,15,brandOrange);
  for(let row=0;row<3;row++)for(let col=0;col<3;col++){
    const u=x+3+4*col,v=y+3+4*row;
    a.r(u,v-2,1,5,brandWhite);
    a.r(u-1,v-1,3,3,brandWhite);
    a.r(u-2,v,5,1,brandWhite);
  }
  // Condensed lowercase lettering, sized for the 39 pixels beside the mark.
  const glyphs=[[9,10,12,10,9],[7,5,5,5,9],[6,1,7,9,7],[7,5,5,5,15,9],
                [6,9,9,9,6],[14,9,14,9,14],[6,1,7,9,7],[7,9,7,5,9]];
  glyphs.forEach((rows,i)=>rows.forEach((bits,j)=>{
    for(let k=0;k<4;k++)if(bits&(8>>k)){
      a.p(31+5*i+k,23+j,tire);
      a.p(31+5*i+k,22+j,brandWhite);
    }
  }));
}
const tire='#10132b',rubber='#272949', bumper='#464769';
function van(){
  const a=new Art(87,75),rand=randomSource(665);
  for(let x of [11,64]){
    a.r(x,60,12,14,tire);a.r(x+1,74,10,1,tire);a.r(x+2,68,2,5,rubber);
    a.r(x+7,68,1,6,rubber);
  }
  a.r(16,54,55,17,tire);
  for(let j=0;j<2;j++){
    const x=j*78;
    a.r(x,24,9,10,tire);a.r(x+1,23,7,12,tire);
    a.r(x+2,25,5,7,bumper);a.r(x+2,25,5,2,'#9b95bd');
    a.r(x+1,23,6,2,ice);a.r(x+2,22,4,2,light);
    a.r(j?74:6,32,7,4,tire);
  }
  a.poly([8,65,7,39,9,14,13,5,19,2,67,2,73,5,77,14,79,39,78,65,74,69,12,69],tire);
  a.poly([10,63,9,39,11,14,15,6,19,4,67,4,71,6,75,14,77,39,76,63,73,66,13,66],'#b83816');
  a.poly([13,58,11,40,13,13,17,7,69,7,73,13,75,40,73,58],a.grad(9,58,'#ffb32a','#ff7713',brandOrange,'#ff8022'));
  a.r(13,11,60,2,'#ffcb71');a.r(13,37,61,2,'#ff9b35');
  a.r(14,39,59,1,'#d94c0d');a.r(15,40,58,1,'#ffb546');
  a.r(13,57,61,3,'#eb4a06');a.r(13,60,61,2,'#ff8920');
  for(let i=0;i<5;i++){
    let x=19+i*12;
    a.poly([x-6,47,x,42,x+6,47,x,52],light);
    if(i<4)a.poly([x,57,x+6,52,x+12,57,x+6,61],'#ffe9de');
  }
  a.r(43,38,1,24,'#8e26069e');a.r(44,40,1,20,'#fff2976e');
  a.r(46,41,9,3,'#803324');a.r(47,41,7,2,tire);a.r(47,41,6,1,bumper);
  a.poly([13,34,15,14,18,12,68,12,71,14,73,34,71,37,15,37],'#a63211');
  a.poly([13,33,15,14,18,12,68,12,71,14,73,33,71,36,15,36],tire);
  a.poly([15,33,17,15,69,15,71,33],a.grad(15,33,'#464273','#272a52','#121d3c'));
  for(let x of [24,31,61,65]){
    let w=x===24?5:2;
    a.poly([x,15,x+w,15,x+w-9,33,x-9,33],'#8692c72e');
  }
  a.r(17,15,53,1,'#827bb3');
  vanDecal(a);
  // Packed snow on the roof and over the rear glass.
  a.r(18,5,51,3,'#8a8ebe');
  for(let x=14;x<73;x++){
    let top=round(2+Math.cos(x*.68)+rand()*1.5+Math.max(0,22-x,x-64)*.42);
    let b=round(8+Math.cos(x*.5)+rand()*2);
    a.r(x,top-1,1,b-top+3,ink);
    a.r(x,top,1,b-top+1,'#92adee');
    a.r(x,top,1,b-top-1,'#daefff');
    a.r(x,top,1,2+rand(),light);
  }
  a.r(35,8,17,4,'#962330');a.r(36,9,15,2,'#ff2629');a.r(38,9,11,1,'#ffb883');
  for(let x of [10,68]){
    a.r(x,39,9,19,'#9b2b1c');a.r(x+1,40,7,17,tire);
    a.r(x+1,41,7,14,'#dc0835');a.r(x+2,41,5,7,'#ff3524');
    a.r(x+2,42,5,4,'#ff9364');a.r(x+2,42,5,2,'#fff6b8');
    a.r(x+1,49,7,3,'#ffddce');a.r(x+2,52,5,3,'#ff3344');
    a.glow(x+4,44,10,'#ff240281');a.glow(x+4,44,5,'#ffec8099');
  }
  a.r(8,60,71,7,tire);a.r(10,61,67,4,bumper);a.r(11,60,65,1,'#8381a0');
  a.r(13,65,61,2,rubber);a.r(12,63,7,2,'#ff3831');a.r(68,63,7,2,'#ff3831');
  a.r(29,57,29,9,tire);a.r(30,58,27,6,light);
  const number=['111010010010010','111100111101111','111100111101111','111100111001111','101101110101101','110101110100100'];
  number.forEach((bits,i)=>{
    for(let k=0;k<15;k++)if(bits[k]==='1')a.p(31+4*i+k%3,59+Math.floor(k/3),ink);
  });
  a.r(54,60,2,1,teal);a.r(54,61,2,1,'#ff4a30');
  return a;
}
function car(type){
  const [bright,body,shadow]=[
    ['#91d5ff','#2781fa','#183ba5'],['#ff9a86','#f12d48','#981845'],
    ['#fff0a0','#ffb22e','#c86217'],['#f5faff','#b5c9eb','#656ca2'],['#87ffed','#2cc6b3','#127496']
  ][type],a=new Art(61,44),boxy=type===3||type===0;
  a.r(6,33,10,11,tire);a.r(45,33,10,11,tire);a.r(8,34,45,7,tire);
  a.r(0,14,61,5,tire);a.r(1,14,59,2,body);
  a.poly([3,37,3,20,7,16,12,4,17,1,43,1,48,4,53,16,57,20,57,37],tire);
  a.poly([5,36,5,20,9,16,14,5,17,3,43,3,46,5,51,16,55,20,55,36],shadow);
  a.poly([5,30,5,20,9,16,14,5,17,3,43,3,46,5,51,16,55,20,55,30],body);
  a.poly([10,17,15,5,45,5,50,17],tire);
  a.poly([13,15,16,6,44,6,47,15],a.grad(6,16,'#61609b','#20294f'));
  a.poly([16,6,25,6,18,15,13,15],'#a9cbff58');
  a.r(13,4,35,2,bright);a.r(16,2,29,3,ice);a.r(19,1,17,2,light);
  a.r(24,5,13,2,'#ff524a');
  a.r(8,18,45,2,bright);a.r(12,20,37,1,shadow);a.r(18,23,25,2,bright);
  a.r(5,32,51,4,rubber);a.r(8,32,45,1,bumper);a.r(11,37,39,1,shadow);
  for(let x of [5,boxy?45:41]){
    let w=boxy?11:15;
    a.r(x,22,w,8,tire);a.r(x+1,23,w-2,6,'#ed1136');a.r(x+1,24,w-2,3,'#ff9068');
    a.r(x+2,24,w-4,2,lit);a.glow(x+w/2,25,9,'#ff253e96');
    a.r(x+1,34,6,1,'#ff2333');
  }
  a.r(22,26,17,6,tire);a.r(23,27,15,4,ice);a.r(26,28,8,2,bumper);
  if(type===2){a.r(23,0,15,4,ink);a.r(24,0,13,3,body)}
  return a;
}
function barrier(){
  const a=new Art(66,39);
  for(const x of [8,51]){
    a.r(x,7,7,30,ink);a.r(x+1,9,3,27,'#9295ba');a.r(x-5,34,17,5,tire);
    a.r(x-4,34,15,2,bumper);a.r(x,3,7,6,ink);a.e(x+3,4,3,4,'#ff7821');
    a.e(x+3,3,2,2,lit);a.glow(x+3,4,9,'#ffaa30a0');
  }
  a.r(0,9,66,20,ink);a.r(2,11,62,15,light);
  for(let j=0;j<15;j++)for(let i=0;i<62;i++)if((i+j)%18<10)a.p(i+2,11+j,'#fc3136');
  a.r(2,25,62,2,'#62357980');
  a.r(4,8,32,3,ice);a.r(6,7,18,2,light);
  return a;
}
function snowPile(){
  const a=new Art(76,45);
  for(const [x,y,w,h] of [[37,26,23,19],[15,34,14,10],[55,32,19,12],[32,36,20,8]]){
    a.e(x,y,w,h,shade);a.e(x,y-2,w,h,'#81a5ed');a.e(x-2,y-3,w-3,h,ice);
    a.e(x-4,y-h*.46-3,w*.66,h*.56,light);
  }
  a.r(55,7,4,27,ink);a.r(56,7,2,24,'#f77d32');
  a.poly([54,0,33,7,54,13],'#ff3141');a.p(55,0,lit,4);
  return a;
}
const playerSprite=van(), traffic=[0,1,2,3,4].map(car).concat(barrier(),snowPile());
