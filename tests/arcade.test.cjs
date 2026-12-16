const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const source=['art','race','rounds','model'].map(name=>
  fs.readFileSync(path.join(__dirname,'../app/'+name+'.js'),'utf8')).join('\n');
const {Wallet,games,kazanDay,CatchRound,PickerRound,CatRound,HoneyRound,randomSource,adProduct}=vm.runInNewContext(
  source+'\n({Wallet,games,kazanDay,CatchRound,PickerRound,CatRound,HoneyRound,randomSource,adProduct})');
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

test('Only prize runs can set or improve records in every game',()=>{
  for(const {id} of games){
    const storage=memory(),w=new Wallet(storage);
    const training=w.start(id,false);
    const result=w.finish(training,20);
    assert.equal(result.record,false,id);
    assert.equal(result.earned,0);
    assert.equal(result.bonus,0);
    assert.equal(w.finish(training,21),null);
    assert.equal(new Wallet(storage).data.best[id],undefined);
    assert.equal(w.data.attempts,5);
    assert.equal(w.data.diamonds,250);
    assert.equal(w.data.visits.length,0);

    assert.equal(w.finish(w.start(id,true),0).record,false);
    assert.equal(w.data.best[id],undefined);
    assert.equal(w.finish(w.start(id,true),5).record,true);
    assert.equal(w.finish(w.start(id,false),40).record,false);
    assert.equal(new Wallet(storage).data.best[id],5);
    assert.equal(w.finish(w.start(id,true),5).record,false);
    assert.equal(w.finish(w.start(id,true),6).record,true);
    assert.equal(new Wallet(storage).data.best[id],6);
  }
});

test('Upgrading an old save removes only scores known to be from practice',()=>{
  const storage=memory(),w=new Wallet(storage);
  w.buy(0);
  w.finish(w.start('cat',true),12);
  const old=JSON.parse(storage.getItem(w.key));
  old.best.pick=88; // Practice was previously counted without a prize visit.
  storage.setItem(w.key,JSON.stringify(old));
  const loaded=new Wallet(storage);
  assert.equal(loaded.data.best.pick,undefined);
  assert.equal(loaded.finish(loaded.start('pick',true),1).record,true);
  assert.equal(new Wallet(storage).data.best.pick,1);
  assert.equal(loaded.data.best.cat,12);
  assert.equal(loaded.data.attempts,3);
  assert.equal(loaded.data.diamonds,175);
  assert.equal(loaded.data.gifts.length,1);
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

test('Packs are ordinary products, with a clear chute and a matching shelf slot',()=>{
  const c=new CatchRound(()=>.4);
  c.update(.33);
  assert.equal(c.items[0].fruit,adProduct);
  c.choose(c.items[0].lane);
  while(c.items.length===1)c.update(.02);
  assert.notEqual(c.items[0].lane,c.items[1].lane);
  while(!c.score&&c.mode==='play')c.update(.02);
  assert.equal(c.score,1);
  assert.equal(c.lives,3);
  const p=new PickerRound(randomSource(7));
  assert.equal(p.order[0].fruit,adProduct);
  p.choose(p.grid.indexOf(adProduct));
  assert.equal(p.score,1);
  assert.equal(p.order[0].qty,1);
  for(let i=0;i<30;i++){
    assert.equal(new Set(p.grid).size,9);
    assert.ok(p.grid.includes(adProduct));
    assert.ok(p.order.every(item=>p.grid.includes(item.fruit)));
    for(const item of p.order)while(item.qty)p.choose(p.grid.indexOf(item.fruit));
  }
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
