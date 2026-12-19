const music=card.music;
const $=s=>document.querySelector(s);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const page=$('body'),canvas=$('#flowers'),draw=makeGarden(canvas);
const start=performance.now();
let last=0,turn=0,target=0,flash=0,opened=false,position=0;
const clamp=n=>Math.min(1,Math.max(0,n));
function scrollUpdate(){
  position=opened?scrollY/$('#stage').offsetHeight:0;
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
  const note=$('#words');
  note.replaceChildren();
  animateNote(note,text);
}
// Extend one text node per phrase so Arabic shaping and ligatures remain intact.
const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
const chunks=text=>graphemes?Array.from(graphemes.segment(text),g=>g.segment):Array.from(text);
function typeLine(el,text,ms,delay=0,done=()=>{}){
  clearTimeout(el.writer);
  if(still){el.textContent=text;done();return}
  const glyphs=chunks(text);
  el.textContent='';
  const node=document.createTextNode('');
  el.append(node);
  let i=0;
  function tick(){
    if(!el.isConnected)return;
    if(i>=glyphs.length){el.classList.remove('typing');done();return}
    el.classList.add('typing');
    const glyph=glyphs[i++];
    node.appendData(glyph);
    el.writer=setTimeout(tick,ms+(/[.!?؟]/.test(glyph)?110:0));
  }
  el.writer=setTimeout(tick,delay);
}
function animateNote(note,text){
  const parts=text.split('\n\n').map((str,i,all)=>{
    const row=document.createElement('span'),ink=document.createElement('span');
    row.className='line';
    row.dataset.copy=str;
    if(i===all.length-1)row.classList.add('signature');
    if(/[\u0600-\u06ff]/.test(str)){row.lang='ar';row.dir='rtl'}
    row.append(ink);note.append(row);
    return {row,ink,str,visible:false,started:false};
  });
  // Stagger visible paragraphs without queuing behind text above the viewport.
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const part=parts.find(p=>p.row===entry.target);
      part.visible=entry.isIntersecting;
    }
    let delay=100;
    for(const part of parts){
      if(!part.visible||part.started)continue;
      part.started=true;
      const ms=part.row.lang==='ar'?36:17;
      if(part.row.classList.contains('signature')){
        const preceding=parts[parts.length-2];
        if(preceding?.visible)delay=Math.max(delay,(preceding.ends||0)-performance.now());
      }
      typeLine(part.ink,part.str,ms,delay);
      const duration=chunks(part.str).length*ms+200;
      part.ends=performance.now()+delay+duration;
      delay+=Math.min(duration,1050);
    }
  },{threshold:.06});
  function finish(){
    observer.disconnect();
    parts.forEach(({ink,str})=>{clearTimeout(ink.writer);ink.className='';ink.textContent=str});
  }
  note.onclick=finish;
  if(still)finish();else parts.forEach(({row})=>observer.observe(row));
}
let soundChosen=false;$('#sound').addEventListener('click',()=>soundChosen=true);
let key,films,captions,items;
const cache=new Map();
async function read(name){
  const r=await fetch('keepsakes/'+name);
  if(!r.ok)throw Error('missing file');
  const bytes=new Uint8Array(await r.arrayBuffer());
  return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12)},key,bytes.subarray(12));
}
function asset(id,video=false){
  if(!card.protected)return Promise.resolve(items[id][video?'video':'image']);
  const path=String(id).padStart(2,'0')+(video?'.film':'.still');
  if(!cache.has(path))cache.set(path,read(path).then(bytes=>URL.createObjectURL(new Blob([bytes],{type:video?'video/mp4':(new Uint8Array(bytes)[0]===137?'image/png':'image/jpeg')}))).catch(e=>{cache.delete(path);throw e}));
  return cache.get(path);
}
const pin=$('#day'),hint=$('#hint'),slots=[...document.querySelectorAll('.digits b')];
// Safari can pan the visual viewport without resizing the layout viewport.
const viewport=window.visualViewport;
function fitEntry(){
  const focused=!opened&&document.activeElement===pin;
  page.classList.toggle('entering',focused);
  if(!focused)return;
  const height=viewport?.height||innerHeight;
  page.style.setProperty('--entry-height',height+'px');
  page.style.setProperty('--entry-top',(viewport?.offsetTop||0)+'px');
  page.classList.toggle('compact-entry',height<350);
}
function updateEntry(){
  fitEntry();
  requestAnimationFrame(fitEntry);
}
pin.addEventListener('focus',()=>{
  updateEntry();
  // Recheck once iOS finishes the keyboard and toolbar transitions.
  for(const delay of [120,360,650])setTimeout(fitEntry,delay);
});
pin.addEventListener('blur',()=>{fitEntry();page.classList.remove('compact-entry')});
for(const source of [window,viewport]){
  source?.addEventListener('resize',updateEntry,{passive:true});
  source?.addEventListener('scroll',updateEntry,{passive:true});
}

