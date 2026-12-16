const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');

const project=path.resolve(__dirname,'..');
async function open(browser,mobile,standalone){
  const page=await browser.newPage({offline:true,viewport:mobile?{width:393,height:692}:{width:1366,height:768},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  page.setDefaultTimeout(4500);
  await page.route('**/*',route=>{
    const file=new URL(route.request().url()).pathname.slice(1);
    if(!/^(?:index\.html|arcade\.html|app\/[\w.-]+)$/.test(file))return route.abort();
    return route.fulfill({path:path.join(project,file)});
  });
  await page.goto('http://localhost/'+(standalone?'arcade.html':'index.html'));
  await page.waitForSelector('.tile');
  assert.equal(await page.title(),'Кладовая игр');
  assert.equal(await page.getByRole('heading',{name:'Кладовая игр'}).count(),1);
  return {page,errors};
}
async function mobileFlow(browser){
  const {page,errors}=await open(browser,true,false);
  const tap=sel=>page.tap(sel);
  const val=()=>page.evaluate(()=>wallet.data);
  const at=async(x,y)=>{
    const b=await page.locator('#scene').boundingBox();
    await page.touchscreen.tap(b.x+x/192*b.width,b.y+y/240*b.height);
  };
  assert.equal(await page.locator('.tile').count(),5);
  await page.getByRole('button',{name:'Эчпочмаки, баланс 250'}).tap();
  assert.equal(await page.locator('#modalName').textContent(),'Эчпочмаки');
  assert.equal(await page.locator('#modalName + small').textContent(),'У вас 250 эчпочмаков');
  assert.match(await page.locator('dialog p').textContent(),/до 50 эчпочмаков/);
  await tap('dialog .close');
  assert.deepEqual(await page.evaluate(()=>[1,2,11,21,25].map(n=>currencyAmount(n))),
    ['1 эчпочмак','2 эчпочмака','11 эчпочмаков','21 эчпочмак','25 эчпочмаков']);
  assert.equal(await page.evaluate(()=>currencyAmount(21,true)),'21 эчпочмака');
  // A first practice run must not create a record in the picker.
  const picker=page.getByRole('button',{name:'Сборщик',exact:true});
  async function pickProduct(){
    const n=await page.evaluate(()=>current.state.grid.indexOf(current.state.order[0].fruit));
    await at(36+n%3*60,90+Math.floor(n/3)*57);
  }
  await picker.tap();await tap('dialog .secondary');
  await pickProduct();
  await page.waitForFunction(()=>points()===1);
  await tap('#pause');await tap('dialog .secondary');
  assert.equal(await page.locator('#modalName').textContent(),'Результат');
  assert.equal(await page.locator('dialog .gains').count(),0);
  assert.equal((await val()).best.pick,undefined);
  await tap('dialog .secondary');
  await page.reload();
  assert.equal(await picker.locator('.record').textContent(),'—');
  assert.equal((await val()).attempts,5);
  await tap('#plays');await tap('dialog .primary');
  await tap('header .sound');
  assert.equal((await val()).muted,true);
  await tap('[data-tab=map]');
  await tap('#mapInfo');
  assert.match(await page.locator('dialog p').textContent(),/50 эчпочмаков/);
  await tap('dialog .primary');
  assert.equal(await page.locator('.pin').count(),5);
  for(const [index,id] of ['catch','pick','cat','honey','race'].entries()){
    await page.locator('.pin').nth(index).tap();
    assert.equal((await val()).attempts,5-index);
    await tap('dialog .primary');
    assert.equal((await val()).attempts,4-index);
    assert.equal(await page.evaluate(()=>current.game.id),id);
    switch(id){
      case 'catch':await at(147,67);break;
      case 'pick':await pickProduct();break;
      case 'cat':{
        await page.waitForFunction(()=>current.state.cat>=0);
        const n=await page.evaluate(()=>current.state.cat);
        await at(36+n%3*60,61+Math.floor(n/3)*63);break;
      }
      case 'honey':await at(131,207);break;
      case 'race':
        await at(44,150);await page.waitForFunction(()=>current.state.lane===-1);break;
    }
    await page.waitForFunction(()=>points()>=(current.game.id==='race'?18:1));
    await tap('#pause');
    const before=await page.evaluate(()=>current.t);
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(()=>current.t),before);
    await tap('dialog .primary');
    await page.waitForFunction(t=>current.t>t,before);
    await tap('#pause');await tap('dialog .secondary');
    await page.waitForFunction(()=>current.ended);
    assert.match(await page.locator('dialog .gains').first().textContent(),/^\+\d+ эчпочмак(а|ов)?$/);
    if(id==='race')assert.equal(await page.locator('dialog .gains').last().textContent(),'За карту +50 эчпочмаков');
    await tap('dialog .secondary');
    assert.equal(await page.locator('.pin.done').count(),index+1);
    console.log(id,'scored, paused and finished');
  }
  const done=await val();
  assert.ok(done.diamonds>=306);assert.equal(done.attempts,0);
  await page.locator('.pin').nth(1).tap();
  assert.equal(await page.locator('dialog .primary').textContent(),'Бесплатная тренировка');
  // With no tickets left the primary button starts practice. Even beating
  // the existing prize score must not announce or save a record.
  assert.equal(done.best.pick,1);
  await tap('dialog .primary');
  await pickProduct();await pickProduct();
  await page.waitForFunction(()=>points()===2);
  await tap('#pause');await tap('dialog .secondary');
  assert.equal(await page.locator('#modalName').textContent(),'Результат');
  await tap('dialog .secondary');
  assert.equal((await val()).diamonds,done.diamonds);
  assert.equal((await val()).best.pick,1);
  await tap('[data-tab=store]');
  assert.equal(await page.locator('.reward .cost').first().textContent(),'100 эчпочмаков');
  const reward=i=>page.locator('.reward').nth(i).tap();
  await reward(3);assert.match(await page.locator('dialog p').textContent(),/Не хватает \d+ эчпочмак(а|ов)\./);
  await tap('dialog .secondary');
  await reward(0);assert.match(await page.locator('dialog p').textContent(),/Останется \d+ эчпочмак(а|ов)?\./);
  await tap('dialog .secondary');
  assert.equal((await val()).diamonds,done.diamonds);
  await reward(0);await tap('dialog .primary');await tap('dialog .primary');
  assert.equal((await val()).diamonds,done.diamonds-100);
  await page.reload();
  assert.equal(await page.locator('#money b').textContent(),String(done.diamonds-100));
  await tap('#money');
  assert.ok((await page.locator('#modalName + small').textContent()).startsWith('У вас '+(done.diamonds-100)+' эчпочмак'));
  await tap('dialog .close');
  assert.equal(await picker.locator('.record').textContent(),'1');
  await tap('[data-tab=store]');await tap('#owned');
  assert.equal((await val()).gifts.length,1);assert.equal((await val()).attempts,0);
  assert.match(await page.locator('#shelf').textContent(),/DEMO-0001/);
  assert.equal((await val()).muted,true);
  assert.deepEqual(errors,[]);
  console.log('Mobile passed including balance, map bonus, training and shop persistence');
  await page.close();
}
async function layouts(browser){
  const {page,errors}=await open(browser,false,true);
  for(const [width,height] of [[320,568],[375,667],[393,692],[390,844],[430,932],[768,1024],[844,390],[1024,768],[1366,768]]){
    await page.setViewportSize({width,height});
    await page.waitForTimeout(100);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width);
    assert.ok(await page.locator('#logo img').evaluate(img=>img.naturalWidth>0));
    await page.locator('.tile').first().click();
    const modal=await page.locator('dialog').boundingBox();
    assert.ok(modal.x>0&&modal.y>=0&&modal.width<=width&&modal.height<=height);
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!document.querySelector('dialog').open);
  }
  await page.locator('.tile').first().click();
  await page.click('dialog .secondary');
  await page.keyboard.press('KeyS');
  assert.equal(await page.evaluate(()=>current.state.chute),3);
  assert.equal(await page.evaluate(()=>wallet.data.attempts),5);
  await page.keyboard.press('Escape');await page.click('dialog .secondary');await page.click('dialog .secondary');
  assert.deepEqual(errors,[]);
  await page.close();console.log('Standalone launch, 9 viewport sizes and keyboard passed');
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
  try {await mobileFlow(browser);await layouts(browser)}
  finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
