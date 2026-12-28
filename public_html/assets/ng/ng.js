/* NOIR ARCADE 新作ゲーム共通部品（画面・入力・光・粒・音楽・結果画面）。先に /assets/cg/kit.js を読み込む */
(function(){
'use strict';
var K=window.K,$=K.$,NG={},TAU=Math.PI*2;
NG.FAST=/[?&]fast/.test(location.search);
NG.rnd=function(a,b){return a+Math.random()*(b-a);};
NG.lerp=function(a,b,k){return a+(b-a)*k;};
NG.ease=function(k){return 1-Math.pow(1-k,3);};
/* 決まった順の乱数（背景や日替わり用） */
NG.seed=function(s){s=s>>>0||1;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};};
NG.font=function(px,w){return(w||700)+' '+px+'px Oswald,Hiragino Sans,Hiragino Kaku Gothic ProN,Noto Sans JP,Noto Sans CJK JP,Meiryo,sans-serif';};

/* ================= 光の玉（描画済みの画像を使い回す） ================= */
var GL={};
NG.glowSprite=function(col){if(GL[col])return GL[col];var v=document.createElement('canvas');v.width=v.height=128;var c=v.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,K.rgba(col,1));g.addColorStop(.25,K.rgba(col,.5));g.addColorStop(.6,K.rgba(col,.12));g.addColorStop(1,K.rgba(col,0));c.fillStyle=g;c.fillRect(0,0,128,128);return GL[col]=v;};
NG.glow=function(c,x,y,r,col,a){var o=c.globalCompositeOperation,p=c.globalAlpha;c.globalCompositeOperation='lighter';c.globalAlpha=p*(a==null?1:a);c.drawImage(NG.glowSprite(col),x-r,y-r,r*2,r*2);c.globalAlpha=p;c.globalCompositeOperation=o;};
NG.rr=function(c,x,y,w,h,r){r=Math.min(r,Math.abs(w)/2,Math.abs(h)/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();};
/* ネオン管の線：太いぼけ・色・白い芯 */
NG.neon=function(c,path,col,w){c.save();c.lineCap=c.lineJoin='round';c.globalCompositeOperation='lighter';c.strokeStyle=K.rgba(col,.16);c.lineWidth=w*5;path();c.stroke();c.strokeStyle=K.rgba(col,.4);c.lineWidth=w*2.4;path();c.stroke();c.strokeStyle=col;c.lineWidth=w;path();c.stroke();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=w*.4;path();c.stroke();c.restore();};
NG.text=function(c,s,x,y,px,col,al,w){c.font=NG.font(px,w);c.textAlign=al||'center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y);};
NG.neonText=function(c,s,x,y,px,col,al){c.save();c.font=NG.font(px,600);c.textAlign=al||'center';c.textBaseline='middle';c.shadowColor=col;c.shadowBlur=px*.6;c.fillStyle=col;c.fillText(s,x,y);c.shadowBlur=px*.2;c.fillStyle='rgba(255,255,255,.75)';c.fillText(s,x,y);c.restore();};
NG.vig=function(c,W,H,a){var g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.72);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+(a==null?.7:a)+')');c.fillStyle=g;c.fillRect(0,0,W,H);};
/* 夜の街並み：w幅で繰り返せる1枚の画像を作る */
NG.skyline=function(w,h,o){o=o||{};var r=NG.seed(o.seed||3),v=document.createElement('canvas');v.width=w;v.height=h;var c=v.getContext('2d'),x=0,cols=o.win||['#ffd98a','#ffc06a','#9fd8ff','#ff9fc0'];
  while(x<w){var bw=Math.min(w-x,(o.minw||40)+r()*(o.varw||70));if(w-x-bw<20)bw=w-x;var bh=h*((o.minh||.3)+r()*(o.varh||.6)),y=h-bh,g=c.createLinearGradient(0,y,0,h);g.addColorStop(0,o.top||'#1a1626');g.addColorStop(1,o.bot||'#0c0a14');c.fillStyle=g;c.fillRect(x,y,bw+1,bh);
    c.fillStyle='rgba(255,255,255,.05)';c.fillRect(x,y,bw,2);
    if(r()<.45){c.fillStyle=o.top||'#1a1626';c.fillRect(x+bw*.3,y-h*.05,bw*.35,h*.05);if(r()<.5){c.fillRect(x+bw*.46,y-h*.13,2,h*.13);c.fillStyle='#ff4a4a';c.fillRect(x+bw*.46-1,y-h*.13,4,4);}}
    var ws=o.ws||5,gap=o.gap||11;for(var wy=y+9;wy<h-8;wy+=gap)for(var wx=x+6;wx<x+bw-ws-3;wx+=gap)if(r()<(o.lit||.3)){c.fillStyle=cols[Math.floor(r()*cols.length)];c.globalAlpha=.25+r()*.6;c.fillRect(wx,wy,ws,ws*1.25);c.globalAlpha=1;}
    x+=bw;}
  return v;};

