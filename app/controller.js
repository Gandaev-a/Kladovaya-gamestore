'use strict';
let audio=null;
function prepareSound(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(wallet.data.muted||!Audio)return;
  try{
    if(!audio)audio=new Audio();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
  }catch{audio=null}
}
function tone(hz,delay=0,duration=.19){
  if(!audio||wallet.data.muted)return;
  const start=audio.currentTime+delay;
  const oscillator=audio.createOscillator(),gain=audio.createGain();
  oscillator.type=hz<200?'sawtooth':'square';
  oscillator.frequency.value=hz;
  gain.gain.setValueAtTime(.035,start);
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  oscillator.connect(gain);gain.connect(audio.destination);
  oscillator.start(start);oscillator.stop(start+duration);
}
function toggleSound(){
  wallet.reload();wallet.data.muted=!wallet.data.muted;wallet.save();
  prepareSound();tone(710);meters();
}
for(const btn of allSounds)btn.onclick=toggleSound;
function setupField(){
  if(current.game.id==='race')resizeScene();
  else{
    current.front=new Art(fieldWidth,fieldHeight,$('scene'));
    current.back=room(current.game.id);
  }
  drawCurrent();
}
function startGame(game,paid){
  const run=wallet.start(game.id,paid);
  if(!run){choose(game);return}
  prepareSound();tone(523);tone(659,.1);tone(784,.2);
  const state=new gameClasses[game.id]();
  if(game.id==='race')state.start();
  current={game,run,state,paused:false,ended:false,t:0,snow:0};
  $('lobby').hidden=true;$('session').hidden=false;
  $('session').classList.toggle('racing',game.id==='race');
  $('steering').hidden=game.id!=='race';
  const touch=matchMedia('(pointer:coarse)').matches;
  $('playHint').textContent=touch?game.tip.split(' · ')[0].replace(' или нажимай ← →',' по экрану'):game.tip;
  $('scene').setAttribute('aria-label',game.name+'. '+game.tip);
  setupField();
  $('scene').focus({preventScroll:true});
  document.body.style.overflow='hidden';
  previous=performance.now();
  frameId=requestAnimationFrame(loop);
}
function points(){
  const {game,state:s}=current;
  return game.id==='race'?Math.floor(s.distance):s.score;
}
function drawCurrent(){
  const r=current,s=r.state;
  if(r.game.id==='race'){
    drawFrame(s,r.t,r.snow);
    $('speed').textContent=round(s.speed)+' км/ч';
  }else drawRound(r.front,r.back,r.game.id,s);
  const pts=points(),time=Number.isFinite(s.time)?Math.ceil(s.time):null;
  if(r.lastLives!==s.lives||r.lastTime!==time){
    const progress=$('progress');
    progress.replaceChildren();
    if(s.lives!==null)for(let i=0;i<3;i++){
      const heart=icon('heart');if(i>=s.lives)heart.style.opacity=.25;progress.append(heart);
    }
    if(time!==null)progress.append(time+'с');
    r.lastLives=s.lives;r.lastTime=time;
  }
  if(r.lastPoints!==pts){
    $('points').textContent=r.game.id==='race'?pts+' м':'Счёт '+pts;
    r.lastPoints=pts;
  }
}
function returnHome(){
  hidePopup();current=null;drag=null;
  document.body.style.overflow='';
  $('session').hidden=true;$('lobby').hidden=false;
  navigate(tab);
}
function finishGame(){
  if(!current||current.ended)return;
  current.ended=true;
  const {game,run}=current;
  const pts=points();
  const result=wallet.finish(run,pts);
  const details=[hero(game.art),element('small','',game.name+' · '+pts+(game.id==='race'?' м':' очк.'))];
  if(!result)details.push(element('p','','В другой вкладке началась новая игра. Награда за этот раунд не начислена.'));
  else if(run.paid){
    details.push(withCost('Заработано',result.earned));
    if(result.bonus)details.push(withCost('Карта пройдена!',result.bonus));
  }else details.push(element('p','','Тренировочный счёт не идёт в рекорд. Баланс и попытки не изменились.'));
  const again=()=>{
    const paid=run.paid&&wallet.data.attempts>0;
    hidePopup();startGame(game,paid);
  };
  const button=run.paid&&wallet.data.attempts?'Ещё раз за 1 попытку':'Бесплатная тренировка';
  details.push(element('small','','Баланс '+wallet.data.diamonds+' · Попытки '+wallet.data.attempts+'/5'),
    makeButton(button,again),makeButton(tab==='map'?'На карту':'К играм',returnHome,'secondary'));
  tone(523);tone(659,.12);tone(880,.24);
  popup(result?.record?'Новый рекорд!':'Результат',details,returnHome,again);
}
function pause(){
  if(!current||current.paused||current.ended)return;
  current.paused=true;drag=null;cancelAnimationFrame(frameId);
  if(current.game.id==='honey')current.state.direction=0;
  const resume=()=>{
    hidePopup();current.paused=false;
    previous=performance.now();
    frameId=requestAnimationFrame(loop);
  };
  popup('Пауза',[hero(current.game.art),element('p','',current.game.rules),
    element('small','',current.run.paid?'Призовая игра · Счёт '+points():'Тренировка · Счёт '+points()),
    makeButton('Продолжить',resume),makeButton('Завершить игру',finishGame,'secondary')],resume,resume);
}
$('pause').onclick=pause;

