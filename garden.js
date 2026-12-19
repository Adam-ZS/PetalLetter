// Orthographic point renderer. One depth sample per character, including spaces.
function makeGarden(canvas) {
  const ctx=canvas.getContext('2d'), {sin,cos,PI,abs,sqrt,floor,pow}=Math;
  const tau=2*PI, clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  let seed=73;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const words=['lily*bloom','rose@rose','leaf/','stem','kiss','sakura','paper:','ribbon','i love u  ','moon.','+.*'];
  const colors=[
    ['#5e123e','#cc276a','#ff71ad','#fff4ed'],['#4c0d2d','#ae2746','#f27381','#ffe6bb'],
    ['#0c2727','#216051','#6ab694','#c3ebb1'],['#241932','#686145','#a7b96a','#ffde99'],
    ['#9b3821','#ea872d','#ffcb69','#fffce1'],['#942b57','#e67890','#ffbabe','#fffbea'],
    ['#2f132c','#7e405f','#bd7881','#ffdbba'],['#5c0b34','#ac3161','#f5739e','#ffebcc'],
    ['#711441','#d73f78','#ff92b0','#fff3d8'],['#372239','#774055','#d19182','#ffe3b4'],
    ['#473043','#e095a1','#ffd9b1','#fff']
  ];
  const W=176,H=170, cw=8,ch=13, levels=16;
  canvas.width=W*cw;canvas.height=H*ch;
  const atlas=document.createElement('canvas');
  atlas.width=cw*128;atlas.height=ch*levels*words.length;
  const a=atlas.getContext('2d');
  a.font='bold 13px monospace';a.textBaseline='middle';
  for(let k=0;k<words.length;k++)for(let i=0;i<levels;i++){
    const n=i*2.999/(levels-1),m=floor(n);
    const rgb=colors[k].slice(m,m+2).map(s=>s.slice(1).match(/../g).map(v=>parseInt(v,16)));
    a.fillStyle='rgb('+rgb[0].map((v,j)=>Math.round(v+(rgb[1][j]-v)*(n-m))).join(',')+')';
    for(const letter of new Set(words[k])){
      if(letter!==' '&&k!==10){
        a.globalAlpha=.31+.22*i/15;
        a.fillRect(cw*letter.charCodeAt(0),(levels*k+i)*ch,cw,ch);
        a.globalAlpha=1;
      }
      a.fillText(letter,cw*letter.charCodeAt(0),(levels*k+i+.5)*ch);
    }
  }
  const parts=[];
  let data;
  function part(x,y,z,start,kind,build){
    data=[];
    build();
    parts.push({x,y,z,start,kind,points:new Float32Array(data)});
  }
  function point(x,y,z,k,light){
    data.push(x,y,z,k*levels+Math.round(clamp(light)*15));
  }
  // Parametric surfaces, with samples spaced more closely than the projected grid.
  function patch(rows,cols,fn){
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)fn(i/rows,j/cols*2-1);
  }
  function flower(x,y,z,r,yaw,tilt,type){
    const rot=random()*tau;
    part(x,y,z,.36+random()*.5,'bloom',()=>{
      function local(u,v,w,k,l){
        const py=v*cos(tilt)-w*sin(tilt),pz=w*cos(tilt)+v*sin(tilt);
        point(r*(u*cos(yaw)+pz*sin(yaw)),r*py,r*(pz*cos(yaw)-u*sin(yaw)),k,l);
      }
      function radial(angle,d,width,h,k,l){
        local(d*cos(angle)-width*sin(angle),d*sin(angle)+width*cos(angle),h,k,l);
      }
      if(type==='rose'){
        for(let j=0;j<15;j++){
          const outer=(j+1)/15,b=rot+j*2.4;
          patch(10,Math.ceil(12+outer*48),(u,v)=>{
            const t=b+v*1.45,lip=pow(u,5),edge=1-v*v;
            const d=(.08+.88*outer)*(.52+.42*u+.13*lip)+.045*sin(v*4+j);
            const h=.53-.47*outer+.19*u+.22*edge-.085*lip+.037*cos(5*v+j);
            radial(t,d,0,h,1,.04+.34*u+.44*lip+.13*edge-.14*sin(t)+.05*sin(j));
          });
        }
      }else{
        const small=type==='sakura';
        for(let j=0;j<(small?5:6);j++){
          const b=rot+j*tau/(small?5:6), layer=j%2;
          patch(Math.ceil(r*.94),Math.ceil(r*.72),(u,v)=>{
            const wave=sin(u*PI),rim=abs(v);
            const d=small?u*(1-.12*Math.exp(-v*v*12)):u*(.94+.11*layer);
            const w=small?.52*pow(wave,.42):(.26+.062*layer)*pow(wave,.8);
            const h=small?.22*u+.08*v*v:.55*wave+.11*layer-.09*u+.23*v*v*wave+.07*sin(u*9+b);
            let l=small?.26+.6*u+.14*v*v:.18+.34*u+.69*rim**1.4+.10*wave-.07*sin(b)+.4*pow(u,7);
            if(!small&&u>.23&&u<.66&&random()<.043)l-=.38;
            radial(b+.1*u,d,w*v,h,small?5:0,l);
          });
        }
        for(let j=0;j<9;j++){
          const b=rot+j*2.4;
          patch(small?5:24,3,(u,v)=>radial(b,(.21+j%3*.043)*u*u,v*.019,u*.84,4,.64+.31*u));
          patch(4,4,(u,v)=>radial(b,.21+j%3*.043+u*.09,.037*v,.86,4,.54+random()*.45));
        }
      }
    });
  }
  // Stems and folded foliage
  part(0,372,0,0,'stalk',()=>{
    for(let j=0;j<28;j++){
      const b=j*2.4;
      patch(100,2,(u,v)=>point(cos(b)*(10+Math.max(0,u-.28)*120)+v*2,68-255*u,sin(b)*(10+Math.max(0,u-.28)*120),3,.38+.25*v));
      patch(77,18,(u,v)=>{
        const d=40+125*u,w=20*sin(u*PI)*v;
        point(d*cos(b)+w*sin(b),-41-155*u-33*sin(j)*u-11*abs(v),d*sin(b)-w*cos(b),2,.19+u*.29+v*.23+.15*sin(j));
      });
    }
  });
  // Pleated wrapping and scalloped rim
  part(0,372,0,.06,'stalk',()=>{
    patch(105,465,(u,v)=>{
      const b=v*PI,fold=sin(11*b+u*1.8),d=19+u*(146+fold*8);
      point(d*cos(b),-u*(142+31*cos(4*b)+16*sin(b*9)-31*sin(b)),d*sin(b),6,
        .29+.16*fold+.13*sin(3*b)+.23*u+(u>.978?.36:0));
    });
    patch(54,194,(u,v)=>{
      const b=v*PI,d=17+u*(30+4*sin(9*b));
      point(d*cos(b),u*(81+9*cos(b*6)),d*sin(b),6,.29+.2*sin(8*b)+.3*u);
    });
  });
  for(const side of [-1,1])part(0,373,44,.7,'bow',()=>{
    patch(130,23,(u,v)=>{
      const b=tau*u;
      point(side*(1-cos(b))*37,-18*sin(b)-13*(1-cos(b))+v*(8-4*cos(b)),5+17*sin(b)+3*v*v,7,.47+.24*cos(b*2)+.22*v*v);
    });
    patch(88,24,(u,v)=>point(side*(9+45*u+v*12+4*sin(8*u)),u*(110-10*abs(v)),9+14*sin(8*u),7,.5+.28*cos(8*u)+.13*v));
    patch(16,20,(u,v)=>point(v*16,(u-.5)*25,23-6*v*v,7,.39+.39*cos(v*2)+.15*u));
  });
  for(let j=0;j<9;j++){
    let b=tau*j/9;
    flower(105*cos(b),208+sin(b*4)*17,105*sin(b),j%2?52:67,PI/2-b,.22,j%2?'rose':'lily');
  }
  for(let j=0;j<6;j++){
    let b=tau*j/6+.45;
    flower(76*cos(b),125+12*sin(j*3),76*sin(b),j%2?66:49,PI/2-b,.47,j%2?'lily':'rose');
  }
  flower(0,114,0,79,.2,.65,'lily');
  flower(0,173,141,76,-.17,.12,'lily');
  for(let j=0;j<45;j++){
    const b=j*2.4,d=126+random()*35;
    flower(d*cos(b),164+random()*102,d*sin(b),9+random()*11,PI/2-b,.4,'sakura');
  }
  // A heart of text, sampled around a curved shell.
  part(0,247,0,0,'heart',()=>{
    patch(155,308,(u,v)=>{
      const b=v*PI, sx=cos((u-.5)*PI);
      const x=16*sin(b)**3,y=13*cos(b)-5*cos(b*2)-2*cos(b*3)-cos(b*4);
      point(10*x*sx,-10*(y+2)*sx,80*sin((u-.5)*PI),8,.43+.37*u+.13*cos(b*5)+random()*.09);
    });
  });
  const depth=new Float32Array(W*H),ink=new Uint8Array(W*H);
  const sparks=Array.from({length:125},()=>[random()*W,random()*H,random()*8,random()]);
  function draw(time,progress,turn,opening,burst) {
    const zoom=smooth(progress/.88),mix=smooth((progress-.83)/.67);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    depth.fill(-2000);
    const rotation=turn+.72*sin(time*.52-1.45)+progress*2.45;
    for(const {kind,x,y,z,start,points:p} of parts){
      const heart=kind==='heart';
      if(heart?mix===0:mix===1)continue;
      const grow=heart?1:smooth((opening-start)/.81);
      if(grow===0)continue;
      const disperse=heart?1-mix:mix;
      const angle=heart?turn+.62*sin(time*.89)+progress*3.73:rotation;
      const c=cos(angle),s=sin(angle),wind=sin(time*1.8+x*.05);
      const breathe=kind==="bloom"?1+.052*sin(time*2.3+x*.05+z*.04):1;
      const breeze=kind==='bloom'?wind*3:0;
      const scale=heart?1+.036*sin(time*4):1+zoom*.64;
      const baseX=88+(x*c+z*s+breeze)*.44*scale;
      const baseY=85+((y-250)+(heart?0:zoom*92)+breeze)*.27*scale;
      const baseZ=z*c-x*s,px=.44*scale*grow*breathe,py=.27*scale*grow*breathe;
      const shift=disperse*disperse*135;
      for(let i=0;i<p.length;i+=4){
        const u=p[i],v=p[i+1],w=p[i+2];
        let X=baseX+(u*c+w*s)*px,Y=baseY+v*py;
        if(shift>0){ X+=shift*((i*0.1317%2)-1);Y+=shift*((i*0.2211%2)-1); }
        const col=floor(X),row=floor(Y);
        if(col<0||col>=W||row<0||row>=H)continue;
        const idx=col+row*W,d=baseZ+(w*c-u*s)*grow;
        if(d>depth[idx]){depth[idx]=d;ink[idx]=p[i+3];}
      }
    }
    const glint=(time*.26%2)*W-50;
    for(let idx=0;idx<depth.length;idx++){
      if(depth[idx]===-2000)continue;
      const x=idx%W,y=floor(idx/W),k=ink[idx]>>4;
      const word=words[k],glyph=word.charCodeAt((x+y*3)%word.length);
      const shine=abs(x+.24*y-glint)<2?3:0;
      const color=k*16+Math.min(15,(ink[idx]&15)+shine+(k===0||k===5?1:0));
      ctx.drawImage(atlas,glyph*cw,color*ch,cw,ch,x*cw,y*ch,cw,ch);
    }
    for(const [x,y,s,r] of sparks){
      const v=(y+time*(1+s*.5))%H;
      ctx.globalAlpha=.48+.46*sin(time*2+s*6);
      ctx.drawImage(atlas,(r>.8?43:46)*cw,(160+floor(r*15))*ch,cw,ch,(x+sin(time+s)*3)*cw,v*ch,12,19);
    }
    if(burst>0)for(const [x,y,b,r] of sparks){
      ctx.globalAlpha=burst;
      ctx.drawImage(atlas,42*cw,173*ch,cw,ch,704+cos(b)*970*(1-burst)*r,1080+sin(b)*970*(1-burst)*r,20,32);
    }
    ctx.globalAlpha=1;
  }
  return draw;
}
