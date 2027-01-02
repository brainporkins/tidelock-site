(function(){
  var NS='http://www.w3.org/2000/svg';
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
  // seeded random so the art looks the same every visit
  var seed=7;function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646;}

  // ---- hero art: layered soundwaves around a "voice" meter, with a pulse that keeps coming back around ----
  var hero=document.getElementById('heroArt');
  (function(){
    if(!hero||!hero.getContext)return;
    var ctx=hero.getContext('2d'),W=0,H=0,fx=0,fy=0,mobile=false,t0=performance.now(),boost=0,target=0,visible=true,tLast=1.4;
    var waves=[
      {f:1.5,s:0.35,a:1.00,c:'226,98,46',o:0.95,w:2.4},
      {f:2.2,s:-0.50,a:0.72,c:'240,162,127',o:0.55,w:1.6},
      {f:1.1,s:0.22,a:0.88,c:'250,247,242',o:0.30,w:1.2},
      {f:3.0,s:0.70,a:0.45,c:'250,247,242',o:0.18,w:1},
      {f:0.8,s:-0.18,a:1.15,c:'240,162,127',o:0.24,w:1},
      {f:2.6,s:-0.42,a:0.55,c:'250,247,242',o:0.13,w:1},
      {f:1.9,s:0.55,a:0.66,c:'226,98,46',o:0.36,w:1.2}
    ];
    function size(){
      var r=hero.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
      W=r.width;H=r.height;hero.width=Math.round(W*dpr);hero.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
      mobile=W<900;fx=W*(mobile?0.7:0.8);fy=H*(mobile?0.26:0.38);
    }
    // loudest at the focal point, quiet toward the edges
    function env(x){var d=(x-fx)/(W*(mobile?0.6:0.45));return Math.exp(-d*d*1.5);}
    function waveY(i,x,t,amp){var wv=waves[i],k=x/W*Math.PI*2*wv.f,e=env(x);
      return fy+Math.sin(k+t*wv.s*2+i)*amp*wv.a*e*(0.62+0.38*Math.sin(t*0.7+i*1.3))+Math.sin(k*2.3-t*1.1)*amp*0.12*e;}
    function bar(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.fill();}
    function draw(t){
      if(!W||!H)return;
      ctx.clearRect(0,0,W,H);
      var amp=(mobile?44:76)*(1+boost*0.55),step=mobile?6:4;
      // voice meter: rounded bars centred on the focal point
      var n=mobile?22:36,gap=mobile?10:12,bw=mobile?4:5,x0=fx-(n-1)*gap/2;
      for(var j=0;j<n;j++){
        var bx=x0+j*gap,e=env(bx),v=0.3+0.7*Math.abs(Math.sin(t*2.1+j*0.55)*Math.sin(t*1.27+j*0.23+1));
        var h=(mobile?64:118)*e*v*(1+boost*0.5)+4;
        ctx.fillStyle=(j%6===3)?'rgba(226,98,46,.85)':'rgba(250,247,242,'+(0.08+0.32*e).toFixed(3)+')';
        bar(bx-bw/2,fy-h/2,bw,h,bw/2);
      }
      // echo rings: the pulse arriving and going back out
      var P=3.2,age=(t%P)/P;
      for(var r=0;r<2;r++){var a=(age+r*0.5)%1;ctx.beginPath();ctx.arc(fx,fy,20+a*(mobile?150:250),0,Math.PI*2);
        ctx.strokeStyle='rgba(226,98,46,'+(0.5*(1-a)).toFixed(3)+')';ctx.lineWidth=1.5;ctx.stroke();}
      // flowing waves
      for(var i=waves.length-1;i>=0;i--){ctx.beginPath();
        for(var x=0;x<=W+step;x+=step){var y=waveY(i,x,t,amp);x?ctx.lineTo(x,y):ctx.moveTo(x,y);}
        var lg=ctx.createLinearGradient(mobile?0:W*0.3,0,mobile?W*0.5:W*0.62,0);lg.addColorStop(0,'rgba('+waves[i].c+',0)');lg.addColorStop(1,'rgba('+waves[i].c+','+waves[i].o+')');
        ctx.strokeStyle=lg;ctx.lineWidth=waves[i].w;ctx.stroke();}
      // a customer signal riding the main wave back to the centre, once per cycle
      var sx0=mobile?W*0.15:W*0.38,px=sx0+(fx-sx0)*Math.pow(age,0.8),py=waveY(0,px,t,amp);if(!isFinite(px)||!isFinite(py))return;var fade=age<0.08?age/0.08:(age>0.92?(1-age)/0.08:1);
      var g=ctx.createRadialGradient(px,py,0,px,py,18);g.addColorStop(0,'rgba(250,247,242,'+(0.9*fade).toFixed(3)+')');g.addColorStop(1,'rgba(226,98,46,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,18,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(226,98,46,1)';ctx.beginPath();ctx.arc(fx,fy,6+boost*2,0,Math.PI*2);ctx.fill();
    }
    function loop(now){
      requestAnimationFrame(loop);
      if(!visible||document.body.classList.contains('is-paused'))return;
      boost+=(target-boost)*0.06; tLast=(now-t0)/1000; draw(tLast);
    }
    size();draw(tLast);
    window.addEventListener('resize',function(){size();draw(tLast);});
    if('IntersectionObserver' in window){new IntersectionObserver(function(e){visible=e[0].isIntersecting;}).observe(hero);}
    if(!mobile){window.addEventListener('mousemove',function(e){
      var r=hero.getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-fx,e.clientY-r.top-fy);target=Math.max(0,1-d/380);});}
    requestAnimationFrame(loop);
  })();

  // ---- stat card art ----
  document.querySelectorAll('.stat__art').forEach(function(svg){
    var kind=svg.getAttribute('data-art'); seed=kind.length*13;
    if(kind==='sphere'){
      for(var i=0;i<14;i++)for(var j=0;j<22;j++){
        var th=i/13*Math.PI, ph=j/22*2*Math.PI, x=Math.sin(th)*Math.cos(ph), z=Math.sin(th)*Math.sin(ph), y=Math.cos(th);
        if(z<-0.1)continue;
        el('circle',{cx:(200+x*130).toFixed(1),cy:(130+y*130).toFixed(1),r:(1+z*1.6).toFixed(1),fill:'#F0A27F',opacity:(0.25+z*0.6).toFixed(2)},svg);
      }
      if(true){var a=el('animateTransform',{attributeName:'transform',type:'rotate',from:'0 200 130',to:'360 200 130',dur:'60s',repeatCount:'indefinite'});svg.firstChild&&0;var gg=el('g',{},svg);while(svg.firstChild!==gg)gg.appendChild(svg.firstChild);gg.appendChild(a);}
    }else if(kind==='arcs'){
      for(var k=0;k<8;k++){var p=el('path',{d:'M0 '+(230-k*14)+' Q 200 '+(40-k*10)+' 400 '+(120-k*6),fill:'none',stroke:'#16181D','stroke-width':1.5,opacity:(0.15+k*0.1).toFixed(2)},svg);if(true){p.setAttribute('stroke-dasharray','5 9');p.style.animation='dash '+(5+k)+'s linear infinite';}}
      el('circle',{cx:400,cy:72,r:10,fill:'#16181D'},svg);
    }else{
      var cells=[];
      for(var r=0;r<12;r++)for(var c=0;c<20;c++){var on=rnd()<0.18;cells.push(el('rect',{x:c*20+4,y:r*20+10,width:12,height:12,rx:3,fill:'#7FC8D8',opacity:on?0.95:0.12},svg));}
      setInterval(function(){if(document.body.classList.contains('is-paused'))return;var cell=cells[Math.floor(Math.random()*cells.length)];cell.setAttribute('opacity',cell.getAttribute('opacity')==='0.95'?'0.12':'0.95');cell.style.transition='opacity .6s';},180);
    }
  });

  // ---- reveal on scroll + count-up ----
  function countUp(node){
    var end=+node.getAttribute('data-count'),pre=node.getAttribute('data-prefix')||'',suf=node.getAttribute('data-suffix')||'',comma=node.hasAttribute('data-comma');
    var t0=null,dur=1400;
    function fmt(v){v=Math.round(v);return pre+(comma?v.toLocaleString('en-US'):v)+suf;}
    function step(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/dur);node.textContent=fmt(end*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');e.target.querySelectorAll('[data-count]').forEach(countUp);io.unobserve(e.target);}});},{threshold:0.15});
    document.querySelectorAll('.reveal').forEach(function(n,i){n.style.transitionDelay=((i%3)*0.08)+'s';io.observe(n);});
  }else{document.querySelectorAll('.reveal').forEach(function(n){n.classList.add('is-in');});}

  // ---- nav background on scroll ----
  var nav=document.querySelector('.nav');
  function onScroll(){nav.classList.toggle('is-scrolled',window.scrollY>40);}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  // ================= CONFIG =================
  // Quiz emails go to the "Retention quiz result" form in HubSpot (Marketing > Forms).
  // The score and result are saved in the contact's Message field.
  var HUBSPOT_PORTAL_ID='242387678', HUBSPOT_FORM_ID='ffab85ee-ea69-4f20-8bd6-a21c20691575';

  // ---- tracking: Google Analytics events + a dataLayer for anything else ----
  function hsTrack(name,params){
    params=params||{};
    try{ if(window.gtag) window.gtag('event',name,params); }catch(e){}
    window.dataLayer=window.dataLayer||[]; window.dataLayer.push(Object.assign({event:name},params));
  }

  // ---- A/B split: quiz vs checklist ----
  var diags=document.querySelectorAll('.diag'), variant=null;
  if(diags.length>1){
    var q=new URLSearchParams(location.search).get('v');
    if(q==='quiz'||q==='checklist') variant=q;
    if(!variant){ try{ variant=localStorage.getItem('hs_variant'); }catch(e){} }
    if(variant!=='quiz'&&variant!=='checklist') variant=Math.random()<0.5?'quiz':'checklist';
    try{ localStorage.setItem('hs_variant',variant); }catch(e){}
    diags.forEach(function(d){ d.hidden=d.getAttribute('data-variant')!==variant; });
  }else if(diags.length===1){ variant=diags[0].getAttribute('data-variant')+'-page'; diags[0].hidden=false; }
  window.voxVariant=variant;
  var seen=false, diagEl=document.getElementById('check')||document.querySelector('.diag');
  if(diagEl&&'IntersectionObserver' in window){
    var dio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!seen){seen=true;hsTrack('diag_view',{variant:variant});dio.disconnect();}});},{threshold:0.4});
    dio.observe(diagEl);
  }
  document.querySelectorAll('[data-track="cta_book"]').forEach(function(a){a.addEventListener('click',function(){hsTrack('diag_cta_click',{variant:variant});});});

  // ---- symptom checklist ----
  var boxes=document.querySelectorAll('.check__list input'),score=document.getElementById('checkScore');
  if(boxes.length&&score){
    var bar=document.getElementById('checkBar'),verdict=document.getElementById('checkVerdict'),cta=document.getElementById('checkCta'),started=false,sent=false;
    var V=['Be honest. Nobody\'s watching.','One leak. Worth a look.','There\'s money on the table.','There\'s real money on the table.','You need a retention program.','You need a retention program. Let\'s talk.'];
    boxes.forEach(function(b){b.addEventListener('change',function(){
      var n=0;boxes.forEach(function(x){if(x.checked)n++;});
      if(!started){started=true;hsTrack('diag_start',{variant:variant});}
      score.textContent=n+' of 5';bar.style.width=(n*20)+'%';verdict.textContent=V[n];
      if(cta)cta.hidden=n<2;
      if(n>=2&&!sent){sent=true;hsTrack('diag_complete',{variant:variant,score:n});}
    });});
  }

  // ---- quiz ----
  var quiz=document.getElementById('quiz');
  if(quiz){
    var Q=[
      {q:'What share of your revenue comes from email and SMS?',a:[['Under 10%',2],['10 to 25%',1],['Over 25%',0]],note:'Email and SMS are a small share of revenue. Well-run programs usually drive 25% or more for ecommerce brands.'},
      {q:'How many automated flows are running?',a:[['0 to 3',2],['4 to 8',1],['9 or more',0]],note:'You\'re missing core flows. Browse, cart, post-purchase, replenishment and winback each earn on their own.'},
      {q:'When were your flows last updated?',a:[['Over a year ago',2],['Sometime this year',1],['This quarter',0]],note:'Your flows are getting stale. Offers, timing and creative drift out of date fast.'},
      {q:'What\'s your repeat purchase rate?',a:[['I don\'t know',2],['Under 20%',1],['20% or more',0]],note:'Repeat purchases are the lever. Post-purchase and replenishment flows are usually the fastest win.'},
      {q:'Who runs email day to day?',a:[['Nobody, really',2],['Someone, part-time',1],['A dedicated person or agency',0]],note:'Nobody owns the program. Without an owner, testing and new flows never happen.'}
    ];
    var T=[[0,3,'Ready to scale','The foundation is solid. The upside now is testing, segmentation and new flows.'],[4,6,'Solid but stalled','The basics are there, but the program has stopped growing. A few targeted fixes would move revenue.'],[7,10,'Leaky bucket','You\'re losing repeat revenue every month. The fixes are well known, and they pay back quickly.']];
    var i=0,ans=[],byId=function(id){return document.getElementById(id);};
    function setBar(p){byId('quizBar').style.width=p+'%';}
    function show(id){['quizIntro','quizQ','quizResult'].forEach(function(x){byId(x).hidden=x!==id;});}
    function render(){
      var it=Q[i];byId('quizCount').textContent='Question '+(i+1)+' of '+Q.length;byId('quizText').textContent=it.q;
      var box=byId('quizAnswers');box.innerHTML='';
      it.a.forEach(function(a,k){var b=document.createElement('button');b.type='button';b.innerHTML='<b>'+'ABC'[k]+'</b><span></span>';b.querySelector('span').textContent=a[0];
        if(ans[i]===k)b.classList.add('is-picked');
        b.addEventListener('click',function(){ans[i]=k;b.classList.add('is-picked');setTimeout(next,220);});box.appendChild(b);});
      byId('quizBack').style.visibility=i?'visible':'hidden';setBar(i/Q.length*100);
      show('quizQ');var f=box.querySelector('button');if(f)f.focus({preventScroll:true});
    }
    function next(){i++;if(i<Q.length)render();else result();}
    function result(){
      var s=0,notes=[];Q.forEach(function(it,k){var v=it.a[ans[k]][1];s+=v;if(v>0)notes.push([v,it.note]);});
      notes.sort(function(a,b){return b[0]-a[0];});
      var t=T.filter(function(x){return s>=x[0]&&s<=x[1];})[0];
      byId('quizScore').textContent=s;byId('quizTier').textContent=t[2];byId('quizSummary').textContent=t[3];
      var ul=byId('quizNotes');ul.innerHTML='';notes.slice(0,3).forEach(function(n){var li=document.createElement('li');li.textContent=n[1];ul.appendChild(li);});
      if(!notes.length){var li=document.createElement('li');li.textContent='Nothing obvious is broken. An audit would look for the next layer of growth: segmentation, testing and lifetime value.';ul.appendChild(li);}
      setBar(100);show('quizResult');quiz.dataset.score=s;quiz.dataset.tier=t[2];
      byId('quizEmail').hidden=!(HUBSPOT_PORTAL_ID&&HUBSPOT_FORM_ID);
      hsTrack('diag_complete',{variant:variant,score:s,result:t[2]});
    }
    byId('quizStart').addEventListener('click',function(){i=0;ans=[];render();hsTrack('diag_start',{variant:variant});});
    byId('quizBack').addEventListener('click',function(){if(i>0){i--;render();}});
    byId('quizRestart').addEventListener('click',function(){i=0;ans=[];render();});
    byId('quizEmail').addEventListener('submit',function(e){
      e.preventDefault();var email=byId('quizEmailInput').value;
      fetch('https://api-na2.hsforms.com/submissions/v3/integration/submit/'+HUBSPOT_PORTAL_ID+'/'+HUBSPOT_FORM_ID,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({fields:[{objectTypeId:'0-1',name:'email',value:email},{objectTypeId:'0-1',name:'message',value:'Retention quiz: '+quiz.dataset.tier+' ('+quiz.dataset.score+' of 10, higher means more to fix). Shown: '+variant}],context:{pageUri:location.href,pageName:document.title}})})
      .then(function(r){if(!r.ok)throw 0;byId('quizThanks').textContent='Thanks. We\'ll be in touch by email.';byId('quizThanks').hidden=false;hsTrack('diag_email',{variant:variant});}).catch(function(){byId('quizThanks').hidden=false;byId('quizThanks').textContent='Something went wrong. Email info@voxvolta.com instead.';});
    });
  }

  var pb=document.getElementById('motionToggle');
  if(pb){pb.addEventListener('click',function(){
    var paused=document.body.classList.toggle('is-paused');
    pb.setAttribute('aria-pressed',paused);pb.setAttribute('aria-label',paused?'Play animation':'Pause animation');
    pb.querySelector('.ic-pause').style.display=paused?'none':'';pb.querySelector('.ic-play').style.display=paused?'':'none';
    document.querySelectorAll('svg').forEach(function(sv){if(sv.pauseAnimations){paused?sv.pauseAnimations():sv.unpauseAnimations();}});
  });}
  // ---- industries marquee: auto-scrolls, drag/swipe, arrows, keys ----
  var marq=document.getElementById('marq'),track=document.getElementById('marqTrack');
  if(marq&&track){
    track.innerHTML+=track.innerHTML; // duplicate for seamless loop
    var off=0,speed=reduce?0.25:0.5,hover=false,drag=false,lastX=0,vel=0,rem=0,half=0;
    function measure(){half=track.scrollWidth/2;}
    measure();window.addEventListener('resize',measure);
    function wrap(){if(half){off=((off%half)+half)%half;}}
    function tick(){
      if(!document.body.classList.contains('is-paused')){
        if(Math.abs(rem)>0.5){var st=rem*0.12;off+=st;rem-=st;}
        else if(!drag){off+=hover?0:speed+vel;vel*=0.94;}
      }
      wrap();track.style.transform='translate3d('+(-off)+'px,0,0)';requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    marq.addEventListener('mouseenter',function(){hover=true;});
    marq.addEventListener('mouseleave',function(){hover=false;});
    marq.addEventListener('pointerdown',function(e){drag=true;rem=0;lastX=e.clientX;vel=0;marq.classList.add('is-drag');marq.setPointerCapture(e.pointerId);});
    marq.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-lastX;lastX=e.clientX;off-=dx;vel=-dx*0.5;});
    function end(){drag=false;marq.classList.remove('is-drag');}
    marq.addEventListener('pointerup',end);marq.addEventListener('pointercancel',end);
    function nudge(dir){rem+=dir*320;}
    document.querySelectorAll('.marq__btn').forEach(function(b){b.addEventListener('click',function(){nudge(+b.getAttribute('data-dir'));});});
    marq.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){nudge(1);e.preventDefault();}if(e.key==='ArrowLeft'){nudge(-1);e.preventDefault();}});
  }

  // ---- watch illustrations (original SVG, set to 10:10 with a ticking seconds hand) ----
  var DIALS={
    black:{dial:'#121316',ring:'#2A2C31',ink:'#EDE7DC',accent:'#E2622E',strap:'#24262B'},
    cream:{dial:'#F2E7D2',ring:'#D9CBB1',ink:'#1B1C20',accent:'#B4491F',strap:'#6A3D25'},
    blue:{dial:'#1D3963',ring:'#294C7E',ink:'#EDE7DC',accent:'#F0A27F',strap:'#16181D'},
    green:{dial:'#1E4A38',ring:'#2B6049',ink:'#EDE7DC',accent:'#F0A27F',strap:'#3B2A20'},
    white:{dial:'#FBFAF7',ring:'#E4E1DA',ink:'#16181D',accent:'#E2622E',strap:'#B9BDC4',bracelet:true},
    silver:{dial:'#C7CBD1',ring:'#AEB3BB',ink:'#16181D',accent:'#E2622E',strap:'#1F2124'}
  };
  var wid=0;
  function mk(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
  function drawWatch(svg){
    var d=DIALS[svg.getAttribute('data-dial')]||DIALS.black,id='w'+(wid++);
    var defs=mk('defs',{},svg);
    var g=mk('linearGradient',{id:id+'s',x1:0,y1:0,x2:1,y2:1},defs);
    mk('stop',{offset:'0','stop-color':'#F4F5F7'},g);mk('stop',{offset:'.45','stop-color':'#A9AEB6'},g);mk('stop',{offset:'.7','stop-color':'#E6E8EB'},g);mk('stop',{offset:'1','stop-color':'#7D828B'},g);
    var r=mk('radialGradient',{id:id+'d',cx:.38,cy:.32,r:.8},defs);
    mk('stop',{offset:'0','stop-color':d.dial,'stop-opacity':.82},r);mk('stop',{offset:'1','stop-color':d.dial},r);
    // strap or bracelet
    if(d.bracelet){
      for(var i=0;i<6;i++){mk('rect',{x:72,y:-6+i*13,width:56,height:11,rx:3,fill:'url(#'+id+'s)'},svg);mk('rect',{x:72,y:194+i*13,width:56,height:11,rx:3,fill:'url(#'+id+'s)'},svg);}
    }else{
      mk('rect',{x:72,y:-10,width:56,height:90,rx:6,fill:d.strap},svg);mk('rect',{x:72,y:180,width:56,height:90,rx:6,fill:d.strap},svg);
      mk('path',{d:'M78 -10V76M122 -10V76M78 184V270M122 184V270',stroke:'rgba(255,255,255,.18)','stroke-width':1.2,'stroke-dasharray':'4 4',fill:'none'},svg);
    }
    // lugs, crown, case
    mk('path',{d:'M66 78L74 54H126L134 78ZM66 182L74 206H126L134 182Z',fill:'url(#'+id+'s)'},svg);
    mk('rect',{x:164,y:121,width:12,height:18,rx:3,fill:'url(#'+id+'s)'},svg);
    mk('circle',{cx:100,cy:130,r:68,fill:'url(#'+id+'s)'},svg);
    mk('circle',{cx:100,cy:130,r:60,fill:d.ring},svg);
    mk('circle',{cx:100,cy:130,r:55,fill:'url(#'+id+'d)'},svg);
    for(var k=0;k<60;k++){var a=k*6*Math.PI/180,big=k%5===0,r1=big?44:49,r2=52;
      mk('line',{x1:100+Math.sin(a)*r1,y1:130-Math.cos(a)*r1,x2:100+Math.sin(a)*r2,y2:130-Math.cos(a)*r2,stroke:d.ink,'stroke-width':big?(k===0?4:2.6):.8,'stroke-linecap':'round',opacity:big?1:.55},svg);}
    function hand(deg,len,w,col,cls){var gg=mk('g',{transform:'rotate('+deg+' 100 130)'},svg);if(cls)gg.setAttribute('class',cls);
      mk('line',{x1:100,y1:cls?146:136,x2:100,y2:130-len,stroke:col,'stroke-width':w,'stroke-linecap':'round'},gg);return gg;}
    hand(-55,28,5,d.ink);   // hour at about 10
    hand(60,40,3.6,d.ink);  // minute at about 2
    var sec=mk('g',{},svg);var inner=hand(0,46,1.4,d.accent,'second');sec.appendChild(inner);
    inner.style.animationDelay='-'+new Date().getSeconds()+'s';
    mk('circle',{cx:100,cy:130,r:3.6,fill:d.accent},svg);
    mk('path',{d:'M58 96A55 55 0 0 1 120 77',stroke:'rgba(255,255,255,.22)','stroke-width':6,fill:'none','stroke-linecap':'round'},svg);
  }
  document.querySelectorAll('svg.watch').forEach(drawWatch);


  // ---- chapter illustrations: a different picture for each case study ----
  var AK=0;
  function A(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
  function cog(cx,cy,r,teeth,d){var pts=[],n=teeth*4;for(var i=0;i<n;i++){var a=i/n*Math.PI*2,rr=(i%4===1||i%4===2)?r+d:r;pts.push((cx+Math.cos(a)*rr).toFixed(1)+','+(cy+Math.sin(a)*rr).toFixed(1));}return 'M'+pts.join('L')+'Z';}
  var ART={
    movement:function(s){ // a watch movement: gears turning together
      [[118,112,50,18,7,1,'g-slow'],[56,178,28,11,6,-1,'g-mid'],[186,182,24,10,6,-1,'g-mid'],[64,52,20,9,5,-1,'g-fast'],[184,58,16,8,5,1,'g-fast']].forEach(function(g){
        var grp=A('g',{'class':'spin '+g[6]+(g[5]<0?' rev':'')},s);
        A('path',{d:cog(g[0],g[1],g[2],g[3],g[4]),fill:'none',stroke:'currentColor','stroke-width':2.4,'stroke-linejoin':'round'},grp);
        A('circle',{cx:g[0],cy:g[1],r:g[2]*.55,fill:'none',stroke:'currentColor','stroke-width':1.4,opacity:.5},grp);
        for(var k=0;k<4;k++){var a=k*Math.PI/2;A('line',{x1:g[0],y1:g[1],x2:g[0]+Math.cos(a)*g[2]*.55,y2:g[1]+Math.sin(a)*g[2]*.55,stroke:'currentColor','stroke-width':1.4,opacity:.5},grp);}
        A('circle',{cx:g[0],cy:g[1],r:4.5,fill:'var(--acc)'},s);
      });
      A('path',{d:'M20 112 A100 100 0 0 1 60 30',fill:'none',stroke:'var(--acc)','stroke-width':3,'stroke-linecap':'round',opacity:.9},s);
    },
    ledger:function(s){ // commission: a statement with bars rising and a coin stack
      var p=A('g',{transform:'rotate(-6 110 120)'},s);
      A('rect',{x:34,y:26,width:142,height:188,rx:12,fill:'currentColor',opacity:.08},p);
      A('rect',{x:34,y:26,width:142,height:188,rx:12,fill:'none',stroke:'currentColor','stroke-width':2.2},p);
      A('rect',{x:52,y:44,width:62,height:9,rx:4.5,fill:'currentColor'},p);
      for(var i=0;i<5;i++){A('rect',{x:52,y:72+i*20,width:70,height:5,rx:2.5,fill:'currentColor',opacity:.45},p);A('rect',{x:136,y:72+i*20,width:24,height:5,rx:2.5,fill:'currentColor',opacity:.45},p);}
      A('line',{x1:52,y1:176,x2:160,y2:176,stroke:'currentColor','stroke-width':1.6},p);
      A('rect',{x:52,y:186,width:44,height:9,rx:4.5,fill:'var(--acc)'},p);A('rect',{x:124,y:186,width:36,height:9,rx:4.5,fill:'var(--acc)'},p);
      [34,52,70,96].forEach(function(h,i){var b=A('rect',{x:150+i*18,y:212-h,width:12,height:h,rx:3,fill:i===3?'var(--acc)':'currentColor',opacity:i===3?1:.75,'class':'bar'},s);b.style.animationDelay=(i*0.15)+'s';});
      for(var c=0;c<4;c++){A('ellipse',{cx:206,cy:206-c*9,rx:20,ry:7,fill:'var(--acc)',stroke:'currentColor','stroke-width':1.4},s);}
    },
    loupe:function(s){ // repairs: an open caseback under a loupe
      A('circle',{cx:98,cy:122,r:78,fill:'none',stroke:'currentColor','stroke-width':3},s);
      A('circle',{cx:98,cy:122,r:66,fill:'none',stroke:'currentColor','stroke-width':1.4,opacity:.5},s);
      for(var i=0;i<6;i++){var a=i/6*Math.PI*2;A('rect',{x:98+Math.cos(a)*72-4,y:122+Math.sin(a)*72-7,width:8,height:14,rx:2,fill:'currentColor',transform:'rotate('+(a*180/Math.PI+90)+' '+(98+Math.cos(a)*72)+' '+(122+Math.sin(a)*72)+')'},s);}
      var g=A('g',{'class':'spin g-slow'},s);A('path',{d:cog(84,112,26,12,5),fill:'none',stroke:'currentColor','stroke-width':2},g);
      var g2=A('g',{'class':'spin g-mid rev'},s);A('path',{d:cog(122,148,16,9,4),fill:'none',stroke:'currentColor','stroke-width':2},g2);
      A('circle',{cx:84,cy:112,r:4,fill:'var(--acc)'},s);A('circle',{cx:122,cy:148,r:3.5,fill:'var(--acc)'},s);
      var l=A('g',{'class':'loupe'},s);
      A('line',{x1:186,y1:166,x2:222,y2:206,stroke:'currentColor','stroke-width':12,'stroke-linecap':'round'},l);
      A('circle',{cx:160,cy:138,r:40,fill:'var(--glass)',stroke:'var(--acc)','stroke-width':9},l);
      A('path',{d:'M138 124 A26 26 0 0 1 156 108',fill:'none',stroke:'currentColor','stroke-width':3,'stroke-linecap':'round',opacity:.6},l);
    },
    routes:function(s){ // routing: one lead, three reps, one picked
      var ys=[48,122,196],src=[34,122];
      ys.forEach(function(y,i){var d='M'+src[0]+' '+src[1]+' C 110 '+src[1]+' 110 '+y+' 176 '+y;
        var p=A('path',{d:d,fill:'none',stroke:i===1?'var(--acc)':'currentColor','stroke-width':i===1?4:2.2,'stroke-dasharray':i===1?'':'5 7',opacity:i===1?1:.55,id:'rt'+AK+'_'+i},s);
        var hx=200;A('circle',{cx:hx,cy:y-9,r:10,fill:i===1?'var(--acc)':'none',stroke:i===1?'var(--acc)':'currentColor','stroke-width':2.4},s);
        A('path',{d:'M'+(hx-17)+' '+(y+20)+' Q '+hx+' '+(y-4)+' '+(hx+17)+' '+(y+20),fill:i===1?'var(--acc)':'none',stroke:i===1?'var(--acc)':'currentColor','stroke-width':2.4,'stroke-linecap':'round'},s);});
      A('circle',{cx:src[0],cy:src[1],r:14,fill:'currentColor'},s);A('circle',{cx:src[0],cy:src[1],r:24,fill:'none',stroke:'currentColor','stroke-width':1.6,'class':'ping'},s);
      var dot=A('circle',{r:6,fill:'var(--acc)'},s);var am=A('animateMotion',{dur:'2.4s',repeatCount:'indefinite'},dot);A('mpath',{href:'#rt'+AK+'_1'},am);
      AK++;
    },
    subdials:function(s){ // dashboards: a chronograph whose sub-dials are charts
      A('circle',{cx:120,cy:120,r:104,fill:'none',stroke:'currentColor','stroke-width':3},s);
      for(var k=0;k<12;k++){var a=k/12*Math.PI*2;A('line',{x1:120+Math.sin(a)*90,y1:120-Math.cos(a)*90,x2:120+Math.sin(a)*98,y2:120-Math.cos(a)*98,stroke:'currentColor','stroke-width':k%3?1.6:3.5,'stroke-linecap':'round'},s);}
      [[76,112],[164,112],[120,170]].forEach(function(c){A('circle',{cx:c[0],cy:c[1],r:30,fill:'currentColor',opacity:.08},s);A('circle',{cx:c[0],cy:c[1],r:30,fill:'none',stroke:'currentColor','stroke-width':1.8},s);});
      [10,18,13,24].forEach(function(h,i){var b=A('rect',{x:62+i*8,y:124-h,width:5,height:h,rx:1.5,fill:i===3?'var(--acc)':'currentColor','class':'bar'},s);b.style.animationDelay=(i*.12)+'s';});
      A('path',{d:'M164 112 L164 86 A26 26 0 1 1 141.5 125 Z',fill:'var(--acc)'},s);
      A('path',{d:'M164 112 L141.5 125 A26 26 0 0 1 164 86 Z',fill:'currentColor',opacity:.35},s);
      A('polyline',{points:'98,180 106,172 114,176 122,164 130,168 140,156',fill:'none',stroke:'var(--acc)','stroke-width':2.6,'stroke-linecap':'round','stroke-linejoin':'round'},s);
      A('line',{x1:120,y1:120,x2:120,y2:44,stroke:'currentColor','stroke-width':3,'stroke-linecap':'round','class':'sweep'},s);
      A('circle',{cx:120,cy:120,r:5,fill:'var(--acc)'},s);
    },
    agent:function(s){ // AI agent: reads a conversation and flags the promise that slipped
      A('path',{d:'M24 40 h120 a14 14 0 0 1 14 14 v44 a14 14 0 0 1 -14 14 h-86 l-20 18 v-18 h-14 a14 14 0 0 1 -14 -14 v-44 a14 14 0 0 1 14 -14 z',fill:'currentColor',opacity:.1},s);
      A('path',{d:'M24 40 h120 a14 14 0 0 1 14 14 v44 a14 14 0 0 1 -14 14 h-86 l-20 18 v-18 h-14 a14 14 0 0 1 -14 -14 v-44 a14 14 0 0 1 14 -14 z',fill:'none',stroke:'currentColor','stroke-width':2.4,'stroke-linejoin':'round'},s);
      [[28,60,92],[28,76,110],[28,92,64]].forEach(function(l,i){A('rect',{x:l[0],y:l[1],width:l[2],height:6,rx:3,fill:i===1?'var(--acc)':'currentColor',opacity:i===1?1:.55},s);});
      A('path',{d:'M96 128 h110 a14 14 0 0 1 14 14 v30 a14 14 0 0 1 -14 14 h-12 v18 l-20 -18 h-78 a14 14 0 0 1 -14 -14 v-30 a14 14 0 0 1 14 -14 z',fill:'none',stroke:'currentColor','stroke-width':2.4,'stroke-linejoin':'round','stroke-dasharray':'6 6',opacity:.7},s);
      A('text',{x:151,y:164,'text-anchor':'middle','font-size':13,'font-weight':700,fill:'currentColor',opacity:.7,'font-family':'Inter,sans-serif'},s).textContent='48 hrs · no reply';
      A('rect',{x:16,y:46,width:146,height:3,rx:1.5,fill:'var(--acc)',opacity:.85,'class':'scan'},s);
      var b=A('g',{'class':'badge'},s);A('circle',{cx:200,cy:52,r:22,fill:'var(--acc)'},b);
      A('rect',{x:197,y:38,width:6,height:18,rx:3,fill:'var(--badge-ink)'},b);A('circle',{cx:200,cy:63,r:3.5,fill:'var(--badge-ink)'},b);
      [[188,108,7],[208,96,4],[176,20,5]].forEach(function(p){var x=p[0],y=p[1],r=p[2];A('path',{d:'M'+x+' '+(y-r*2)+' Q '+x+' '+y+' '+(x+r*2)+' '+y+' Q '+x+' '+y+' '+x+' '+(y+r*2)+' Q '+x+' '+y+' '+(x-r*2)+' '+y+' Q '+x+' '+y+' '+x+' '+(y-r*2)+' Z',fill:'currentColor','class':'twinkle'},s);});
    },
    moonphase:function(s){ // complications: a moon-phase dial with a date window
      A('circle',{cx:120,cy:120,r:104,fill:'none',stroke:'currentColor','stroke-width':3},s);
      A('circle',{cx:120,cy:120,r:94,fill:'none',stroke:'currentColor','stroke-width':1.2,opacity:.45},s);
      var cp=A('clipPath',{id:'mp'+AK},A('defs',{},s));A('path',{d:'M66 168 A54 54 0 0 1 174 168 Z'},cp);
      var win=A('g',{'clip-path':'url(#mp'+AK+')'},s);
      A('rect',{x:60,y:110,width:120,height:60,fill:'currentColor',opacity:.14},win);
      var sky=A('g',{'class':'moon'},win);
      [[96,140],[144,140]].forEach(function(m){A('circle',{cx:m[0],cy:m[1],r:15,fill:'var(--acc)'},sky);});
      [[78,128],[120,122],[160,126],[110,150],[132,154]].forEach(function(t){A('circle',{cx:t[0],cy:t[1],r:1.8,fill:'currentColor'},sky);});
      A('path',{d:'M66 168 A54 54 0 0 1 174 168 Z',fill:'none',stroke:'currentColor','stroke-width':2.4},s);
      A('path',{d:'M58 168 Q 88 156 92 168 Q 120 152 148 168 Q 152 156 182 168',fill:'none',stroke:'currentColor','stroke-width':2.4},s);
      A('rect',{x:160,y:104,width:30,height:24,rx:4,fill:'none',stroke:'currentColor','stroke-width':2.2},s);
      A('text',{x:175,y:121,'text-anchor':'middle','font-size':14,'font-weight':800,fill:'var(--acc)','font-family':'Manrope,Inter,sans-serif'},s).textContent='31';
      var g=A('g',{'class':'spin g-fast'},s);A('path',{d:cog(120,64,18,9,4),fill:'none',stroke:'currentColor','stroke-width':2},g);A('circle',{cx:120,cy:64,r:3.5,fill:'var(--acc)'},s);
      A('line',{x1:120,y1:120,x2:84,y2:96,stroke:'currentColor','stroke-width':4,'stroke-linecap':'round'},s);
      A('line',{x1:120,y1:120,x2:168,y2:82,stroke:'currentColor','stroke-width':3,'stroke-linecap':'round'},s);
      A('circle',{cx:120,cy:120,r:5,fill:'var(--acc)'},s);AK++;
    }
  };
  document.querySelectorAll('svg.art').forEach(function(s){var f=ART[s.getAttribute('data-art')];if(f)f(s);});
  // ---- case study carousel: buttons, dots, drag, keys, gentle autoplay ----
  var cases=document.getElementById('cases');
  if(cases){
    var cards=cases.querySelectorAll('.case'),dotsBox=document.getElementById('casesDots'),btns=document.querySelectorAll('.cases__btn');
    var dots=[];cards.forEach(function(){var s=document.createElement('span');dotsBox.appendChild(s);dots.push(s);});
    function step(){return cards.length>1?cards[1].offsetLeft-cards[0].offsetLeft:cases.clientWidth;}
    function idx(){return Math.round(cases.scrollLeft/step());}
    function maxScroll(){return cases.scrollWidth-cases.clientWidth-2;}
    function sync(){var i=Math.min(idx(),cards.length-1);dots.forEach(function(s,j){s.classList.toggle('on',j===i);});
      btns[0].disabled=cases.scrollLeft<=2;btns[1].disabled=cases.scrollLeft>=maxScroll();}
    function go(dir){cases.scrollBy({left:dir*step(),behavior:'smooth'});}
    cases.addEventListener('scroll',function(){window.requestAnimationFrame(sync);},{passive:true});
    window.addEventListener('resize',sync);sync();
    var auto=true,hovered=false,visible=false;
    function stopAuto(){auto=false;}
    btns.forEach(function(b){b.addEventListener('click',function(){stopAuto();go(+b.getAttribute('data-dir'));});});
    cases.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){stopAuto();go(1);e.preventDefault();}if(e.key==='ArrowLeft'){stopAuto();go(-1);e.preventDefault();}});
    cases.addEventListener('touchstart',stopAuto,{passive:true});
    cases.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY))stopAuto();},{passive:true});
    cases.addEventListener('mouseenter',function(){hovered=true;});cases.addEventListener('mouseleave',function(){hovered=false;});
    // mouse drag (touch uses native swipe)
    var down=false,moved=0,startX=0,startL=0;
    cases.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;down=true;moved=0;startX=e.clientX;startL=cases.scrollLeft;stopAuto();});
    window.addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-startX;moved=Math.max(moved,Math.abs(dx));if(moved>4){cases.classList.add('is-drag');cases.scrollLeft=startL-dx;}});
    window.addEventListener('pointerup',function(){if(!down)return;down=false;if(cases.classList.contains('is-drag')){var target=Math.round(cases.scrollLeft/step())*step();cases.classList.remove('is-drag');cases.scrollTo({left:target,behavior:'smooth'});}});
    cases.addEventListener('click',function(e){if(moved>4){e.preventDefault();moved=0;}},true);
    if('IntersectionObserver' in window){new IntersectionObserver(function(en){visible=en[0].isIntersecting;},{threshold:.4}).observe(cases);}else visible=true;
    setInterval(function(){if(!auto||hovered||!visible||document.hidden)return;
      if(cases.scrollLeft>=maxScroll())cases.scrollTo({left:0,behavior:'smooth'});else go(1);},5500);
  }
  var yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();
})();
