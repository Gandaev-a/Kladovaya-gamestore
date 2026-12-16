'use strict';
// Pixel icons, produce and character art. Also used in the map and the shop.
const edge='#20183b', cream='#fff8e4', sun='#ffdb51', red='#ef3153';
function echpochmakArt(){
  const a=new Art(24,22);
  const toast='#ae401a',crust='#ed791a',dough='#ffb52e',shine='#ffe680';
  // Baked sides, with the upper left edge facing the light.
  a.poly([0,16,9,2,11,1,13,1,15,3,23,16,23,19,21,21,2,21,0,19],edge);
  a.poly([1,16,10,3,13,3,22,16,22,18,20,20,3,20,1,18],toast);
  a.poly([1,16,10,3,12,2,14,4,22,16,20,18,15,19,6,19,2,18],crust);
  a.poly([2,15,10,3,12,2,20,15,17,17,6,17,2,16],dough);
  a.l(3,14,10,4,shine,2);a.r(6,16,11,1,shine);
  a.r(6,10,2,1,cream);a.p(8,7,cream);a.p(17,12,crust,2);
  a.r(4,17,5,1,dough);a.r(13,17,3,1,dough);
  a.r(7,18,3,1,toast);a.r(16,18,3,1,toast);
  // Three crimped seams meet around the opening for the filling.
  a.r(11,3,3,7,toast);
  for(let y=3;y<=8;y+=2){
    a.r(10,y,3,2,crust);a.r(10,y,2,1,shine);a.p(12,y+1,dough);
  }
  for(const side of [-1,1]){
    const x=side<0?10:13;
    for(let i=0;i<4;i++){
      const u=x+side*(2+i*2),y=12+i;
      a.r(u-1,y,3,3,toast);a.r(u-1,y,2,2,crust);
      a.r(u-1,y,2,1,shine);a.p(u-1,y+1,dough);
    }
  }
  a.poly([8,13,11,8,12,8,15,13,14,15,9,15],'#692121');
  a.p(11,10,'#ca5624',2);a.p(11,10,'#fb914b');
  a.p(9,12,'#ffb32a',2);a.r(9,12,2,1,shine);
  a.p(12,13,'#b64419',2);a.r(12,13,2,1,'#ff9850');
  a.p(14,12,'#ffc450');a.r(9,16,5,1,cream);
  return a;
}
function pastryPlate(pie){
  const a=new Art(50,36);
  a.e(25,27,24,8,edge);a.e(25,26,23,8,'#156897');
  a.e(25,25,23,7,cream);a.e(25,25,21,6,'#32c6c0');a.e(25,25,19,5,'#b1e6f4');
  for(let x=10;x<=40;x+=5)a.p(x,30-Math.floor((x-25)**2/100),cream);
  a.e(25,26,16,3,'#4672a4');a.stamp(pie,25,29,1.35);
  sparkle(a,8,12,3,sun);sparkle(a,41,7,2,cream);
  return a;
}
function smallIcon(id){
  const a=new Art(24,22);
  if(id==='ticket'){
    a.r(2,4,20,15,edge);a.r(1,5,22,13,edge);
    a.r(2,5,20,13,'#dc395d');a.r(3,5,18,11,'#ff7385');a.r(4,5,16,2,'#ffbd9d');
    for(let i=0;i<4;i++)a.r(15,5+i*4,1,2,cream);
    for(let x of [1,21])a.p(x,10,edge,2);
    sparkle(a,9,11,3,light);
  }else if(id==='trophy'){
    for(let x of [1,16]){
      a.r(x,4,7,6,'#eb9022');a.r(x+1,5,5,3,edge);a.r(x+2,9,4,2,gold);
    }
    a.r(10,11,4,7,'#e38920');a.r(7,17,10,3,gold);a.r(6,19,12,2,'#c5762e');
    a.poly([5,2,18,2,17,10,14,14,9,14,6,10],gold);
    a.r(4,2,16,2,lit);a.r(7,4,7,7,sun);a.r(7,5,2,4,cream);
  }else if(id==='map'){
    a.poly([1,5,8,2,15,5,22,2,22,18,15,21,8,18,1,21],'#68dbbc');
    a.poly([8,2,15,5,15,21,8,18],'#3499ac');
    a.l(1,15,7,9,lit,2);a.l(7,9,13,14,lit,2);a.l(14,14,20,11,lit,2);
    a.e(15,6,5,5,'#ff4959');a.poly([11,8,19,8,15,15],'#ff4959');a.e(15,6,2,2,cream);
  }else if(id==='pad'){
    a.r(4,4,16,12,'#8e9bdb');a.r(3,5,18,10,ice);
    for(let x of [1,16]){a.r(x,8,7,11,'#8e9bdb');a.r(x+1,7,6,10,ice)}
    a.r(5,4,14,2,light);a.r(4,9,7,3,ink);a.r(6,7,3,7,ink);
    a.p(16,7,'#ff4468',3);a.p(13,11,'#3484db',3);
  }else if(id==='gift'){
    a.r(3,9,18,12,red);a.r(2,6,20,5,'#d72b46');a.r(2,6,20,3,'#ff7770');
    for(let x of [5,12]){a.r(x,1,7,5,gold);a.r(x+2,2,3,3,edge)}
    a.r(10,5,4,16,sun);a.r(10,5,1,16,lit);a.r(4,12,2,7,'#ff736a');
  }else if(id==='pause'){
    a.r(5,4,5,14,cream);a.r(14,4,5,14,cream);
  }else if(id==='sound'||id==='mute'){
    a.r(2,8,6,7,cream);a.r(6,6,3,11,cream);a.r(9,4,3,15,cream);
    if(id==='mute'){a.l(15,8,20,13,cream,2);a.l(15,13,20,8,cream,2)}
    else{a.r(14,8,2,7,cream);a.r(18,6,2,3,cream);a.r(18,14,2,3,cream);a.r(20,9,2,5,cream)}
  }else if(id==='discount'){
    a.e(12,11,10,10,'#dc4367');a.e(12,10,9,9,'#ff725c');
    a.l(7,15,15,5,light,2);a.p(7,6,light,3);a.p(14,12,light,3);
  }else if(id==='heart'){
    for(let x of [7,16])a.e(x,8,6,6,red);
    a.poly([2,10,21,10,12,21,11,21],red);a.r(4,5,4,2,'#ffc0a8');
  }
  return a;
}
function foodArt(id){
  const a=new Art(24,26);
  function fruit(c,d){
    a.e(12,15,10,10,edge);a.e(12,15,9,9,d);a.e(11,14,8,8,c);
    a.r(7,9,6,2,'#ffdb85');a.r(6,11,2,4,cream);
    a.r(11,2,2,5,'#6e3d32');a.e(16,4,5,3,edge);a.e(16,4,4,2,'#5abd37');a.r(16,3,4,1,'#b5ef43');
  }
  if(id===0){fruit('#ff403f','#bb2146');a.r(10,6,3,2,'#992642')}
  if(id===1){fruit('#ff9623','#dd5016');a.p(17,14,gold,2);a.p(14,18,gold)}
  if(id===2){
    a.e(12,16,9,9,edge);a.e(12,15,8,9,'#e9b99b');a.e(11,13,7,9,light);a.e(11,12,6,8,cream);a.r(7,9,2,6,'#fff');
  }
  if(id===3){
    a.r(5,6,15,19,edge);a.r(6,7,13,17,ice);a.r(6,7,9,16,light);
    a.r(8,1,9,3,edge);a.r(8,2,9,2,aqua);a.poly([5,7,8,4,16,4,19,7],light);
    a.r(6,9,13,11,'#1882d6');a.r(15,9,4,11,'#114091');a.e(10,15,3,3,light);a.poly([8,14,10,10,12,14],light);
  }
  if(id===4){
    a.e(10,16,8,9,edge);a.e(13,11,8,9,edge);a.e(9,16,7,8,'#d46820');a.e(13,11,7,8,'#ffaf3e');
    a.l(6,18,12,5,'#ffae43',5);
    for(let i=0;i<3;i++)a.l(10-i*2,6+i*5,15-i*2,9+i*5,'#b6521b',2);
  }
  if(id===5){
    a.poly([3,10,16,4,19,10,7,24,4,24],edge);
    a.poly([4,10,15,6,18,10,6,23,5,23],'#f36616');
    a.l(6,11,6,18,gold,2);a.l(12,7,11,2,'#59b82e',3);a.l(15,7,20,2,'#97e937',3);a.r(16,7,7,3,'#64b72a');
  }
  if(id===6){
    a.e(12,16,10,8,edge);a.e(12,16,9,7,'#f89816');a.r(3,10,18,7,sun);a.e(12,10,9,4,'#ffed90');
    for(let [x,y] of [[15,18],[6,14],[10,10],[10,20],[17,9]])a.e(x,y,2,2,'#ef8417');
  }
  if(id===7){
    for(let [x,y] of [[12,21],[9,16],[15,16],[18,10],[6,10],[12,10]]){
      a.e(x,y,4,4,edge);a.e(x,y,3,3,'#8b48d2');a.p(x-1,y-2,'#ce96ff',2);
    }
    a.r(11,1,2,6,'#8a461a');a.e(8,4,4,2,'#6aca2c');
  }
  if(id===8){
    a.poly([2,6,5,18,10,23,18,23,22,18,13,17,7,12,5,4],edge);
    a.poly([3,6,6,17,11,22,18,22,21,19,13,18,6,12,4,4],sun);a.l(6,14,12,20,'#fff7a4',2);
  }
  if(id===9){
    a.e(12,14,11,11,edge);a.e(12,14,10,10,'#6a2782');a.e(12,14,8,8,'#92359f');
    a.l(7,9,15,17,'#ffced2',3);a.l(15,9,7,17,'#ffced2',3);a.r(10,1,4,5,'#596346');
  }
  if(id===10){fruit('#ffce22','#fe8917');sparkle(a,14,14,4,cream);sparkle(a,4,4,3,lit)}
  return a;
}
const produce=Array.from({length:11},(_,id)=>foodArt(id));
function basketArt(){
  const a=new Art(64,34);
  a.poly([2,4,61,4,56,31,53,33,10,33,7,31],edge);
  a.poly([5,6,58,6,54,30,9,30],'#b64219');
  a.poly([6,8,56,8,52,27,10,27],'#fc7221');
  for(let i=0;i<7;i++){
    a.r(12+6*i,12,3,13,'#9b3123');a.r(12+6*i,11,3,12,'#562341');
    a.r(12+6*i,25,3,1,gold);
  }
  a.r(0,0,64,10,edge);a.r(2,2,60,6,'#ff7821');a.r(3,2,56,2,'#ffbd44');a.r(5,4,4,2,lit);
  return a;
}
function bagArt(){
  const a=new Art(60,66);
  for(let x of [16,38])a.r(x,2,5,29,'#673546');
  a.r(17,0,25,4,'#673546');
  for(let [i,x,y,k] of [[4,15,33,1.35],[5,46,33,1.24],[3,29,31,1.03],[0,20,33,.88]])a.stamp(produce[i],x,y,k);
  a.poly([3,23,55,23,58,64,1,64],edge);
  a.r(5,25,49,37,'#bc5a2a');a.r(5,25,40,37,'#ffa143');a.r(6,26,38,33,'#ffb557');
  a.r(5,25,49,6,'#f27b31');a.r(5,25,40,3,'#ffe293');
  a.r(46,27,5,32,'#de7332');a.r(10,32,2,25,'#ffda78');
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const x=19+i*7,y=38+j*7;
    a.poly([x-3,y,x,y-3,x+3,y,x,y+4],'#de491b');
  }
  return a;
}
function catArt(){
  const a=new Art(68,58);
  // Ginger tabby with pink ears, striped forehead and a white muzzle.
  for(let side of [-1,1]){
    const u=n=>34+side*n;
    a.poly([u(9),21,u(24),1,u(28),1,u(31),30],edge);
    a.poly([u(11),23,u(25),4,u(27),4,u(29),28],'#ff8b31');
    a.poly([u(15),22,u(25),9,u(27),26],'#ff7579');
  }
  a.e(34,32,32,23,edge);a.e(34,31,30,21,'#d9531b');a.e(34,30,29,19,'#ff922f');
  a.e(34,33,25,16,'#ffaf48');
  for(let x of [26,33,40]){a.r(x,12,4,5,'#cc451c');a.r(x,15,2,x===33?6:3,'#cc451c')}
  for(let x of [4,55]){a.r(x,27,9,3,'#cb4221');a.r(x+1,33,7,2,'#cb4221')}
  a.e(34,44,21,9,cream);a.e(28,38,9,6,cream);a.e(40,38,9,6,cream);
  for(let x of [21,47]){
    a.e(x,30,5,6,edge);a.p(x-3,26,light,3);a.p(x+2,32,ice,2);a.r(x-5,37,8,2,'#ff7473');
  }
  a.poly([30,34,38,34,34,38],'#933449');a.r(33,38,2,3,edge);
  a.r(29,40,10,2,edge);a.p(28,38,edge,2);a.p(38,38,edge,2);
  for(let x of [17,51]){a.e(x,52,8,5,edge);a.e(x,51,7,5,cream);a.r(x,52,1,4,'#e9b793')}
  return a;
}
function honeyArt(){
  const a=new Art(68,56),rand=randomSource(62);
  a.e(34,46,33,9,edge);a.e(34,44,31,8,'#419fc5');a.e(34,42,32,7,light);
  a.e(34,42,28,5,'#8c461b');
  for(let j=0;j<6;j++){
    let count=2+j;
    for(let i=0;i<count;i++){
      const x=round(34+(i-(count-1)*.5)*7)+rand()*3,y=7+j*7+Math.sin(3*i)*2;
      const d=rand()>.5?4:-4;
      for(let [size,color] of [[9,'#a93c19'],[7,'#f68a15'],[5,j<4?'#ffcd32':'#ffb11d'],[2,'#fff286']]){
        a.l(x-6,y-4,x+1,y+d-4,color,size);
      }
    }
  }
  for(let x of [15,25,39,49]){a.r(x,32,3,10+rand()*5,'#ff8717');a.r(x,33,1,8,lit)}
  sparkle(a,23,12,4);sparkle(a,48,25,3);
  return a;
}
const pics={van:playerSprite,cat:catArt(),basket:basketArt(),honey:honeyArt(),bag:bagArt(),orange:produce[1]};
pics.echpochmak=echpochmakArt();
pics.pastryPlate=pastryPlate(pics.echpochmak);
function pic(id){return pics[id]??(pics[id]=smallIcon(id))}
function icon(id){return copyArt(pic(id)).el}
function copyArt(a){const b=new Art(a.w,a.h);b.put(a,0,0);return b}
function poster(id,wide=false){
  const w=wide?166:128,h=94,m=w/2,a=new Art(w,h),rand=randomSource(123);
  const colors={
    catch:['#0875a5','#27e2cd','#92fbff'],pick:['#6d24a4','#b164f5','#ff9db7'],
    cat:['#bf3050','#ff795f','#ffca62'],honey:['#1a4cbd','#3988f8','#68d9ff'],
    race:['#423e97','#9863d5','#ffba99']
  }[id];
  a.r(0,0,w,h,a.grad(0,h,...colors));
  for(let i=0;i<16;i++){
    const angle=Math.PI*i/8;
    a.poly([m,h*.68,m+Math.cos(angle)*155,h*.68+Math.sin(angle)*155,m+Math.cos(angle+.18)*155,h*.68+Math.sin(angle+.18)*155],'#fffab71a');
  }
  if(id==='race'){
    const x=m;
    a.stamp(mosque(),x-43,53,.34);a.stamp(tower(true),x+38,53,.32);
    a.r(0,51,w,h,ice);a.poly([x-9,51,x+9,51,x+68,h,x-68,h],'#484f88');
    for(let dir of [-1,1])a.stamp(pines[0],x+dir*56,h-6,.37);
    a.stamp(playerSprite,x,h-5,.79);
  }else if(id==='cat'){
    for(let x of [8,120])a.stamp(pines[0],x,94,.46);
    a.r(16,67,97,30,edge);a.r(18,70,93,26,'#bc5526');a.r(21,72,86,26,'#f0913b');a.r(18,70,93,4,'#ffc968');
    a.stamp(pics.cat,m,80,1.16);
  }else if(id==='pick'){
    for(let i=0;i<3;i++){
      a.r(0,44+i*22,w,5,'#5b3685');a.r(0,44+i*22,w,2,'#ffc980');
      for(let j=0;j<8;j++)a.stamp(produce[(j+i)%7],9+j*16,44+i*22,.62);
    }
    a.r(0,0,w,h,'#66369938');a.stamp(pics.bag,m,88,1.17);
    a.e(87,66,13,13,edge);a.e(87,66,11,11,'#3fe2a0');
    a.l(80,65,84,69,light,3);a.l(84,69,92,60,light,3);
  }else if(id==='catch'){
    for(let [idx,x,y,s] of [[5,20,42,1.1],[0,60,38,1.25],[8,99,36,1.23],[4,43,65,1.2],[1,73,68,1.24],[7,96,65,.93]])a.stamp(produce[idx],x,y,s);
    a.stamp(pics.basket,m,89,1.1);
  }else{
    for(let i=0;i<6;i++)a.r(m-59+i*20,6,17,6,'#ffcc47');
    a.stamp(pics.honey,m,76,1.02);
    a.e(m+33,28,6,6,edge);a.e(m+33,28,5,5,light);
    a.r(m-32,82,64,9,edge);a.r(m-30,83,60,6,'#fc7412');a.r(m-30,83,60,2,lit);
  }
  for(let i=0;i<34;i++){
    const x=rand()*w,y=rand()*h;
    if(Math.abs(x-m)>w*.28||y<17) a.p(x,y,'#ffffffaa',i%3?1:2);
  }
  for(let [x,y] of [[18,55],[39,16],[108,47],[97,13]])sparkle(a,x,y,2+round(rand()),cream);
  return a;
}
