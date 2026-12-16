'use strict';
function crate(a,x,y,w,h){
  a.r(x,y,w,h,edge);a.r(x+2,y+2,w-4,h-4,'#a74e2a');
  a.r(x+3,y+3,w-7,h-8,'#da7130');
  for(let i=8;i<w-7;i+=8)a.r(x+i,y+4,2,h-8,'#bd562d');
  a.r(x+2,y+3,w-4,2,'#ffb942');
  a.r(x+2,y+h-5,w-4,2,'#e68d3c');
  for(let dx of [4,w-7])a.p(x+dx,y+6,ink,2);
}
function festoon(a,top){
  for(let i=0;i<192;i++){
    const y=top+Math.sin(i/192*Math.PI*3)**2*6;
    a.p(i,y,edge);
    if(i%11===3){
      const col=bulbs[(i+3)%6];
      a.r(i,y,1,3,ink);a.glow(i,y+3,7,col+'aa');
      a.p(i-1,y+2,col,3);a.p(i,y+2,cream);
    }
  }
}
function room(id){
  const a=new Art(fieldWidth,fieldHeight);
  const c=id==='cat'?'#573366':id==='pick'?'#31478c':'#185886';
  a.r(0,0,192,240,a.grad(0,240,c,'#211d4d'));
  for(let x=0;x<192;x+=12)a.r(x,0,1,240,'#0e174a30');
  if(id==='honey'){
    a.put(panorama(192,179),0,61);
    a.r(0,0,192,240,'#10123c51');
    a.r(0,0,4,240,'#5364bb');a.r(188,0,4,240,'#5364bb');
    for(let i=0;i<235;i+=12){
      a.r(0,i,4,5,'#91e6f4');a.r(188,i,4,5,'#91e6f4');
    }
    honeySign(a);
    return a;
  }
  if(id==='catch'){
    a.r(31,12,130,86,edge);a.r(34,15,124,80,'#8e75ac');
    a.put(panorama(200,179),37,18,118,74);
    a.r(37,18,118,74,'#57357922');a.r(93,16,5,79,ink);a.r(34,53,124,3,ink);
    for(let i=0;i<4;i++){
      const sign=i%2?-1:1,x=sign>0?0:191,y=i>=2?175:86;
      for(let j=0;j<=4;j++){
        const u=x+sign*j*10;
        a.r(u,y-54,2,54,'#26224157');
      }
      a.l(x,y-27,x+sign*48,y+1,edge,7);
      a.l(x,y-28,x+sign*48,y,brandOrange,5);
      a.l(x,y-28,x+sign*48,y,lit,2);
      for(let k=0;k<6;k++)a.p(x+sign*k*9,y-25+k*5,cream,2);
    }
    for(const x of [0,155]){
      crate(a,x,188,37,29);crate(a,x-9,216,49,26);a.stamp(pines[0],x+18,191,.33);
    }
    a.r(38,207,116,34,'#38294e');a.r(36,207,119,4,'#694456');
    for(let i=0;i<8;i++)a.r(35+i*16,214,3,26,'#2e2345');
  }
  if(id==='pick'){
    for(let j=0;j<3;j++){
      const y=62+j*57;
      for(let i=0;i<3;i++){
        const x=6+60*i;
        a.r(x,y,59,57,edge);a.r(x+2,y+2,55,53,'#344277');
        a.r(x+4,y+4,51,48,a.grad(y,y+50,'#17193e','#464695'));
        a.e(x+29,y+43,19,4,'#191943');
      }
      a.r(3,y+50,186,7,edge);a.r(4,y+50,184,5,'#a74929');a.r(4,y+50,184,2,gold);
    }
  }
  if(id==='cat'){
    a.r(0,42,192,196,'#3721435c');
    for(let j=0;j<3;j++){
      let y=33+j*63;
      a.r(0,y+54,192,6,edge);a.r(0,y+55,192,2,'#ff9b72');
      for(let i=0;i<3;i++){
        let x=36+i*60;
        a.r(x-27,y+21,54,30,edge);a.r(x-24,y+23,48,20,'#13122d');
        a.r(x-27,y+20,54,2,'#d46b41');
      }
    }
  }
  if(id!=='pick')festoon(a,1);
  return a;
}
function courier(){
  const a=new Art(49,109);
  for(let x of [10,27]){
    a.r(x,72,13,35,edge);a.r(x+2,75,9,24,'#345193');
    a.r(x-3,99,19,9,edge);a.r(x-1,100,15,4,'#694668');
  }
  a.r(5,46,39,35,edge);a.r(7,48,35,30,brandOrange);a.r(8,49,32,8,'#ff9b39');
  a.r(23,47,3,31,'#af3322');a.r(7,71,35,4,cream);a.r(24,56,1,17,light);
  a.e(24,29,21,21,edge);a.e(24,30,18,18,'#8c3524');
  a.e(24,30,17,15,'#ffb166');a.e(24,29,16,13,'#ffcd85');
  for(let x of [16,32]){a.r(x-2,26,4,6,edge);a.p(x-2,26,cream);a.r(x-3,33,6,2,'#ff7666')}
  a.r(21,37,7,2,edge);a.p(20,35,edge,2);a.p(28,35,edge,2);
  a.e(24,15,20,13,edge);a.e(24,15,18,11,brandOrange);
  a.r(10,23,29,6,'#ffcd85');
  a.r(2,14,45,10,edge);a.r(4,16,41,6,'#ff5119');a.r(5,16,38,2,'#ff923f');
  a.e(24,4,5,4,cream);
  for(let x of [16,32]){a.r(x-2,26,4,6,edge);a.p(x-2,26,cream)}
  a.r(6,43,36,6,'#b41844');a.r(9,43,32,3,'#ff354c');
  a.r(32,46,6,18,'#ed274d');a.r(32,59,6,2,light);
  return a;
}
const worker=courier();
function drawCatch(a,s){
  const cx=s.chute%2?134:58, cy=s.chute>=2?175:86;
  for(let i=0;i<4;i++){
    const x=i%2?134:58,y=i>=2?175:86;
    if(s.chute!==i){
      for(let j=0;j<7;j++)a.r(x-14+j*4,y+6,2,1,'#d8dcf491');
      a.r(x-6,y+9,13,1,'#d8dcf491');
    }
  }
  a.l(93,144,cx-3,cy+4,edge,10);a.l(94,145,cx-3,cy+4,'#ff751d',7);
  a.e(cx,cy+9,7,6,edge);a.e(cx,cy+9,6,5,'#ffb043');
  a.stamp(worker,96,212+Math.sin(s.elapsed*6),.90);
  a.stamp(pics.basket,cx,cy+13,.53);
  for(const item of s.items){
    const y=item.lane>=2?175:86,sign=item.lane%2?-1:1;
    if(item.fruit===adProduct){
      // Slide the wrapper upright so its label stays readable on all four chutes.
      const x=96-sign*(71-33*item.p);
      a.stamp(adPack,x,y-15+item.p*16);
      continue;
    }
    const x=(sign>0?1:191)+sign*item.p*57;
    const py=y-29+item.p*30;
    a.c.save();a.c.translate(round(x),round(py-10));a.c.rotate(item.p*sign*3.5);
    a.stamp(produce[item.fruit],0,11,.95);a.c.restore();
  }
  letters(a,'ЛОВИ',85,223,lit);
}
function drawPicker(a,s){
  a.r(4,4,184,51,edge);a.r(6,6,180,47,'#f8eec9');a.r(8,8,176,2,'#fbc78a');
  for(let i=0;i<3;i++){
    const item=s.order[i],x=10+i*59;
    if(i)a.r(x-3,12,1,28,'#bf8571');
    if(item.fruit===adProduct)a.stamp(adIcon,x+13,37);
    else a.stamp(produce[item.fruit],x+13,39,1.05);
    if(item.qty)letters(a,String(item.qty),x+34,17,edge,2,1);
    else{a.l(x+29,23,x+35,29,'#14855c',3);a.l(x+35,29,x+46,15,'#14855c',3)}
  }
  a.r(10,44,172,5,'#e2b696');a.r(10,44,s.orderTime*17.2,5,s.orderTime<3?red:'#19b97c');
  s.grid.forEach((value,i)=>{
    const x=36+i%3*60,y=107+Math.floor(i/3)*57;
    if(value===adProduct)a.stamp(adPack,x,y);
    else a.stamp(produce[value],x,y,1.45);
  });
}
function drawCats(a,s){
  letters(a,'СЕРИЯ '+s.combo,75,18,sun);
  for(let i=0;i<9;i++){
    const x=36+i%3*60,y=33+Math.floor(i/3)*63;
    crate(a,x-26,y+32,52,22);a.r(x-4,y+34,8,18,'#ffe19b');a.r(x-26,y+34,52,3,'#f8a847');
    if(i===s.cat){
      const pop=clamp(Math.min(s.duration-s.wait,s.wait)*10,0,1);
      a.c.save();a.c.beginPath();a.c.rect(x-24,y-6,48,44);a.c.clip();
      a.stamp(pics.cat,x,y+36+round(28*(1-pop)),.69);
      a.c.restore();
    }
    if(i===4)crateLabel(a,x,y+35);
  }
  for(let j=0;j<4;j++)sparkle(a,14+j*54,228,2,lit);
}
function drawHoney(a,s){
  letters(a,'УРОВЕНЬ '+s.level,14,12,lit);
  for(const b of s.bricks){
    const {x,y}=b;
    a.r(x,y,24,11,'#732b1b');a.r(x+1,y+1,22,9,b.row%2?'#ff8b18':'#fdb315');
    a.r(x+2,y+1,20,2,'#ffe476');
    for(let j=0;j<3;j++){
      a.l(x+3+j*6,y+6,x+6+j*6,y+4,'#dd6921',2);
      a.r(x+4+j*6,y+4,2,1,cream);
    }
  }
  a.stamp(pics.basket,s.x,233,.76);
  a.e(s.ball.x,s.ball.y,5,5,edge);a.e(s.ball.x,s.ball.y,4,4,gold);
  a.e(s.ball.x-1,s.ball.y-1,2,2,cream);
  if(s.wait>0)letters(a,'СТАРТ',82,167,cream);
}
const renderers={cat:drawCats,pick:drawPicker,catch:drawCatch,honey:drawHoney};
function drawRound(front,back,id,s){
  front.put(back,0,0);renderers[id](front,s);
  const f=s.feedback;
  if(f){
    const {x,y,gain}=f,py=round(y-24+f.left*26);
    front.r(x-9,py-2,19,12,edge);
    const color=gain>0?'#84ff9f':'#ff6768';
    if(gain){
      front.r(x-6,py+3,5,1,color);
      if(gain>0)front.r(x-4,py+1,1,5,color);
      letters(front,String(Math.abs(gain)),x+1,py,color);
    }else letters(front,'!',x-2,py,color);
  }
}
