(function(){
  var D = window.WR, T = D.teams, REG = D.reg;
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function f1(n){return Number(n).toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1})}
  function f2(n){return Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
  function ord(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
  function img(src,cls){return src?'<img class="'+cls+'" src="'+esc(src)+'" alt="" loading="lazy">':''}
  function deco(c1,c2){return '<i class="deco" style="width:120vmax;height:120vmax;left:-30vmax;top:-80vmax;background:radial-gradient(circle at 30% 70%,'+c1+' 0 18%,transparent 18.2%),radial-gradient(circle at 75% 85%,'+c2+' 0 9%,transparent 9.2%)"></i>'}

  // ---------- chart ----------
  function chart(svg, opt){
    var W=opt.w, H=opt.h, L=opt.l||28, R=opt.r||14, TOP=opt.t||16, B=opt.b||24, n=12;
    var fx=function(w){return L+(w-1)/(REG-1)*(W-L-R)}, fy=function(r){return TOP+(r-1)/(n-1)*(H-TOP-B)};
    var s='';
    for(var w=1;w<=REG;w++){ s+='<line class="gl" x1="'+fx(w)+'" y1="'+TOP+'" x2="'+fx(w)+'" y2="'+(H-B)+'"/>';
      if(opt.wk && (w===1||w%opt.wk===0||w===REG)) s+='<text x="'+fx(w)+'" y="'+(H-6)+'" text-anchor="middle">'+(opt.wkPrefix||'')+w+'</text>'; }
    if(opt.axis){ s+='<text x="'+(L-10)+'" y="'+(fy(1)+4)+'" text-anchor="end">1</text><text x="'+(L-10)+'" y="'+(fy(12)+4)+'" text-anchor="end">12</text>'; }
    var ids=D.order.slice().reverse();
    if(opt.me){ ids=ids.filter(function(i){return i!==opt.me}); ids.push(opt.me); }
    ids.forEach(function(id){
      var t=T[id], d=t.ranks.map(function(r,i){return (i?'L':'M')+fx(i+1).toFixed(1)+','+fy(r).toFixed(1)}).join(' ');
      if(opt.me){
        if(id===opt.me){
          s+='<path class="me" d="'+d+'" stroke="'+opt.meColor+'" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1"/>';
          var lr=t.ranks[REG-1]; s+='<circle class="dot" cx="'+fx(REG)+'" cy="'+fy(lr)+'" r="7" fill="'+opt.meColor+'" style="opacity:0"/>';
        } else s+='<path class="o" d="'+d+'"/>';
      } else {
        var lab=t.name.length>20?({"michael's Monstrous Team":"michael's",'Purdy Seconds to Mars':'Purdy Seconds'}[t.name]||t.name.slice(0,18)):t.name;
        s+='<g class="ln" data-id="'+id+'" tabindex="0"><path class="hit" d="'+d+'"/><path class="s" d="'+d+'" stroke="'+t.color+'"/>'+
           '<text x="'+(fx(REG)+8)+'" y="'+(fy(t.ranks[REG-1])+4)+'" fill="'+t.color+'">'+t.ranks[REG-1]+'. '+esc(lab)+'</text></g>';
      }
    });
    svg.innerHTML=s;
  }
  function animateMine(el){
    var p=el.querySelector('.me'), dot=el.querySelector('.dot'); if(!p) return;
    p.style.transition='none'; p.style.strokeDashoffset=1; if(dot){dot.style.transition='none';dot.style.opacity=0}
    requestAnimationFrame(function(){requestAnimationFrame(function(){
      p.style.transition='stroke-dashoffset 3.2s cubic-bezier(.4,0,.2,1) .4s'; p.style.strokeDashoffset=0;
      if(dot){dot.style.transition='opacity .4s 3.5s';dot.style.opacity=1}
    })});
  }

  // ---------- slides ----------
  function slidesFor(id){
    var t=T[id], P=t.players, top=P[0], sl=[];
    var first=t.name;
    // 1 intro
    sl.push({bg:'#1ed760',fg:'#000',dur:6000,h:
      deco('#cdf564','#169c46')+img(t.logo,'lg pop d1')+
      '<p class="k rise d2">'+esc(t.owner)+', your</p><h2 class="big rise d3" style="font-size:clamp(54px,16vw,80px)">2026 season is wrapped.</h2>'+
      '<p class="t rise d4">'+esc(first)+'</p>'});
    // 2 points
    var pq = t.pf_rank===1?'Most in the league.':t.pf_rank===12?'Fewest in the league. Hold that thought.':t.pf_rank<=3?'Top three in the league.':ord(t.pf_rank)+' in the league.';
    sl.push({bg:'#2d46b9',fg:'#cdf564',dur:7000,h:
      deco('#1e3264','#509bf5')+'<p class="k rise d1">This season you scored</p><p class="big rise d2"><span data-n="'+t.pf+'" data-d="1">0</span></p>'+
      '<p class="mid rise d2" style="font-size:34px">points</p><p class="t rise d3" style="color:#fff">'+esc(pq)+' That is '+f2(t.ppg)+' a week.</p>'});
    // 3 top player
    sl.push({bg:'#f037a5',fg:'#000',dur:7500,h:
      deco('#ff8ac8','#c41f7e')+'<p class="k rise d1">Your top player was</p>'+img(top.img,'face pop d2')+
      '<p class="mid rise d3">'+esc(top.name)+'</p><p class="t rise d4">'+f1(top.pts)+' points in '+top.starts+' starts. That is '+t.top_share+'% of every point you scored.</p>'});
    // 4 top 5
    var li=P.map(function(p,i){return '<li class="rise d'+Math.min(i+2,6)+'"><span class="n">'+(i+1)+'</span>'+img(p.img,'')+'<span><b>'+esc(p.name)+'</b><small>'+esc(p.position)+' &middot; '+p.starts+' starts</small></span><em>'+f1(p.pts)+'</em></li>'}).join('');
    sl.push({bg:'#121212',fg:'#fff',dur:8000,h:deco('#1ed760','#2d46b9').replace('120vmax;height:120vmax','90vmax;height:90vmax')+'<p class="k rise d1" style="color:#1ed760">Your top players</p><ol class="list">'+li+'</ol>'});
    // 5 peak + low
    var b=t.best,w=t.worst,bp=t.best_perf;
    sl.push({bg:'#ffc864',fg:'#000',dur:9000,h:deco('#ff9e4d','#fff')+
      '<p class="k rise d1">Your highs and lows</p><div class="split">'+
      '<div class="box rise d2"><p class="lbl">Best week</p><p class="v">'+f2(b.score)+'</p><p class="s">Week '+b.week+' against '+esc(b.opp)+'. '+(b.result==='W'?'Won by '+f2(b.margin)+'.':'Lost anyway, by '+f2(-b.margin)+'.')+'</p></div>'+
      '<div class="box rise d3"><p class="lbl">Worst week</p><p class="v">'+f2(w.score)+'</p><p class="s">Week '+w.week+' against '+esc(w.opp)+'. '+(w.result==='W'?'Somehow won.':'Lost by '+f2(-w.margin)+'.')+'</p></div>'+
      '<div class="box rise d4"><p class="lbl">Best single game</p><p class="v" style="font-size:34px">'+esc(bp.name)+'</p><p class="s">'+f1(bp.pts)+' points in week '+bp.week+'.</p></div></div>'});
    // 6 luck
    var lk=t.luck, verdict;
    if(String(id)===String(D.luck_max)) verdict='The luckiest team in the league. Nobody won more games their scoring did not earn.';
    else if(String(id)===String(D.luck_min)) verdict='The unluckiest team in the league. The schedule had it out for you.';
    else if(lk>=1) verdict='The schedule did you some favors.';
    else if(lk<=-1) verdict='The schedule owes you a game or two.';
    else verdict='Your record was about what your scoring earned.';
    sl.push({bg:'#509bf5',fg:'#000',dur:9000,h:deco('#9bf0e1','#8fc1ff')+
      '<p class="k rise d1">If you had played the whole league every week, you would have gone</p><p class="big rise d2">'+t.allplay[0]+'-'+t.allplay[1]+'</p>'+
      '<p class="k rise d3" style="margin-top:22px">Your actual record</p><p class="big rise d3">'+t.wins+'-'+t.losses+'</p>'+
      '<p class="q rise d4">'+esc(verdict)+' Expected wins: '+t.exp_wins.toFixed(1)+'.</p>'});
    // 7 close calls
    var cl=t.closest_loss, bw=t.biggest_win, boxes='';
    if(cl) boxes+='<div class="box rise d2"><p class="lbl">Most painful loss</p><p class="v">'+f2(-cl.margin)+'</p><p class="s">Week '+cl.week+', '+f2(cl.score)+' to '+f2(cl.against)+' against '+esc(cl.opp)+'.</p></div>';
    if(bw) boxes+='<div class="box rise d3"><p class="lbl">Biggest win</p><p class="v">'+f2(bw.margin)+'</p><p class="s">Week '+bw.week+', '+f2(bw.score)+' to '+f2(bw.against)+' over '+esc(bw.opp)+'.</p></div>';
    boxes+='<div class="box rise d4"><p class="lbl">Longest streaks</p><p class="v" style="font-size:34px">W'+t.win_streak+' &middot; L'+t.loss_streak+'</p></div>';
    sl.push({bg:'#ff4632',fg:'#000',dur:9000,h:deco('#ff8a73','#ffc864')+'<p class="k rise d1">The close ones and the blowouts</p><div class="split">'+boxes+'</div>'});
    // 8 bench
    var bq = t.bench_rank===1?'The most in the league.':t.bench_rank===12?'The fewest in the league. Either great lineup calls or no bench.':ord(t.bench_rank)+' most in the league.';
    sl.push({bg:'#cdf564',fg:'#000',dur:7000,h:deco('#1ed760','#e9ff9a')+
      '<p class="k rise d1">Points you left on your bench</p><p class="big rise d2"><span data-n="'+t.bench+'" data-d="1">0</span></p>'+
      '<p class="t rise d3">'+esc(bq)+'</p><p class="t rise d4">Your worst week for it: '+f1(t.bench_best_week)+' points sitting there.</p>'});
    // 9 quirks
    var q=t.qbs, qtxt = q.length>3 ? q.length+' different starting quarterbacks' : (q.length===1?'one quarterback all season':q.length+' starting quarterbacks');
    var zs=t.zeros, ztxt = zs.length? zs.length+' times you started someone who scored zero or less' : 'Not once did you start someone who scored zero';
    var zsub = zs.length? 'Including '+esc(zs[zs.length-1].name)+' ('+f1(zs[zs.length-1].pts)+') in week '+zs[zs.length-1].week+'.' : 'The only team in the league.';
    var qsub = q.length>3 ? esc(q.join(', ')) : esc(q.join(' and '));
    var tw='Top score of the week: '+t.top_weeks+'. Lowest score of the week: '+t.low_weeks+'.';
    sl.push({bg:'#8d67ab',fg:'#fff',dur:9500,h:deco('#f037a5','#6b4c8a')+'<p class="k rise d1">A few other things</p><div class="rows">'+
      '<div class="row rise d2"><span class="v">'+q.length+'</span><p>'+esc(qtxt)+'<small>'+qsub+'</small></p></div>'+
      '<div class="row rise d3"><span class="v">'+zs.length+'</span><p>'+esc(ztxt)+'<small>'+zsub+'</small></p></div>'+
      '<div class="row rise d4"><span class="v">'+t.top_weeks+'</span><p>weeks with the league\'s top score<small>'+esc(tw)+'</small></p></div></div>'});
    // 10 chart
    sl.push({bg:'#121212',fg:'#fff',dur:11000,chart:true,h:
      '<p class="k rise d1">Your season, week by week</p><p class="t rise d1" style="margin:0 0 4px;color:#b3b3b3;font-size:15px">Power ranking after every week. That is you in color.</p>'+
      '<svg class="mini" viewBox="0 0 360 300" aria-label="Your power ranking by week"></svg>'+
      '<div class="trio rise d5"><div><b>'+t.weeks_at_1+'</b><small>weeks at No. 1</small></div><div><b>'+t.best_rank+'</b><small>highest rank</small></div><div><b>'+t.ranks[REG-1]+'</b><small>final rank</small></div></div>'});
    // 11 persona
    sl.push({bg:t.color==='#ffffff'?'#e8115b':t.color,fg:'#000',dur:10000,h:deco('rgba(255,255,255,.35)','rgba(0,0,0,.12)')+
      '<p class="k rise d1">Your fantasy personality</p><p class="big persona rise d2">'+esc(t.persona[0])+'</p><p class="q rise d3">'+esc(t.persona[1])+'</p>'});
    // 12 playoffs
    sl.push({bg:'#1e3264',fg:'#fff',dur:7000,h:deco('#2d46b9','#509bf5')+
      '<p class="k rise d1" style="color:#9bf0e1">And now</p><p class="mid rise d2">'+esc(t.playoff)+'</p>'});
    // 13 summary
    var tops=P.slice(0,5).map(function(p){return '<li>'+esc(p.name)+'</li>'}).join('');
    sl.push({bg:t.color==='#ffffff'?'#1ed760':t.color,fg:'#000',dur:0,summary:true,h:
      '<div class="card rise d1" style="--c:'+t.color+'"><div class="top">'+img(t.logo,'')+'<span><b>'+esc(t.name)+'</b><small>'+esc(t.owner)+'</small></span></div>'+
      '<div class="cols"><div><p class="lbl">Top players</p><ol>'+tops+'</ol></div><div><p class="lbl">Record</p><p class="v">'+t.wins+'-'+t.losses+'</p>'+
      '<p class="lbl" style="margin-top:10px">Points</p><p class="v">'+f1(t.pf)+'</p><p class="lbl" style="margin-top:10px">Best week</p><p class="v">'+f2(t.best.score)+'</p></div></div>'+
      '<p class="lbl" style="margin-top:12px">Personality</p><p class="v">'+esc(t.persona[0])+'</p><p class="brand">CCL Wrapped 2026</p></div>'+
      '<div class="acts rise d2"><button type="button" data-act="again">Watch again</button><button type="button" class="alt" data-act="pick">Pick another team</button><button type="button" class="alt" data-act="league">League wrapped</button></div>'});
    return sl;
  }

  // ---------- story engine ----------
  var story=document.getElementById('story'), box=document.getElementById('slides'), bars=document.getElementById('bars');
  var cur=null, idx=0, els=[], defs=[], elapsed=0, paused=false, last=0, raf=0;
  function countUp(el){
    el.querySelectorAll('[data-n]').forEach(function(n){
      var to=+n.getAttribute('data-n'), dd=+n.getAttribute('data-d')||0, t0=null;
      n.textContent='0';
      function step(ts){ if(!t0)t0=ts+600; var p=Math.max(0,Math.min(1,(ts-t0)/1500)), v=to*(1-Math.pow(1-p,3));
        n.textContent=v.toLocaleString('en-US',{minimumFractionDigits:dd,maximumFractionDigits:dd}); if(p<1)requestAnimationFrame(step) }
      requestAnimationFrame(step);
    });
  }
  function show(i){
    idx=Math.max(0,Math.min(defs.length-1,i)); elapsed=0;
    els.forEach(function(el,j){ el.classList.toggle('on',j===idx) });
    var el=els[idx]; void el.offsetWidth;
    bars.querySelectorAll('b').forEach(function(b,j){ b.style.width=j<idx?'100%':'0' });
    countUp(el); if(defs[idx].chart) animateMine(el);
    var dk=defs[idx].fg==='#000'||defs[idx].fg==='#cdf564';
    story.querySelectorAll('.x,.snd').forEach(function(b){b.style.color=defs[idx].fg==='#000'?'#000':'#fff';b.style.background=defs[idx].fg==='#000'?'rgba(255,255,255,.3)':'rgba(0,0,0,.25)'});
  }
  function tick(ts){
    var dt=last?ts-last:0; last=ts;
    if(cur && !paused && defs[idx] && defs[idx].dur){
      elapsed+=dt; var p=Math.min(1,elapsed/defs[idx].dur);
      var b=bars.children[idx]; if(b) b.firstChild.style.width=(p*100)+'%';
      if(p>=1){ if(idx<defs.length-1) show(idx+1) }
    }
    raf=requestAnimationFrame(tick);
  }
  function open(id, push){
    if(!T[id]) return; cur=id; defs=slidesFor(id); box.innerHTML=''; bars.innerHTML='';
    els=defs.map(function(d,j){
      var s=document.createElement('div'); s.className='slide'; s.style.background=d.bg; s.style.color=d.fg; s.innerHTML=d.h;
      if(d.chart){ chart(s.querySelector('svg'),{w:360,h:300,l:24,r:16,t:14,b:26,me:id,meColor:T[id].color==='#ffffff'?'#1ed760':T[id].color,wk:3,wkPrefix:'W',axis:true}) }
      box.appendChild(s); var bi=document.createElement('i'); bi.appendChild(document.createElement('b')); bars.appendChild(bi); return s;
    });
    story.hidden=false; document.body.classList.add('lock'); paused=false; setPause();
    if(push!==false) try{history.replaceState(null,'','#'+id)}catch(_){}
    show(0); last=0; cancelAnimationFrame(raf); raf=requestAnimationFrame(tick);
    try{document.getElementById('next').focus({preventScroll:true})}catch(_){}
  }
  function close(){ story.hidden=true; document.body.classList.remove('lock'); cur=null; cancelAnimationFrame(raf); try{history.replaceState(null,'',location.pathname)}catch(_){} }
  function setPause(){ var b=document.getElementById('pause'); b.textContent=paused?'\u25B6':'II'; b.setAttribute('aria-label',paused?'Play':'Pause') }
  document.querySelectorAll('.pk').forEach(function(b){ b.addEventListener('click',function(){ open(b.getAttribute('data-t')) }) });
  document.getElementById('close').addEventListener('click',close);
  document.getElementById('pause').addEventListener('click',function(){ paused=!paused; setPause() });
  ['prev','next'].forEach(function(k){
    var b=document.getElementById(k), held=false, tm=0;
    b.addEventListener('pointerdown',function(){ held=false; tm=setTimeout(function(){held=true;paused=true;setPause()},220) });
    b.addEventListener('pointerup',function(){ clearTimeout(tm); if(held){ paused=false; setPause(); return } show(idx+(k==='next'?1:-1)) });
    b.addEventListener('pointerleave',function(){ clearTimeout(tm); if(held){paused=false;setPause();held=false} });
    b.addEventListener('contextmenu',function(e){e.preventDefault()});
    b.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){e.preventDefault(); show(idx+(k==='next'?1:-1))} });
  });
  box.addEventListener('click',function(e){
    var a=e.target.closest('[data-act]'); if(!a) return;
    var act=a.getAttribute('data-act');
    if(act==='again') show(0);
    else if(act==='pick'){ close(); document.querySelector('.picker').scrollIntoView({behavior:'smooth',block:'center'}) }
    else { close(); document.querySelector('.league').scrollIntoView({behavior:'smooth'}) }
  });
  document.addEventListener('keydown',function(e){
    if(!cur) return;
    if(e.key==='ArrowRight'){show(idx+1)} else if(e.key==='ArrowLeft'){show(idx-1)} else if(e.key==='Escape'){close()}
  });
  // summary slide buttons must sit above the tap zones
  var st=document.createElement('style'); st.textContent='.slide.on .acts{pointer-events:auto}'; document.head.appendChild(st);

  // ---------- big chart ----------
  var big=document.getElementById('bigchart');
  chart(big,{w:780,h:460,l:34,r:176,t:16,b:30,wk:1,wkPrefix:'',axis:true});
  var chips=document.getElementById('chips'), focus=null;
  D.order.forEach(function(id){ var t=T[id], b=document.createElement('button'); b.type='button'; b.style.setProperty('--c',t.color); b.setAttribute('data-id',id);
    b.innerHTML='<i></i>'+esc(t.name); chips.appendChild(b); b.addEventListener('click',function(){ setFocus(focus===id?null:id) }) });
  function setFocus(id){ focus=id; big.classList.toggle('focus',!!id);
    big.querySelectorAll('.ln').forEach(function(g){ g.classList.toggle('on',g.getAttribute('data-id')===id) });
    chips.querySelectorAll('button').forEach(function(b){ b.classList.toggle('on',b.getAttribute('data-id')===id) }) }
  big.querySelectorAll('.ln').forEach(function(g){ g.addEventListener('click',function(){ var id=g.getAttribute('data-id'); setFocus(focus===id?null:id) });
    g.addEventListener('keydown',function(e){ if(e.key==='Enter'){ var id=g.getAttribute('data-id'); setFocus(focus===id?null:id) } }) });

  // draw the season in when the chart scrolls into view
  big.classList.add('pre');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ big.classList.remove('pre'); big.classList.add('draw'); io.disconnect() } },{threshold:.3});
    io.observe(big);
  } else big.classList.remove('pre');

  var h=(location.hash||'').replace('#','');
  if(T[h]) open(h,false);
})();
