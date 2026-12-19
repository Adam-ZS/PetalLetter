const $ = s => document.querySelector(s);
const canvas = $('canvas'), c = canvas.getContext('2d');
c.scale(3,3);
let seed=27;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
function at(x,y,a,s,draw){
  c.save(); c.translate(x,y); c.rotate(a); c.scale(s,s); draw(); c.restore();
}
function dot(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function shade(y,end,...colors){
  const g=c.createLinearGradient(0,y,0,end);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function shape(path,color,word,edge='#fff4d96b'){
  const p=new Path2D(path);
  c.fillStyle=color;c.fill(p);c.strokeStyle=edge;c.lineWidth=.55;c.stroke(p);
  if(!word)return;
  c.save(); c.clip(p); c.fillStyle='#fffce389'; c.font='bold 3.6px monospace';
  for(let y=-105;y<105;y+=4.2)c.fillText((word+' ').repeat(22),-100+rand()*8,y);
  c.restore();
}
const glow=c.createRadialGradient(200,123,49,200,123,150);
glow.addColorStop(0,'#ffc39488');glow.addColorStop(1,'#ff91ae00');
dot(200,123,150,glow);dot(200,123,86,shade(37,205,'#fff6d9','#ffb4a3'));
for(let i=0;i<160;i++){
  const x=12+rand()*376,y=rand()*455;
  if(i%8)dot(x,y,rand(), '#ffedc9bb');
  else at(x,y,0,.4+rand(),()=>shape('M0 -6 Q0 0 4 0 Q0 0 0 6 Q0 0 -4 0 Q0 0 0 -6','#fff6d6'));
}
function flower(x,y,r,type){
  at(x,y,rand()*3,r/60,()=>{
    const lily=type==='lily',rose=type==='rose';
    const count=rose?17:lily?6:5;
    for(let i=0;i<count;i++)at(0,0,rose?i*2.4:i*6.283/count,rose?1-i*.046:1,()=>{
      if(lily){
        shape('M0 2 Q-29 -22 -9 -48 L4 -64 C2 -45 33 -33 0 2',shade(0,-61,'#922248','#ff7f9e','#ffded1','#fff7db'),'lily');
        shape('M0 0 Q-6 -29 3 -58 Q-1 -30 0 0','#fff7d7');
        for(let j=0;j<14;j++)dot(rand()*14-7,-8-rand()*23,rand()+.25,'#b5375c');
      }else if(rose){
        shape('M-40 -18 C-48 -62 31 -73 44 -30 Q50 -6 0 5 Q-32 1 -40 -18',shade(2,-58,'#540d32','#bb204d','#ff5b78','#ffc1a3'),'rose');
      }else shape('M0 0 C-62 -48 -17 -76 0 -53 C22 -80 56 -34 0 0',shade(0,-60,'#f47589','#ffdad1','#fff6e2'));
    });
    if(!rose)for(let i=0;i<8;i++)at(0,0,i*.785,lily?1: .66,()=>{
      const y=13+rand()*12;
      shape('M0 0 Q-2 -8 0 -'+y+' Q0 -8 1 0','#fee399');
      dot(0,-y,2.5,lily?'#9c431c':'#e99732');
    });
  });
}
const paper=shade(180,410,'#ffc6ad','#d69090','#753657');
shape('M202 410 L23 211 L160 128 L204 170 L281 130 L378 215 Z',paper);
for(let i=0;i<33;i++)at(200,395,(rand()-.5)*1.56,.74+rand()*.35,()=>{
  shape('M0 64 L-2 -245 L2 -245 Z','#477569');
  at(0,-149,rand()-.5,1,()=>shape('M0 0 Q-37 -47 4 -104 Q27 -65 0 0',shade(0,-100,'#103640','#39847b','#a9cf96'),'leaf'));
});
for(const side of [-1,1])at(200,399,0,1,()=>{
  c.scale(side,1);
  shape('M0 0 L-60 61 L14 77 L32 68 Z',shade(0,76,'#7d3c58','#ffc7ac'),'paper');
  shape('M1 6 Q-101 -42 -156 -139 L-91 -104 L-89 -91 L48 -40 Z',shade(-98,7,'#ffe1bb','#e5a092','#883753'),'paper');
});
for(let i=0;i<64;i++){
  let a=rand()*6.28;
  flower(200+Math.cos(a)*(120+rand()*42),209+Math.sin(a)*(96+rand()*31),4+rand()*10,'blossom');
}
for(const [x,y,r,t] of [
  [128,139,37,1],[267,151,42,1],[86,206,46],[304,201,51],[185,131,56],[231,199,47,1],
  [140,208,50,1],[80,271,31,1],[311,268,34,1],[133,280,50],[267,270,56],[202,255,62],[196,318,32,1]
])flower(x,y,r,t?'rose':'lily');
for(let i=0;i<36;i++){
  let a=rand()*6.28;
  flower(200+Math.cos(a)*140,219+Math.sin(a)*99,5+rand()*12,'blossom');
}
for(const side of [-1,1])at(200,389,0,1,()=>{
  c.scale(side,1);
  shape('M0 0 C27 14 24 72 88 66 L74 55 L88 42 Q41 54 10 -6 Z',shade(0,65,'#821542','#ff7792','#a01042'),'love');
  shape('M0 0 C70 -72 95 -24 60 4 Q28 17 0 0',shade(-36,11,'#ffd1c2','#f5426e','#8e0c3c','#ff8590'),'love');
  shape('M5 0 Q64 -30 64 -7 Q64 9 5 0','#760c37');
});
dot(200,388,13,shade(375,401,'#ffd6ba','#e84162','#770933'));
for(let i=0;i<28;i++){
  const el=document.createElement('i');
  el.style.cssText='left:'+rand()*95+'%;width:6px;height:10px;opacity:'+rand()*.7+';animation-duration:'+(7+rand()*11)+'s;animation-delay:-'+rand()*18+'s';
  $('main').append(el);
}
const song=music?new Audio(music):null;
const toggle=$('#sound'),note=$('article');
if(song){
  toggle.hidden=false;
  song.onplay=()=>toggle.textContent='Pause';
  song.onpause=()=>toggle.textContent='Play';
  toggle.onclick=()=>song.paused?song.play().catch(()=>toggle.textContent='Retry'):song.pause();
}
let timer,first=true;
$('#openNote').onclick=canvas.onclick=()=>{
  if(first&&song&&song.paused)toggle.click();
  note.hidden=false;
  $('#closeNote').focus();
  let n=first&&!matchMedia('(prefers-reduced-motion: reduce)').matches?0:message.length;
  first=false;
  function type(){
    $('p span').textContent=message.slice(0,n);
    $('p span:last-child').textContent=message.slice(n);
    if(n++<message.length)timer=setTimeout(type,/[.?!]/.test(message[n-2])?240:28);
  }
  type();
};
$('#closeNote').onclick=()=>{
  clearTimeout(timer);note.hidden=true;$('#openNote').focus();
};
document.onkeydown=e=>{if(e.key==='Escape')$('#closeNote').click()};
