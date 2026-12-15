'use strict';
const bulbs=['#ff4366','#ffe663','#48fff7','#ff9055','#be80ff','#76ff9a'];
function pine(seed,decorated){
  const a=new Art(106,174),rand=randomSource(seed),x=53;
  a.e(x,168,41,5,'#718adc');a.e(x,166,35,5,'#a2bdfe');
  a.r(x-5,142,10,26,ink);a.r(x,142,4,26,'#694569');
  const needles=['#101e4c','#123168','#124579','#207097'];
  const snow=['#3c57a2','#7393df','#bddbff','#f4faff'];
  for(let i=7;i>=0;i--){
    const b=33+i*17,w=10+i*5.6,h=19+2*i;
    // Layered branches with scalloped, overhanging snow.
    a.poly([x-w,b,x,b-h-5,x+w,b,x,b+10],needles[0]);
    for(let side of [-1,1]){
      for(let j=0;j<w;j++){
        const d=j/w, u=x+side*j;
        let y=round(b-h+(h-4)*Math.pow(d,.72)+1.4*Math.sin(j/2)+rand()*3);
        let edge=round(b+6-6*d+3*Math.sin(j*.7)+rand()*5);
        a.r(u,y,1,edge-y,needles[0]);
        a.r(u,y,1,edge-y-2,needles[1]);
        if(rand()<.7)a.r(u,y,1,edge-y-6,needles[2]);
        const t=round((.5+.5*rand())*5+4*Math.sin(j*.42)+3);
        a.r(u,y-1,1,t,snow[0]);
        a.r(u,y-2,1,t-2,snow[1]);
        a.r(u,y-3,1,t*.64,snow[2]);a.r(u,y-3,1,rand()*3+1,snow[3]);
        if(j%3===0)a.p(u,edge-4,needles[3],2);
      }
    }
    for(let j=0;j<w*.46;j++){
      const off=(rand()-.5)*w*1.35;
      let y=b+rand()*5-Math.max(0,7-i);
      a.r(x+off,y,2+rand()*4,2,needles[2]);
      if(rand()<.55)a.r(x+off,y-1,3,1,snow[1]);
    }
    if(decorated && i>0){
      const size=w*.76;
      for(let j=-size;j<=size;j+=1){
        let y=round(b+4-8*(j/size)**2+i%2*4*j/size);
        a.p(x+j,y,ink);
        if(round(j+size)%8===0){
          const col=bulbs[(i+round((j+size)/8))%bulbs.length];
          a.glow(x+j,y,6,col+'99');a.p(x+j-1,y,col,3);a.p(x+j,y,light);
        }
      }
      for(let j=0;j<i*.6;j++){
        let u=x+(rand()-.5)*w*.99,y=b-3-rand()*6;
        a.e(u,y,2,2,j%2?'#ff3d5a':'#ffa431');a.p(u-1,y-1,lit);
      }
    }
  }
  if(decorated){
    a.glow(x,14,14,'#ffb949b0');
    a.poly([53,5,55,11,62,11,57,15,59,22,53,18,47,22,49,15,44,11,51,11],'#ffa534');
    a.poly([53,6,55,11,61,11,56,14,57,19,53,16,49,19,50,14,45,11,51,11],'#ffeb65');
    sparkle(a,x,13,2,light);
  }
  return a;
}
function lamp(){
  const a=new Art(76,154),x=38;
  a.e(38,150,14,3,'#6d89d4');
  a.r(35,45,7,103,ink);a.r(39,45,2,101,'#51528f');a.r(36,45,1,101,'#131d44');
  for(let i=0;i<5;i++){
    a.r(32-i,127+5*i,13+i*2,5,ink);
    a.r(39,127+5*i,3+i,5,'#454581');
  }
  for(const [w,y] of [[6,48],[5,56],[8,126],[10,142],[12,149]]){
    a.r(x-w,y,w*2+1,3,'#111738');a.r(x-w,y,w*2,1,'#686baa');
  }
  a.poly([24,24,52,24,46,49,30,49],'#18183a');
  a.poly([27,25,49,25,44,46,32,46],'#ff9640');
  a.poly([30,26,46,26,43,44,33,44],'#ffe270');
  a.r(34,27,9,15,'#ffffcd');
  a.l(30,25,34,45,'#9b4c39');a.l(46,25,42,45,'#9b4c39');
  a.r(23,21,31,4,ink);a.poly([25,21,38,10,51,21],ink);
  a.r(37,6,3,10,ink);a.e(38,7,3,3,ink);
  a.r(23,19,31,3,'#91acea');a.poly([23,20,37,12,43,14,54,20],ice);
  a.r(26,18,22,2,light);a.e(38,5,3,1,light);
  a.glow(x,34,37,'#ff92227d');a.glow(x,34,21,'#ffb02bb0');a.glow(x,34,10,'#fffebeef');
  // Red bow on the post
  a.poly([30,58,39,62,47,58,47,67,39,64,30,67],'#f4334e');
  a.l(37,63,33,74,'#b41944',3);a.l(39,63,42,71,'#e32546',3);a.p(37,61,gold,4);
  return a;
}
const pines=[pine(1281,true),pine(704,false),pine(87,false),pine(777,true)];
const lantern=lamp();
function snowField(w,h,H){
  const a=new Art(w,h-H),rand=randomSource(4804);
  a.r(0,0,w,h,a.grad(0,h-H,'#ede3ff','#9fbcff','#869ff1','#6677c5'));
  for(let i=0;i<w*.95;i++){
    let y=rand()**2*(h-H),z=y/(h-H);
    a.r(w*rand(),y,3+rand()*32*z,1+z*2,rand()<.52?'#d5e6ff':'#708fe0');
  }
  return a;
}
function streetObjects(a,view,phase,t){
  const {w,h,H,m,near,far}=view, sideScale=clamp(w/645+.19,.87,1.08);
  const roadSlope=near-far;
  // Objects repeat at equal intervals in depth, projected with 1/z.
  function row(offset,step,gap,height,what){
    for(let i=-1;i<40;i++){
      const z=offset+step*(i-(phase/step%1));
      if(z<=.04)continue;
      let p=1/z, dx=far+(roadSlope+gap)*p, y=H+(h-H)*p;
      if(p<.016||dx>w/2+p*height*.42)continue;
      things.push({p,dx,y,height,what,i:i+Math.floor(phase/step)});
    }
  }
  let things=[];
  const firstFir=(roadSlope+90)/(Math.min(w*.456,381)-far);
  const firstLamp=(roadSlope+21)/(Math.min(w*.379,300)-far);
  row(1.7,.91,180,279,'forest');
  row(firstFir,1.58,90,clamp(450-w*.17,295,390),'fir');
  row(firstLamp,1.64,21,276,'lamp');
  things.sort((a,b)=>Number(a.what==='lamp')-Number(b.what==='lamp')||a.p-b.p);
  for(let sign of [-1,1]){
    let prev=null;
    for(let obj of things){
      const {p,dx,y,height,what,i}=obj;
      const x=m+sign*dx;
      const variance=what==='forest'?(.73+.24*Math.cos(i*25.4+sign*7)):1;
      const s=p*height*sideScale*variance;
      if(what==='lamp'){
        // Strings of lights follow the receding perspective.
        let v=y-s*.711;
        if(prev && s>9){
          const n=Math.max(2,round(Math.abs(x-prev.x)/(p*17))),sag=s*.132;
          const point=f=>[prev.x+(x-prev.x)*f,prev.v+(v-prev.v)*f+4*sag*f*(1-f)];
          let last=point(0);
          for(let j=1;j<=n;j++){
            let next=point(j/n);
            a.l(...last,...next,'#27214e',p>.77?2:1);
            if(p>.062){
              let [px,py]=next, col=bulbs[(i+sign+8+j)%bulbs.length];
              let size=Math.max(1,round(p*5));
              a.r(px,py,1,size,ink);
              a.glow(px,py+size,10*p,col+'a0');
              a.p(px-size/2,py+size*.7,col,size);
              if(size>2)a.p(px-size/2+1,py+size*.7,light);
            }
            last=next;
          }
        }
        prev={x,v};
        a.stamp(lantern,x,y,s/lantern.h);
      }else{
        const id=what==='fir'?(i%2===0?(sign===1?0:3):1):1+(i%2);
        const pic=pines[id];a.stamp(pic,x,y,s/pic.h);
        if(what==='fir'&&id!==1&&s>40){
          const j=Math.floor(t*2)%4;
          sparkle(a,x+s*[.12,-.05,-.2,.06][j],y-s*[.4,.74,.23,.55][j],s>110?2:1);
        }
      }
    }
  }
}
