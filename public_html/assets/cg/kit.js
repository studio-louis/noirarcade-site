/* NOIR ARCADE 読みもの連動ゲーム 共通部品（人物イラスト・音・画面・保存） */
(function(){
'use strict';
var K={};
/* pinch / double-tap zoom off */
(function(){var o={passive:false},d=document;function stop(e){if(e.cancelable)e.preventDefault();}
['gesturestart','gesturechange','gestureend'].forEach(function(t){d.addEventListener(t,stop,o);});
d.addEventListener('touchstart',function(e){if(e.touches.length>1)stop(e);},o);
d.addEventListener('touchmove',function(e){if(e.touches.length>1||(e.scale!==undefined&&e.scale!==1))stop(e);},o);
d.addEventListener('dblclick',stop,o);})();

K.$=function(id){return document.getElementById(id);};
K.esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
K.ri=function(n){return Math.floor(Math.random()*n);};
K.pick=function(a){return a[K.ri(a.length)];};
K.shuf=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=K.ri(i+1),t=a[i];a[i]=a[j];a[j]=t;}return a;};
K.clamp=function(v,a,b){return v<a?a:v>b?b:v;};
K.yen=function(n){return '¥'+Math.round(n).toLocaleString('ja-JP');};
K.store=function(key,def){
  var s;try{s=JSON.parse(localStorage.getItem(key));}catch(e){}
  var o=Object.assign({},def,(s&&typeof s==='object')?s:{});
  o.save=function(){try{var c=Object.assign({},o);delete c.save;localStorage.setItem(key,JSON.stringify(c));}catch(e){}};
  return o;
};
K.show=function(ids,id){ids.forEach(function(s){var e=K.$(s);if(e)e.classList.toggle('on',s===id);});};
var tT=0;
K.toast=function(s,ms){var e=K.$('toast');if(!e)return;e.innerHTML=s;e.classList.add('on');clearTimeout(tT);tT=setTimeout(function(){e.classList.remove('on');},ms||2200);};
K.modal=function(title,html,btns){
  var m=K.$('modal');K.$('mT').innerHTML=title;K.$('mB').innerHTML=html;var r=K.$('mR');r.innerHTML='';
  btns.forEach(function(b){var e=document.createElement('button');e.className='btn '+(b.cls||'');e.innerHTML=b.t;e.onclick=function(){K.snd.click();m.classList.remove('on');if(b.fn)b.fn();};r.appendChild(e);});
  m.classList.add('on');
};
K.pop=function(x,y,txt,col){var e=document.createElement('div');e.className='pop';e.style.left=x+'px';e.style.top=y+'px';e.style.color=col||'#c9a45c';e.textContent=txt;document.body.appendChild(e);setTimeout(function(){e.remove();},1000);};
K.popAt=function(el,txt,col){var r=el.getBoundingClientRect();K.pop(r.left+r.width/2,r.top+r.height/3,txt,col);};
K.shake=function(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');};
K.share=function(text,url){
  try{if(window.gtag)gtag('event','share',{method:navigator.share?'native':'x',content_type:'game',item_id:url});}catch(e){}
  if(navigator.share){navigator.share({text:text,url:url}).catch(function(){});return;}
  window.open('https://twitter.com/intent/tweet?text='+encodeURIComponent(text)+'&url='+encodeURIComponent(url),'_blank','noopener');
};
K.ev=function(name,p){try{if(window.gtag)gtag('event',name,p||{});}catch(e){}};
K.refreshAd=function(){if(window.__adfit)window.__adfit.forEach(function(f){try{f();}catch(e){}});};

/* ================= audio ================= */
var AC=null,master=null,on=true;
var S={};
S.init=function(){if(AC||!on)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.55;master.connect(AC.destination);}catch(e){AC=null;}};
S.set=function(v){on=!!v;if(!on&&AC){try{AC.close();}catch(e){}AC=null;}else S.init();};
S.tone=function(fr,dur,type,vol,when,slide){if(!AC||!on)return;var t=AC.currentTime+(when||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(fr,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.12,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05);};
S.noise=function(dur,vol,freq){if(!AC||!on)return;var len=Math.floor(AC.sampleRate*dur),b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);var s=AC.createBufferSource();s.buffer=b;var f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=freq||2000;var g=AC.createGain();g.gain.value=vol||.1;s.connect(f);f.connect(g);g.connect(master);s.start();};
S.click=function(){S.tone(1500+Math.random()*300,.03,'square',.02);};
S.pop=function(){S.tone(660,.08,'sine',.08,0,990);};
S.msg=function(){S.tone(880,.09,'sine',.07);S.tone(1320,.12,'sine',.05,.07);};
S.send=function(){S.tone(520,.08,'triangle',.06,0,780);};
S.good=function(){S.tone(660,.12,'triangle',.08);S.tone(990,.18,'triangle',.07,.08);};
S.bad=function(){S.tone(180,.3,'sawtooth',.06,0,120);};
S.flag=function(){S.tone(300,.06,'square',.05);S.tone(600,.1,'square',.05,.05);};
S.win=function(){[523.3,659.3,784,1046.5].forEach(function(f,i){S.tone(f,.9,'triangle',.07,i*.09);});};
S.lose=function(){[392,329.6,261.6].forEach(function(f,i){S.tone(f,.6,'sine',.07,i*.15);});};
S.clink=function(){S.tone(2600,.25,'sine',.05);S.tone(3900,.2,'sine',.03,.01);};
S.pour=function(){S.noise(.5,.05,900);};
K.snd=S;
K.sndButton=function(btn,store){
  S.set(store.snd!==0);btn.textContent=store.snd!==0?'音 ON':'音 OFF';
  btn.onclick=function(){store.snd=store.snd!==0?0:1;store.save();S.set(store.snd);btn.textContent=store.snd?'音 ON':'音 OFF';};
  var first=function(){S.init();document.removeEventListener('pointerdown',first);};document.addEventListener('pointerdown',first);
};