let pendingDay='',maskTimer;
function paintPin(showLatest=false){
  clearTimeout(maskTimer);
  slots.forEach((slot,i)=>{
    const latest=showLatest&&i===pin.value.length-1;
    slot.textContent=pin.value[i]?(latest?pin.value[i]:'•'):'DDMM'[i];
    slot.classList.toggle('filled',i<pin.value.length);
    slot.classList.toggle('here',i===pin.value.length);
  });
  if(showLatest)maskTimer=setTimeout(()=>paintPin(),470);
}
paintPin();
pin.addEventListener('blur',()=>paintPin());
pin.oninput=()=>{
  if(card.protected)return;
  if(pendingDay){pin.value=pendingDay;return}
  let value=pin.value.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776));
  const date=value.match(/^(\d{1,2})[. /-]+(\d{1,2})$/);
  if(date)value=date[1].padStart(2,'0')+date[2].padStart(2,'0');
  pin.value=value.replace(/[^0-9]/g,'').slice(0,4);
  paintPin(true);
  hint.textContent=card.hint;
  if(pin.value.length===4){
    const form=$('form');
    if(form.requestSubmit)form.requestSubmit();else form.querySelector('button').click();
  }
};
$('form').onsubmit=async e=>{
  e.preventDefault();
  if(opened||pendingDay)return;
  if(!card.protected&&pin.value.length!==4){hint.textContent='day first, then month · 4 digits';return}
  pendingDay=pin.value;
  const status=$('output');

  $('form button').disabled=true;
  status.textContent='opening...';
  if(song&&song.paused&&!soundChosen&&card.autoplay)song.play().catch(()=>{});
  try{
    if(!card.protected){
      if(pendingDay!==card.code){status.textContent=card.hint;return}
      openCard(card);
      return;
    }
    const r=await fetch('/api/open',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:pendingDay})});
    if(!r.ok){status.textContent=r.status===429?'Try again later':'Check the passphrase';return}
    const result=await r.json();
    key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(result.key),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']);
    openCard(JSON.parse(new TextDecoder().decode(await read('letter'))));
  }catch{status.textContent='couldn’t open it. tap again'}
  finally{
    pin.value='';pendingDay='';paintPin();
    $('form button').disabled=false;
    if(!opened)pin.focus({preventScroll:true});
  }
};
function openCard(data){
  items=data.memories||[];
  films=items.flatMap((item,id)=>item.video?[id]:[]);
  captions=items.map(item=>item.caption||'');
  pin.blur();
  $('#start').hidden=true;
  $('#letter h2').textContent='dear '+card.recipient+',';
  $('#album').hidden=!items.length;
  reveal(data.letter);buildAlbum();watchArt();watchLetter();watchWords();
  scrollTo(0,0);
}
function play(el){
  el.muted=true;el.playsInline=true;
  if(!still)el.play().catch(()=>{});
}
function watchArt(){
  for(const node of document.querySelectorAll('.film')){
    const film=node.querySelector('video');
    let visible=false;
    const load=part=>{
      const scene=card.scenes?.[node.id];
      film.loop=part==='loop'||!scene?.intro;
      film.src=scene?.[film.loop?'loop':'intro']||'samples/'+node.id+'.mp4';
      if(visible)play(film);
    };
    film.onended=()=>load('loop');
    film.onclick=()=>film.paused?film.play().catch(()=>{}):load('intro');
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible&&!still){
        if(!film.src)load('intro');else play(film);
      }else film.pause();
    },{threshold:.17}).observe(node);
    if(still)film.onclick=()=>{if(!film.src)load('intro');film.play().catch(()=>{})};
  }
}
const box=$('dialog');
let current=0;
async function show(id){
  current=(id+captions.length)%captions.length;
  const n=current;
  if(!box.open)box.showModal();
  $('nav span').textContent=(n+1)+' / '+captions.length;
  $('#light').textContent='...';
  const movie=films.includes(n);
  try{
    const src=await asset(n,movie);
    if(n!==current||!box.open)return;
    const el=document.createElement(movie?'video':'img');
    el.src=src;
    if(movie){el.controls=true;el.loop=true;el.playsInline=true;el.muted=true}
    else el.alt='Memory '+(n+1);
    const subtitle=document.createElement('p');
    subtitle.textContent=captions[n];subtitle.dir='auto';
    if(/[\u0600-\u06ff]/.test(captions[n]))subtitle.lang='ar';
    $('#light').replaceChildren(el,subtitle);
    typeLine(subtitle,captions[n],58);
    if(movie)play(el);
  }catch{$('#light').textContent='tap to retry'}
}
$('#light').onclick=e=>{if(e.target.id==='light')show(current)};
$('#close').onclick=()=>box.close();
box.onclose=()=>$('#light').replaceChildren();
$('#forward').onclick=()=>show(current+1);
$('#prev').onclick=()=>show(current-1);
box.onkeydown=e=>{if(e.key==='ArrowLeft')show(current-1);if(e.key==='ArrowRight')show(current+1)};
let touch;
box.ontouchstart=e=>touch=e.touches[0].clientX;
box.ontouchend=e=>{const d=touch-e.changedTouches[0].clientX;if(Math.abs(d)>60)show(current+Math.sign(d))};
function buildAlbum(){
  const interludes=card.interludes||{};
  const watch=new IntersectionObserver(entries=>entries.forEach(async entry=>{
    const card=entry.target,id=Number(card.dataset.id);
    card.active=entry.isIntersecting;card.classList.toggle('active',card.active);
    let video=card.querySelector('video');
    if(!card.active){video?.pause();return}
    try{
      const img=card.querySelector('img');
      if(!img.src)img.src=await asset(id);
      if(!films.includes(id)||still||!card.active)return;
      if(!video){
        const src=await asset(id,true);
        if(!card.active||card.querySelector('video'))return;
        video=document.createElement('video');video.src=src;
        video.loop=true;video.playsInline=true;video.muted=true;video.poster=img.src;
        card.querySelector('.print').append(video);
      }
      play(video);
    }catch{card.querySelector('span').textContent='tap to retry'}
  }),{rootMargin:'100px'});
  for(let id=0;id<captions.length;id++){
    const card=document.createElement('button');
    card.className='card';card.dataset.id=id;
    if(items[id].layout==='center')card.classList.add('centered');
    if(items[id].layout==='wide')card.classList.add('landscape');
    card.style.setProperty('--a',((id%2?1:-1)*(3+id%5)-2)+'deg');
    card.style.animationDelay=-id*.74+'s';
    card.classList.toggle('taped',id%3===0);
    const print=document.createElement('div'),img=document.createElement('img');
    img.alt='Memory '+(id+1);
    print.className='print';
    print.append(img);
    const caption=document.createElement('span');
    caption.textContent=captions[id];
    if(/[\u0600-\u06ff]/.test(captions[id]))caption.lang='ar';
    typeOnView.observe(caption);
    caption.dir='auto';
    card.append(print,caption);
    if(films.includes(id)){
      const play=document.createElement('i');
      play.className='filmMark';play.setAttribute('aria-label','Video');
      card.append(play);
    }
    card.onclick=()=>show(id);
    $('#memories').append(card);watch.observe(card);
    if(interludes[id+1]){
      const interlude=document.createElement('section');
      const spring=interludes[id+1]==='tulips';
      interlude.className='film interlude';
      interlude.id=spring?'tulips':'sakura';
      const video=document.createElement('video');
      video.muted=true;video.playsInline=true;video.preload='none';
      video.poster='samples/'+interlude.id+'.jpg';
      video.setAttribute('aria-label',spring?'Tulips unfurl in swirling petals':'Cherry blossoms open in front of the moon');
      interlude.append(video);$('#memories').append(interlude);
    }
  }
}
// Start immediately where allowed. On iOS a trusted gesture may be required.
if(song&&card.autoplay){
song.preload='auto';
const gestures=['pointerup','touchend','click','keydown'];
function firstSound(event){
  if(event?.target?.closest?.('#sound')||soundChosen||!song.paused)return;
  song.play().catch(()=>{});
}
function stopTrying(){
  for(const type of gestures)document.removeEventListener(type,firstSound,true);
}
for(const type of gestures)document.addEventListener(type,firstSound,{capture:true,passive:true});
song.addEventListener('playing',stopTrying,{once:true});
$('#sound').addEventListener('click',stopTrying);
firstSound();
}
function watchLetter(){
  const jump=$('#readMsg'),letter=$('#letter');
  let seen=false;
  jump.onclick=()=>{
    const y=letter.getBoundingClientRect().top+scrollY;
    window.scrollTo({top:y,behavior:still?'instant':'smooth'});
  };
  function visibility(){
    const top=letter.getBoundingClientRect().top;
    if(top<innerHeight*.45)seen=true;
    if(scrollY<6&&seen)seen=false;
    jump.hidden=seen||top<innerHeight*.92;
  }
  addEventListener('scroll',visibility,{passive:true});
  visibility();
}
const butterfly=document.createElement('i');
butterfly.className='morpho';butterfly.setAttribute('aria-hidden','true');
$('#stage').append(butterfly);
document.querySelectorAll('#dust i:nth-child(4n)').forEach(e=>{e.textContent='';e.className='petal'});

