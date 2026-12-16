'use strict';

const games = [
  {id:'catch',name:'Лови продукты',place:'Центральный рынок',art:'basket',rate:2,
    rules:'Касайтесь верхней или нижней полки слева и справа. Ловите продукты корзинкой. Золотой мандарин даёт три очка, а фиолетовую гнилушку нужно пропустить.',
    tip:'Касайся нужной полки · Q W A S'},
  {id:'pick',name:'Сборщик',place:'Улица Баумана',art:'bag',rate:1,
    rules:'Вверху показан заказ. Нажимайте на товары с полок, пока не соберёте нужное количество. На заказ даётся 10 секунд. Ошибка или просрочка отнимает жизнь.',
    tip:'Собери заказ сверху · Клавиши 1–9'},
  {id:'cat',name:'Кот в Кладовой',place:'Казанский Кремль',art:'cat',rate:2,
    rules:'Ловите рыжего кота, пока он выглядывает из коробки. На игру даётся 30 секунд. Каждое пятое попадание подряд приносит три очка. Промах снимает одно очко.',
    tip:'Нажимай на кота · Клавиши 1–9'},
  {id:'honey',name:'Чак-чак',place:'Старо-Татарская слобода',art:'honey',rate:1,
    rules:'Ведите пальцем влево и вправо, чтобы отбивать шарик корзинкой. Разбейте все кусочки чак-чака на двух уровнях. У вас три жизни.',
    tip:'Веди пальцем или нажимай ← →'},
  {id:'race',name:'Снежная доставка',place:'Кремлёвская набережная',art:'van',rate:1/18,
    rules:'Объезжайте машины, ограждения и сугробы. Меняйте полосу свайпом, касанием или стрелками. У вас три жизни, после удара фургон замедляется.',
    tip:'Свайп или касание по краям · ← →'}
];

const prizes = [
  {name:'Бесплатная доставка',cost:100,art:'van'},
  {name:'Скидка 5%',cost:200,art:'discount'},
  {name:'Мандарины, 1 кг',cost:350,art:'orange'},
  {name:'Промокод на 300 ₽',cost:500,art:'gift'},
  {name:'Билет на розыгрыш',cost:50,art:'ticket'}
];

const dailyPlays=5;
const mapBonus=50;
function kazanDay(time=Date.now()){
  // Kazan uses Moscow time (UTC+3) throughout the year.
  return new Date(time + 3*3600000).toISOString().slice(0,10);
}
class Wallet {
  constructor(store,clock=kazanDay){
    this.store=store;
    this.clock=clock;
    this.key='kladovaya.arcade.v1';
    this.reload();
  }
  // Keep the original storage key so existing players retain their full balance.
  get balance(){return this.data.diamonds}
  reload(){
    let data;
    try{data=JSON.parse(this.store.getItem(this.key))}catch{}
    this.data=data||this.data||{
      diamonds:250, attempts:dailyPlays, date:this.clock(), best:{}, visits:[], gifts:[], muted:false, active:null
    };
    const d=this.data;
    let changed=false;
    // In v1 every positive prize score also marked the map. A score without
    // a visit must be from training. Keep mixed histories to avoid data loss.
    for(const id of Object.keys(d.best)){
      if(!d.visits.includes(id)){
        delete d.best[id];
        changed=true;
      }
    }
    const today=this.clock();
    if(d.date!==today){
      d.date=today;
      d.attempts=dailyPlays;
      changed=true;
    }
    if(changed)this.save();
  }
  save(){
    try{this.store.setItem(this.key,JSON.stringify(this.data))}catch{}
  }
  start(id,paid){
    this.reload();
    if(!games.some(g=>g.id===id)||paid&&!this.data.attempts)return null;
    const run={id,paid,key:Date.now()+'-'+Math.random()};
    if(paid)this.data.attempts--;
    this.data.active=run.key;
    this.save();
    return run;
  }
  finish(run,score){
    this.reload();
    const d=this.data;
    if(!run||d.active!==run.key)return null;
    d.active=null;
    if(!run.paid||score<=0){
      this.save();
      return {earned:0,bonus:0,record:false};
    }
    const g=games.find(x=>x.id===run.id);
    const record=score>(d.best[g.id]||0);
    if(record)d.best[g.id]=score;
    const earned=Math.min(50,Math.floor(score*g.rate));
    let bonus=0;
    if(!d.visits.includes(g.id)){
      d.visits.push(g.id);
      if(d.visits.length===games.length)bonus=mapBonus;
    }
    d.diamonds+=earned+bonus;
    this.save();
    return {earned,bonus,record};
  }
  buy(index){
    this.reload();
    const prize=prizes[index];
    if(!prize||this.data.diamonds<prize.cost)return null;
    this.data.diamonds-=prize.cost;
    const gift={index,code:'DEMO-'+String(this.data.gifts.length+1).padStart(4,'0'),date:this.clock()};
    this.data.gifts.unshift(gift);
    this.save();
    return gift;
  }
}