let frameId,previous=0;
function active(){return current&&!current.ended&&!current.paused}
function loop(now){
  if(!active())return;
  const r=current,s=r.state,dt=Math.max(0,Math.min(.075,(now-previous)/1000));
  previous=now;
  const lives=s.lives,pts=points();
  s.update(dt);
  r.t+=dt;r.snow+=dt*(1+(s.speed||0)/61);
  if(s.lives<lives)tone(109,0,.32);
  else if(r.game.id==='honey'&&pts<points())tone(782);
  drawCurrent();
  if(s.mode==='over'){finishGame();return}
  frameId=requestAnimationFrame(loop);
}
function turn(sign){
  if(active()&&current.game.id==='race'){
    current.state.steer(sign);tone(392,0,.08);
  }
}
function press(x,y,keyIndex){
  if(!active())return;
  const s=current.state,prev=points(),lives=s.lives;
  if(keyIndex!=null)s.choose(keyIndex);
  else s.press(x,y);
  if(points()>prev)tone(600+(points()%6)*50);
  else if(points()<prev||s.lives<lives)tone(113);
  else if(current.game.id==='catch')tone(415,0,.08);
}
function localPoint(event){
  const rect=$('scene').getBoundingClientRect();
  return [(event.clientX-rect.left)/rect.width*fieldWidth,(event.clientY-rect.top)/rect.height*fieldHeight];
}
let drag=null;
const field=$('scene');
field.addEventListener('pointerdown',e=>{
  if(!active()||!e.isPrimary||e.button!==0)return;
  field.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  if(current.game.id!=='race')press(...localPoint(e));
});
function onDrag(e){
  if(!active()||!drag||e.pointerId!==drag.id)return;
  if(current.game.id==='honey')press(...localPoint(e));
  if(current.game.id==='race'&&!drag.moved){
    const diff=e.clientX-drag.x;
    if(Math.abs(diff)>Math.min(50,innerWidth*.085)){
      turn(Math.sign(diff));drag.moved=true;
    }
  }
}
field.addEventListener('pointermove',onDrag);
field.addEventListener('pointerup',e=>{
  onDrag(e);
  if(active()&&drag?.id===e.pointerId&&!drag.moved&&Math.abs(e.clientY-drag.y)<45)turn(e.clientX<innerWidth/2?-1:1);
  drag=null;
});
field.addEventListener('pointercancel',()=>drag=null);
for(const b of document.querySelectorAll('[data-turn]')){
  b.onpointerdown=e=>{if(e.button===0)turn(+b.dataset.turn)};
  b.onclick=e=>{if(e.detail===0)turn(+b.dataset.turn)};
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  if(e.code==='KeyM'){toggleSound();return}
  if($('dialog').open){
    if((e.code==='Space'||e.code==='Enter')&&modalAccept&&document.activeElement?.className==='close'){
      e.preventDefault();modalAccept();
    }
    return;
  }
  if(!active())return;
  if(['Space','Escape','KeyP'].includes(e.code)){e.preventDefault();pause();return}
  const i=['KeyQ','KeyW','KeyA','KeyS'].indexOf(e.code);
  const {game,state:s}=current;
  if(game.id==='catch'&&i>=0)press(0,0,i);
  if((game.id==='pick'||game.id==='cat')&&/^[1-9]$/.test(e.key))press(0,0,+e.key-1);
  if(['ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault();
    const direction=e.code==='ArrowLeft'?-1:1;
    if(game.id==='honey')s.direction=direction;
    else turn(direction);
  }
});
window.addEventListener('keyup',e=>{
  if(current?.game.id==='honey'&&e.code.startsWith('Arrow'))current.state.direction=0;
});
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pause();else if(!current)meters();
});
window.addEventListener('storage',e=>{if(e.key===wallet.key&&!current)meters()});
window.addEventListener('resize',()=>{
  landscape();
  if(current)setupField();
  else if(tab==='map')drawMap();
});
setInterval(()=>{if(!current&&wallet.data.date!==kazanDay())meters()},30000);
