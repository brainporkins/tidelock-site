(function(){
  var NS='http://www.w3.org/2000/svg';
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
  // seeded random so the art looks the same every visit
  var seed=7;function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646;}

  // ---- hero art: customer dots firing arcs into a target ----
  var hero=document.getElementById('heroArt');
  function drawHero(){
    if(!hero)return; while(hero.firstChild)hero.removeChild(hero.firstChild); seed=7;
    var mobile=window.innerWidth<900;
    var W=mobile?800:1440,H=mobile?1500:860; hero.setAttribute('viewBox','0 0 '+W+' '+H);
    var tx=mobile?620:1160, ty=mobile?360:330;
    var dx0=mobile?30:40, dxr=mobile?200:300, dy0=mobile?160:120, dyr=mobile?560:640;
    var defs=el('defs',{},hero);
    var f=el('filter',{id:'grain'},defs);
    el('feTurbulence',{type:'fractalNoise',baseFrequency:'0.9',numOctaves:'2',stitchTiles:'stitch'},f);
    el('feColorMatrix',{type:'saturate',values:'0'},f);
    el('rect',{width:'100%',height:'100%',filter:'url(#grain)',opacity:'0.07'},hero);
    var g=el('g',{},hero);
    for(var i=0;i<110;i++){el('circle',{cx:(dx0+rnd()*dxr).toFixed(0),cy:(dy0+rnd()*dyr).toFixed(0),r:[2,2,3,3,4][Math.floor(rnd()*5)],fill:'#FAF7F2',opacity:(0.2+rnd()*0.6).toFixed(2)},g);}
    for(var j=0;j<11;j++){
      var sx=(mobile?70:120)+rnd()*(mobile?150:200), sy=(mobile?220:180)+rnd()*(mobile?480:560), cy=Math.min(sy,ty)-(90+rnd()*280);
      var d='M'+sx.toFixed(0)+' '+sy.toFixed(0)+' Q '+((sx+tx)/2).toFixed(0)+' '+cy.toFixed(0)+' '+tx+' '+ty;
      var main=j%3===0;
      var p=el('path',{d:d,'class':'arc '+(main?'arc--main':'arc--soft')},g);
      p.style.animationDuration=(3+j*0.45).toFixed(1)+'s';
      if(true){
        // hide the flowing dashed arc until its draw-on finishes
        p.style.opacity=0; p.style.transition='opacity .8s ease';
        (function(p,j){setTimeout(function(){p.style.opacity='';},1700+150*j);})(p,j);
        // draw-on intro using a solid overlay stroke
        var len=p.getTotalLength?p.getTotalLength():1200;
        var o=el('path',{d:d,fill:'none',stroke:main?'#E2622E':'#F0A27F','stroke-width':main?2.6:1.5,opacity:main?0.9:0.4,'class':'arc-draw'},g);
        o.style.setProperty('--len',len);
        o.style.animationDelay=(0.15*j)+'s';
        (function(o,j){setTimeout(function(){o.style.transition='opacity 1s';o.style.opacity=0;},1900+150*j);})(o,j);
      }
    }
    [[150,1,0.14],[110,1.5,0.26],[72,2,0.5],[34,3,0.9]].forEach(function(r){el('circle',{cx:tx,cy:ty,r:r[0],fill:'none',stroke:'#E2622E','stroke-width':r[1],opacity:r[2]},g);});
    el('circle',{cx:tx,cy:ty,r:11,fill:'#E2622E'},g);
    el('circle',{cx:tx,cy:ty,r:72,fill:'none',stroke:'#E2622E','stroke-width':2,'class':'pulse'},g);
    // gentle parallax toward the mouse
    if(!reduce && !mobile){
      window.addEventListener('mousemove',function(e){
        var x=(e.clientX/window.innerWidth-0.5)*14, y=(e.clientY/window.innerHeight-0.5)*10;
        g.style.transform='translate('+x+'px,'+y+'px)'; g.style.transition='transform .6s ease-out';
      });
    }
  }
  drawHero();
  var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(drawHero,250);});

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
  // Fill these in to send quiz emails to HubSpot (Marketing > Forms; portal ID is in Settings > Account).
  // The form needs fields: email, quiz_score, quiz_result, tidelock_variant (create the last three as contact properties).
  var HUBSPOT_PORTAL_ID='', HUBSPOT_FORM_ID='';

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
  window.tidelockVariant=variant;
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
      fetch('https://api.hsforms.com/submissions/v3/integration/submit/'+HUBSPOT_PORTAL_ID+'/'+HUBSPOT_FORM_ID,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({fields:[{name:'email',value:email},{name:'quiz_score',value:quiz.dataset.score},{name:'quiz_result',value:quiz.dataset.tier},{name:'tidelock_variant',value:variant}],context:{pageUri:location.href,pageName:document.title}})})
      .then(function(){byId('quizThanks').hidden=false;hsTrack('diag_email',{variant:variant});}).catch(function(){byId('quizThanks').hidden=false;byId('quizThanks').textContent='Something went wrong. Email hello@tidelockagency.com instead.';});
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