/* ================= 粒 ================= */
NG.Parts=function(max){this.a=[];this.max=max||400;};
NG.Parts.prototype={
  add:function(p){if(this.a.length>=this.max)this.a.shift();p.t=p.life=p.life||.6;p.r=p.r||3;p.vx=p.vx||0;p.vy=p.vy||0;this.a.push(p);return p;},
  burst:function(x,y,n,col,o){o=o||{};for(var i=0;i<n;i++){var a=o.dir==null?Math.random()*TAU:o.dir+(Math.random()-.5)*(o.spread||1),s=(o.sp||160)*(.25+Math.random());this.add({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:(o.life||.6)*(.5+Math.random()*.8),r:(o.r||3)*(.5+Math.random()),col:Array.isArray(col)?K.pick(col):col,g:o.g||0,drag:o.drag==null?2:o.drag,glow:o.glow!==false,line:o.line});}},
  step:function(dt){for(var i=this.a.length-1;i>=0;i--){var p=this.a[i];p.t-=dt;if(p.t<=0){this.a.splice(i,1);continue;}p.vy+=(p.g||0)*dt;var d=Math.exp(-(p.drag||0)*dt);p.vx*=d;p.vy*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;}},
  draw:function(c){for(var i=0;i<this.a.length;i++){var p=this.a[i],k=p.t/p.life;
    if(p.txt){c.globalAlpha=Math.min(1,k*2);c.font=NG.font(p.r,700);c.textAlign='center';c.textBaseline='middle';c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.65)';c.strokeText(p.txt,p.x,p.y);c.fillStyle=p.col;c.fillText(p.txt,p.x,p.y);c.globalAlpha=1;continue;}
    if(p.line){c.globalAlpha=k;c.strokeStyle=p.col;c.lineWidth=p.r*.7;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);c.stroke();c.globalAlpha=1;continue;}
    if(p.ring){c.globalAlpha=k*.8;c.strokeStyle=p.col;c.lineWidth=3*k+.5;c.beginPath();c.arc(p.x,p.y,p.r+(1-k)*p.ring,0,TAU);c.stroke();c.globalAlpha=1;continue;}
    if(p.glow!==false&&p.col.length===7)NG.glow(c,p.x,p.y,p.r*3.2*(.4+k*.6),p.col,k*.8);
    c.globalAlpha=k;c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r*(.3+k*.7),0,TAU);c.fill();c.globalAlpha=1;}},
  text:function(x,y,s,col,px){this.add({x:x,y:y,vy:-60,drag:2,life:.95,txt:s,col:col||'#ffffff',r:px||22});},
  ring:function(x,y,r,to,col,life){this.add({x:x,y:y,r:r,ring:to,col:col,life:life||.45});}
};
/* 雨 */
NG.Rain=function(n){this.a=[];for(var i=0;i<n;i++)this.a.push([Math.random(),Math.random(),.6+Math.random()*.8]);};
NG.Rain.prototype.draw=function(c,W,H,dt,col,slant){c.strokeStyle=col||'rgba(170,195,235,.22)';c.lineWidth=1;c.beginPath();var s=slant==null?-.12:slant;for(var i=0;i<this.a.length;i++){var r=this.a[i];r[1]+=r[2]*dt*1.6;if(r[1]>1.05){r[1]=-.06;r[0]=Math.random()*1.2-.1;}var x=(r[0]+r[1]*s)*W,y=r[1]*H,l=r[2]*22;c.moveTo(x,y);c.lineTo(x+s*l,y+l);}c.stroke();};

