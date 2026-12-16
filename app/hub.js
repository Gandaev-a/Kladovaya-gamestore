'use strict';
let storage;
try {storage=window.localStorage}catch{}
const wallet=new Wallet(storage);
let tab='home',showOwned=false,current=null,modalClose=null,modalAccept=null;
const navButtons=document.querySelectorAll('nav button');
const allSounds=document.querySelectorAll('.sound');
const d=document;
function element(tag,cls='',text=''){
  const node=d.createElement(tag);node.className=cls;node.textContent=text;return node;
}
function makeButton(text,action,cls='primary'){
  const b=element('button',cls,text);b.onclick=action;return b;
}
function addPic(node,name){node.append(icon(name));return node}
const amountForms=new Intl.PluralRules('ru');
function currencyAmount(count,genitive=false){
  const form=amountForms.select(count);
  if(genitive)return count+(form==='one'?' эчпочмака':' эчпочмаков');
  return count+(form==='one'?' эчпочмак':form==='few'?' эчпочмака':' эчпочмаков');
}
function withCost(prefix,amount,cls='gains'){
  const row=element('div',cls);
  const pie=icon('echpochmak');
  pie.setAttribute('aria-hidden','true');
  row.append(pie,prefix+currencyAmount(amount));
  return row;
}
function hero(name){
  const img=icon(name);
  img.className='hero'+(pic(name).w<=24?' small':'');return img;
}
function popup(title,body,close=hidePopup,accept=null){
  modalClose=close;modalAccept=accept;
  const x=makeButton('×',close,'close');x.setAttribute('aria-label','Закрыть');
  const h=element('h2','',title);h.id='modalName';
  const content=$('contents');
  content.replaceChildren(x);
  if(body[0]?.tagName==='CANVAS')content.append(body.shift());
  content.append(h,...body);
  if(!$('dialog').open)$('dialog').showModal();
  $('dialog').scrollTop=0;
}
function hidePopup(){
  modalClose=modalAccept=null;
  $('dialog').close();
}
$('dialog').addEventListener('cancel',e=>{e.preventDefault();modalClose?.()});
$('dialog').onclick=e=>{if(e.target===$('dialog'))modalClose?.()};
function meters(){
  wallet.reload();
  const {attempts,muted}=wallet.data;
  $('money').querySelector('b').textContent=wallet.balance;
  $('money').setAttribute('aria-label','Эчпочмаки, баланс '+wallet.balance);
  $('plays').querySelector('b').textContent=attempts+'/'+dailyPlays;
  $('plays').setAttribute('aria-label','Призовых попыток осталось '+attempts);
  for(const btn of allSounds){
    btn.replaceChildren(icon(muted?'mute':'sound'));btn.setAttribute('aria-label',muted?'Включить звук':'Выключить звук');
  }
}
function info(currency){
  const title=currency?'Эчпочмаки':'Призовые попытки';
  const go=()=>{hidePopup();if(currency)navigate('store')};
  popup(title,[hero(currency?'pastryPlate':'ticket'),
    ...(currency?[element('small','','У вас '+currencyAmount(wallet.balance))]:[]),
    element('p','',currency?'За призовую игру можно заработать до 50 эчпочмаков. Первый полный маршрут по Казани даёт ещё 50. Обменивайте их на подарки и промокоды в магазине.':'Каждый день в 00:00 по Казани доступно пять попыток. Одна списывается при старте призовой игры. Тренироваться можно без ограничений.'),
    element('small','','Баланс, рекорды и подарки хранятся в этом браузере.'),
    makeButton(currency?'В магазин':'Понятно',go)],hidePopup,go);
}
function choose(game){
  meters();
  const best=wallet.data.best[game.id]||0;
  const begin=paid=>{hidePopup();startGame(game,paid)};
  const rewardPlay=makeButton('Играть за 1 попытку',()=>begin(true));
  const training=makeButton('Бесплатная тренировка',()=>begin(false),'secondary');
  const have=wallet.data.attempts>0;
  const buttons=have?[rewardPlay,training]:[element('small','','Попытки обновятся в 00:00 по Казани'),training];
  if(!have)training.className='primary';
  const details=element('small','',game.place+(best?' · Рекорд '+best+(game.id==='race'?' м':''):''));
  popup(game.name,[hero(game.art),details,element('p','',game.rules),
    withCost('До ',50),...buttons],hidePopup,()=>begin(have));
}
function catalog(){
  $('cards').replaceChildren();
  for(let game of games){
    const tile=makeButton('',()=>choose(game),'tile');
    tile.setAttribute('aria-label',game.name);
    const art=element('span','poster');
    art.append(poster(game.id).el);
    if(game.id==='race'||game.id==='honey'){
      const wide=poster(game.id,true).el;
      wide.className='wide';
      art.append(wide);
    }
    const caption=element('span','caption');
    const best=wallet.data.best[game.id]||0;
    const record=addPic(element('span','record'),'trophy');
    record.append(best?best+(game.id==='race'?' м':''):'—');
    record.title='Личный рекорд';
    caption.append(element('strong','',game.name),record,element('span','play'));
    tile.append(art,caption);$('cards').append(tile);
  }
}
function buy(index){
  meters();
  const item=prizes[index];
  const missing=item.cost-wallet.balance;
  const confirm=()=>{
    const gift=wallet.buy(index);
    meters();shop();
    if(gift)giftInfo(gift);else buy(index);
  };
  const cancel=()=>{hidePopup();navigate('home')};
  const action=missing>0?cancel:confirm;
  popup(item.name,[hero(item.art),withCost('Цена — ',item.cost),
    element('p','',missing>0?'Не хватает '+currencyAmount(missing,true)+'. Пополните баланс в призовой игре.':'Останется '+currencyAmount(-missing)+'. Подарок появится в разделе «Мои награды».'),
    element('small','','Это тестовый обмен. Реальные скидки и призы не выдаются.'),
    makeButton(missing>0?'К играм':'Подтвердить обмен',action),makeButton('Отмена',hidePopup,'secondary')],hidePopup,action);
}
function giftInfo(gift){
  const item=prizes[gift.index];
  const go=()=>{hidePopup();showOwned=true;shop()};
  popup(item.name,[hero(item.art),element('strong','gains',gift.code),
    element('p','','Демонстрационная награда. Код не действует в заказах.'),
    makeButton('Мои награды',go)],hidePopup,go);
}
function shop(){
  $('offers').classList.toggle('selected',!showOwned);
  $('owned').classList.toggle('selected',showOwned);
  $('owned').textContent='Мои награды'+(wallet.data.gifts.length?' · '+wallet.data.gifts.length:'');
  const slot=$('shelf');slot.replaceChildren();
  const items=showOwned?wallet.data.gifts:prizes;
  if(!items.length)slot.append(element('div','empty','Выберите первый подарок на витрине'));
  items.forEach((value,i)=>{
    const item=showOwned?prizes[value.index]:value;
    const box=makeButton('',()=>showOwned?giftInfo(value):buy(i),'reward');
    const caption=element('div','',item.name);
    caption.append(showOwned?element('span','badge',value.code):withCost('',item.cost,'cost'));
    if(!showOwned&&item.cost>wallet.balance)
      caption.append(element('span','badge','Не хватает '+(item.cost-wallet.balance)));
    box.append(addPic(element('span','prizePic'),item.art),caption);
    slot.append(box);
  });
}
function navigate(id){
  tab=id;meters();
  for(const b of navButtons){
    const active=b.dataset.tab===id;
    b.classList.toggle('selected',active);
    b.setAttribute('aria-pressed',String(active));$(b.dataset.tab+'Page').hidden=!active;
  }
  if(id==='home')catalog();
  if(id==='map')drawMap();
  if(id==='store'){showOwned=false;shop()}
  window.scrollTo(0,0);
}
function landscape(){
  const mobile=innerWidth<660;
  const y=mobile?.284:innerWidth<981?.34:.48;
  const w=Math.max(210,round(innerWidth/(innerHeight*y)*179));
  const h=round(w*innerHeight/innerWidth),H=round(h*y);
  const a=new Art(w,h,$('city'));
  a.put(panorama(w,179),0,0,w,H);
  a.r(0,H,w,h-H,a.grad(H,h,'#7c9ae8','#364892','#1c255d','#11153d'));
  const rand=randomSource(291);
  for(let i=0;i<100;i++){
    const x=rand()*w;
    a.stamp(pines[1+round(rand())],x,H+rand()*48,.08+rand()*.31);
  }
  for(const side of [0,1]){
    a.stamp(pines[0],side?w-16:16,H+45,mobile?.39:.67);
    a.stamp(lantern,side?w-38:38,H+60,mobile?.36:.62);
  }
  a.r(0,H-15,w,h-H+15,a.grad(H-15,H+95,'#13113700','#131849a6','#11163dc9'));
  const snow=new Art(w,h,$('snow'));
  for(let i=0;i<w*h/700;i++){
    const x=rand()*w,y=rand()*h;
    if(i%18===0)sparkle(snow,x,y,1);
    else snow.p(x,y,i%2?'#ffffffb5':'#eaf7ff78',rand()>.88?2:1);
  }
}
function drawMap(){
  const completed=wallet.data.visits;
  const label=completed.length===games.length?'Бонус получен':'Бонус за маршрут';
  $('mapInfo').replaceChildren(element('strong','',completed.length+'/'+games.length),label,icon('echpochmak'),'+'+mapBonus);
  $('mapInfo').setAttribute('aria-label','Пройдено '+completed.length+' из '+games.length+'. '+label+' — '+currencyAmount(mapBonus));
  $('mapInfo').onclick=()=>popup('Зимний маршрут',[hero('map'),element('p','','Наберите хотя бы одно очко в призовом режиме каждой игры. За первый полный маршрут даём '+currencyAmount(mapBonus)+'. Все точки доступны сразу.'),makeButton('Понятно',hidePopup)]);
  const el=$('map'),w=Math.max(172,round(el.clientWidth/2)),h=round(el.clientHeight/2);
  const a=new Art(w,h,$('town')),rand=randomSource(71),wide=w>h*1.25;
  a.r(0,0,w,h,a.grad(0,h,'#e4f2ff','#98b6f7','#8296ee'));
  for(let i=0;i<120;i++)a.e(rand()*w,rand()*h,rand()*12,rand()*4,i%2?'#b3ccfd':'#edf6ff');
  for(let x=0;x<w;x++){
    let y=h*.53+Math.sin(x/w*7)*h*.07-x/w*h*.05;
    a.r(x,y-2,1,35,'#f1ffff');a.r(x,y,1,31,'#5478c9');a.r(x,y+3,1,24,'#58c3ea');
    if(rand()>.74)a.r(x,y+5+rand()*19,6,1,'#93ecff');
  }
  for(let i=0;i<3;i++){
    const x=w*[.1,.5,.88][i],y=h*.51+Math.sin(x/w*7)*h*.07;
    a.r(x-8,y-6,16,44,ink);a.r(x-7,y-5,14,42,'#ce7960');
    for(let j=0;j<14;j++)a.r(x-6,y-4+j*3,11,1,'#ffc386');
  }
  for(let i=0;i<w*.12;i++){
    const x=rand()*w,y=rand()*h;
    if(y>h*.4&&y<h*.73)continue;
    if(i%3===0){
      a.r(x-10,y-10,20,13,'#b26680');a.r(x-9,y-9,18,11,'#eb9070');
      a.poly([x-13,round(y-9),x,round(y-20),x+13,round(y-9)],ink);
      a.poly([x-11,round(y-11),x,round(y-21),x+11,round(y-11)],light);
      for(let j=-1;j<2;j++)a.r(x+j*6-1,y-6,3,5,lit);
    }else a.stamp(pines[1],x,y,.14+rand()*.13);
  }
  a.stamp(mosque(),round(w*.2),round(h*.31),.42);
  a.stamp(tower(true),w*.8,h*.29,.37);
  a.stamp(theatre(),w*.51,h*.99,.47);
  const nodes=wide?[[.18,.79],[.5,.57],[.36,.2],[.8,.78],[.67,.24]]:[[.24,.81],[.47,.53],[.26,.28],[.77,.76],[.67,.16]];
  const path=[0,1,2,4,3];
  for(let i=1;i<path.length;i++){
    const [x,y]=nodes[path[i-1]],[u,v]=nodes[path[i]];
    const count=Math.ceil(Math.hypot((u-x)*w,(v-y)*h)/6);
    for(let j=0;j<count;j++){
      const f=j/count,px=(x+(u-x)*f)*w,py=(y+(v-y)*f)*h;
      a.e(px,py,2,2,ink);a.e(px,py,1,1,sun);
    }
  }
  $('places').replaceChildren();
  nodes.forEach(([x,y],i)=>{
    const g=games[i],done=completed.includes(g.id);
    const pin=makeButton('',()=>choose(g),'pin'+(done?' done':''));
    pin.title=g.place;pin.setAttribute('aria-label',g.name+', '+g.place+(done?', пройдено':''));
    pin.style.left=x*100+'%';pin.style.top=y*100+'%';
    pin.append(addPic(element('span'),g.art),element('b','',g.name));
    $('places').append(pin);
  });
}
for(const placeholder of d.querySelectorAll('[data-pic]'))addPic(placeholder,placeholder.dataset.pic);
$('gameTitle').append(titleArt().el);
$('logo').onclick=()=>navigate('home');
$('money').onclick=()=>info(true);
$('plays').onclick=()=>info(false);
$('offers').onclick=()=>{showOwned=false;shop()};
$('owned').onclick=()=>{showOwned=true;shop()};
for(const b of navButtons)b.onclick=()=>navigate(b.dataset.tab);
landscape();navigate('home');
