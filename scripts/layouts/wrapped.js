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
           (opt.nolabel?'':'<text x="'+(fx(REG)+8)+'" y="'+(fy(t.ranks[REG-1])+4)+'" fill="'+t.color+'">'+t.ranks[REG-1]+'. '+esc(lab)+'</text>')+'</g>';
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
      '<p class="k rise d2">'+esc(t.owner)+', your</p><h2 class="big rise d3" style="font-size:16cqw">2026 season is wrapped.</h2>'+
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
    // song
    var sg=t.song, q=encodeURIComponent(sg[0]+' '+sg[1]);
    sl.push({bg:'#121212',fg:'#fff',dur:9000,h:deco('#1ed760','#2d46b9').replace('120vmax;height:120vmax','90vmax;height:90vmax')+
      '<p class="k rise d1" style="color:#1ed760">Your season\'s anthem</p>'+
      '<div class="np pop d2"><div class="art" style="--c:'+(t.color==='#ffffff'?'#e8115b':t.color)+'"><span>'+esc(sg[0])+'</span></div>'+
      '<div class="np-t"><b>'+esc(sg[0])+'</b><small>'+esc(sg[1])+'</small></div><div class="np-bar"><i></i></div></div>'+
      '<p class="q rise d3">'+esc(sg[2])+'</p>'+
      '<a class="listen rise d4" href="https://open.spotify.com/search/'+q+'" target="_blank" rel="noopener">Listen on Spotify</a>'});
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
      '<div class="acts rise d2"><button type="button" data-act="again">Watch again</button><button type="button" class="alt" data-act="pick">Pick another team</button><button type="button" class="alt" data-act="league">League Wrapped</button></div>'});
    return sl;
  }

  // ---------- league deck ----------
  var LG=D.league;
  function nm(id){return T[id].name}
  function leagueSlides(){
    var sl=[], top=LG.top10[0];
    sl.push({bg:'#1ed760',fg:'#000',dur:6000,h:deco('#cdf564','#169c46')+'<p class="k rise d1">Chach Champions League</p><h2 class="big rise d2" style="font-size:17cqw">The 2026 season, wrapped.</h2><p class="t rise d3">12 teams. '+REG+' weeks. '+LG.games+' games.</p>'});
    sl.push({bg:'#2d46b9',fg:'#cdf564',dur:7000,h:deco('#1e3264','#509bf5')+'<p class="k rise d1">Together, this league scored</p><p class="big rise d2"><span data-n="'+LG.pf+'" data-d="1">0</span></p><p class="mid rise d2" style="font-size:34px">points</p><p class="t rise d3" style="color:#fff">And left another '+f1(LG.bench)+' on benches.</p>'});
    sl.push({bg:'#f037a5',fg:'#000',dur:7500,h:deco('#ff8ac8','#c41f7e')+'<p class="k rise d1">The player of the year</p>'+img(top.img,'face pop d2')+'<p class="mid rise d3">'+esc(top.name)+'</p><p class="t rise d4">'+f1(top.pts)+' points for '+esc(nm(top.team))+'. Next best: '+esc(LG.top10[1].name)+', '+f1(LG.top10[1].pts)+'.</p>'});
    var li=LG.top10.slice(0,5).map(function(p,i){return '<li class="rise d'+Math.min(i+2,6)+'"><span class="n">'+(i+1)+'</span>'+img(p.img,'')+'<span><b>'+esc(p.name)+'</b><small>'+esc(nm(p.team))+'</small></span><em>'+f1(p.pts)+'</em></li>'}).join('');
    sl.push({bg:'#121212',fg:'#fff',dur:8000,h:'<p class="k rise d1" style="color:#1ed760">The league\'s top players</p><ol class="list">'+li+'</ol>'});
    sl.push({bg:'#ffc864',fg:'#000',dur:8000,h:deco('#ff9e4d','#fff')+'<p class="k rise d1">The best and worst nights</p><div class="split">'+
      '<div class="box rise d2"><p class="lbl">Highest score</p><p class="v">'+f2(LG.hi.score)+'</p><p class="s">'+esc(nm(LG.hi.team))+', week '+LG.hi.week+'.</p></div>'+
      '<div class="box rise d3"><p class="lbl">Lowest score</p><p class="v">'+f2(LG.lo.score)+'</p><p class="s">'+esc(nm(LG.lo.team))+', week '+LG.lo.week+'.</p></div></div>'});
    sl.push({bg:'#ff4632',fg:'#000',dur:8500,h:deco('#ff8a73','#ffc864')+'<p class="k rise d1">Close calls and beatdowns</p><div class="split">'+
      '<div class="box rise d2"><p class="lbl">Closest game</p><p class="v">'+f2(LG.close.m)+'</p><p class="s">'+esc(LG.close.win)+' over '+esc(LG.close.lose)+', week '+LG.close.w+'.</p></div>'+
      '<div class="box rise d3"><p class="lbl">Biggest blowout</p><p class="v">'+f2(LG.blow.m)+'</p><p class="s">'+esc(LG.blow.win)+' over '+esc(LG.blow.lose)+', week '+LG.blow.w+'.</p></div>'+
      '<div class="box rise d4"><p class="lbl">Decided by less than 1 point</p><p class="v">'+LG.under1+' games</p></div></div>'});
    var strip=LG.no1.map(function(id,i){return '<span class="pop d'+Math.min(2+Math.floor(i/3),6)+'"><img src="'+esc(T[id].logo)+'" alt=""><small>'+(i+1)+'</small></span>'}).join('');
    sl.push({bg:'#509bf5',fg:'#000',dur:8500,h:deco('#9bf0e1','#8fc1ff')+'<p class="k rise d1">No. 1 in the power rankings, week by week</p><div class="strip">'+strip+'</div>'+
      '<p class="q rise d6">'+esc(nm(D.order[0]))+' held it '+T[D.order[0]].weeks_at_1+' times. Three other teams got one or two weeks each.</p>'});
    var lk=T[LG.lucky], ul=T[LG.unlucky];
    sl.push({bg:'#cdf564',fg:'#000',dur:9000,h:deco('#1ed760','#e9ff9a')+'<p class="k rise d1">Luck</p><div class="split">'+
      '<div class="box rise d2"><p class="lbl">Luckiest</p><p class="v" style="font-size:32px">'+esc(lk.name)+'</p><p class="s">'+lk.wins+'-'+lk.losses+' with '+lk.exp_wins.toFixed(1)+' expected wins and the fewest points in the league.</p></div>'+
      '<div class="box rise d3"><p class="lbl">Unluckiest</p><p class="v" style="font-size:32px">'+esc(ul.name)+'</p><p class="s">'+ul.wins+'-'+ul.losses+' with '+ul.exp_wins.toFixed(1)+' expected wins and the most points against.</p></div></div>'});
    sl.push({bg:'#8d67ab',fg:'#fff',dur:8000,h:deco('#f037a5','#6b4c8a')+'<p class="k rise d1">A few other things</p><div class="rows">'+
      '<div class="row rise d2"><span class="v">'+LG.qbs+'</span><p>different starting quarterbacks across the league<small>CeeDeez Nutz and Bingo Night used seven each.</small></p></div>'+
      '<div class="row rise d3"><span class="v">'+LG.starters+'</span><p>different players started at least once</p></div>'+
      '<div class="row rise d4"><span class="v">'+LG.under5+'</span><p>games decided by less than 5 points</p></div></div>'});
    sl.push({bg:'#121212',fg:'#fff',dur:10000,lchart:true,h:'<p class="k rise d1">The whole season</p><p class="t rise d1" style="margin:0 0 4px;color:#b3b3b3;font-size:15px">Every team\'s power ranking, every week.</p><svg class="mini all" viewBox="0 0 360 330" aria-label="Every team\'s power ranking by week"></svg>'});
    sl.push({bg:'#1e3264',fg:'#fff',dur:8000,h:deco('#2d46b9','#509bf5')+'<p class="k rise d1" style="color:#9bf0e1">And now, the semifinals</p>'+
      '<div class="split"><div class="box rise d2"><p class="v" style="font-size:30px">Ben\'s Brilliant Team vs Cortisol Spyke Weeks</p><p class="s">1 seed against 4 seed.</p></div>'+
      '<div class="box rise d3"><p class="v" style="font-size:30px">CeeDeez Nutz vs michael\'s Monstrous Team</p><p class="s">2 seed against 3 seed.</p></div></div>'});
    var st=LG.standing.map(function(id,i){return '<li><b>'+(i+1)+'</b>'+img(T[id].logo,'')+'<span>'+esc(T[id].name)+'</span><em>'+T[id].wins+'-'+T[id].losses+'</em></li>'}).join('');
    sl.push({bg:'#1ed760',fg:'#000',dur:0,h:'<div class="card rise d1" style="--c:#1ed760"><p class="lbl">Final regular-season standings</p><ol class="stand">'+st+'</ol><p class="brand">CCL Wrapped 2026</p></div>'+
      '<div class="acts rise d2"><button type="button" data-act="again">Watch again</button><button type="button" class="alt" data-act="pick">Find your team</button></div>'});
    return sl;
  }

  // ---------- league section ----------
  (function(){
    var n=document.getElementById('nums'); if(!n) return;
    var tiles=[[f1(LG.pf),'points scored'],[LG.games,'games played'],[f1(LG.bench),'points left on benches'],[LG.under1,'games decided by less than 1'],[LG.qbs,'different starting QBs'],[LG.starters,'different starters']];
    n.innerHTML=tiles.map(function(x,i){return '<div class="num" style="--c:'+['#1ed760','#509bf5','#cdf564','#ff4632','#f037a5','#ffc864'][i]+'"><b>'+x[0]+'</b><span>'+esc(x[1])+'</span></div>'}).join('');
    document.getElementById('top10').innerHTML=LG.top10.map(function(p,i){return '<li><span class="n">'+(i+1)+'</span>'+img(p.img,'')+'<span class="w"><b>'+esc(p.name)+'</b><small>'+esc(p.pos)+' &middot; '+esc(nm(p.team))+' &middot; '+p.starts+' starts</small></span><em>'+f1(p.pts)+'</em></li>'}).join('');
    document.getElementById('no1').innerHTML=LG.no1.map(function(id,i){return '<div><img src="'+esc(T[id].logo)+'" alt="'+esc(T[id].name)+'" title="'+esc(T[id].name)+'"><small>Wk '+(i+1)+'</small></div>'}).join('');
    var mx=Math.max.apply(null,LG.luck.map(function(r){return Math.abs(r[1])}));
    document.getElementById('luck').innerHTML=LG.luck.map(function(r){var t=T[r[0]],w=Math.abs(r[1])/mx*50;
      return '<div class="lr"><span class="ln2">'+esc(t.name)+'</span><span class="lb"><i style="'+(r[1]>=0?'left:50%':'right:50%')+';width:'+w+'%;background:'+(r[1]>=0?'#1ed760':'#ff4632')+'"></i></span><span class="lv">'+(r[1]>=0?'+':'')+r[1].toFixed(1)+'</span><small>'+r[2]+' wins, '+r[3]+' expected</small></div>'}).join('');
  })();

  // ---------- music ----------
  var AC=null, mbus=null, mTimer=null, mStep=0, mNext=0, musicOn=true, noise=null;
  try{musicOn=localStorage.getItem('wr-music')!=='0'}catch(_){}
  function ac(){
    if(AC) return AC;
    try{ try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}
      AC=new (window.AudioContext||window.webkitAudioContext)(); mbus=AC.createGain(); mbus.gain.value=0; mbus.connect(AC.destination);
      noise=AC.createBuffer(1,AC.sampleRate*.3,AC.sampleRate); var d=noise.getChannelData(0); for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }catch(_){AC=null} return AC;
  }
  // 2012 indie-dance: four on the floor, offbeat hats, claps, plucked chords and a bright hook over I-V-vi-IV
  var BPM=122, SP=60/BPM/4;
  var CH=[[60,64,67],[55,59,62],[57,60,64],[53,57,60]];
  var HOOK=[76,0,79,76, 0,74,72,0, 74,0,76,0, 72,0,0,0,  74,0,79,74, 0,71,67,0, 71,0,74,0, 67,0,0,0,
            76,0,81,76, 0,79,76,0, 72,0,76,0, 79,0,0,0,  77,0,76,74, 0,72,69,0, 72,0,74,0, 72,0,0,0];
  var duck=null;
  function mf(m){return 440*Math.pow(2,(m-69)/12)}
  function note(type,f,t,dur,vol,cut,dest){var o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    if(cut){var fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(cut,t);fl.frequency.exponentialRampToValueAtTime(cut*.35,t+dur);o.connect(fl);fl.connect(g)}else o.connect(g);
    g.connect(dest||mbus);o.start(t);o.stop(t+dur+.05)}
  function hit(t,dur,vol,freq,type){var s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noise;f.type=type||'highpass';f.frequency.value=freq;
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(mbus);s.start(t);s.stop(t+dur+.02)}
  function kick(t){var o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);
    g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(mbus);o.start(t);o.stop(t+.25);
    if(duck){duck.gain.cancelScheduledValues(t);duck.gain.setValueAtTime(.25,t);duck.gain.linearRampToValueAtTime(1,t+SP*3.2)}}
  function sched(){
    if(!duck){duck=AC.createGain();duck.connect(mbus)}
    while(mNext<AC.currentTime+.15){
      var i=mStep%64, bar=Math.floor(i/16), c=CH[bar], t=mNext, sec=Math.floor(mStep/64)%4;
      if(i%2===0 && i%4!==0) c.forEach(function(m){ note('sawtooth',mf(m),t,SP*1.6,.03,3200,duck) });
      if(i%4===0) c.forEach(function(m){ note('triangle',mf(m+12),t,SP*.9,.02,0,duck) });
      if(i%2===0) note('square',mf(c[0]-24+(i%4===2?12:0)),t,SP*1.7,.07,900,duck);
      if(sec>=1 && HOOK[i]) note('square',mf(HOOK[i]),t,SP*1.8,.035,5200);
      if(sec>=1 && HOOK[i]) note('triangle',mf(HOOK[i]+12),t,SP*1.4,.012);
      if(i%4===0) kick(t);
      if(i%4===2) hit(t,.09,.06,8000);
      if(i%8===4) { hit(t,.12,.09,1500,'bandpass'); hit(t+.012,.1,.06,2200,'bandpass') }
      if(sec===3 && i>=56) hit(t,.06,.04,5000);
      mStep++; mNext+=SP;
    }
  }
  function musicStart(){ if(!musicOn||!ac()) return; try{if(AC.state!=='running')AC.resume()}catch(_){}
    mbus.gain.cancelScheduledValues(AC.currentTime); mbus.gain.setValueAtTime(mbus.gain.value,AC.currentTime); mbus.gain.linearRampToValueAtTime(.8,AC.currentTime+1.2);
    if(!mTimer){ mStep=0; mNext=AC.currentTime+.1; mTimer=setInterval(sched,30) } }
  function musicStop(){ if(!AC||!mTimer) return; mbus.gain.cancelScheduledValues(AC.currentTime); mbus.gain.setValueAtTime(mbus.gain.value,AC.currentTime); mbus.gain.linearRampToValueAtTime(0,AC.currentTime+.6);
    var tm=mTimer; mTimer=null; setTimeout(function(){clearInterval(tm)},700) }
  function musLabel(){ var b=document.getElementById('mus'); b.style.opacity=musicOn?1:.45; b.setAttribute('aria-label',musicOn?'Mute music':'Play music') }
  document.getElementById('mus').addEventListener('click',function(){ musicOn=!musicOn; try{localStorage.setItem('wr-music',musicOn?'1':'0')}catch(_){} musLabel(); if(musicOn) musicStart(); else musicStop() });
  musLabel();
  document.addEventListener('visibilitychange',function(){ if(document.hidden) musicStop(); else if(cur) musicStart() });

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
    document.getElementById('arwl').hidden=idx===0; document.getElementById('arwr').hidden=idx===defs.length-1;
    countUp(el); if(defs[idx].chart) animateMine(el);
    if(defs[idx].lchart){ var sv=el.querySelector('svg'); sv.classList.remove('draw'); void sv.offsetWidth; sv.classList.add('draw') }
    var dk=defs[idx].fg==='#000'||defs[idx].fg==='#cdf564';
    story.querySelectorAll('.x,.snd,.mus').forEach(function(b){b.style.color=defs[idx].fg==='#000'?'#000':'#fff';b.style.background=defs[idx].fg==='#000'?'rgba(255,255,255,.3)':'rgba(0,0,0,.25)'});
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
    if(!T[id]&&id!=='league') return; cur=id; defs=id==='league'?leagueSlides():slidesFor(id); box.innerHTML=''; bars.innerHTML='';
    els=defs.map(function(d,j){
      var s=document.createElement('div'); s.className='slide'; s.style.background=d.bg; s.style.color=d.fg; s.innerHTML=d.h;
      if(d.lchart){ chart(s.querySelector('svg'),{w:360,h:330,l:24,r:12,t:14,b:26,wk:3,wkPrefix:'W',axis:true,nolabel:true}) }
      if(d.chart){ chart(s.querySelector('svg'),{w:360,h:300,l:24,r:16,t:14,b:26,me:id,meColor:T[id].color==='#ffffff'?'#1ed760':T[id].color,wk:3,wkPrefix:'W',axis:true}) }
      box.appendChild(s); var bi=document.createElement('i'); bi.appendChild(document.createElement('b')); bars.appendChild(bi); return s;
    });
    story.hidden=false; document.body.classList.add('lock'); paused=false; setPause(); musicStart();
    if(push!==false) try{history.replaceState(null,'','#'+id)}catch(_){}
    show(0); last=0; cancelAnimationFrame(raf); raf=requestAnimationFrame(tick);
    try{document.getElementById('next').focus({preventScroll:true})}catch(_){}
  }
  function close(){ musicStop(); story.hidden=true; document.body.classList.remove('lock'); cur=null; cancelAnimationFrame(raf); try{history.replaceState(null,'',location.pathname)}catch(_){} }
  function setPause(){ var b=document.getElementById('pause'); b.textContent=paused?'\u25B6':'II'; b.setAttribute('aria-label',paused?'Play':'Pause') }
  document.querySelectorAll('.lgbtn').forEach(function(b){ b.addEventListener('click',function(){ open('league') }) });
  document.querySelectorAll('.pk').forEach(function(b){ b.addEventListener('click',function(){ open(b.getAttribute('data-t')) }) });
  document.getElementById('close').addEventListener('click',close);
  document.getElementById('arwl').addEventListener('click',function(e){ e.stopPropagation(); show(idx-1) });
  document.getElementById('arwr').addEventListener('click',function(e){ e.stopPropagation(); show(idx+1) });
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
    else if(act==='league'){ open('league') }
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
  if(T[h]||h==='league') open(h,false);
})();
