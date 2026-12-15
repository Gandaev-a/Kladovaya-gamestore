const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const source=['art','race','rounds','model'].map(name=>
  fs.readFileSync(path.join(__dirname,'../app/'+name+'.js'),'utf8')).join('\n');
const {Wallet,games,kazanDay,CatchRound,PickerRound,CatRound,HoneyRound,randomSource}=vm.runInNewContext(
  source+'\n({Wallet,games,kazanDay,CatchRound,PickerRound,CatRound,HoneyRound,randomSource})');
function memory(){
  let stored=null;
  return {getItem:()=>stored,setItem:(key,value)=>stored=value};
}

test('Prize runs consume exactly one ticket and settle only once across reloads',()=>{
  const storage=memory(),wallet=new Wallet(storage);
  for(const g of games){
    const run=wallet.start(g.id,true);
    const result=wallet.finish(run,2000);
    assert.equal(result.earned,50);
    assert.equal(result.bonus,g.id==='race'?50:0);
    assert.equal(wallet.finish(run,2000),null);
  }
  const reloaded=new Wallet(storage);
  assert.equal(reloaded.data.attempts,0);
  assert.equal(reloaded.data.diamonds,550);
  assert.equal(reloaded.start('pick',true),null);
  const free=reloaded.start('cat',false);
  assert.ok(free);
  assert.equal(reloaded.finish(free,70).earned,0);
  assert.equal(reloaded.data.diamonds,550);
  assert.equal(reloaded.data.gifts.length,0);
});

test('Midnight in Kazan refills attempts, keeps purchases and does not repeat the map bonus',()=>{
  const storage=memory();
  let time=Date.parse('2026-12-31T20:59:59Z');
  const w=new Wallet(storage,()=>kazanDay(time));
  for(const g of games)w.finish(w.start(g.id,true),1);
  assert.equal(w.data.attempts,0);
  assert.equal(w.data.date,'2026-12-31');
  const cost=w.data.diamonds;
  const gift=w.buy(1);
  assert.equal(w.data.diamonds,cost-200);
  assert.equal(w.buy(3),null);assert.equal(w.buy(99),null);
  time+=1000;
  const loaded=new Wallet(storage,()=>kazanDay(time));
  assert.equal(loaded.data.date,'2027-01-01');assert.equal(loaded.data.attempts,5);
  assert.equal(loaded.data.gifts[0].code,gift.code);
  assert.equal(loaded.finish(loaded.start('cat',true),1).bonus,0);
  assert.equal(loaded.data.diamonds,cost-198);
});

test('No balance overdraft or replay after a second tab starts another round',()=>{
  const storage=memory(),a=new Wallet(storage),b=new Wallet(storage);
  const old=a.start('cat',true);
  b.start('catch',true);
  assert.equal(a.finish(old,33),null);
  assert.ok(a.buy(1));assert.equal(b.buy(0),null);
  assert.equal(a.data.diamonds,50);
});

test('Practice does not mark the map. A zero score does not earn anything.',()=>{
  const w=new Wallet();
  w.finish(w.start('cat',false),20);w.finish(w.start('cat',true),0);
  assert.equal(w.data.attempts,4);
  assert.equal(w.data.diamonds,250);
  assert.equal(w.data.visits.length,0);
  assert.equal(w.data.best.cat,20);
});

test('Catch all four chutes, skip spoiled fruit, score a golden fruit, lose three lives',()=>{
  const s=new CatchRound();
  function feed(lane,fruit){
    s.items.push({p:.998,lane,fruit});s.update(.016);
  }
  for(let i=0;i<4;i++){s.press(i%2?175:10,i>=2?175:70);feed(i,0)}
  feed(1,9);feed(3,10);
  assert.equal(s.score,7);assert.equal(s.lives,3);
  feed(3,9);feed(0,0);feed(1,0);
  assert.equal(s.mode,'over');
});

test('Picker consumes quantities, completes orders, and charges for a timeout or wrong product',()=>{
  const s=new PickerRound(randomSource(32));
  const order=s.order;
  for(const item of order)while(item.qty)s.choose(s.grid.indexOf(item.fruit));
  assert.equal(s.orders,1);assert.equal(s.score,7);
  const wrong=s.grid.findIndex(value=>!s.order.some(item=>item.fruit===value));
  s.choose(wrong);assert.equal(s.lives,2);
  s.update(10.01);assert.equal(s.lives,1);
  assert.equal(s.orderTime,10);
});

test('Cat round lives until 30 seconds, supports a streak and penalizes misses',()=>{
  const s=new CatRound(randomSource(42));
  for(let i=0;i<5;i++){
    s.update(.3);assert.equal(s.mode,'play');
    const k=s.cat;assert.ok(k>=0);s.press(36+k%3*60,60+Math.floor(k/3)*63);
  }
  assert.equal(s.score,7);
  s.update(.3);s.choose((s.cat+1)%9);assert.equal(s.score,6);
  s.update(28.3);assert.equal(s.mode,'over');
});

test('Honey ball can clear both boards and miss the paddle even on a slow frame',()=>{
  const s=new HoneyRound(randomSource(6));
  s.wait=0;s.ball={x:32,y:204,vx:0,vy:164};
  for(let i=0;i<4;i++)s.update(.074);
  assert.equal(s.lives,2);
  for(let i=0;i<60*240&&s.mode==='play';i++){
    s.press(s.ball.x+10*Math.sin(i/15));s.update(1/60);
  }
  assert.equal(s.score,56);assert.equal(s.level,2);assert.equal(s.mode,'over');
});
