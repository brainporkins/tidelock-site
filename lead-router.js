// Lead Router product page: the working board, the price switch and the calculator.
(function(){
  var $=function(s){return document.querySelector(s);};

  // ---- the board: same rules as the product's standard setting. Away reps are skipped, and the next lead goes to whoever has the fewest. ----
  var box=$('#lanes');
  if(box){
    var SPAN=46,names=['Maya Ellison','Owen Park','Priya Nair','Luis Romero','Theo Grant'],things=['a trail bike','a rooftop tent','hiking boots','a touring pack','ski bindings','a camp stove','a down jacket'];
    var now=0,nextAt=1.6,queue=[],run=[],paused=false,log=$('#log'),seed=5;
    function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
    var reps=names.map(function(n,i){
      var d=document.createElement('div');d.className='lane';
      d.innerHTML='<div class="lane__who"><b>'+n+'</b><span class="is-on">Available</span></div><canvas aria-hidden="true"></canvas><div class="lane__n" aria-label="Leads this month"></div><button class="sw" type="button" role="switch" aria-checked="true" aria-label="'+n+' is available"><i></i><em style="font-style:normal">Available</em></button>';
      box.appendChild(d);
      var r={name:n,up:true,n:0,ticks:[],away:[],el:d,cv:d.querySelector('canvas'),num:d.querySelector('.lane__n'),say:d.querySelector('.lane__who span'),sw:d.querySelector('.sw')};
      r.sw.onclick=function(){setUp(r,!r.up);if(r.up)release();else tell('<b>'+r.name+' is away.</b><span>New leads skip them until they’re back.</span>');draw();};
      return r;
    });
    function setUp(r,up){r.up=up;r.sw.setAttribute('aria-checked',String(up));r.sw.querySelector('em').textContent=up?'Available':'Away';r.say.textContent=up?'Available':'Away in HubSpot';r.say.className=up?'is-on':'';
      if(up){var l=r.away[r.away.length-1];if(l)l[1]=now;}else r.away.push([now,null]);}
    function tell(h,held){log.innerHTML=h;log.classList.toggle('is-held',!!held);}
    function pick(){
      var up=reps.filter(function(r){return r.up;});if(!up.length)return null;
      var a=run[run.length-1],two=a&&run[run.length-2]===a&&up.length>1,pool=up.filter(function(r){return !(two&&r===a);});
      var best=pool.reduce(function(b,r){return r.n<b.n?r:b;});
      return {r:best,why:two&&a.n<best.n?'Next fewest leads this month ('+a.name+' received the previous 2)':'Fewest leads this month among available reps'};
    }
    function give(name,quiet){var p=pick();if(!p)return false;p.r.n++;p.r.ticks.push(now);run.push(p.r);if(run.length>2)run.shift();p.r.num.textContent=p.r.n;if(!quiet)tell('<b>'+name+' went to '+p.r.name+'.</b><span>'+p.why+'</span>');return true;}
    function lead(quiet){var name=(rnd()<.35?'Cart: ':'Inquiry: ')+things[Math.floor(rnd()*things.length)];if(!give(name,quiet)){queue.push(name);held();}}
    function held(){tell('<b>'+queue.length+(queue.length===1?' lead':' leads')+' queued.</b><span>No reps are available. '+(queue.length===1?'It goes':'They go')+' out when someone is back.</span>',true);}
    // Queued leads go out one at a time, like the product's hourly release, so the first rep back doesn't get them all.
    function release(){var who=reps.filter(function(r){return r.up;});if(!who.length)return;if(!queue.length){tell('<b>Back in rotation.</b><span>They’re counted again from the next lead.</span>');return;}drain();nextAt=now+1.1;}
    function drain(){var q=queue.shift(),p=pick();give(q,true);tell('<b>'+q+' released to '+p.r.name+'.</b><span>'+(queue.length?queue.length+' still queued. They go out at a steady pace.':'The queue is empty.')+'</span>');}
    function draw(){
      reps.forEach(function(r){
        var c=r.cv,w=c.clientWidth,h=c.clientHeight,d=Math.min(window.devicePixelRatio||1,2);if(!w)return;
        if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);}
        var g=c.getContext('2d'),x=function(t){return w-(now-t)/SPAN*w;};g.setTransform(d,0,0,d,0,0);
        g.fillStyle='#bcd2ff';g.fillRect(0,0,w,h);g.fillStyle='#e6eaf1';
        r.away.forEach(function(a){var l=Math.max(0,x(a[0])),e=a[1]===null?w:x(a[1]);if(e>0)g.fillRect(l,0,e-l,h);});
        r.ticks=r.ticks.filter(function(t){return now-t<SPAN;});
        r.ticks.forEach(function(t){var fresh=Math.max(0,1-(now-t)/.9);g.fillStyle='#1746c7';g.fillRect(x(t)-2-fresh*3,4-fresh*4,3+fresh*4,h-8+fresh*8);});
      });
    }
    // Some history, so it doesn't start empty: Priya took a break and Theo started late.
    reps[2].away.push([-30,-19]);reps[4].away.push([-46,-34]);
    reps.forEach(function(r,i){r.n=[17,18,17,18,17][i];});
    for(var t=-SPAN+1;t<0;t+=.8+rnd()*1.1){now=t;reps[2].up=!(t>-30&&t<-19);reps[4].up=t>-34;lead(true);}
    now=0;reps.forEach(function(r){r.up=true;r.num.textContent=r.n;});
    tell('<b>Turn someone off, or send a lead.</b><span>The board follows the same rules as the product.</span>');
    $('#send').onclick=function(){if(paused)now+=1.2;if(queue.length&&reps.some(function(r){return r.up;}))drain();else lead();nextAt=now+2.6;draw();};
    var pb=$('#pause');function label(){pb.textContent=paused?'Play':'Pause';}label();pb.onclick=function(){paused=!paused;label();};
    var seen=true,last=null;if('IntersectionObserver' in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting;}).observe(box);
    (function loop(ts){requestAnimationFrame(loop);if(!ts)return;var dt=last===null?0:Math.min(.1,(ts-last)/1000);last=ts;if(paused||!seen)return;now+=dt;if(now>=nextAt){if(queue.length&&reps.some(function(r){return r.up;})){drain();nextAt=now+1.1;}else{lead();nextAt=now+2+rnd()*1.6;}}draw();})();
    window.addEventListener('resize',draw);draw();
  }

  // ---- prices ----
  var PLANS=[[5,79],[15,149],[40,299]],yearly=false,cards=document.querySelectorAll('.plan'),money=function(n){return '$'+Math.round(n).toLocaleString('en-US');};
  if(cards.length){
    var bills=document.querySelectorAll('.bill button'),reps2=$('#reps'),each=$('#each');
    function prices(){
      cards.forEach(function(c,i){var p=PLANS[i][1];c.querySelector('.plan__p').innerHTML=money(yearly?p*10:p)+'<small>'+(yearly?'a year':'a month')+'</small>';});
      var n=+reps2.value,rate=Math.max(0,+each.value||0),i=PLANS.findIndex(function(p){return n<=p[0];}),ours=PLANS[i][1]*(yearly?10:12),theirs=n*rate*12,diff=theirs-ours;
      $('#repsOut').textContent=n;cards.forEach(function(c,j){c.classList.toggle('is-yours',j===i);});
      $('#calcOut').textContent=diff>0?'You’d save '+money(diff)+' a year.':diff<0?'Per-rep pricing is '+money(-diff)+' a year cheaper for you.':'It comes out the same.';
      $('#calcWhy').textContent='At '+money(rate)+' a rep, '+n+(n===1?' rep costs ':' reps cost ')+money(theirs)+' a year. Lead Router costs '+money(ours)+(yearly?' billed yearly.':' billed monthly.');
    }
    bills.forEach(function(b){b.onclick=function(){yearly=b.getAttribute('data-bill')==='year';bills.forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});prices();};});
    reps2.oninput=prices;each.oninput=prices;prices();
  }

  // ---- contact form: goes to the "Lead Router demo request" form in HubSpot ----
  var form=$('#askForm');
  if(form)form.addEventListener('submit',function(e){
    e.preventDefault();
    var v=function(n){return form.elements[n].value.trim();},err=$('#askErr'),btn=form.querySelector('button');
    var bad=[['firstname','Add your first name.'],['email','Add a valid work email.'],['company','Add your company name.']].filter(function(f){var el=form.elements[f[0]],no=!v(f[0])||!el.checkValidity();el.setAttribute('aria-invalid',String(no));return no;});
    if(bad.length){err.textContent=bad[0][1];err.hidden=false;form.elements[bad[0][0]].focus();return;}
    err.hidden=true;btn.disabled=true;btn.textContent='Sending…';
    var msg=['Reps taking leads: '+(v('reps')||'not given'),'White-glove setup ($500): '+(form.elements.setup.checked?'interested':'not ticked'),'Routing today: '+(v('note')||'not given')].join('\n');
    var fields=['firstname','lastname','email','company'].map(function(n){return {objectTypeId:'0-1',name:n,value:v(n)};}).filter(function(f){return f.value;});
    fields.push({objectTypeId:'0-1',name:'message',value:msg});
    fetch('https://api-na2.hsforms.com/submissions/v3/integration/submit/242387678/810c57b7-e256-4fa7-bed9-f46a5c51c8e5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:fields,context:{pageUri:location.href,pageName:document.title}})})
      .then(function(r){if(!r.ok)throw 0;form.hidden=true;var d=$('#askDone');d.hidden=false;d.focus();})
      .catch(function(){btn.disabled=false;btn.textContent='Send';err.textContent='That didn’t send. Try again, or email info@voxvolta.com.';err.hidden=false;});
  });
})();
