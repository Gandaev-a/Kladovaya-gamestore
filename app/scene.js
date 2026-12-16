'use strict';
let view;
const trackDepth=19;
const roadHalf=(v,p)=>v.far+(v.near-v.far)*p;
const streetY=(v,p)=>v.H+(v.h-v.H)*p;
function buildRoad(v){
  const {w,h,H,m,near,far}=v,a=new Art(w,h-H),d=h-H;
  const rand=randomSource(228);
  const surface=a.grad(0,d,'#9583a6','#565d90','#454b7d','#373b6b','#282b56');
  for(let i=0;i<d;i++){
    const p=i/d,r=roadHalf(v,p);
    a.r(m-r,i,r*2,1,surface);
    // Faint tracks in the slush on each lane.
    for(let j=-1;j<2;j++){
      const x=m+j*r*2/3;
      for(const side of [-1,1]){
        let u=x+side*r*.105;
        a.r(u-r*.045,i,r*.09,1,'#11163b24');
        a.r(u-r*.028,i,r*.056,1,'#14193e19');
        a.r(u+side*r*.028,i,1,1,'#849ed72b');
      }
    }
    for(let side of [-1,1]){
      const x=m+side*r,l=side<0?-1:0;
      const edge=(x0,width,col)=>a.r(x+side*x0+l*width,i,width,1,col);
      edge(-r*.14,r*.15,'#afccff1c');
      edge(-r*.09,r*.12,'#8fb3ff44');
      edge(-r*.064,r*.015,'#dae9ff');
      edge(-r*.019-rand()*r*.02,r*.067,'#9bb2f4');
      edge(-r*.012,r*.076,'#f3f5ff');
      edge(0,r*.045,'#435098');
      edge(r*.043,r*.055,'#fcfcff');
      edge(r*.097,r*.032,'#b4d2ff');
      for(let j=0;j<3;j++){
        edge(-(rand()**3)*r*.18,rand()*r*.018+.5,rand()<.5?'#b8caff':'#848dca');
      }
    }
    if(i<24)a.r(m-r,i,r*2,1,'#ffb497'+round(115*(1-i/24)).toString(16).padStart(2,'0'));
  }
  return a;
}
function resizeScene(){
  const ratio=innerWidth/innerHeight;
  const h=Math.max(400,round(210/ratio)),w=round(h*ratio),H=round(h*.448);
  view={w,h,H,m:round(w/2),near:Math.min(372,w*.706),far:Math.min(19,w*.047)};
  const v=view;
  const density=w<480?2:1;
  v.screen=new Art(w*density,h*density,document.getElementById('scene'));
  v.screen.c.scale(density,density);
  v.density=density;
  v.sky=panorama(w,H);v.snow=snowField(w,h,H);v.road=buildRoad(v);
  // Texture samples move with the road instead of crawling randomly.
  const rand=randomSource(4142);
  v.gravel=Array.from({length:930},(_,i)=>({x:rand()*1.97-.985,z:rand()*8,n:rand()*1.1+.2,
    color:['#c8d6ff40','#0e193747','#818bcf45','#c8d6ff2b'][i%4]}));
  v.flakes=Array.from({length:round(w*h/1040)},()=>({x:rand()*w,y:rand()*h,s:rand(),phase:rand()*6.28}));
  v.powder=Array.from({length:75},()=>({x:rand(),y:rand(),t:rand()}));
}
function highway(a,v,phase){
  const {w,h,m,H}=v,d=h-H;
  a.put(v.road,0,H);
  for(const g of v.gravel){
    const p=1/(.92+((g.z-phase%8+8)%8));
    let r=roadHalf(v,p),x=m+r*g.x,y=streetY(v,p);
    a.l(x,y,x+g.x*g.n*p*3,y+p*p*g.n*2,g.color,p>.74&&g.n>.85?2:1);
  }
  // Project white lane markings and red and white kerbs, clipping at the camera.
  for(let i=1;i<d;i++){
    const p=i/d,r=roadHalf(v,p),z=1/p+phase;
    if((z+.14)%.82<.36){
      for(const side of [-1,1])a.r(m+side*r/3-.013*r,H+i,Math.max(1,r*.026),1,i%4===0?'#d8dcf5':'#f6f3ff');
    }
    for(const side of [-1,1]){
      let dx=side<0?-r*.044:0;
      a.r(m+side*r+dx,H+i,Math.max(1,r*.044),1,z%.42>.21?'#da4462':'#cadcfe');
      if(z%.42>.21)a.r(m+side*(r*1.032)+dx*.25,H+i,Math.max(1,r*.011),1,'#ff8080');
    }
  }
}
function drawShadow(a,x,y,w){
  a.e(x,y,w*.55,w*.065,'#1214386b');a.e(x,y,w*.44,w*.052,'#0e13349e');
}
function carLight(a,x,y,w,alpha){
  a.c.globalAlpha=alpha;
  for(let dir of [-1,1]){
    let u=x+w*.33*dir;
    a.glow(u,y,w*.19,'#ff273d84');
    for(let i=0;i<7;i++)
      a.r(u-w*.057+Math.sin(i*17)*3,y+w*i*.036,w*.12,Math.max(1,w*.019),'#ff4a5433');
  }
  a.c.globalAlpha=1;
}
function vehicle(a,v,lane,p,type){
  if(p>1.55||p<.04)return;
  const r=roadHalf(v,p);
  let y=streetY(v,p),x=v.m+r*2/3*lane;
  const pic=traffic[type];
  let w=r*(type<5?Math.max(.386,.65-v.w/1600):.49);
  drawShadow(a,x,y,w);
  if(type<5)carLight(a,x,y,w,.67);
  a.stamp(pic,x,y,w/pic.w);
}
function playerCar(a,v,game,t,menu){
  const p=menu?.535:.724, r=roadHalf(v,p), y=round(streetY(v,p));
  const lane=menu?0:game.lane, x=round(v.m+lane*r*2/3);
  const w=Math.min(r*(menu?Math.max(.427,.96-v.w/.77/930):.398),menu?93:90);
  const skid=menu?0:clamp(game.target-game.lane,-1,1);
  for(let dir of [-1,1]){
    const u=x+w*.305*dir;
    const dx=((u-v.m)/(y-v.H))*v.h*.35-skid*w*2;
    a.poly([round(u-w*.066),y,round(u+w*.066),y,round(u+dx+w*.12),y+round(v.h*.35),round(u+dx-w*.12),y+round(v.h*.35)],'#1216374d');
  }
  drawShadow(a,x,y,w);carLight(a,x,y,w,.99);
  a.c.save();
  if(!menu && game.shield>0 && Math.floor(game.shield*9)%2===0)a.c.globalAlpha=.31;
  a.c.translate(x,y);
  a.c.rotate(skid*.093);
  a.stamp(playerSprite,0,menu?0:Math.sin(t*23)*.55,w/playerSprite.w);
  a.c.restore();
  // Powder in the slipstream and puffs of exhaust.
  for(let i=0;i<v.powder.length;i++){
    const b=v.powder[i],f=(b.t+t*(menu?.78:1.75))%1,dir=i%2?-1:1;
    const u=x+dir*w*(.296+(b.x-.42)*.1+f*(.24+b.x*.28));
    const dy=(f*b.y*.25+(menu?.08:.2)*f*f-.13*Math.sin(f*3.1)) * w;
    const size=Math.max(1,round(w*(.008+b.y*.045)*(1-f*.47)));
    a.c.globalAlpha=(1-f)*.87;
    a.p(u,y+dy-1,i%3?'#a1beff':'#f3f9ff',size);
  }
  a.c.globalAlpha=1;
  if(game.hit>0&&!menu){
    for(let i=0;i<14;i++){
      const f=1-game.hit/.45,u=x+Math.sin(i*2.7)*w*(.36+f*.42),b=y-w*.5+Math.cos(i*2.7)*w*(.36+f*.42);
      sparkle(a,u,b,round(3*(1-f)),i%2?lit:'#ff8056');
    }
  }
}
function drawFrame(game,t,snowTime){
  const v=view,{screen:a,w,h,m,H}=v;
  const menu=game.mode==='menu'||game.mode==='help',phase=menu?0:game.distance/trackDepth;
  a.c.save();
  if(!menu && game.hit>.24){
    const shake=round((game.hit-.24)*16);
    a.c.translate(round(shake*Math.cos(t*83)),round(shake*Math.sin(t*75)));
  }
  // Cache the still layers of the title screen, leaving snow and spray animated.
  if(menu){
    if(!v.cover){
      const cover=new Art(w*v.density,h*v.density);
      cover.c.scale(v.density,v.density);
      cover.put(v.sky,0,0);cover.put(v.snow,0,H);
      highway(cover,v,0);streetObjects(cover,v,0,0);
      vehicle(cover,v,0,.108,2);vehicle(cover,v,1,.195,1);vehicle(cover,v,-1,.27,0);
      v.cover=cover;
    }
    a.put(v.cover,0,0,w,h);
  }else{
    a.put(v.sky,0,0);a.put(v.snow,0,H);
    if(w<=370)moon(a,round(w*.31),round(H*.37));
    highway(a,v,phase);streetObjects(a,v,phase,t);
    const board=game.billboard;
    if(board)drawBillboard(a,v,board);
    for(let i=game.objects.length-1;i>=0;i--){
      const o=game.objects[i],p=1/(1/.724+o.d/trackDepth);
      const entrance=clamp((170-o.at+game.distance)/13,0,1);
      vehicle(a,v,o.lane,p*(.15+.85*entrance),o.type);
    }
  }
  playerCar(a,v,game,t,menu);
  a.c.restore();
  for(let f of v.flakes){
    const size=f.s<.73?1:f.s<.966?2:3;
    const y=(f.y+snowTime*(9+f.s*21))%h;
    let x=f.x+Math.sin(snowTime*.8+f.phase)*(3+f.s*5);
    a.c.globalAlpha=(.4+f.s*.46)*(y>H?.8:1);
    a.p(x,y,'#ffffff',size);
    if(f.s>.985){
      a.c.globalAlpha=.38;a.r(x-1,y+1,5,1,light);a.r(x+1,y-1,1,5,light);
    }
  }
  a.c.globalAlpha=1;
  if(!menu && game.hit>.19)a.r(0,0,w,h,'#ff4d4140');
}