// Match the phrases used in the animated heart. Keep RTL text in reading order.
const translations=[
  ['en','I love you'],['ar','أحبك'],['fr','Je t’aime'],['uk','Я тебе кохаю'],
  ['es','Te amo'],['it','Ti amo'],['de','Ich liebe dich'],['pt','Eu te amo'],
  ['la','Te amo'],['el','Σ’ αγαπώ'],['ru','Я тебя люблю'],['ja','愛してる'],
  ['ko','사랑해요'],['zh','我爱你'],['he','אני אוהב אותך'],['hi','मैं तुमसे प्यार करता हूँ'],
  ['th','ผมรักคุณ'],['nl','Ik hou van jou'],['sv','Jag älskar dig'],['pl','Kocham cię'],
  ['az','Səni sevirəm'],['sw','Nakupenda'],['fi','Rakastan sinua'],['ro','Te iubesc'],
  ['hu','Szeretlek'],['is','Ég elska þig'],['ga','Is breá liom thú'],['vi','Anh yêu em']
];
function watchWords(){
  const phrase=$('#phrase'),button=$('#languages');
  let index=0,interval;
  function display(i){
    index=i%translations.length;
    const [lang,line]=translations[index];
    const name=card.names?.[lang]??(lang==='en'?card.recipient:'');
    const text=name?line+(lang==='ar'?' يا ':', ')+name:line;
    phrase.lang=lang;
    phrase.dir=['ar','he'].includes(lang)?'rtl':'ltr';
    phrase.dataset.copy=text;
    typeLine(phrase,text,66);
    if(!still)phrase.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:490,easing:'ease-out'});
  }
  function run(){
    clearInterval(interval);
    if(!still)interval=setInterval(()=>display(index+1),3300);
  }
  button.onclick=()=>{display(index+1);run()};
  new IntersectionObserver(([entry])=>{
    clearInterval(interval);
    if(entry.isIntersecting){display(0);run()}
  },{threshold:.7}).observe(button);
}
const typeOnView=new IntersectionObserver(entries=>{
  for(const {target:el,isIntersecting} of entries){
    if(!isIntersecting)continue;
    typeOnView.unobserve(el);
    typeLine(el,el.textContent,52);
  }
},{threshold:.45});
for(const el of document.querySelectorAll('.dedication h2,#album h2 span,#album h2 em,#lilies h2,#letter h2')){
  el.style.minHeight='1.25em';
  typeOnView.observe(el);
}
$('#again').textContent=card.monogram||'p.l.';
hint.textContent=card.hint||'';
typeLine($('h1 span'),'for you,',65,280);
typeLine($('h1 em'),card.recipient,85,820);
typeLine($('form label'),card.prompt||(card.protected?'enter the passphrase':'enter the demo code'),48,410);
if(card.protected){
  page.classList.add('protected');
  pin.type='password';pin.inputMode='text';pin.maxLength=256;
  $('form button').hidden=false;
}else if(!card.code){
  $('form').hidden=true;
  $('#start').hidden=false;
  $('#start').onclick=()=>openCard(card);
}