/* ================= colors ================= */
function hx(c){c=c.replace('#','');return[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)];}
function mix(a,b,k){var A=hx(a),B=hx(b);return'rgb('+Math.round(A[0]*(1-k)+B[0]*k)+','+Math.round(A[1]*(1-k)+B[1]*k)+','+Math.round(A[2]*(1-k)+B[2]*k)+')';}
function rgba(a,al){var A=hx(a);return'rgba('+A[0]+','+A[1]+','+A[2]+','+al+')';}
K.mix=mix;K.rgba=rgba;

/* ================= portrait (modern, 120x150 space) ================= */
var SKINS=['#f3d2b8','#eac3a2','#ddb08a','#c8946c','#a8744e'];
var HAIRC=['#1a1210','#2a1c14','#3b2618','#5a3a22','#7a5634','#2b2b30','#8a6a48'];
K.SKINS=SKINS;K.HAIRC=HAIRC;
function bgPaint(c,P,seed){
  var t=P.bg||'room',i,r=seed;
  function rnd(){r=(r*9301+49297)%233280;return r/233280;}
  var g;
  if(t==='sky'){g=c.createLinearGradient(0,0,0,150);g.addColorStop(0,'#5f8fc4');g.addColorStop(.7,'#b9d2e6');g.addColorStop(1,'#e8d9c4');c.fillStyle=g;c.fillRect(0,0,120,150);
    c.fillStyle='rgba(255,255,255,.6)';for(i=0;i<4;i++){var x=rnd()*120,y=10+rnd()*50;c.beginPath();c.ellipse(x,y,16+rnd()*14,5+rnd()*3,0,0,7);c.fill();}
    c.fillStyle='#6d8a5a';c.beginPath();c.moveTo(0,120);for(i=0;i<=6;i++)c.lineTo(i*20,108+rnd()*12);c.lineTo(120,150);c.lineTo(0,150);c.fill();return;}
  if(t==='studio'){g=c.createRadialGradient(40,40,5,60,70,110);g.addColorStop(0,mix(P.col||'#887766','#ffffff',.55));g.addColorStop(1,mix(P.col||'#887766','#000000',.55));c.fillStyle=g;c.fillRect(0,0,120,150);return;}
  var base={cafe:['#5a3e2a','#24180f','#ffcf8a'],night:['#1c1430','#07060c','#ff5fa0'],park:['#4f6b3a','#1b2614','#e8f0a0'],room:['#d6cfc4','#9d958a','#fff6e6'],bar:['#3a2412','#0e0906','#ffb45c'],gym:['#7c8794','#3a414a','#ffffff']}[t]||['#d6cfc4','#9d958a','#fff6e6'];
  g=c.createLinearGradient(0,0,0,150);g.addColorStop(0,base[0]);g.addColorStop(1,base[1]);c.fillStyle=g;c.fillRect(0,0,120,150);
  if(t!=='room'){for(i=0;i<12;i++){var bx=rnd()*120,by=rnd()*100,br=3+rnd()*9;var gg=c.createRadialGradient(bx,by,0,bx,by,br);gg.addColorStop(0,rgba(t==='night'&&i%2?'#5fd0ff':base[2],.55));gg.addColorStop(1,rgba(base[2],0));c.fillStyle=gg;c.beginPath();c.arc(bx,by,br,0,7);c.fill();}}
  else{c.fillStyle='rgba(255,255,255,.12)';c.fillRect(78,0,30,150);}
}
K.por=function(cv,P,o){
  o=o||{};var c=cv.getContext('2d');c.save();c.setTransform(cv.width/120,0,0,cv.height/150,0,0);
  var sk=P.skin||SKINS[1],hc=P.hc||HAIRC[0],col=P.col||'#556677',f=P.f;
  if(!o.nobg)bgPaint(c,P,P.seed||7);
  var z=o.zoom||1.14;c.save();c.translate(60,84);c.scale(z,z);c.translate(-60,-84);
  var hy=64+(P.dy||0);
  /* hair behind */
  c.fillStyle=hc;
  if(P.hair==='long'||P.hair==='lwave'){c.beginPath();c.moveTo(38,58);c.bezierCurveTo(30,92,34,118,26,138);c.lineTo(94,138);c.bezierCurveTo(86,118,90,92,82,58);c.closePath();c.fill();
    if(P.hair==='lwave'){c.strokeStyle=mix(hc,'#ffffff',.15);c.lineWidth=1;for(var w=0;w<3;w++){c.beginPath();c.moveTo(34+w*2,80+w*16);c.quadraticCurveTo(28+w*2,90+w*16,34+w*2,100+w*16);c.stroke();c.beginPath();c.moveTo(86-w*2,80+w*16);c.quadraticCurveTo(92-w*2,90+w*16,86-w*2,100+w*16);c.stroke();}}}
  if(P.hair==='bob'){c.beginPath();c.moveTo(38,60);c.bezierCurveTo(34,88,38,96,46,98);c.lineTo(74,98);c.bezierCurveTo(82,96,86,88,82,60);c.closePath();c.fill();}
  if(P.hair==='pony'){c.beginPath();c.ellipse(84,74,7,20,.35,0,7);c.fill();}
  /* body */
  var top=P.top||(f?'knit':'shirt');
  var bw=f?44:50;
  var bg=c.createLinearGradient(0,100,0,150);bg.addColorStop(0,mix(col,'#ffffff',.08));bg.addColorStop(1,mix(col,'#000000',.35));
  c.fillStyle=bg;c.beginPath();c.moveTo(60-bw-6,150);c.bezierCurveTo(60-bw-4,120,60-bw+10,108,48,104);c.lineTo(72,104);c.bezierCurveTo(60+bw-10,108,60+bw+4,120,60+bw+6,150);c.closePath();c.fill();
  /* neck */
  var ng=c.createLinearGradient(50,0,72,0);ng.addColorStop(0,mix(sk,'#000000',.08));ng.addColorStop(1,mix(sk,'#000000',.32));
  c.fillStyle=ng;c.beginPath();c.moveTo(52,80);c.lineTo(52,100);c.quadraticCurveTo(60,110,68,100);c.lineTo(68,80);c.closePath();c.fill();
  /* neckline per top */
  if(top==='shirt'||top==='blazer'){c.fillStyle=top==='blazer'?'#f1ede6':mix(col,'#ffffff',.25);c.beginPath();c.moveTo(48,104);c.lineTo(60,118);c.lineTo(72,104);c.lineTo(66,101);c.lineTo(60,110);c.lineTo(54,101);c.closePath();c.fill();
    if(top==='blazer'){c.fillStyle=mix(col,'#000000',.25);c.beginPath();c.moveTo(46,104);c.lineTo(58,130);c.lineTo(50,150);c.lineTo(30,150);c.lineTo(34,112);c.closePath();c.fill();c.beginPath();c.moveTo(74,104);c.lineTo(62,130);c.lineTo(70,150);c.lineTo(90,150);c.lineTo(86,112);c.closePath();c.fill();}
    else{c.strokeStyle=mix(col,'#000000',.3);c.lineWidth=.8;c.beginPath();c.moveTo(60,112);c.lineTo(60,150);c.stroke();c.fillStyle=mix(col,'#ffffff',.5);for(var b=0;b<3;b++){c.beginPath();c.arc(61.5,120+b*10,1,0,7);c.fill();}}}
  else if(top==='tee'){c.fillStyle=mix(col,'#000000',.2);c.beginPath();c.ellipse(60,103,11,5,0,0,Math.PI);c.fill();}
  else if(top==='knit'){c.strokeStyle=mix(col,'#000000',.22);c.lineWidth=2.2;c.beginPath();c.ellipse(60,102,13,7,0,.15,Math.PI-.15);c.stroke();c.globalAlpha=.18;c.lineWidth=.8;for(var k=0;k<8;k++){c.beginPath();c.moveTo(30+k*9,118);c.lineTo(30+k*9,150);c.stroke();}c.globalAlpha=1;}
  else if(top==='dress'){c.fillStyle=ng;c.beginPath();c.moveTo(46,104);c.quadraticCurveTo(60,124,74,104);c.closePath();c.fill();}
  /* ears */
  c.fillStyle=mix(sk,'#000000',.12);c.beginPath();c.ellipse(41,hy+2,3.5,6,0,0,7);c.fill();c.beginPath();c.ellipse(79,hy+2,3.5,6,0,0,7);c.fill();
  /* head */
  var hg=c.createRadialGradient(54,hy-6,4,60,hy+4,28);hg.addColorStop(0,mix(sk,'#ffffff',.12));hg.addColorStop(.7,sk);hg.addColorStop(1,mix(sk,'#000000',.22));
  c.fillStyle=hg;c.beginPath();c.moveTo(41,hy-4);c.bezierCurveTo(41,hy-30,79,hy-30,79,hy-4);c.bezierCurveTo(79,hy+14,70,hy+26,60,hy+26);c.bezierCurveTo(50,hy+26,41,hy+14,41,hy-4);c.fill();
  /* blush */
  if(f||P.blush){c.fillStyle='rgba(230,110,110,.18)';c.beginPath();c.ellipse(49,hy+9,5,2.6,0,0,7);c.fill();c.beginPath();c.ellipse(71,hy+9,5,2.6,0,0,7);c.fill();}
  /* eyes */
  var ey=hy+1,sm=P.smile!==0;
  c.fillStyle='#fff';c.beginPath();c.ellipse(51,ey,4,sm?2.4:2.8,0,0,7);c.fill();c.beginPath();c.ellipse(69,ey,4,sm?2.4:2.8,0,0,7);c.fill();
  c.fillStyle=P.eye||'#2a1a12';c.beginPath();c.arc(51.4,ey+.2,2.3,0,7);c.fill();c.beginPath();c.arc(69.4,ey+.2,2.3,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(52.2,ey-.7,.8,0,7);c.fill();c.beginPath();c.arc(70.2,ey-.7,.8,0,7);c.fill();
  c.strokeStyle='#1d120c';c.lineWidth=f?1.5:1.1;c.beginPath();c.moveTo(46.5,ey-1);c.quadraticCurveTo(51,ey-4,55.5,ey-1.2);c.moveTo(64.5,ey-1.2);c.quadraticCurveTo(69,ey-4,73.5,ey-1);c.stroke();
  if(f){c.lineWidth=1;c.beginPath();c.moveTo(55.5,ey-1.2);c.lineTo(57,ey-2.4);c.moveTo(73.5,ey-1);c.lineTo(75,ey-2.2);c.stroke();}
  /* brows */
  c.strokeStyle=mix(hc,'#000000',.2);c.lineWidth=f?1.2:1.9;c.lineCap='round';c.beginPath();c.moveTo(46,ey-7);c.quadraticCurveTo(51,ey-9.5,56,ey-7.6);c.moveTo(64,ey-7.6);c.quadraticCurveTo(69,ey-9.5,74,ey-7);c.stroke();
  /* nose */
  c.strokeStyle=rgba('#000000',.18);c.lineWidth=1.1;c.beginPath();c.moveTo(60.5,ey+3);c.quadraticCurveTo(62.5,ey+9,59.5,ey+10.5);c.stroke();
  /* mouth */
  var my=hy+16;
  if(sm){c.fillStyle=f?'#c45a62':'#9a5048';c.beginPath();c.moveTo(54,my);c.quadraticCurveTo(60,my+6,66,my);c.quadraticCurveTo(60,my+2,54,my);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(55.5,my+.6);c.quadraticCurveTo(60,my+3,64.5,my+.6);c.quadraticCurveTo(60,my+1.4,55.5,my+.6);c.fill();}
  else{c.strokeStyle=f?'#b45058':'#7a4038';c.lineWidth=1.6;c.beginPath();c.moveTo(55,my+1);c.quadraticCurveTo(60,my+2.2,65,my+1);c.stroke();}
  if(P.beard){c.fillStyle=rgba(mix(hc,'#000000',.2).replace('rgb','rgb'),1);c.globalAlpha=.25;c.beginPath();c.moveTo(45,hy+8);c.bezierCurveTo(46,hy+26,74,hy+26,75,hy+8);c.bezierCurveTo(70,hy+20,50,hy+20,45,hy+8);c.fill();c.globalAlpha=1;}
  /* hair front */
  c.fillStyle=hc;var h=P.hair||'short';
  if(h==='short'||h==='side'||h==='mwave'||h==='slick'){
    c.beginPath();c.moveTo(39,hy+2);c.bezierCurveTo(34,hy-34,86,hy-38,81,hy+2);
    if(h==='short'){c.bezierCurveTo(79,hy-12,72,hy-14,64,hy-12);c.quadraticCurveTo(54,hy-8,46,hy-12);c.quadraticCurveTo(42,hy-8,39,hy+2);}
    else if(h==='side'){c.bezierCurveTo(80,hy-14,74,hy-18,58,hy-16);c.quadraticCurveTo(46,hy-10,39,hy+2);}
    else if(h==='slick'){c.bezierCurveTo(80,hy-16,70,hy-20,60,hy-20);c.quadraticCurveTo(46,hy-18,39,hy+2);}
    else{c.bezierCurveTo(84,hy-6,76,hy-12,68,hy-10);c.quadraticCurveTo(60,hy-4,52,hy-10);c.quadraticCurveTo(44,hy-6,39,hy+6);}
    c.fill();
    c.strokeStyle=rgba('#ffffff',.14);c.lineWidth=1.2;c.beginPath();c.moveTo(48,hy-22);c.quadraticCurveTo(60,hy-28,72,hy-22);c.stroke();}
  if(h==='buzz'){c.globalAlpha=.85;c.beginPath();c.moveTo(41,hy-2);c.bezierCurveTo(40,hy-32,80,hy-32,79,hy-2);c.bezierCurveTo(74,hy-16,46,hy-16,41,hy-2);c.fill();c.globalAlpha=1;}
  if(h==='long'||h==='lwave'||h==='bob'||h==='pony'||h==='bun'){
    c.beginPath();c.moveTo(38,hy+12);c.bezierCurveTo(32,hy-36,88,hy-36,82,hy+12);
    if(h==='pony'||h==='bun'){c.bezierCurveTo(80,hy-14,70,hy-18,60,hy-16);c.bezierCurveTo(50,hy-18,40,hy-14,38,hy+12);}
    else{c.bezierCurveTo(80,hy-8,72,hy-16,62,hy-16);c.bezierCurveTo(56,hy-6,46,hy-8,38,hy+12);}
    c.fill();
    if(h==='bun'){c.beginPath();c.arc(60,hy-30,9,0,7);c.fill();}
    c.strokeStyle=rgba('#ffffff',.16);c.lineWidth=1.4;c.beginPath();c.moveTo(46,hy-20);c.quadraticCurveTo(58,hy-28,70,hy-22);c.stroke();}
  /* accessories */
  if(P.acc==='glasses'){c.strokeStyle='#2a2a2e';c.lineWidth=1.3;c.beginPath();c.roundRect?c.roundRect(44.5,ey-4.5,13,9,3):c.rect(44.5,ey-4.5,13,9);c.moveTo(75.5,ey);c.roundRect?c.roundRect(62.5,ey-4.5,13,9,3):c.rect(62.5,ey-4.5,13,9);c.moveTo(57.5,ey-1);c.lineTo(62.5,ey-1);c.stroke();c.fillStyle='rgba(255,255,255,.25)';c.fillRect(46,ey-3.5,3,1);}
  if(P.acc==='earring'){c.fillStyle='#e8d8a8';c.beginPath();c.arc(41,hy+9,1.6,0,7);c.fill();c.beginPath();c.arc(79,hy+9,1.6,0,7);c.fill();}
  if(P.acc==='necklace'){c.strokeStyle='#e8d8a8';c.lineWidth=.8;c.beginPath();c.arc(60,98,10,.3,Math.PI-.3);c.stroke();c.fillStyle='#e8d8a8';c.beginPath();c.arc(60,108,1.6,0,7);c.fill();}
  c.restore();
  /* light */
  if(P.bg==='studio'){var rl=c.createLinearGradient(0,0,120,0);rl.addColorStop(0,'rgba(255,255,255,.18)');rl.addColorStop(.3,'rgba(255,255,255,0)');c.fillStyle=rl;c.fillRect(0,0,120,150);}
  if(!o.nobg){var v=c.createRadialGradient(60,70,40,60,75,100);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,'+(o.vig==null?.35:o.vig)+')');c.fillStyle=v;c.fillRect(0,0,120,150);}
  if(o.gray){c.globalCompositeOperation='saturation';c.fillStyle='#000';c.fillRect(0,0,120,150);c.globalCompositeOperation='source-over';}
  c.restore();
};
/* random appearance */
K.look=function(f,opts){
  opts=opts||{};
  var hairs=f?['long','bob','pony','lwave','bun']:['short','side','mwave','buzz','slick'];
  var tops=f?['knit','shirt','tee','dress','blazer']:['shirt','knit','tee','blazer'];
  var cols=['#3d5a80','#7a3b46','#4f6b52','#8a6d3b','#5a4a78','#2f3640','#b07a5a','#c9a3a0','#6a8caf','#9a8a6a'];
  return {f:f?1:0,skin:K.pick(SKINS),hc:K.pick(HAIRC),hair:K.pick(hairs),top:K.pick(tops),col:K.pick(cols),acc:K.ri(4)===0?'glasses':(f&&K.ri(2)?K.pick(['earring','necklace']):''),bg:opts.bg||K.pick(['cafe','sky','park','room','night']),smile:K.ri(5)?1:0,beard:!f&&K.ri(5)===0,seed:1+K.ri(9999)};
};
K.porURL=function(P,w,h,o){var cv=document.createElement('canvas');cv.width=w||240;cv.height=h||300;K.por(cv,P,o);return cv.toDataURL('image/jpeg',.86);};

/* ================= background: bokeh + rain ================= */
K.bokeh=function(cv,pal,opt){
  opt=opt||{};var c=cv.getContext('2d'),W=0,H=0,D=1,dots=[],drops=[],t=0;
  function rs(){D=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;dots=[];for(var i=0;i<(opt.n||26);i++)dots.push({x:Math.random(),y:Math.random()*.8,r:10+Math.random()*44,c:pal[i%pal.length],p:Math.random()*6,s:.2+Math.random()*.5});drops=[];for(i=0;i<(opt.rain||0);i++)drops.push({x:Math.random(),y:Math.random(),v:.5+Math.random()*.8,l:8+Math.random()*16});}
  addEventListener('resize',rs);rs();
  return function(dt){
    t+=dt;c.setTransform(D,0,0,D,0,0);
    var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,opt.top||'#151019');g.addColorStop(1,opt.bot||'#060508');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.globalCompositeOperation='lighter';
    for(var i=0;i<dots.length;i++){var d=dots[i],x=(d.x+Math.sin(t*.05*d.s+d.p)*.02)*W,y=(d.y+Math.cos(t*.04*d.s+d.p)*.015)*H,a=.10+.06*Math.sin(t*d.s+d.p);
      var gg=c.createRadialGradient(x,y,0,x,y,d.r);gg.addColorStop(0,rgba(d.c,a*1.2));gg.addColorStop(.7,rgba(d.c,a*.6));gg.addColorStop(1,rgba(d.c,0));c.fillStyle=gg;c.beginPath();c.arc(x,y,d.r,0,7);c.fill();}
    c.globalCompositeOperation='source-over';
    if(drops.length){c.strokeStyle='rgba(180,195,225,.22)';c.lineWidth=1;c.beginPath();for(i=0;i<drops.length;i++){var r=drops[i];r.y+=r.v*dt*.8;if(r.y>1.05){r.y=-.05;r.x=Math.random();}c.moveTo(r.x*W,r.y*H);c.lineTo(r.x*W-2,r.y*H+r.l);}c.stroke();}
    var vg=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.72)');c.fillStyle=vg;c.fillRect(0,0,W,H);
  };
};
K.loop=function(fn){var last=0;function f(now){var dt=Math.min(.05,(now-last)/1000||0);last=now;if(!document.hidden)fn(dt);requestAnimationFrame(f);}requestAnimationFrame(f);};

window.K=K;
})();
