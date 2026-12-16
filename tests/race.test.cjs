const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

const source=['art','race'].map(name=>readFileSync(join(__dirname,'../app/'+name+'.js'),'utf8')).join('\n');
const makeRace=vm.runInNewContext(source+'\n(seed)=>new Race(randomSource(seed))');
function fresh(){
  const g=makeRace(32);g.start();
  return g;
}
function ticks(g,n){
  for(let i=0;i<n;i++)g.update(1/60);
}

test('Starts with three lives, moves laterally, accelerates and pauses',()=>{
  let g=fresh();
  assert.equal(g.lives,3);
  assert.equal(g.distance,0);
  let speed=g.speed;
  g.steer(-1);g.steer(-1);ticks(g,60);
  assert.equal(g.lane,-1);assert.ok(g.speed>speed);
  let before=g.distance;
  assert.ok(before>11&&before<13);
  g.mode='pause';g.steer(1);ticks(g,60);
  assert.equal(g.target,-1);assert.equal(g.distance,before);
});

test('Roadside boards alternate every 300 m, pause with distance and reset on restart',()=>{
  const g=fresh();
  for(let n=1;n<=10;n++){
    g.distance=n*300-.01;
    assert.equal(g.billboard,null);
    g.distance=n*300;
    assert.equal(g.billboard.side,n%2?1:-1);
    assert.equal(g.billboard.progress,0);
    g.distance+=45;
    g.mode='pause';ticks(g,120);
    assert.equal(g.billboard.progress,.5);
    g.mode='play';g.distance+=45;
    assert.equal(g.billboard,null);
  }
  g.distance=3300;
  assert.ok(g.billboard);
  g.start();
  assert.equal(g.billboard,null);
});

test('Single impact slows down, shields against a second hit and ends after three losses',()=>{
  let g=fresh();g.objects=[];g.next=Infinity;
  for(let life=2;life>=0;life--){
    let speed=g.speed;
    g.row(0,g.distance+1,0);g.row(0,g.distance+2,6);
    ticks(g,1);
    assert.equal(g.lives,life);assert.ok(g.speed<speed);
    assert.ok(g.shield>2 && g.hit>0);
    g.row(0,g.distance+4,5);ticks(g,150);
    assert.equal(g.lives,life);
    if(life)assert.equal(g.shield,0);
  }
  assert.equal(g.mode,'over');
  g.start();assert.equal(g.mode,'play');assert.equal(g.lives,3);assert.equal(g.shield,0);
});

test('One lane stays clear in every wave, including at the maximum speed',()=>{
  const g=fresh(),types=new Set();
  for(let i=0;i<60*180;i++){
    const next=g.objects.find(o=>o.d> -3);
    const group=g.objects.filter(o=>o.at===next.at);
    group.forEach(o=>types.add(o.type));
    const safe=[-1,0,1].filter(l=>group.every(o=>o.lane!==l));
    assert.ok(safe.length>0);
    if(!safe.includes(g.target))g.steer(Math.sign(safe[0]-g.target));
    ticks(g,1);
  }
  assert.equal(g.lives,3);assert.equal(g.speed,122);assert.equal(types.size,7);
});
