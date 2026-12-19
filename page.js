const $=s=>document.querySelector(s);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const page=$('body'),canvas=$('#flowers'),draw=makeGarden(canvas);
const start=performance.now();
let last=0,turn=0,target=0,flash=0,opened=false,position=0;
const clamp=n=>Math.min(1,Math.max(0,n));
function scrollUpdate(){
  position=scrollY/$('#stage').offsetHeight;
  page.classList.toggle("reading",opened&&$("#letter").getBoundingClientRect().top<innerHeight*.43);
  $('#progress').style.transform='scaleX('+clamp(scrollY/Math.max(1,page.scrollHeight-innerHeight))+')';
  $('#actions').style.opacity=clamp(1-position*3);
  $('h1').style.visibility=position>.48?'hidden':'visible';
  canvas.style.opacity=clamp((2.39-position)*2.5);
  if(still)frame(performance.now());
}
function frame(now){
  if(position<2.53&&(still||now-last>=38)){
    last=now;
    turn+=(target-turn)*(still?1:.16);
    const t=still?2:(now-start)/1000;
    draw(t,position,turn,still?2:t+.28,still?0:clamp(1-(now-flash)/1150));
  }
  if(!still)requestAnimationFrame(frame);
}
let drag;
canvas.onpointerdown=e=>{
  drag=[e.clientX,target];canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove=e=>{
  if(!drag)return;
  target=drag[1]+(e.clientX-drag[0])*.018;
  if(still)frame(performance.now());
};
canvas.onpointerup=e=>{
  if(drag&&Math.abs(e.clientX-drag[0])<8){target+=1.05;flash=performance.now()}
  drag=null;
};
canvas.onpointercancel=()=>drag=null;
for(let i=0;i<48;i++){
  const bit=document.createElement('i');
  bit.textContent=['+','*','.',"'",'·'][i%5];
  bit.style.cssText='left:'+Math.random()*99+'%;animation-duration:'+(8+Math.random()*15)+'s;animation-delay:-'+Math.random()*24+'s;opacity:'+(Math.random()*.68+.12);
  $('#dust').append(bit);
}
addEventListener('scroll',scrollUpdate,{passive:true});
addEventListener('resize',scrollUpdate);
frame(start);
const song=music?new Audio(music):null;
if(song){
  song.loop=true;
  $('#sound').hidden=false;
  const indicate=()=>{
    $('#state').textContent=song.paused?'sound off':'sound on';
    $('#sound').classList.toggle('on',!song.paused);
  };
  song.onplaying=song.onpause=indicate;
  $('#sound').onclick=()=>song.paused?song.play().catch(indicate):song.pause();
}
const moveTo=id=>$(id).scrollIntoView({behavior:still?'instant':'smooth',block:'center'});
$('#next').onclick=()=>moveTo($('#heart')?'#heart':'#letter');
$('#again').onclick=$('#replay').onclick=()=>{
  target+=.9;flash=performance.now();scrollTo({top:0,behavior:still?'instant':'smooth'});
};
function reveal(text){
  opened=true;flash=performance.now();target+=.85;
  $('form').hidden=true;$('#next').hidden=false;$('#story').hidden=false;
  page.classList.add('open');scrollUpdate();
  const spans=$('#words').children;
  let i=still?text.length:0;
  function write(){
    spans[0].textContent=text.slice(0,i);spans[1].textContent=text.slice(i);
    if(i<text.length)setTimeout(write,/[.!?]/.test(text[i++])?210:26);
  }
  spans[1].textContent=text;
  $('#words').onclick=()=>{i=text.length;write()};
  const letterWatch=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){letterWatch.disconnect();write()}
  },{threshold:.12});
  letterWatch.observe($('#letter'));
}
if(message){
  reveal(message);
  if(song)page.addEventListener('click',e=>{
    if(!e.target.closest('#sound'))song.play().catch(()=>{});
  },{once:true});
}
