'use strict';
// All distances are metres. Obstacles in the same row reach the van at
// the same distance. Every row leaves at least one of the three lanes open.
class Race {
  constructor(random=Math.random){
    this.random=random;
    this.mode='menu';
    this.objects=[];
  }
  start(){
    this.mode='play';
    this.lives=3;
    this.distance=0;
    this.speed=42;
    this.lane=this.target=0;
    this.shield=this.hit=0;
    this.objects=[];
    this.row(1,21,1);
    this.row(0,59,0);
    this.next=96;
    this.lastLane=0;
    this.spawn();
  }
  row(lane,at,type){
    const ratio=type<5?.8:1; // Parked barriers close in faster than other cars.
    this.objects.push({lane,at,type,ratio,d:(at-this.distance)*ratio});
  }
  spawn(){
    while(this.next<this.distance+170){
      let lane=Math.floor(this.random()*3)-1;
      if(lane===this.lastLane)lane=(lane+2)%3-1;
      this.lastLane=lane;
      const double=this.next>155&&this.random()<Math.min(.55,this.next/1300);
      const type=this.random()>.73?5+Math.floor(this.random()*2):Math.floor(this.random()*5);
      this.row(lane,this.next,type);
      if(double){
        let second=(lane+2+Math.floor(this.random()*2))%3-1;
        this.row(second,this.next,type<5?(type+2)%5:type);
      }
      this.next+=36+this.random()*8;
    }
  }
  steer(dir){
    if(this.mode!=='play')return;
    this.target=clamp(this.target+dir,-1,1);
  }
  get billboard(){
    const marker=Math.floor(this.distance/300),past=this.distance%300;
    if(!marker||past>=90)return null;
    return {side:marker%2?1:-1,progress:past/90};
  }
  update(dt){
    if(this.mode!=='play'&&this.mode!=='crash')return;
    this.hit=Math.max(0,this.hit-dt);
    this.shield=Math.max(0,this.shield-dt);
    if(this.mode==='crash'){
      if(this.shield<1.6)this.mode='over';
      return;
    }
    const step=dt*5.9;
    this.lane+=clamp(this.target-this.lane,-step,step);
    this.speed=Math.min(122,this.speed+dt*(this.speed<42?5.8:1.55));
    this.distance+=this.speed/3.6*dt;
    this.spawn();
    for(const o of this.objects){
      o.d=(o.at-this.distance)*o.ratio;
      if(o.d>3.7||o.d< -2.6||Math.abs(this.lane-o.lane)>(o.type<5?.48:.53))continue;
      if(this.shield<=0){
        this.lives--;
        this.speed=Math.max(19,this.speed*.47);
        this.shield=2.3;
        this.hit=.45;
        if(!this.lives)this.mode='crash';
      }
      o.passed=true;
    }
    this.objects=this.objects.filter(o=>!o.passed&&o.d> -15);
  }
}