/* ================= 音 ================= */
var AC=null,master=null,mus=null,rev=null,sndOn=true,nb=null;
var A={};
A.init=function(){if(!sndOn)return;if(AC){if(AC.state==='suspended')AC.resume();return;}
  try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;return;}
  master=AC.createGain();master.gain.value=.6;var cp=AC.createDynamicsCompressor();master.connect(cp);cp.connect(AC.destination);
  mus=AC.createGain();mus.gain.value=.5;mus.connect(master);
  var l=Math.floor(AC.sampleRate*1.6),ir=AC.createBuffer(2,l,AC.sampleRate);for(var ch=0;ch<2;ch++){var d=ir.getChannelData(ch);for(var i=0;i<l;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/l,2.6);}
  rev=AC.createConvolver();rev.buffer=ir;var rg=AC.createGain();rg.gain.value=.22;rev.connect(rg);rg.connect(master);
  nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);var nd=nb.getChannelData(0);for(i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;};
A.set=function(v){sndOn=!!v;if(!v&&AC){try{AC.close();}catch(e){}AC=null;}else if(v)A.init();};
A.tone=function(f,d,type,vol,when,to,bus){if(!AC)return;var t=AC.currentTime+(when||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.1,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(bus||master);if(!bus)g.connect(rev);o.start(t);o.stop(t+d+.03);};
A.noise=function(d,vol,f,q,type,when,to,bus){if(!AC)return;var t=AC.currentTime+(when||0),s=AC.createBufferSource();s.buffer=nb;s.loop=true;var fl=AC.createBiquadFilter();fl.type=type||'bandpass';fl.frequency.setValueAtTime(f||1500,t);if(to)fl.frequency.exponentialRampToValueAtTime(to,t+d);fl.Q.value=q||.8;var g=AC.createGain();g.gain.setValueAtTime(vol||.1,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(fl);fl.connect(g);g.connect(bus||master);s.start(t,Math.random()*.5);s.stop(t+d+.03);};
/* 押しているあいだ鳴りつづける音。返り値の関数を呼ぶと止まる */
A.hold=function(f,type,vol){if(!AC)return function(){};var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.12,t+.006);o.connect(g);g.connect(master);o.start(t);var off=false;return function(){if(off||!AC)return;off=true;var n=AC.currentTime;g.gain.cancelScheduledValues(n);g.gain.setValueAtTime(vol||.12,n);g.gain.linearRampToValueAtTime(0,n+.012);o.stop(n+.03);};};
A.click=function(){A.tone(1400,.04,'triangle',.06,0,900);};
A.coin=function(){A.tone(988,.08,'square',.035);A.tone(1319,.22,'square',.035,.07);};
A.good=function(){A.tone(660,.12,'triangle',.1);A.tone(990,.2,'triangle',.09,.08);};
A.bad=function(){A.tone(190,.35,'sawtooth',.08,0,90);};
A.hit=function(p){A.noise(.12,.4,300*(p||1),.7,'lowpass');A.tone(150*(p||1),.14,'sine',.35,0,50);};
A.boom=function(){A.noise(.7,.5,900,.5,'lowpass',0,80);A.tone(95,.6,'sine',.5,0,30);};
A.shot=function(){A.noise(.25,.45,3200,.4,'lowpass',0,250);A.tone(220,.12,'square',.12,0,60);};
A.whoosh=function(){A.noise(.28,.12,500,1.2,'bandpass',0,2400);};
A.glass=function(){for(var i=0;i<5;i++)A.tone(1800+Math.random()*3000,.25+Math.random()*.2,'sine',.04,i*.025);A.noise(.2,.12,6000,.6,'highpass');};
A.win=function(){[523,659,784,1047,1319].forEach(function(f,i){A.tone(f,.8,'triangle',.09,i*.085);});};
A.lose=function(){[392,330,262,196].forEach(function(f,i){A.tone(f,.7,'triangle',.09,i*.16);});};
/* 自動演奏：コード進行からベース・コード・ドラム・メロディをその場で作る */
var M=null;function hz(m){return 440*Math.pow(2,(m-69)/12);}
A.music=function(o){A.stopMusic();if(!o)return;M=Object.assign({bpm:96,ch:[[45,52,55,60],[41,48,52,57],[38,45,48,53],[40,47,50,56]],swing:.16,drum:1,lead:.35,pad:'triangle',bass:'sine',vol:1},o);M.i=0;M.next=0;M.h=setInterval(tick,40);};
A.stopMusic=function(){if(M){clearInterval(M.h);M=null;}};
A.intensity=function(v){if(M)M.x=v;};
function tick(){if(!M||!AC||AC.state!=='running'||document.hidden){if(M)M.next=0;return;}
  var now=AC.currentTime;if(!M.next||M.next<now-.3)M.next=now+.06;
  while(M.next<now+.16){var s=M.i%16,bar=Math.floor(M.i/16),ch=M.ch[bar%M.ch.length],w=M.next-now,q=60/M.bpm/4,x=M.x||0,v=M.vol;
    if(s===0||(s===6&&bar%2)||s===8||(s===14&&M.drum)){A.tone(hz(ch[0]-(s===14?-7:0)),q*3.4,M.bass,.2*v,w,0,mus);if(M.bass==='sine')A.tone(hz(ch[0]+12),q*2,'triangle',.05*v,w,0,mus);}
    if(M.pad&&(s===0||(s===10&&M.drum)))for(var i=1;i<ch.length;i++)A.tone(hz(ch[i]+12),q*(s?3:9),M.pad,.032*v,w+i*.012,0,mus);
    if(M.drum){if(s===0||s===8||(M.drum>1&&s%4===0))A.tone(120,.16,'sine',.34*v,w,42,mus);if(s===4||s===12)A.noise(.14,.09*v,1900,.6,'bandpass',w,0,mus);if(s%2===0||x>.5)A.noise(.035,.035*v,8500,.7,'highpass',w,0,mus);}
    if(Math.random()<M.lead*(s%2?.25:.55)){var n=ch[1+Math.floor(Math.random()*(ch.length-1))]+24;if(Math.random()<.25)n+=Math.random()<.5?2:-2;A.tone(hz(n),q*2.6,M.leadWave||'sine',.045*v,w,0,mus);if(rev)A.tone(hz(n),q*2,'sine',.018*v,w+q*3,0,mus);}
    M.next+=q*(M.i%2?1-M.swing:1+M.swing);M.i++;}
}
NG.snd=A;
/* kit.js の音を同じ出力へまとめる */
['click','good','bad','win','lose'].forEach(function(n){K.snd[n]=A[n];});K.snd.init=function(){A.init();};K.snd.set=function(v){A.set(v);};

/* ================= 画面と進行 ================= */
var G=null,cv,c,W=0,H=0,D=1,st='title',sh=0,store,slow=0,slowK=1;
NG.shake=function(v){sh=Math.min(26,Math.max(sh,v));if(navigator.vibrate&&v>8)try{navigator.vibrate(Math.min(40,v*2));}catch(e){}};
NG.slow=function(t,k){slow=t;slowK=k||.25;};
NG.ban=function(s,sub,t){var b=$('ban');b.innerHTML=s+(sub?'<small>'+sub+'</small>':'');var n=0;String(s).replace(/<[^>]*>/g,'').split('').forEach(function(q){n+=q.charCodeAt(0)>255?1:.55;});b.style.fontSize=Math.min(58,Math.floor(Math.min(innerWidth*.9,900)/Math.max(n,6.4)))+'px';b.style.setProperty('--bt',(t||1.4)+'s');b.classList.remove('on');void b.offsetWidth;b.classList.add('on');};
var SC=['sTitle','sHow','sRes','sPause','sExtra'];
NG.screen=function(id){K.show(SC,id);};
NG.set=function(id,v){var e=$(id);if(e&&e._v!==v){e._v=v;e.innerHTML=v;}};
NG.bar=function(id,k){var e=$(id);if(e){k=Math.max(0,Math.min(1,k));e.style.width=(k*100).toFixed(1)+'%';}};
Object.defineProperty(NG,'state',{get:function(){return st;}});
Object.defineProperty(NG,'store',{get:function(){return store;}});
NG.play=function(arg){A.init();NG.screen('');st='play';$('hud').classList.add('on');document.body.classList.add('playing');if(G.music)A.music(G.music);K.ev('game_start',{game:G.id});G.start(arg);};
NG.title=function(){st='title';A.stopMusic();$('hud').classList.remove('on');document.body.classList.remove('playing');NG.screen('sTitle');if(G.stat)$('tStat').innerHTML=G.stat(store);if(G.onTitle)G.onTitle();};
NG.pause=function(){if(st!=='play')return;st='pause';NG.screen('sPause');};
NG.resume=function(){if(st!=='pause')return;st='play';NG.screen('');};
/* 結果：{rank,title,big,text,rows:[[a,b]],rec:true,share:'',next:{t,fn}} */
NG.result=function(r){
  st='res';$('hud').classList.remove('on');document.body.classList.remove('playing');A.stopMusic();
  $('rRank').innerHTML=r.rank||'';$('rRank').style.display=r.rank?'':'none';$('rTitle').innerHTML=r.title||'';$('rBig').innerHTML=(r.big||'')+(r.rec?'<br><span class="newrec">自己ベスト更新</span>':'');$('rText').innerHTML=r.text||'';
  $('rRows').innerHTML=(r.rows||[]).map(function(x){return'<div><span>'+x[0]+'</span><b>'+x[1]+'</b></div>';}).join('');
  var n=$('bNext');n.style.display=r.next?'':'none';$('bAgain').className='btn '+(r.next?'':'main');if(r.next){n.innerHTML=r.next.t;n.onclick=function(){A.click();r.next.fn();};}
  $('bShare').onclick=function(){K.share(r.share||document.title,location.origin+location.pathname);};
  $('sRes').scrollTop=0;NG.screen('sRes');K.refreshAd();K.ev('game_end',{game:G.id,score:r.score||0});
};
NG.after=function(sec,fn){NG._q.push([sec,fn]);};NG._q=[];
NG.game=function(g){
  G=NG.g=g;store=K.store(g.key,Object.assign({snd:1,how:0},g.def||{}));
  cv=$('cv');c=cv.getContext('2d',{alpha:false});
  function rs(){D=Math.min(g.dpr||2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;if(!W||!H)return;cv.width=Math.round(W*D);cv.height=Math.round(H*D);if(g.resize)g.resize(W,H);}
  addEventListener('resize',rs);rs();
  function art(){var a=$('art');if(a&&g.art){var x=a.getContext('2d');x.setTransform(1,0,0,1,0,0);x.save();g.art(x,a.width,a.height);x.restore();}}
  art();if(document.fonts&&document.fonts.load){Promise.all([document.fonts.load('700 20px Oswald')]).then(function(){art();if(g.fonts)g.fonts();}).catch(function(){});}
  var sb=$('bSnd');A.set(0);sndOn=store.snd!==0;function lab(){sb.textContent=store.snd!==0?'音 ON':'音 OFF';}lab();
  sb.onclick=function(){store.snd=store.snd!==0?0:1;store.save();A.set(store.snd);lab();};
  document.addEventListener('pointerdown',function(){A.init();},true);
  $('bStart').onclick=function(){A.click();if(!store.how&&$('sHow')&&!NG.FAST){store.how=1;store.save();NG._go=1;$('bHowOk').textContent='はじめる';NG.screen('sHow');}else NG.play();};
  $('bHow').onclick=function(){A.click();NG._go=0;$('bHowOk').textContent='わかった';NG.screen('sHow');};
  $('bHowOk').onclick=function(){A.click();if(NG._go){NG._go=0;NG.play();}else NG.title();};
  $('bAgain').onclick=function(){A.click();NG.play(g.again?g.again():undefined);};$('bTitle').onclick=function(){A.click();NG.title();};
  $('bPause').onclick=function(){A.click();NG.pause();};$('bRes').onclick=function(){A.click();NG.resume();};
  $('bRe').onclick=function(){A.click();NG.play(g.again?g.again():undefined);};$('bQuit').onclick=function(){A.click();NG.title();};
  document.addEventListener('visibilitychange',function(){if(document.hidden&&!g.nopause)NG.pause();});
  document.addEventListener('contextmenu',function(e){e.preventDefault();});
  function pt(e){return{x:e.clientX,y:e.clientY,id:e.pointerId,mouse:e.pointerType==='mouse',b:e.button};}
  cv.addEventListener('pointerdown',function(e){e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(x){}if(st==='play'&&g.down)g.down(pt(e));});
  cv.addEventListener('pointermove',function(e){if(st==='play'&&g.move)g.move(pt(e));});
  ['pointerup','pointercancel'].forEach(function(t){cv.addEventListener(t,function(e){if(g.up)g.up(pt(e));});});
  addEventListener('keydown',function(e){if(e.metaKey||e.ctrlKey||e.altKey)return;if((e.key==='p'||e.key==='P'||e.key==='Escape')&&!e.repeat){if(st==='play')NG.pause();else if(st==='pause')NG.resume();return;}if(st==='play'&&g.key2){if(/^(Arrow| )/.test(e.key))e.preventDefault();g.key2(e.key.length===1?e.key.toLowerCase():e.key,true,e.repeat);}});
  addEventListener('keyup',function(e){if(g.key2)g.key2(e.key.length===1?e.key.toLowerCase():e.key,false);});
  var last=0,T=0;
  function step(dt){
    if(st==='play'){for(var i=NG._q.length-1;i>=0;i--){NG._q[i][0]-=dt;if(NG._q[i][0]<=0){var q=NG._q.splice(i,1)[0];q[1]();}}
      if(slow>0){slow-=dt;dt*=slowK;}if(st==='play')g.update(dt,T);}
    else if(g.idle&&st!=='pause')g.idle(dt,T);}
  NG._step=function(dt){T+=dt;step(dt);};
  function frame(now){requestAnimationFrame(frame);var dt=Math.min(.05,(now-last)/1000||0);last=now;if(document.hidden)return;T+=dt;step(dt);
    sh*=Math.exp(-9*dt);if(sh<.3)sh=0;c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
    if(sh){c.fillStyle='#000';c.fillRect(0,0,W,H);c.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);}
    g.draw(c,W,H,st==='pause'?0:dt,T);}
  var oplay=NG.play;NG.play=function(a){NG._q=[];sh=slow=0;oplay(a);};
  NG.title();requestAnimationFrame(frame);
};
window.NG=NG;
})();
