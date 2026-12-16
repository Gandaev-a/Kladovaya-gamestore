'use strict';
// Positions in all four playfields are measured in a 192 × 240 coordinate space.
const fieldWidth=192,fieldHeight=240;
const adProduct=11; // Ordinary item for scoring. 9 and 10 are spoiled and golden fruit.
class Round {
  constructor(random=Math.random){
    this.random=random;
    this.elapsed=0;this.score=0;this.lives=3;
    this.mode='play';this.feedback=null;
  }
  get time(){return Math.max(0,this.limit-this.elapsed)}
  update(dt){
    if(this.mode!=='play')return;
    if(this.feedback&&(this.feedback.left-=dt)<=0)this.feedback=null;
    this.elapsed+=dt;
    this.tick(dt);
    if((this.lives!==null&&this.lives<=0)||this.time<=0)this.mode='over';
  }
  flash(x,y,gain){this.feedback={x,y,gain,left:.38}}
  fail(x,y){
    this.lives=Math.max(0,this.lives-1);
    this.flash(x,y,0);
    if(!this.lives)this.mode='over';
  }
}
class CatchRound extends Round {
  constructor(random){
    super(random);this.limit=50;
    this.chute=0;this.items=[];this.wait=.32;this.count=0;this.regularCount=0;
  }
  choose(index){this.chute=index}
  press(x,y){this.choose((y<120?0:2)+(x<96?0:1))}
  tick(dt){
    this.wait-=dt;
    if(this.wait<=0){
      let lane=this.count?Math.floor(this.random()*4):1;
      const chance=this.random();
      let fruit;
      if(this.count>=4&&chance<.14)fruit=9;
      else if(this.count&&chance>.86)fruit=10;
      else{
        fruit=this.regularCount%6===0?adProduct:Math.floor(this.random()*9);
        this.regularCount++;
      }
      // The upright pack is twice as wide as fruit. Keep its chute clear.
      if(this.items.some(i=>i.lane===lane&&(fruit===adProduct||i.fruit===adProduct)))lane=(lane+2)%4;
      this.items.push({lane,fruit,p:0});
      this.wait=Math.max(.56,1.52-this.elapsed*.022);
      this.count++;
    }
    for(const item of this.items){
      item.p+=dt*(.52+this.elapsed*.009);
      if(item.p<1)continue;
      const x=item.lane%2?134:58,y=item.lane>=2?175:86;
      const caught=this.chute===item.lane;
      if(caught && item.fruit!==9){
        const gain=item.fruit===10?3:1;
        this.score+=gain;this.flash(x,y-18,gain);
      }else if(caught||item.fruit!==9)this.fail(x,y-18);
    }
    this.items=this.items.filter(it=>it.p<1);
  }
}
function cellAt(x,y,top,step){
  const col=Math.floor((x-6)/60),row=Math.floor((y-top)/step);
  if(col<0||col>2||row<0||row>2)return -1;
  return row*3+col;
}
class PickerRound extends Round {
  constructor(random){
    super(random);this.limit=45;this.orders=0;this.nextOrder();
  }
  nextOrder(){
    this.orderTime=10;
    this.grid=Array.from({length:9},(_,i)=>i);
    for(let i=8;i>0;i--){
      const k=Math.floor(this.random()*(i+1));
      [this.grid[i],this.grid[k]]=[this.grid[k],this.grid[i]];
    }
    this.order=[];
    this.grid[Math.floor(this.random()*this.grid.length)]=adProduct;
    const pool=this.grid.slice();
    for(let i=0;i<3;i++){
      // Introduce the pack in the first order, then let it appear like any other item.
      const index=!this.orders&&!i?pool.indexOf(adProduct):Math.floor(this.random()*pool.length);
      this.order.push({fruit:pool.splice(index,1)[0],qty:1+(i===0?1:0)+(this.orders>1?1:0)});
    }
  }
  press(x,y){this.choose(cellAt(x,y,62,57))}
  choose(index){
    if(index<0||index>8||this.mode!=='play')return;
    const item=this.order.find(v=>v.fruit===this.grid[index]&&v.qty>0);
    const x=36+index%3*60,y=90+Math.floor(index/3)*57;
    if(!item){this.fail(x,y);return}
    item.qty--;this.score++;this.flash(x,y,1);
    if(this.order.every(v=>!v.qty)){
      this.score+=3;this.orders++;
      this.flash(x,y,4);this.nextOrder();
    }
  }
  tick(dt){
    this.orderTime-=dt;
    if(this.orderTime<=0){this.fail(96,44);this.nextOrder()}
  }
}
class CatRound extends Round {
  constructor(random){
    super(random);this.limit=30;this.lives=null;
    this.cat=-1;this.previous=-1;this.wait=.28;this.combo=0;
  }
  press(x,y){this.choose(cellAt(x,y,32,63))}
  choose(index){
    if(index<0||index>8||this.cat===-1)return;
    const x=36+index%3*60,y=60+Math.floor(index/3)*63;
    if(this.cat===index){
      this.combo++;
      const gain=this.combo%5===0?3:1;
      this.score+=gain;this.flash(x,y,gain);
    }else{
      this.combo=0;this.score=Math.max(0,this.score-1);this.flash(x,y,-1);
    }
    this.cat=-1;this.wait=.21;
  }
  tick(dt){
    this.wait-=dt;
    if(this.wait>0)return;
    if(this.cat!==-1){
      this.combo=0;this.cat=-1;this.wait=.14;
    }else{
      let i=Math.floor(this.random()*8);
      if(i>=this.previous&&this.previous>=0)i++;
      this.previous=this.cat=i;
      this.wait=this.duration=Math.max(.52,1.15-this.elapsed*.022);
    }
  }
}
class HoneyRound extends Round {
  constructor(random){
    super(random);this.limit=Infinity;this.level=1;this.x=this.goal=96;this.direction=0;
    this.fillBoard();this.serve();
  }
  fillBoard(){
    this.bricks=[];
    for(let j=0;j<5;j++)for(let i=0;i<7;i++){
      if(this.level===1&&(j===0||j===4)&&Math.abs(i-3)>1)continue;
      if(this.level===2&&j%2&&i%2)continue;
      this.bricks.push({x:6+26*i,y:32+13*j,row:j});
    }
  }
  serve(){
    this.ball={x:this.x,y:206,vx:(this.random()>.5?1:-1)*57,vy:-104};
    this.wait=1.05;
  }
  press(x){this.goal=clamp(x,26,166)}
  tick(dt){
    if(this.direction)this.goal=clamp(this.goal+this.direction*dt*212,26,166);
    // Split the step so a ball never jumps through a tile on a slow frame.
    const steps=Math.ceil(dt*120);
    for(let i=0;i<steps&&this.mode==='play';i++)this.advance(dt/steps);
  }
  advance(t){
    const b=this.ball;
    this.x+=clamp(this.goal-this.x,-t*370,t*370);
    if(this.wait>0){this.wait-=t;b.x=this.x;return}
    const prevY=b.y;
    b.x+=b.vx*t;b.y+=b.vy*t;
    if(b.x<7||b.x>185){b.x=clamp(b.x,7,185);b.vx*=-1}
    if(b.y<9){b.y=9;b.vy=Math.abs(b.vy)}
    if(b.vy>0&&prevY<207&&b.y>=207&&Math.abs(b.x-this.x)<27){
      const factor=(b.x-this.x)/27;
      const speed=Math.min(192,121+this.score*1.25);
      b.y=207;b.vx=speed*factor*.85;
      if(Math.abs(b.vx)<13)b.vx=b.vx>0?13:-13;
      b.vy=-Math.sqrt(speed*speed-b.vx*b.vx);
    }
    if(b.y>238){
      this.fail(this.x,204);this.serve();return;
    }
    const idx=this.bricks.findIndex(r=>b.x>=r.x-3&&b.x<=r.x+26&&b.y>=r.y-3&&b.y<=r.y+13);
    if(idx===-1)return;
    const block=this.bricks.splice(idx,1)[0];
    if(prevY<block.y-3||prevY>block.y+13)b.vy*=-1;
    else b.vx*=-1;
    this.score++;this.flash(block.x+10,block.y,1);
    if(!this.bricks.length){
      if(this.level===2)this.mode='over';
      else{this.level++;this.fillBoard();this.serve()}
    }
  }
}
const gameClasses={catch:CatchRound,pick:PickerRound,cat:CatRound,honey:HoneyRound,race:Race};
