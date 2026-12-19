(function(){
var D=window.RH, app=document.getElementById('app');
var DAY=32, st=load();
/* ===== master mock-up: fill the original homepage with the member's assessment results ===== */
var MM=window.MM||{};
var CATMAP={'mind-body':'mind','spiritual-gifts':'gifts','money-receiving':'money','business-impact':'business','energy-frequency':'energy'};
var REC=MM.getRec?MM.getRec():null;
var NOTSET=(location.hash||'')==='#notset';
/* Dec 9 2026: the app layout shows the member's personalized assessment results.
   Order: results saved by "Begin My Revolution" on the reveal (mm_app_results) -> a confirmed Revolution record ->
   the Mind & Body example (the same example answers the #reveal preview uses), never Energy Sovereignty. */
var RESULTS=(function(){try{var r=JSON.parse(localStorage.getItem('mm_app_results')||'null');return r&&r.name?r:null}catch(e){return null}})();
var EXAMPLE={name:'Rested and Restored',category:'mind-body',baseline:30,holistic:90,
  goal:'Feeling rested and energized and more time and energy for myself.',outcome:'Feeling rested and energized and more time and energy for myself.',
  patterns:['Not enough real rest'],
  indicators:[{id:'mb_rested',label:'Feeling rested and energized',baseline:40,checkIn:'How rested did you feel when you woke up today?'},{id:'mb_time_self',label:'More time and energy for myself',baseline:20,checkIn:'Did you make time for yourself today?'}]};
function togetherFor(cat){var T={'spiritual-gifts':'Together, we’ll work toward a more trusting, intuitive and connected you.','money-receiving':'Together, we’ll work toward a more open, worthy and abundant you.','business-impact':'Together, we’ll work toward a more visible, aligned and impactful you.','energy-frequency':'Together, we’ll work toward a more steady, protected and energized you.'};return T[cat]||'Together, we’ll work toward a more rested, energized and restored you.'}
var AREA={'mind-body':'Mind & Body','spiritual-gifts':'Spiritual Gifts','money-receiving':'Money & Receiving','business-impact':'Business & Impact','energy-frequency':'Energy & Frequency'};
/* Dec 11 2026: a member with no finished assessment sees a clean, empty My Revolution page (no sample data).
   The sample profile is only shown for demos with ?demo=1. */
var DEMO=/[?&]demo=1(&|$)/.test(location.search);
var EMPTY=!RESULTS&&!REC&&!DEMO;
var REV=DEMO?EXAMPLE:(RESULTS?RESULTS:(REC?REC.revolution:EXAMPLE));
var TOGETHER=REV.together||togetherFor(REV.category);
var AREALABEL=REV.areaLabel||AREA[REV.category]||'Mind & Body';
var MBR=(REV&&REV.mb)||null;
/* Dec 11 2026: the recommended list always follows the shared main + supportive rule, even for a Revolution saved before the rule changed. */
try{ if(MBR&&MBR.primary&&window.RH_ACT_MAP&&RH_ACT_MAP.resultList){ var RL_=RH_ACT_MAP.resultList(MBR.primary, [], null); if(RL_&&RL_.length){ var keep_=(MBR.activations||[]).filter(function(x){return !RL_.some(function(y){return y.slug===x.slug})}); MBR.activations=RL_.concat(keep_); } } }catch(e){} /* Dec 10 2026: the Mind & Body Revolution from rf-mb.js */
var NO90=(REV&&REV.category==='mind-body')||!!MBR; /* no 90-day wording on Mind & Body */
var TAXONOMY=(REV&&REV.taxonomy)||RESULTS&&RESULTS.taxonomy||null;
var TAXMAIN=TAXONOMY&&TAXONOMY.paths?(TAXONOMY.paths.filter(function(p){return p.role==='first'})[0]||TAXONOMY.paths[0]||null):null;
function isoToday(){return (MM.today?MM.today():todayStr())}
function addDaysIso(iso,n){var p=iso.split('-').map(Number),d=new Date(p[0],p[1]-1,p[2]);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())}
var START_ISO=(REC&&REC.startDate)||isoToday();
var TARGET_ISO=(RESULTS&&RESULTS.targetDate)||(REC&&(REC.targetDate||REV.targetDate))||addDaysIso(START_ISO,90);
function dayOfNinety(){var a=START_ISO.split('-').map(Number),b=isoToday().split('-').map(Number);var d=Math.floor((Date.UTC(b[0],b[1]-1,b[2])-Date.UTC(a[0],a[1]-1,a[2]))/86400000)+1;return Math.max(1,Math.min(90,d))}
DAY=dayOfNinety();
function ordinal(n){var v=n%100;return n+(['th','st','nd','rd'][(v-20)%10]||['th','st','nd','rd'][v]||'th')}
function milestoneDate(iso){var p=iso.split('-').map(Number);return ['January','February','March','April','May','June','July','August','September','October','November','December'][p[1]-1]+' '+p[2]+', '+p[0]}
function longDate(iso){var p=iso.split('-').map(Number);return ['January','February','March','April','May','June','July','August','September','October','November','December'][p[1]-1]+' '+ordinal(p[2])+', '+p[0]}
var CATKEY=CATMAP[REV.category]||'mind';
st.cat=CATKEY; st.goal=REV.goal||'';
function baseStart(){return REV.baseline!=null?REV.baseline:(REV.holistic!=null?REV.holistic:0)}
function indList(){return (REV.indicators||[]).slice(0,3)}
/* ===== Daily Check-In v2 data (logs saved by daily-checkin.html) ===== */
var DLOGS=(function(){try{var l=JSON.parse(localStorage.getItem('mm_daily_logs')||'[]');return Array.isArray(l)?l:[]}catch(e){return []}})();
var DPLAN=(window.MM_DAILY&&MM_DAILY.getPlan)?MM_DAILY.getPlan(REC||{confirmedAt:'example',revolution:REV}):null;
function isNum(v){return typeof v==='number'&&isFinite(v)}
function todayLogV2(){var t=isoToday();for(var i=DLOGS.length-1;i>=0;i--)if(DLOGS[i].date===t)return DLOGS[i];return null}
function pct10(v){return Math.round(v*10)}
function avgNums(a){return a.length?a.reduce(function(x,y){return x+y},0)/a.length:null}
// Body / mind / emotion, tracked separately. Baseline: the assessment's equivalent slider (holisticDetail), where one exists.
function stateSeries(id){return DLOGS.map(function(l){return l.answers?l.answers[id]:undefined}).filter(isNum)}
function stateBaseline(id){var hd=(REV.holisticDetail)||{};var m={mind:'clarity',emo:'emotional'};var k=m[id];return k&&hd[k]!=null?hd[k]:null}
function stateTrend(id){
  var s=stateSeries(id); if(s.length<2) return {dir:'none',n:s.length};
  var last=s[s.length-1],prevAvg=avgNums(s.slice(0,-1));
  // A single hard day is not a regression: we only say "lower" if the recent days are consistently lower.
  if(s.length>=3){var recent=s.slice(-3);var falling=recent[0]>recent[1]&&recent[1]>recent[2];var rising=recent[0]<recent[1]&&recent[1]<recent[2];
    if(rising)return {dir:'up',n:s.length}; if(falling)return {dir:'down',n:s.length}; return {dir:'steady',n:s.length};}
  if(last>prevAvg+1)return {dir:'up',n:s.length}; return {dir:'steady',n:s.length};
}
function indTodayPct(n){var l=todayLogV2();if(!l)return null;var v=l.answers['ind'+n];return isNum(v)?pct10(v):null}
function streakFromLogs(){ // consecutive days ending today or yesterday with a completed check-in
  var set={};DLOGS.forEach(function(l){set[l.date]=1});var d=isoToday(),n=0;
  if(!set[d]){d=addDaysIso(d,-1)}
  while(set[d]){n++;d=addDaysIso(d,-1)} return n;
}


function load(){try{return JSON.parse(localStorage.getItem('rh90_state'))||{}}catch(e){return {}}}
function save(){try{localStorage.setItem('rh90_state',JSON.stringify(st))}catch(e){}}
function track(type,id,extra){
  var ev={type:type,id:id,t:new Date().toISOString()}; if(extra)ev.x=extra;
  try{var l=JSON.parse(localStorage.getItem('rh90_events')||'[]');l.push(ev);localStorage.setItem('rh90_events',JSON.stringify(l.slice(-300)))}catch(e){}
  window.__rhEvents=(window.__rhEvents||[]);window.__rhEvents.push(ev);
  if(window.console&&console.debug)console.debug('[rh90]',type,id);
}
document.addEventListener('click',function(e){var el=e.target.closest('[data-t]');if(el)track('tap',el.getAttribute('data-t'))});
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function cat(k){return D.CATS[k]}
function weeklyFocusLine(c){ try{var code=(MBR&&MBR.primary)||''; var W=window.MM_WEEKLY_FOCUS||{}; return W[code]||''}catch(e){return ''} }
function phaseOf(day){for(var i=0;i<4;i++)if(day>=D.PHASES[i].from&&day<=D.PHASES[i].to)return i;return 3}
function avg(a){return (a.reduce(function(x,y){return x+y},0)/a.length).toFixed(1)}
function lc(s){return s.charAt(0).toLowerCase()+s.slice(1)}
var COVERS=window.MYREV_LIVE?'/images/covers/':'assets/covers/';
function artFor(slug,title){ // library artwork only; null when the activation has none
  var A=window.MM_ART||{},T=window.MM_ART_TITLES||{};
  if(slug&&A[slug]) return COVERS+A[slug];
  if(!slug&&title&&T[title]&&A[T[title]]) return COVERS+A[T[title]];
  return null}
function covImg(c,slug){var a=artFor(slug);if(a)return a;return slug&&HASCOVER.indexOf(slug)>-1?COVERS+slug+'.jpg':c.img}
var HASCOVER=['slowing-the-mind','lifting-emotional-anxiety','embodiment-activation','activating-your-channel-to-spirit','creator-within-activation','prosperity-flow-activation','more-than-enough-activation','gap-method-expander','power-activation','leadership-recode-activation','visibility-activation','crystal-business-activation'];
function dots(n,of){var h='<div class="dots">';for(var i=1;i<=of;i++)h+='<i class="'+(i<=n?'on':'')+'"></i>';return h+'</div>'}
function top(back,n,of){return '<div class="flow-top"><a class="back" href="'+back+'" data-t="flow-back-'+n+'">← Back</a>'+dots(n,of)+'</div>'}
var DIAM='<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.6L14.4 8 8 14.4 1.6 8Z" stroke="#D2B475" stroke-width="1.4" stroke-linejoin="round"/></svg>';
var PLAY='<span class="play" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="none" stroke="#D2B475" stroke-width="1.4"/><path d="M13.2 10.4v11.2l9.2-5.6z" fill="#D2B475"/></svg></span>';
var DOC='<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D2B475" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>';
var S={};
S.start1=function(){
  var o=["I feel stuck and want something to change","I'm tired and want to feel like me again","I want to trust my gifts more","I want more money and more support","I'm building something and want to be seen","I'm not sure yet"];
  return top('#/dashboard',1,4)+'<p class="eyebrow">Your 90-day Revolution</p><h1 class="h2 q">What brought you into the app?</h1><p class="muted">There’s no wrong answer. Pick the one that feels closest.</p>'+
  o.map(function(t,i){return '<button class="opt'+(st.why===i?' sel':'')+'" data-why="'+i+'" data-t="start1-option-'+i+'">'+t+'</button>'}).join('')+
  '<a class="btn" id="n1" href="#/start/2" data-t="start1-continue" style="'+(st.why==null?'opacity:.4;pointer-events:none':'')+'">Continue</a>';
};
S.start2=function(){
  return top('#/start/1',2,4)+'<p class="eyebrow">Your 90-day Revolution</p><h1 class="h2 q">What are you here to work on?</h1><p class="muted">Pick the area that matters most right now. You can go deeper on the rest later.</p>'+
  D.ORDER.map(function(k){var c=cat(k);return '<button class="cat'+(st.cat===k?' sel':'')+'" data-cat="'+k+'" data-t="start2-category-'+k+'"><span class="bgc" style="background-image:url('+c.img+');background-position:'+c.pos+'"></span><span class="in"><b>'+esc(c.label)+'</b><small>'+c.n+' ACTIVATIONS</small></span><span class="arr">→</span></button>'}).join('')+
  '<p class="foot" style="margin-top:14px">49 activations across 5 areas</p>';
};
S.start3=function(){
  var k=st.cat||'energy',c=cat(k);
  return top('#/start/2',3,4)+'<span class="chosen">'+esc(c.label)+'</span><h1 class="h2 q" style="margin-top:12px">Which part of that do you want to work on first?</h1><p class="muted">This becomes the heart of your 90 days.</p>'+
  c.subs.map(function(s,i){return '<button class="opt'+(st.sub===i&&st.cat===k?' sel':'')+'" data-sub="'+i+'" data-t="start3-focus-'+i+'">'+s[0]+'<small>'+s[1]+'</small></button>'}).join('')+
  '<p class="muted" style="margin-top:20px">What’s the bigger goal behind this? <span style="opacity:.6">(optional)</span></p><input class="field" id="goal" placeholder="In my own words…" value="'+esc(st.goal||'')+'">'+
  '<a class="btn" href="#/checkin" data-t="start3-continue" style="'+(st.sub==null?'opacity:.4;pointer-events:none':'')+'">Continue</a>';
};
S.checkin=function(){
  var k=st.cat||'energy',c=cat(k);
  return top('#/start/3',4,4)+'<span class="chosen">'+esc(c.label)+'</span><h1 class="h2 q" style="margin-top:12px">Where are you right now?</h1><p class="muted">Rate each one from 1 to 10. Go with your first answer. This is your starting point, and you’ll check in again every 2 weeks.</p>'+
  c.qs.map(function(q,i){return '<div class="ci"><p>'+q+'</p><div class="row"><input type="range" min="1" max="10" value="5" data-q="'+i+'" aria-label="'+esc(q)+'"><span class="val" id="v'+i+'">5</span></div><div class="ends"><span>Not true yet</span><span>Very true</span></div></div>'}).join('')+
  '<a class="btn" id="begin" href="#/dashboard/'+k+'" data-t="checkin-complete">Start my 90 days</a><p class="foot">This is a snapshot of how you feel today. It isn’t a test.</p>';
};
function graphMin(){
  var W=320,H=78,pts=[[24,58],[160,40],[296,18]];
  var d='M'+pts.map(function(p,i){return (i?' L':'')+p[0]+' '+p[1]}).join('');
  return '<svg class="graph-min" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Started at 3.2, now 5.8">'+
    '<path d="'+d+'" fill="none" stroke="#D2B475" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'+
    pts.map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="#D2B475"/>'}).join('')+'</svg>';
}
function today(k,pi,sub){
  var c=cat(k),a=c.acts[pi],whys=c.why||[];
  return [
   {id:'gap',done:true,t:'Gap Scan: '+c.gap,m:'3 minutes',why:c.reflect||'A short scan of what is really going on.'},
   {id:'act',done:false,t:a[0],m:a[2]+' minutes',why:whys[pi]||'This one is for the work you chose.',img:covImg(c,a[1])},
   {id:'reflect',done:false,t:'Reflect on a real moment',m:'2 minutes',why:c.reflect||'See it in a real moment.'}
  ];
}
function outcome(c){
  if(st.goal&&st.goal.trim()) return esc(st.goal.trim());
  return esc(c.line||c.subs[0][0]);
}
function scoresHtml(c){
  return c.qs.map(function(q,i){return '<div class="qrow"><div class="l"><span>'+q+'</span><b>'+D.SCORE.start[i]+' → '+D.SCORE.now[i]+'</b></div><div class="qbar"><i style="width:'+D.SCORE.start[i]*10+'%"></i><em style="width:'+D.SCORE.now[i]*10+'%"></em></div></div>'}).join('');
}
function phasesHtml(pi){
  return '<ul class="phases-quiet">'+D.PHASES.map(function(p,i){return '<li class="'+(i===pi?'on':'')+'"><span>'+(i===pi?'<b>'+p.n+'</b>':p.n)+'</span><small>'+(NO90?'':p.d)+(i===pi?(NO90?'Now':' · now'):'')+'</small></li>'}).join('')+'</ul>';
}
function whereHtml(pi){
  var pct=Math.round(DAY/90*100),ph=D.PHASES[pi];
  return '<div class="day-line"><div class="d">Day '+DAY+' <span>of 90</span></div><div class="ph">'+ph.n+'</div></div><div class="qbar-line"><i style="width:'+pct+'%"></i></div>';
}
function shiftsHtml(c){
  var items=[
    {d:'Day 30',t:c.shift[0],q:c.shift[1]},
    {d:'Day 24',t:c.shift[0],q:'A moment from this week, held in a Shift.'},
    {d:'Day 18',t:c.shift[0],q:'An earlier pass at the same work.'}
  ];
  return '<ul class="shift-list">'+items.map(function(x){return '<li>'+x.d+' · '+esc(x.t)+'<small>'+esc(x.q)+'</small></li>'}).join('')+'</ul>';
}
function collectHtml(){
  return '<div class="collect"><div><b>5</b><span>Gap Scans</span></div><div><b>11</b><span>Shifts</span></div><div><b>57</b><span>Codes</span></div></div>';
}
function weekHtml(){
  return '<div class="week-min">'+['M','T','W','T','F','S','S'].map(function(d,i){return '<div>'+d+'<i class="'+(i<5?'d':'')+'">'+(i<5?'✓':'')+'</i></div>'}).join('')+'</div><p class="week-note">You’ve made time for yourself on 5 days this week.</p>';
}
function header(k){
  return '<div class="fd-top"><a class="fd-back" href="' + (/[?&]from=addphone(&|$)/.test(location.search) ? MM.href("add-to-phone.html") : /[?&]from=reveal(&|$)/.test(location.search) ? MM.href("index.html", "reveal") : MM.href("index.html")) + '" data-mm-home="1" data-t="dash-back" aria-label="Back">&lt;</a><span class="fd-word">My Revolution</span><button type="button" class="fd-gem" data-t="gems-chip" aria-label="Light Gems, 86">'+DIAM+'<span>86</span></button></div>';
}
function chartSvg(opts){
  opts=opts||{};
  var today=opts.today!=null?opts.today:58, col=opts.teal?'#3FD6C8':'#D2B475', glow=opts.teal?'rgba(63,214,200,.28)':'rgba(210,180,117,.28)', fill=opts.teal?'rgba(63,214,200,.12)':'rgba(210,180,117,.10)';
  var endLab=opts.endLabel||(NO90?'Milestone':'Day 90');
  var W=340,H=200,padL=36,padR=28,padT=16,padB=30;
  var x0=padL,xT=(W-padL-padR)/2+padL,x90=W-padR;
  function y(pct){return padT+(100-pct)/100*(H-padT-padB)}
  var s0=opts.start!=null?opts.start:35,pts=[[x0,y(s0)],[x0+28,y(s0+(today-s0)*.25)],[x0+52,y(s0+(today-s0)*.2)],[x0+88,y(s0+(today-s0)*.55)],[xT,y(today)]];
  function line(a){return a.map(function(p,i){return (i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}).join(' ')}
  var area=line(pts)+' L'+xT+' '+y(0)+' L'+x0+' '+y(0)+' Z';
  var h='<svg class="fd-chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Started at '+s0+' percent, today '+today+' percent, goal 100 percent">';
  h+='<defs><filter id="glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  [0,25,50,75,100].forEach(function(v){
    h+='<line x1="'+padL+'" x2="'+(W-padR)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="rgba(139,158,155,.28)" stroke-width="1" stroke-dasharray="3 4"/>';
    h+='<text x="'+(padL-6)+'" y="'+(y(v)+3)+'" text-anchor="end" fill="#8B9E9B" font-size="9" font-family="Montserrat,sans-serif">'+v+'%</text>';
  });
  h+='<path d="'+area+'" fill="'+fill+'"/>';
  h+='<path d="'+line(pts)+'" fill="none" stroke="'+col+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
  h+='<line x1="'+xT+'" x2="'+xT+'" y1="'+y(today)+'" y2="'+y(0)+'" stroke="'+col+'" stroke-width="1" stroke-dasharray="3 4"/>';
  h+='<circle cx="'+xT+'" cy="'+y(today)+'" r="10" fill="'+glow+'" filter="url(#glow)"/>';
  h+='<circle cx="'+xT+'" cy="'+y(today)+'" r="5" fill="'+col+'"/>';
  h+='<line x1="'+xT+'" x2="'+x90+'" y1="'+y(today)+'" y2="'+y(100)+'" stroke="#8B9E9B" stroke-width="1.4" stroke-dasharray="3 4"/>';
  h+='<circle cx="'+x90+'" cy="'+y(100)+'" r="5.5" fill="none" stroke="#8B9E9B" stroke-width="1.6"/>';
  h+='<text x="'+x0+'" y="'+(H-8)+'" text-anchor="start" fill="#8B9E9B" font-size="10" font-family="Montserrat,sans-serif">Day 1</text>';
  h+='<text x="'+xT+'" y="'+(H-8)+'" text-anchor="middle" fill="#8B9E9B" font-size="10" font-family="Montserrat,sans-serif">Today</text>';
  h+='<text x="'+x90+'" y="'+(H-8)+'" text-anchor="end" fill="#8B9E9B" font-size="'+(endLab==='Day 90'?'10':'8')+'" font-family="Montserrat,sans-serif">'+endLab+'</text>';
  return h+'</svg>';
}
var CLIP='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0A1C1A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M9 5V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1"/><path d="M8.5 13l2.2 2.2 4.3-4.4"/></svg>';
var DOCSTAR='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D2B475" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M12 11.2l.7 1.6 1.7.2-1.3 1.2.4 1.7L12 15.1l-1.5.8.4-1.7-1.3-1.2 1.7-.2z"/></svg>';
var BOOK='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D2B475" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/><path d="M8 7h8"/></svg>';
var RINGS='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D2B475" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.2"/><circle cx="12" cy="12" r="1.8"/></svg>';
var PLAYF='<span class="play" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#EFEADE"/><path d="M13.2 10.4v11.2l9.2-5.6z" fill="#0A1C1A"/></svg></span>';
S.calm=function(k){
  k=k||st.cat||'energy';var c=cat(k),pi=phaseOf(DAY),act=c.acts[pi],img=covImg(c,act[1]);
  var out=(st.goal&&st.goal.trim())?esc(st.goal.trim()):esc(c.line);
  var days=['M','T','W','T','F','S','S'];
  var cls=['done','done','done','done','done','today','empty'];
  var h=header(k);
  h+='<div class="fd-hero" data-view="revolution"><p class="fd-cat">'+esc(c.label)+'</p><h1 class="fd-title">'+esc(c.name)+'</h1><p class="fd-out">'+out+'</p></div>';
  h+='<div class="fd-block" data-view="week"><div class="fd-streak-head"><span class="gold">Showing up for yourself</span><span class="grey">5 of 7 days</span></div><div class="fd-week">'+days.map(function(d,i){return '<div>'+d+'<i class="'+cls[i]+'">'+(cls[i]==='done'?'✓':'')+'</i></div>'}).join('')+'</div></div>';
  h+='<a class="fd-checkin" href="#/checkin" data-t="dash-checkin"><span class="ci-ico">'+CLIP+'</span><span><b>Complete today’s check-in</b><small>2 minutes · Update your progress</small></span><span class="chev">→</span></a>';
  h+='<div class="fd-block" data-view="transformation"><p class="fd-lab">Your transformation</p><div class="fd-metrics"><div><span class="lbl">Starting point</span><span class="n">35%</span></div><div class="now"><span class="lbl">This week</span><span class="n">58%</span></div><div style="text-align:right"><span class="lbl">Your goal</span><span class="n">100%</span></div></div>'+chartSvg()+'<p class="fd-delta">+23 percentage points since you began</p><p class="fd-fine">Based on your personal check-ins and weekly averages.</p><div class="fd-card fd-changing" data-view="changing"><p class="fd-lab">What’s changing</p><p style="font-size:15px;line-height:1.45;color:var(--white);margin:0">'+esc(c.changing||'')+'</p></div></div>';
  h+='<hr class="fd-div"/><div class="fd-rec" data-view="recommended"><p class="fd-lab">Recommended for you</p>';
  h+='<a class="fd-row" href="javascript:void 0" data-t="today-act"><span class="th" style="background-image:url('+img+')"></span><span style="flex:1;min-width:0"><b>'+esc(act[0])+'</b><small>Support this week’s focus '+(act[2]?' · '+act[2]+' min':'')+'</small></span>'+PLAYF+'</a>';
  h+='<a class="fd-row" href="#/report/'+k+'" data-t="dashboard-report-card"><span class="ico">'+DOCSTAR+'</span><span style="flex:1;min-width:0"><b>Your Month 1 Report</b><small>Discover what’s changed in your life.</small></span><span class="chev">›</span></a>';
  h+='<a class="fd-row" href="#/shifts/'+k+'" data-t="dashboard-shifts"><span class="ico">'+BOOK+'</span><span style="flex:1"><b>My Shifts &amp; History</b></span><span class="chev">›</span></a>';
  h+='</div>';
  h+=liveDeeperHtml();
  return h;
};

function pad2(n){return (n<10?'0':'')+n}
function todayStr(){var d=new Date();return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())}
function yestStr(){var d=new Date();d.setDate(d.getDate()-1);return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())}
function parseISODate(iso){var p=String(iso).split('-');return new Date(+p[0],+p[1]-1,+p[2])}
function addDays(d,n){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+n);return x}
function ord(n){var v=n%100,s=['th','st','nd','rd'];return n+(s[(v-20)%10]||s[v]||s[0])}
function fmtLongOrd(d){var months=['January','February','March','April','May','June','July','August','September','October','November','December'];return months[d.getMonth()]+' '+ord(d.getDate())+', '+d.getFullYear()}
function targetDate(){return fmtLongOrd(addDays(parseISODate(D.START||'2026-12-07'),90))}

function fmtTime(d){var h=d.getHours(),m=pad2(d.getMinutes()),ap=h>=12?'PM':'AM';h=h%12||12;return h+':'+m+' '+ap}
function fmtWhen(date,time){return (date===todayStr()?'Today':date===yestStr()?'Yesterday':date)+' · '+time}
var CI_Q=[
  {id:'self',title:'Connection to Self',q:'How connected to yourself do you feel today?',lo:'Far away',hi:'Right here'},
  {id:'bounds',title:'Emotional Boundaries',q:'How well are you holding what’s yours, and leaving what isn’t?',lo:'It’s hard',hi:'I’m steady'},
  {id:'peace',title:'Inner Peace',q:'How much inner peace do you feel in your body right now?',lo:'Tense',hi:'At peace'},
  {id:'note',title:'A moment from today',q:'What helped you stay with yourself today?',type:'text'}
];
function defaultCI(){
  return {logs:[{date:yestStr(),time:'6:42 PM',self:65,bounds:45,peace:70,note:'I paused before answering a hard message.'}]};
}
function loadCI(k){
  try{var all=JSON.parse(localStorage.getItem('rh90_ci')||'{}');return all[k]&&all[k].logs&&all[k].logs.length?all[k]:defaultCI()}catch(e){return defaultCI()}
}
function saveCI(k,data){
  try{var all=JSON.parse(localStorage.getItem('rh90_ci')||'{}');all[k]=data;localStorage.setItem('rh90_ci',JSON.stringify(all))}catch(e){}
}
function todayLog(ci){var t=todayStr();var L=ci.logs||[];for(var i=L.length-1;i>=0;i--)if(L[i].date===t)return L[i];return null}
function latestLog(ci){var L=ci.logs||[];return L.length?L[L.length-1]:null}
// The overall % is a personalized progress estimate from the starting point. One check-in (good or hard day) never moves it.
function transformPct(k){var start=baseStart();return {start:start,now:start,delta:0}}
function ringSvg(pct,icon){
  var r=32,c=2*Math.PI*r,off=c*(1-pct/100);
  return '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="'+r+'" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="6"/><circle cx="40" cy="40" r="'+r+'" fill="none" stroke="#3FD6C8" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 40 40)"/><text class="n" x="40" y="45" text-anchor="middle">'+pct+'%</text></svg>';
}
var ICAL='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
var IFLAME='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3s5 5 5 9a5 5 0 1 1-10 0c0-2 1.5-4 3-6 0 3 2 3 2 6 0 1.7-1 3-2 3 3 0 5-2.2 5-5 0-2.2-1.5-4.5-3-7z"/></svg>';
var IINFO='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D2B475" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7.5h.01"/></svg>';
var ITARGET='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D2B475" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.2" fill="#D2B475" stroke="none"/></svg>';
var INOTE='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M7 3h8l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M15 3v6h6M9 13h6M9 17h4"/></svg>';
var ICLIPG='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0A1C1A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M9 5V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1"/><path d="M8.5 13l2.2 2.2 4.3-4.4"/></svg>';
var ciFlow=null;
function closeCI(keep){var m=document.getElementById('ci-modal');if(m)m.remove();document.body.classList.remove('ci-open');if(!keep)ciFlow=null}
function openCI(k,mode){
  var ci=loadCI(k),last=todayLog(ci)||latestLog(ci)||{self:50,bounds:50,peace:50,note:''};
  ciFlow={k:k,mode:mode||'new',step:0,self:last.self,bounds:last.bounds,peace:last.peace,note:last.note||''};
  track('checkin-open',mode==='update'?'update':'new');
  renderCI();
}
function renderCI(){
  closeCI(true); if(!ciFlow)return;
  var f=ciFlow,q=CI_Q[f.step],isLast=f.step===CI_Q.length-1,isText=q.type==='text';
  document.body.classList.add('ci-open');
  var steps='';for(var i=0;i<CI_Q.length;i++)steps+='<i class="'+(i<=f.step?'on':'')+'"></i>';
  var body;
  if(isText){
    body='<p class="ci-q">'+q.q+'</p><p class="ci-sub">Optional. A sentence is enough.</p><textarea class="ci-note" id="ci-note" placeholder="In my own words…">'+esc(f.note||'')+'</textarea>';
  }else{
    body='<p class="ci-sub">'+q.title+'</p><p class="ci-q">'+q.q+'</p><div class="ci-val" id="ci-val">'+f[q.id]+'</div><input class="ci-range" id="ci-range" type="range" min="0" max="100" value="'+f[q.id]+'"><div class="ci-ends"><span>'+q.lo+'</span><span>'+q.hi+'</span></div>';
  }
  var el=document.createElement('div');el.id='ci-modal';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Today’s check-in');
  el.innerHTML='<div class="ci-sheet"><div class="ci-top"><span class="lab">Today’s check-in · '+(f.step+1)+' of '+CI_Q.length+'</span><button type="button" class="ci-x" id="ci-close" aria-label="Close">×</button></div><div class="ci-steps">'+steps+'</div>'+body+'<div class="ci-actions">'+(f.step?'<button type="button" class="back" id="ci-back">Back</button>':'')+'<button type="button" class="next" id="ci-next">'+(isLast?'Save check-in':'Continue')+'</button></div></div>';
  document.body.appendChild(el);
  el.addEventListener('click',function(e){if(e.target===el)closeCI()});
  document.getElementById('ci-close').onclick=closeCI;
  var back=document.getElementById('ci-back');if(back)back.onclick=function(){if(isText){var n=document.getElementById('ci-note');if(n)f.note=n.value}f.step--;track('checkin-step',f.step);renderCI()};
  document.getElementById('ci-next').onclick=function(){
    if(isText){var n=document.getElementById('ci-note');if(n)f.note=n.value}
    if(isLast)finishCI();else{f.step++;track('checkin-step',f.step);renderCI()}
  };
  var r=document.getElementById('ci-range');
  if(r)r.oninput=function(){f[q.id]=+r.value;document.getElementById('ci-val').textContent=r.value};
}
function finishCI(){
  var f=ciFlow,k=f.k,ci=loadCI(k),now=new Date(),entry={date:todayStr(),time:fmtTime(now),self:+f.self,bounds:+f.bounds,peace:+f.peace,note:(f.note||'').trim()};
  ci.logs=(ci.logs||[]).filter(function(l){return l.date!==entry.date});
  ci.logs.push(entry);saveCI(k,ci);
  track(f.mode==='update'?'checkin-update':'checkin-complete','today');
  closeCI();
  if(location.hash.indexOf('dashboard')>-1){route()}
}
function weekRow(doneToday){
  var days=['M','T','W','T','F','S','S'],tp=isoToday().split('-').map(Number),wd=(new Date(tp[0],tp[1]-1,tp[2]).getDay()+6)%7;
  var set={};DLOGS.forEach(function(l){set[l.date]=1});
  var cls=days.map(function(d,i){var iso=addDaysIso(isoToday(),i-wd);return set[iso]?'done':(i===wd?'today':'empty')});
  return '<div class="fd-week">'+days.map(function(d,i){return '<div>'+d+'<i class="'+cls[i]+'">'+(cls[i]==='done'?'✓':'')+'</i></div>'}).join('')+'</div>';
}
function mbDetails(){
  var m=MBR,d='',row=function(l,t){return '<div class="ap-row"><p class="fd-lab">'+l+'</p>'+t+'</div>'};
  d+=row('Your focus','<p class="ap-txt">'+esc(m.categoryName+' · '+m.primaryName)+'</p>');
  /* Dec 11 2026 (Rachael): the supporting area is back-end only. It still shapes which activations are chosen, but members never see it. */
  if((m.patternInfo||[]).length) d+=row('Patterns you confirmed','<p class="ap-txt">'+m.patternInfo.map(function(p){return '<b>'+esc(p.name)+'</b><br>'+esc(p.guide)}).join('<br><br>')+'</p>');
  if((m.motivation||[]).length) d+=row('Why this matters to you','<p class="ap-txt">'+m.motivation.map(esc).join('<br>')+'</p>');
  var wi=REV.indicators||[];
  if(wi.length) d+=row('Your three personal indicators',wi.map(function(i){
    var v=i.raw!=null?i.raw:(i.baseline!=null?Math.round(i.baseline/10):null);
    return '<div class="ap-ind"><div class="ap-ind-top"><span>'+esc(i.label)+'</span><b>'+(v==null?'Not sure':esc(String(v))+'/10')+'</b></div>'+(i.low?'<p class="ap-ci"><span>0</span> '+esc(i.low)+' · <span>10</span> '+esc(i.high)+'</p>':'')+(i.checkIn?'<p class="ap-ci"><span>Daily check-in</span> '+esc(i.checkIn)+'</p>':'')+'</div>';
  }).join(''));
  var u=REV.universal||{};
  if(Object.keys(u).length) d+=row('Body · Mind · Emotions','<p class="ap-txt">'+Object.keys(u).map(function(k){return esc(k)+' '+(u[k]==null?'—':esc(String(u[k]))+'/10')}).join(' · ')+'</p>');
  if(m.firstStep) var fsArt=m.firstStep.name?artFor(null,m.firstStep.name):null;
  d+=row('Your first step',(fsArt?'<div class="ap-act"><span class="ap-act-art" style="background-image:url('+fsArt+')"></span><span><b>'+esc(m.firstStep.name)+'</b><br>'+esc(m.firstStep.line)+'</span></div>':'<p class="ap-txt">'+(m.firstStep.name?'<b>'+esc(m.firstStep.name)+'</b><br>':'')+esc(m.firstStep.line)+'</p>'));
  if((m.guidance||[]).length>1) d+=row('More guidance for you','<p class="ap-txt">'+m.guidance.slice(1).map(function(g){return '<b>'+esc(g.pattern)+'</b><br>'+esc(g.line)}).join('<br><br>')+'</p>');
  if((m.activations||[]).length) d+=row('Recommended for you','<div class="ap-acts">'+m.activations.map(function(a){var art=artFor(a.slug,a.name);return '<div class="ap-act">'+(art?'<span class="ap-act-art" style="background-image:url('+art+')"></span>':'')+'<span>'+esc(a.name)+'</span></div>'}).join('')+'</div>');
  if(m.checkIn) d+=row('Today’s check-in question','<p class="ap-txt">'+esc(m.checkIn)+'</p>');
  return d;
}
/* Dec 12 2026: a month has passed once today is on or after the same day one calendar month after the Revolution started (START_ISO). */
function monthPassed(){try{var p=String(START_ISO).split('-').map(Number);if(p.length<3||!p[0])return false;var e=new Date(p[0],p[1],p[2]);var end=e.getFullYear()+'-'+pad2(e.getMonth()+1)+'-'+pad2(e.getDate());return isoToday()>=end}catch(x){return false}}
S.dashboard=function(k){
  k=k||st.cat||'energy';var c=cat(k),pi=phaseOf(DAY),act=c.acts[pi];
  // Dec 9 2026: the hidden subcategory of the main path drives the activation suggestion.
  if(TAXMAIN&&TAXMAIN.activations&&TAXMAIN.activations.length) act=[TAXMAIN.activations[0].name,TAXMAIN.activations[0].slug];
  var img=covImg(c,act[1]);
  var daily=todayLogV2(),inds=indList();
  var tp=transformPct(k),doneToday=!!daily; /* kept: back-end progress estimate */
  var isExample=!RESULTS&&!(REC&&REC.revolution);
  var M=MBR||{};
  var h='';
  // 1 · small caps label
  h+='<p class="rl-label">My Revolution</p>';
  // 2 · hero card
  var focusLine=String(REV.together||M.focus||TOGETHER||'');
  h+='<div class="rl-hero fd-block" data-view="revolution">';
  h+='<p class="rl-kick">'+esc(AREALABEL)+'</p><h1 class="rl-title">'+esc(REV.name||c.name)+'</h1>';
  if(focusLine) h+='<p class="rl-focus">'+esc(focusLine)+'</p>';
  h+='<div class="rl-week" data-view="week"><p class="rl-week-lab">Your weekly check-ins</p>'+weekRow(doneToday)+'</div></div>';
  // 3 · personal indicators
  if(inds.length) h+='<div class="fd-block rl-sec" data-view="rings"><p class="fd-lab rl-lab">Your personal indicators</p><div class="rl-rings">'+inds.map(function(it,n){
      var v=indTodayPct(n), raw=null;
      if(v!=null) raw=v/10;
      else if(!(it.unsure||it.baseline==null)) raw=(it.raw!=null?it.raw:it.baseline/10);
      return '<div class="rl-ring">'+ring10Svg(raw)+'<p>'+esc(it.label)+'</p></div>'}).join('')+'</div></div>';
  // 4 · daily check-in button
  h+='<div class="fd-block rl-sec rl-ci" data-view="daily-card">';
  if(doneToday) h+='<div class="rl-ci-btn done"><b>Checked in today 🦋</b><small>See you tomorrow</small></div>';
  else h+='<a class="rl-ci-btn" href="'+dHref()+'" data-t="daily-card-begin"><b>Begin Daily Check-In</b><small>Under a minute</small></a>';
  h+='</div>';
  // 4b · Dec 12 2026: after a month, the progress report row sits directly under the check-in row, styled like it.
  if(monthPassed()) h+='<div class="fd-block rl-sec rl-ci rl-report-row" data-view="progress-report"><a class="rl-ci-btn done rl-report-btn" href="#/report/'+k+'" data-t="dashboard-progress-report"><b>Your progress report</b></a></div>';
  // 5 · activation this week
  var wk=dripLoad(), cur=wk&&wk.info.current;
  var aTitle=cur?cur.title:act[0], aWhy=cur?cur.why:'Support this week’s focus', aSlug=cur?cur.slug:act[1];
  var aArt=artFor(aSlug,aTitle);
  h+='<div class="fd-block rl-sec" data-view="weekly-activation"><p class="fd-lab rl-lab">Your activation this week</p>';
  h+='<a class="rl-act" href="'+actHref(aSlug)+'"'+ACT_TGT+' data-t="today-act"><span class="rl-act-ico'+(aArt?' has-art':'')+'"'+(aArt?' style="background-image:url('+aArt+')"':'')+'>'+(aArt?'':PLAYF)+'</span><span class="rl-act-txt"><b>'+esc(aTitle)+'</b><small>'+esc(aWhy||'')+'</small></span><span class="chev">›</span></a>'+actDoneHtml(cur,aTitle,aSlug)+'</div>';
  // 6 · reminder (directly under the activation this week)
  h+=reminderHtml();
  // 7 · weekly focus
  h+='<div class="fd-block rl-sec rl-wf" data-view="weekly-focus"><p class="fd-lab rl-lab">My Weekly Focus</p><p class="rl-wf-line">'+esc(weeklyFocusLine(c)||c.weeklyFocus||c.week||'')+'</p></div>';
  // 8 · my progress
  h+='<hr class="rl-div"><div class="fd-block rl-sec" data-view="transformation"><p class="fd-lab rl-lab">My Progress</p>'+progressSvg(tp.start,isExample);
  if(isExample) h+='<p class="rl-example">Example progress</p>';
  h+='</div>';
  // 9 · details card (opens a taller sheet). Dec 11 2026: Details now shows only What’s changing, a personal progress message, two big buttons, and the complete row.
  h+='<hr class="rl-div"><button type="button" class="rl-det-row rl-det-card" id="mm-det-btn" data-t="details-toggle" aria-haspopup="dialog"><span class="rl-det-txt"><b>Your Revolution Details</b><small>See what’s changing and how your progress is going</small></span><span class="chev">›</span></button>';
  h+='<div class="rl-sheet rl-sheet-tall" id="mm-det-sheet" hidden><div class="rl-sheet-back" data-det-close></div><div class="rl-sheet-panel" role="dialog" aria-modal="true" aria-label="Your Revolution Details">';
  h+='<div class="rl-sheet-top"><span class="rl-sheet-grip" aria-hidden="true"></span><button type="button" class="rl-sheet-x" data-det-close data-t="details-close" aria-label="Close">×</button></div>';
  h+='<p class="ap-details-h dv2-h">Your Revolution Details</p>';
  h+=detailsV2Html(k);
  if(!isExample) h+='<button type="button" class="mm-complete-row" data-complete-open data-t="details-complete">My Revolution is complete</button>';
  h+='</div></div>';
  if(!isExample) h+=completeModalHtml();
  /* Go Deeper With Rachael stays on the main page at the very bottom, unchanged. */
  h+=liveDeeperHtml();
  return h;
};

// Dec 11 2026: weekly activation (System B, rf-reco.js). One a week, opening at 12:00 AM their time, 7 days after they joined.
// A week that isn't done yet waits. Mock-up: the state lives in localStorage "mm_drip"; "Move forward a week" is a demo control.
function dripLoad(){var R=REV&&REV.reco;if(!R||!R.queue||!R.queue.length||!window.RH_RECO)return null;var d=null;try{d=JSON.parse(localStorage.getItem('mm_drip')||'null')}catch(e){}
  if(!d||d.joinedAt!==(REV.at||'')){d={joinedAt:REV.at||new Date().toISOString(),tz:(Intl.DateTimeFormat().resolvedOptions().timeZone||''),offsetWeeks:0,delivered:[]}}
  // What she said in conversation (mock stand-in, see debug): if it changed, rebuild only the weeks not given yet.
  var sig=RH_RECO.said.ids(RH_RECO.said.load()).join(',');if(d.saidSig==null)d.saidSig=R.saidSig||'';
  if(d.saidSig!==sig){var nq=RH_RECO.requeue(REV.mb,d.delivered,String(REV.at||'').slice(0,10)||undefined);if(nq)d.queue=nq;d.saidSig=sig}
  var info=RH_RECO.drip(d,R.queue);try{localStorage.setItem('mm_drip',JSON.stringify(d))}catch(e){}return {d:d,info:info};}


/* ===== Dec 11 2026: reference layout helpers ===== */
function fmt10(x){var r=Math.round(x*10)/10;return (Math.round(r)===r?String(r):r.toFixed(1))}
function ring10Svg(raw){ // raw 0–10, or null when "Not sure"
  var v=raw==null?0:Math.max(0,Math.min(10,raw)), r=40, C=2*Math.PI*r, off=C*(1-v/10);
  return '<svg class="rl-ring-svg" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="'+r+'" fill="none" stroke="rgba(139,158,155,.22)" stroke-width="6"/>'+
    (v>0?'<circle cx="48" cy="48" r="'+r+'" fill="none" stroke="#3FD6C8" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 48 48)"/>':'')+
    '<text class="rl-ring-n" x="48" y="54" text-anchor="middle">'+(raw==null?'—':fmt10(v)+'<tspan class="rl-ring-d">/10</tspan>')+'</text></svg>';
}
function progressSeries(startPct){ // starting point, then the average of each saved check-in's indicator answers (0–10 → %)
  var pts=[startPct];
  DLOGS.filter(function(l){return l&&l.date&&l.answers&&l.date>=START_ISO&&l.date<=isoToday()}).sort(function(a,b){return a.date<b.date?-1:1}).forEach(function(l){
    var v=['ind0','ind1','ind2'].map(function(id){return l.answers[id]}).filter(isNum);
    if(v.length) pts.push(Math.round(avgNums(v)*10));
  });
  return pts;
}
/* Dec 11 2026: one combined "revolution progress" line (0–10).
   Signals: (1) daily check-in indicator answers, (2) weekly activations marked done, (3) chatbot conversations.
   Chatbot slot: localStorage "mm_chat_signal" = [{date:"YYYY-MM-DD", score:0–10}] (one progress/sentiment score per day).
   The mockup has no real chatbot data, so the slot is read ONLY for the ?demo=1 sample and ignored for real members.
   Order of influence (Dec 11 2026): chat wins strongest, then check-in answers (weight grows with each check-in), then streak milestones (paid once, never removed),
   then single activations and days opened (tiny, capped). Everything only goes up. A source with no data adds nothing: with no check-ins the
   line holds the starting point. Days carry the latest known check-in forward. Smoothed so one low day doesn't look like a drop. */
var SPAN_DAYS=(function(){try{var n=dayNum(TARGET_ISO)-dayNum(chartStartIso()); return (isFinite(n)&&n>=30&&n<=400)?n:90}catch(e){return 90}})(); /* the hidden end date (targetDate) sets the length of the line window. Backend only, never shown to members. */
function chartStartIso(){
  if(REC&&REC.startDate) return REC.startDate;
  if(RESULTS&&RESULTS.at){var d=new Date(RESULTS.at);if(!isNaN(d))return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())}
  return START_ISO;
}
function indStart10(ind){ if(!ind||ind.unsure) return null; var b=ind.raw!=null?Number(ind.raw):(ind.baseline!=null?Number(ind.baseline):null); if(b==null||!isFinite(b)) return null; return b>10?Math.round(b/10):b; }
/* ===== CHATBOT INPUT SLOT (for the live build later) =====
   Format: localStorage "mm_chat_signal" = [{date:"YYYY-MM-DD", scores:[0–10, ...]}]  (one 0–10 tone/progress score per message that day)
           or [{date:"YYYY-MM-DD", score:0–10}] (already a daily score).
   RULE: The chatbot signal only works in one direction.
   - Positive or celebratory messages lift the curve (still smoothed over time with a rolling multi-week average, with a modest weight).
   - Negative or triggered messages (like "I'm stressed out today") never count against progress. They are treated as neutral,
     because they are evidence of the work happening, not a step back.
   - In practice the chatbot input is floored at its neutral value (5 out of 10) and can only add, never subtract.
   - No single message should ever drop the curve.
   - Daily check-ins still move honestly up and down.
   CAPS: the lift from positive chat is small and limited.
   - At most +0.25 points per day, and at most +0.8 points per week (a real win is a day's tone of 7 or more).
   - Chat alone can carry the line to about 8 out of 10 at most, never to complete. It is the strongest single driver, ahead of check-ins, streak milestones and activations.
   COMPLETION: the only way the line can be marked finished is the member saying their Revolution is complete.
   - For the live build, a chat message that sounds like a completion declaration must NOT finish it automatically.
   - It should trigger a simple confirm prompt ("Is your Revolution complete?" Yes / Not yet), and only a Yes marks the Revolution complete.
   The mockup has no real chatbot data, so this slot is read ONLY for the ?demo=1 sample and ignored for real members. */
var CHAT_MAX_DAY=0.25;   /* max chat lift added in one day (raised from 0.15: chat wins are the strongest single driver) */
var CHAT_MAX_WEEK=0.8;   /* max chat lift added across 7 days (raised from 0.5) */
var CHAT_WIN_MIN=7;      /* a day's chat tone of 7 or more counts as a real win; anything lower is neutral */
var CHAT_CEILING=8;      /* chat can't push the line above this by itself */
var CHAT_NEUTRAL=5;      /* neutral tone on the 0–10 scale; below a win, chat counts as neutral and never subtracts */
/* ===== PROGRESS LINE ORDER (Rachael's rule, Dec 11 2026). Strongest nudge first. =====
   1. CHAT WINS (strongest single driver). Conversations where the member talks about working on their Revolution, shares wins or sees things change.
      A real win (that day's chat tone 7 or more) lifts the line by up to +0.25 that day, and at most +0.8 in any week. Negative or triggered messages count as neutral.
      Chat alone can carry the line to about 8 at most.
   2. CHECK-IN ANSWERS (second driver, compounding). The weight grows from 0.35 for the first check-ins to 0.5 after 30 check-ins, so steady showing up builds.
      One check-in day moves the line by at most 0.4 x weight (+/-0.14 early, +/-0.20 later), so it never out-nudges a real chat win (0.25).
   3. STREAK MILESTONES (secondary, one-time, never taken back, paid in parts of at most +0.10 a day).
      Check-in streaks: 5 days in a row +0.10, 10 days +0.15, 15 days +0.20, 30 days +0.30 (+0.75 max, each paid once per Revolution, a new run after a break does not pay again).
      Activation streaks: an activation finished every day for 5 days in a row, +0.08 per 5-day run, at most +0.24 per Revolution.
   4. SINGLE ACTIVATIONS AND DAYS OPENED (tertiary, tiny): +0.01 per day opened, +0.02 per finished activation, at most +0.02 a day, +0.06 a week, +0.25 in total.
   Everything above the check-in path is a lift that only goes up. The lifts share the 8 out of 10 ceiling, the whole line stops at LINE_CAP (9), and a Revolution
   is only complete when the member says so with their own Yes. */
var CI_STEP=0.4, W_CI_START=0.35, W_CI_FULL=0.5, W_CI_DAYS=30;
function checkinWeight(n){return W_CI_START+(W_CI_FULL-W_CI_START)*Math.min(1,Math.max(0,(n-1)/(W_CI_DAYS-1)))}
var SEC_CHECKIN=[[5,0.10],[10,0.15],[15,0.20],[30,0.30]], SEC_ACT_RUN=5, SEC_ACT_PAY=0.08, SEC_ACT_MAX=0.24, SEC_PAY_DAY=0.10;
var TERT_PER_OPEN=0.01, TERT_PER_ACT=0.02, TERT_MAX_TOTAL=0.25, TERT_MAX_DAY=0.02, TERT_MAX_WEEK=0.06, LINE_CAP=9;
var OPEN_KEY='mm_open_days'; /* ISO dates the member opened My Revolution (real members only) */
function openDays(){ try{var a=JSON.parse(localStorage.getItem(OPEN_KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return []} }
/* Live app deep link format for one activation (the same #activation-<slug> hash the live app uses); falls back to the app home */
var ACT_TGT=window.MYREV_LIVE?'':' target="_blank" rel="noopener"';
function actHref(slug){return (window.MYREV_LIVE?'/app-refresh.html':'https://www.therevolutionaryhealer.com/')+(slug?'#activation-'+encodeURIComponent(slug):'')}
function noteOpenDay(){ if(DEMO||EMPTY) return; try{var a=openDays(),t=isoToday(); if(a.indexOf(t)<0){a.push(t); localStorage.setItem(OPEN_KEY,JSON.stringify(a.slice(-400)))}}catch(e){} }
function chatSignal(){
  if(!DEMO) return [];
  try{var a=JSON.parse(localStorage.getItem('mm_chat_signal')||'[]');return Array.isArray(a)?a:[]}catch(e){return []}
}
function chatDailyAverages(start,today,s0){ // step 1: daily average across that day's messages
  var out={};
  chatSignal().forEach(function(x){
    if(!x||!x.date||x.date>today) return;
    var d=dayNum(x.date)-s0; if(d<0) return;
    var vals=Array.isArray(x.scores)?x.scores.filter(isNum):(isNum(x.score)?[x.score]:[]);
    if(!vals.length) return;
    out[d]=(out[d]||[]).concat(vals.map(function(v){return Math.max(0,Math.min(10,v))}));
  });
  Object.keys(out).forEach(function(d){out[d]=avgNums(out[d])});
  return out;
}
function blendSeries(isExample){
  var start=chartStartIso(), today=isoToday(), s0=dayNum(start), tEnd=Math.max(0,Math.min(SPAN_DAYS,dayNum(today)-s0));
  var inds=indList(), starts=inds.map(indStart10).filter(function(v){return v!=null});
  var base=starts.length?avgNums(starts):null;
  // 1) check-ins: average of that day's indicator answers
  var ci={};
  DLOGS.forEach(function(l){ if(!l||!l.date||!l.answers)return; var d=dayNum(l.date)-s0; if(d<0||l.date>today)return;
    var v=inds.map(function(_,n){return l.answers['ind'+n]}).filter(isNum); if(v.length) ci[d]=avgNums(v); });
  // 2) activations marked done (days with a finished activation)
  var done=doneActivationList();
  if(isExample&&!done.length){ done=[14,28,42].map(function(d){return {date:addDaysIso(start,d)}}); }
  var actDays=done.map(function(x){return dayNum(x.date)-s0}).filter(function(d){return d>=0});
  var actDaySet={}; actDays.forEach(function(d){actDaySet[d]=1});
  // Dec 19 2026 (Rachael): each finished GAP Method run counts a little, exactly like one finished activation
  // (tertiary, inside the same daily, weekly and total caps). It does not count toward activation streaks.
  var gapDays=gapRunDays().map(function(iso){return dayNum(iso)-s0}).filter(function(d){return d>=0});
  var tertDays=actDays.concat(gapDays);
  // 2b) days opened (a check-in day also counts as opened)
  var opened={}; Object.keys(ci).forEach(function(d){opened[d]=1});
  var opens=openDays(); if(isExample&&!opens.length){ opens=[]; for(var od=0;od<=28;od++){ if(od%7!==3&&od!==10&&od!==11) opens.push(addDaysIso(start,od)) } }
  opens.forEach(function(iso){ var d=dayNum(iso)-s0; if(d>=0&&iso<=today) opened[d]=1 });
  // 3) chatbot slot (demo only): one score per day
  var chatRaw=chatDailyAverages(start,today,s0);
  function tEndDemo(){return Math.max(tEnd,28)}
  if(isExample&&!Object.keys(chatRaw).length){ /* sample only: a win every few days, one deliberately negative day (day 16), and a very positive streak (days 22–27) */
    for(var k=2;k<=tEndDemo();k+=3) chatRaw[k]=(k%6===2)?8:5.5;
    chatRaw[16]=1.5; /* a rough day: counts as neutral, the line is not touched */
    [22,23,24,25,26,27].forEach(function(dd){ if(dd<=tEndDemo()) chatRaw[dd]=10; }); /* a very positive streak: the caps keep it gradual */
  }
  var end=isExample?tEndDemo():tEnd;
  var has={checkin:Object.keys(ci).length>0, acts:actDays.length>0, chat:Object.keys(chatRaw).length>0, cons:(Object.keys(opened).length+actDays.length)>0};
  var daily=[], Lci=base, nCi=0, ciRun=0, actRun=0, paid={}, secPending=0, secPaid=0, secActEarned=0;
  var chatLv={}, secLv={}, tertLv={}, tOpen=0, chatNow=0, tertNow=0;
  for(var d=0;d<=end;d++){
    /* PRIMARY 2: check-in answers. The line moves toward the day's answer, a little at a time. The weight grows from 0.35 to 0.5 over the first 30 check-ins,
       and one check-in day can move the line by at most 0.4 x weight (0.14 up to 0.20), always less than one real chat win (0.25). */
    if(base!=null&&ci[d]!=null){ nCi++; var w=checkinWeight(nCi), cap=CI_STEP*w;
      Lci=Lci+Math.max(-cap,Math.min(cap,w*(ci[d]-Lci))); }
    /* PRIMARY 1: chat wins. A real win (a day's chat tone of 7 or more) lifts the line by up to 0.25 that day, 0.8 in any week. Lower or negative tone is neutral. Only adds. */
    var win=chatRaw[d]!=null&&chatRaw[d]>=CHAT_WIN_MIN;
    var prevC=d>0?chatLv[d-1]:0, weekC=d>=7?chatLv[d-7]:0;
    var incC=win?Math.max(0,Math.min(CHAT_MAX_DAY, CHAT_MAX_WEEK-(prevC-weekC))):0;
    chatNow=prevC+incC; chatLv[d]=chatNow;
    /* SECONDARY: streak milestones, paid once, in parts of at most 0.10 a day, never taken back */
    ciRun=(ci[d]!=null)?ciRun+1:0;
    SEC_CHECKIN.forEach(function(m){ if(ciRun>=m[0]&&!paid[m[0]]){paid[m[0]]=1; secPending+=m[1]} });
    actRun=actDaySet[d]?actRun+1:0;
    if(actRun>0&&actRun%SEC_ACT_RUN===0&&secActEarned<SEC_ACT_MAX-1e-9){var ad=Math.min(SEC_ACT_PAY,SEC_ACT_MAX-secActEarned); secActEarned+=ad; secPending+=ad}
    var pay=Math.min(secPending,SEC_PAY_DAY); secPending-=pay; secPaid+=pay; secLv[d]=secPaid;
    /* TERTIARY: days opened and single finished activations, tiny and capped */
    if(opened[d]) tOpen++;
    var twant=Math.min(TERT_MAX_TOTAL, TERT_PER_OPEN*tOpen+TERT_PER_ACT*tertDays.filter(function(x){return x<=d}).length);
    var tprev=d>0?tertLv[d-1]:0, tweek=d>=7?tertLv[d-7]:0;
    tertNow=Math.max(tprev,Math.min(twant, tprev+TERT_MAX_DAY, tweek+TERT_MAX_WEEK)); tertLv[d]=tertNow;
    /* put it together. Chat alone can carry the line to 8 at most; the lifts share that ceiling; the whole line stops at LINE_CAP until the member says Yes */
    var v=null;
    if(Lci!=null){
      var room=Math.max(0,CHAT_CEILING-Lci);
      var cA=Math.min(chatNow,room); room-=cA;
      var sA=Math.min(secLv[d],room); room-=sA;
      var tA=Math.min(tertNow,room);
      v=Math.min(Math.max(LINE_CAP,base!=null?base:0), 10, Lci+cA+sA+tA);
    }
    daily.push({day:d,v:v});
  }
  // smoothing: centered 7-day average
  var sm=daily.map(function(p,i){var a=daily.slice(Math.max(0,i-3),Math.min(daily.length,i+4)).map(function(q){return q.v}).filter(function(x){return x!=null});
    return {day:p.day,v:a.length?avgNums(a):p.v}});
  if(base!=null&&sm.length) sm[0]={day:0,v:base};
  if(!has.checkin&&!has.chat&&!has.cons&&base!=null){ /* nothing recorded yet: hold the starting point up to today */
    sm=sm.map(function(p){return {day:p.day,v:base}});
  }
  return {pts:sm,raw:daily,base:base,has:has,end:end};
}
function chartSvg(series,view,isExample){
  var W=340,H=190,padL=26,padR=14,padT=12,padB=30, col='#3FD6C8';
  var x0=padL,x1=W-padR;
  function y(v){return padT+(YMAX-Math.max(0,Math.min(YMAX,v)))/YMAX*(H-padT-padB)}
  function x(day){return x0+(x1-x0)*Math.max(0,Math.min(SPAN_DAYS,day))/SPAN_DAYS}
  // Dec 14 2026 (Rachael): points are spread evenly across the full width instead of placed by day number on the hidden
  // full-journey span (which bunched the first days at the left edge). The first point sits at the left ("Since you started"),
  // the latest at the right edge ("Today"), and each new day squeezes the spacing. Same for Day to day and Monthly.
  var NP=0;
  function xi(i){return NP<=1?x1:x0+(x1-x0)*i/(NP-1)}
  var pts=series.pts.filter(function(p){return p.v!=null});
  if(view==='month'){ // one point per month since the start: the average of that month's daily values
    var m={}; pts.forEach(function(p){var k=Math.floor(p.day/30);(m[k]=m[k]||[]).push(p.v)});
    pts=Object.keys(m).map(Number).sort(function(a,b){return a-b}).map(function(k){return {day:Math.min(SPAN_DAYS,k*30+15),v:avgNums(m[k])}});
    if(series.base!=null) pts.unshift({day:0,v:series.base});
  }
  NP=pts.length;
  // Dec 14 2026 (Rachael): the scale used to be fixed 0 to 10, so in the first days the line was a tiny stub.
  // The top of the scale now sits a little above the highest point (never below 2, never above 10), on a round step,
  // so early days fill the chart and it readjusts as new days add points.
  var hi=pts.reduce(function(m,p){return Math.max(m,p.v||0)},series.base!=null?series.base:0);
  var YMAX=Math.min(10,Math.max(2,Math.ceil(hi*1.2*2)/2));
  var step=YMAX<=2?0.5:(YMAX<=5?1:2), ticks=[];
  for(var tv=0;tv<=YMAX+1e-9;tv+=step) ticks.push(Math.round(tv*10)/10);
  var h='<svg class="fd-chart rl-chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Your revolution progress since you started">';
  ticks.forEach(function(v){
    h+='<line x1="'+padL+'" x2="'+x1+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="rgba(139,158,155,.28)" stroke-width="1" stroke-dasharray="3 4"/>';
    h+='<text x="'+(padL-6)+'" y="'+(y(v)+3)+'" text-anchor="end" fill="#8B9E9B" font-size="9" font-family="Montserrat,sans-serif">'+v+'</text>';
  });
  if(pts.length===1){ // a single point: a flat line across the full width, with the point at the right ("Today")
    var fy=y(pts[0].v).toFixed(1);
    h+='<path d="M'+x0+' '+fy+' L'+x1+' '+fy+' L'+x1+' '+y(0).toFixed(1)+' L'+x0+' '+y(0).toFixed(1)+' Z" fill="rgba(63,214,200,.10)"/>';
    h+='<path d="M'+x0+' '+fy+' L'+x1+' '+fy+'" fill="none" stroke="'+col+'" stroke-width="2.4" stroke-linecap="round"/>';
  }
  if(pts.length>=2){
    var d=pts.map(function(p,i){return (i?'L':'M')+xi(i).toFixed(1)+' '+y(p.v).toFixed(1)}).join(' ');
    h+='<path d="'+d+' L'+xi(pts.length-1).toFixed(1)+' '+y(0)+' L'+xi(0).toFixed(1)+' '+y(0)+' Z" fill="rgba(63,214,200,.10)"/>';
    h+='<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  if(pts.length){var lp=pts[pts.length-1];
    h+='<circle cx="'+xi(pts.length-1).toFixed(1)+'" cy="'+y(lp.v).toFixed(1)+'" r="8" fill="rgba(63,214,200,.25)"/><circle cx="'+xi(pts.length-1).toFixed(1)+'" cy="'+y(lp.v).toFixed(1)+'" r="4" fill="'+col+'"/>';}
  if(series.base!=null) h+='<circle cx="'+(pts.length&&pts[0].day===0?xi(0):x(0))+'" cy="'+y(series.base).toFixed(1)+'" r="3.5" fill="#0a1c1a" stroke="'+col+'" stroke-width="2"/>';
  // Dec 14 2026: "Today" used to sit just right of the last point, so in the first days it ran into "Since you started".
  // "Today" now always sits at the right end of the axis, clear of "Since you started" on the left.
  h+='<text x="'+x0+'" y="'+(H-8)+'" text-anchor="start" fill="#8B9E9B" font-size="10" font-family="Montserrat,sans-serif">Since you started</text>';
  if(pts.length) h+='<text x="'+x1+'" y="'+(H-8)+'" text-anchor="end" fill="#8B9E9B" font-size="10" font-family="Montserrat,sans-serif">Today</text>';
  return h+'</svg>';
}
var CHART_VIEW='day';
function progressSvg(startPct,isExample){
  var s=blendSeries(isExample);
  return '<div class="rl-views" role="tablist"><button type="button" class="rl-view'+(CHART_VIEW==='day'?' on':'')+'" data-chart-view="day">Day to day</button>'+
    '<button type="button" class="rl-view'+(CHART_VIEW==='month'?' on':'')+'" data-chart-view="month">Monthly</button></div>'+
    '<div class="rl-chart-wrap" data-chart-demo="'+(isExample?1:0)+'">'+chartSvg(s,CHART_VIEW,isExample)+'</div>';
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-chart-view]'); if(!b)return;
  CHART_VIEW=b.getAttribute('data-chart-view')==='month'?'month':'day';
  var wrap=document.querySelector('.rl-chart-wrap'); if(!wrap)return;
  var demo=wrap.getAttribute('data-chart-demo')==='1';
  wrap.innerHTML=chartSvg(blendSeries(demo),CHART_VIEW,demo);
  document.querySelectorAll('[data-chart-view]').forEach(function(x){x.classList.toggle('on',x.getAttribute('data-chart-view')===CHART_VIEW)});
});

/* ===== Dec 11 2026: "A reminder for you" card. Lines live in home-data.js (window.MM_REMINDERS). ===== */
function dayNum(iso){var p=String(iso).split('-').map(Number);return Math.floor(Date.UTC(p[0],p[1]-1,p[2])/86400000)}
function checkinSignal(){ // compares the latest saved check-in with the one before it (indicators + body/mind/emotions)
  var logs=DLOGS.filter(function(l){return l&&l.date&&l.answers&&l.date<=isoToday()}).sort(function(a,b){return a.date<b.date?-1:1});
  if(logs.length<2) return {dir:'none'};
  var prev=logs[logs.length-2], last=logs[logs.length-1], ids=['ind0','ind1','ind2','body','mind','emo'];
  var diffs=[], ups=[];
  ids.forEach(function(id){var a=prev.answers[id],b=last.answers[id];if(!isNum(a)||!isNum(b))return;diffs.push(b-a);
    if(id.indexOf('ind')===0&&b>a) ups.push({n:+id.slice(3),d:b-a})});
  if(!diffs.length) return {dir:'none'};
  var avg=diffs.reduce(function(x,y){return x+y},0)/diffs.length;
  if(avg>=0.5&&ups.length){ups.sort(function(a,b){return b.d-a.d});var it=(REV.indicators||[])[ups[0].n];
    if(it&&it.label) return {dir:'up',thing:it.label};}
  if(avg<=-0.5) return {dir:'down'};
  return {dir:'steady'};
}
function recentDoneActivation(){ // a weekly activation marked done in the last 7 days
  if(DEMO){var dl=demoDoneList(),t0=dayNum(isoToday()),bb=null;dl.forEach(function(x){if(!x||!x.doneAt||!x.title)return;var w=t0-dayNum(String(x.doneAt).slice(0,10));if(w>=0&&w<=7)bb=x.title});if(bb)return bb;}
  try{var d=JSON.parse(localStorage.getItem('mm_drip')||'null');if(!d||d.joinedAt!==(REV.at||''))return null;
    var t=dayNum(isoToday()),best=null;
    (d.delivered||[]).forEach(function(x){if(!x||!x.done||!x.title)return;var when=x.doneAt?String(x.doneAt).slice(0,10):null;
      if(when&&t-dayNum(when)<=7&&t-dayNum(when)>=0) best=x.title});
    return best}catch(e){return null}
}
function dipBelowAverage(){ // latest check-in's indicator average is below the average of the earlier check-ins
  var logs=DLOGS.filter(function(l){return l&&l.date&&l.answers&&l.date<=isoToday()}).sort(function(a,b){return a.date<b.date?-1:1});
  if(logs.length<3) return false;
  function avg(l){var v=['ind0','ind1','ind2'].map(function(id){return l.answers[id]}).filter(isNum);return v.length?avgNums(v):null}
  var last=avg(logs[logs.length-1]); if(last==null) return false;
  var prev=logs.slice(0,-1).map(avg).filter(function(v){return v!=null}); if(prev.length<2) return false;
  return last<avgNums(prev)-0.5;
}
function memberFirstName(){try{return String(localStorage.getItem('mm_first_name')||'').trim()}catch(e){return ''}}
function fillName(line){
  if(line.indexOf('{name}')<0) return line;
  var n=memberFirstName();
  if(n) return line.replace('{name}',n);
  return line.replace(/,?\s*\{name\}/,'');
}
var ANCHOR_AREAS=['money-receiving','business-impact','energy-frequency'];
/* Milestones from data the mockup really tracks: mm_daily_logs (daily check-ins) and mm_drip (weekly activations marked done).
   A milestone is "fresh" on the day it happens (today), or yesterday if the member has not checked in since. */
/* Finished GAP Method runs (ISO dates), read from /api/my-revolution (gapRuns). Real members only. */
var GAP_RUNS=[];
function gapRunDays(){
  if(DEMO||EMPTY||!window.MYREV_LIVE) return [];
  return GAP_RUNS.map(function(at){ try{ var t=new Date(at); if(isNaN(t.getTime())) return String(at).slice(0,10); return t.toLocaleDateString('en-CA',{timeZone:'America/Toronto'}); }catch(e){ return String(at).slice(0,10); } }).filter(function(x){return /^\d{4}-\d{2}-\d{2}$/.test(x)&&x<=isoToday()});
}
function loadGapRuns(){
  if(DEMO||EMPTY||!window.MYREV_LIVE||typeof fetch!=='function') return;
  fetch('/api/my-revolution',{cache:'no-store',credentials:'same-origin'}).then(function(r){return r.ok?r.json():null}).then(function(d){
    if(!d||!Array.isArray(d.gapRuns)) return;
    GAP_RUNS=d.gapRuns;
    document.querySelectorAll('.rl-chart-wrap').forEach(function(wrap){ if(wrap.getAttribute('data-chart-demo')==='1') return; wrap.innerHTML=chartSvg(blendSeries(false),CHART_VIEW,false); });
  }).catch(function(){});
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',loadGapRuns); else setTimeout(loadGapRuns,0);
function doneActivationList(){
  if(DEMO){var dd=demoDoneList().filter(function(x){return x&&x.doneAt}).map(function(x){return {title:x.title||'',date:String(x.doneAt).slice(0,10)}}); if(dd.length) return dd;}
  try{var d=JSON.parse(localStorage.getItem('mm_drip')||'null');if(!d||d.joinedAt!==(REV.at||''))return [];
    return (d.delivered||[]).filter(function(x){return x&&x.done&&x.doneAt}).map(function(x){return {title:x.title||'',date:String(x.doneAt).slice(0,10)}})}catch(e){return []}
}
function freshMilestone(){
  var today=isoToday(), yest=addDaysIso(today,-1);
  var dates={};DLOGS.forEach(function(l){if(l&&l.date&&l.date<=today)dates[l.date]=1});
  var days=Object.keys(dates).sort();
  function streakEnding(d){var n=0;while(dates[d]){n++;d=addDaysIso(d,-1)}return n}
  var cand=[];
  [yest,today].forEach(function(d){
    if(!dates[d]) return;
    if(d===yest&&dates[today]) return; /* yesterday only counts if nothing newer happened today */
    var total=days.filter(function(x){return x<=d}).length, st=streakEnding(d);
    if(total===1) cand.push({d:d,kind:'checkins_total',n:1,pri:2});
    else if([10,25,50,100].indexOf(total)>-1) cand.push({d:d,kind:'checkins_total_more',n:total,pri:3});
    if([3,5,7,10,14,15,21,30].indexOf(st)>-1) cand.push({d:d,kind:'checkin_streak',n:st,pri:4});
  });
  var done=doneActivationList();
  done.forEach(function(x){
    if(x.date!==today&&x.date!==yest) return;
    var n=done.filter(function(y){return y.date<=x.date}).length;
    if(n===1) cand.push({d:x.date,kind:'activations_done',n:1,thing:x.title,pri:5});
    else if([3,5,10].indexOf(n)>-1) cand.push({d:x.date,kind:'activations_done_more',n:n,thing:x.title,pri:5});
  });
  /* activation streak: an activation finished every day for 5, 10 or 15 days in a row */
  var adays={}; done.forEach(function(x){adays[x.date]=1});
  [yest,today].forEach(function(d){ if(!adays[d])return; var n=0,e=d; while(adays[e]){n++;e=addDaysIso(e,-1)}
    if([5,10,15].indexOf(n)>-1) cand.push({d:d,kind:'activation_streak',n:n,pri:6}); });
  if(!cand.length) return null;
  cand.sort(function(a,b){return (a.d<b.d?-1:a.d>b.d?1:0)||(a.pri-b.pri)});
  return cand[cand.length-1];
}
function celebrationFor(cat,day){
  var R=window.MM_REMINDERS||{}, C=R.celebration||{};
  function fill(line,m){line=String(line).replace(/\{n\}/g,String(m.n));if(line.indexOf('{thing}')>-1){if(!m.thing)return null;line=line.replace(/\{thing\}/g,m.thing)}return line}
  function choose(arr,salt){if(!arr||!arr.length)return null;return arr[(((day+salt)%arr.length)+arr.length)%arr.length]}
  var m=freshMilestone();
  if(m){var l=choose(C[m.kind],m.n);if(l){l=fill(l,m);if(l)return {type:'celebration',line:l,kind:m.kind}}}
  if(ANCHOR_AREAS.indexOf(cat)>-1){
    var today=isoToday(), yest=addDaysIso(today,-1);
    var dl=doneActivationList(), dn=(dl.length&&(dl[dl.length-1].date===today||dl[dl.length-1].date===yest))?dl[dl.length-1].title:null;
    if(dn){var a=fill(choose(C.activation_recent,0),{thing:dn});if(a)return {type:'celebration',line:a,kind:'activation_recent'}}
    var sig=checkinSignal();
    var lg=DLOGS.filter(function(l){return l&&l.date&&l.date<=today}).map(function(l){return l.date}).sort();
    var lastD=lg.length?lg[lg.length-1]:null, freshUp=lastD&&(lastD===today||lastD===yest);
    if(sig.dir==='up'&&sig.thing&&freshUp){var b=fill(choose(C.indicator_up,0),{thing:sig.thing});if(b)return {type:'celebration',line:b,kind:'indicator_up'}}
  }
  return null;
}
function reminderPick(){
  var R=window.MM_REMINDERS; if(!R) return null;
  var cat=REV.category||'mind-body', M=MBR||{}, sub=M.primary||'';
  var area=(R.areas||{})[cat]||{}, subL=((R.subs||{})[sub])||{}, gen=R.general||{};
  function pool(type){var a=[].concat(subL[type]||[],area[type]||[]);if(!a.length)a=[].concat(gen[type]||[]);return a}
  var sig=checkinSignal(), done=recentDoneActivation();
  var day=dayNum(isoToday());
  var seed=day+String(sub||cat).split('').reduce(function(a,ch){return a+ch.charCodeAt(0)},0);
  function pick(list){return String(list[((seed%list.length)+list.length)%list.length])}
  var cel=celebrationFor(cat,day);
  if(cel&&(ANCHOR_AREAS.indexOf(cat)>-1||freshMilestone())) return {type:cel.type,line:fillName(cel.line),kind:cel.kind};
  if(ANCHOR_AREAS.indexOf(cat)>-1){
    /* Daily emotional anchor: rotate mantra -> affirmation -> encouragement -> motivation by date + area. */
    var order=['mantra','affirmation','encouragement','motivation'];
    var areaSeed=String(cat).split('').reduce(function(a,ch){return a+ch.charCodeAt(0)},0);
    var type=order[(((day+areaSeed)%4)+4)%4];
    if(dipBelowAverage()){ /* a check-in below the recent average: remind them one hard day doesn't erase progress */
      var dl=pool('encouragement').filter(function(l){return /overall trend|overall/.test(l)});
      if(dl.length) return {type:'encouragement',line:fillName(String(dl[((day%dl.length)+dl.length)%dl.length]))};
    }
    if(type==='motivation'&&sig.dir==='down') type='encouragement';
    var list=pool(type); if(!list.length){type='mantra';list=pool('mantra')}
    if(!list.length) return null;
    var cyc=Math.floor(day/4)+String(sub||'').length;
    return {type:type,line:fillName(String(list[((cyc%list.length)+list.length)%list.length]))};
  }
  var type='mantra', thing='';
  if(sig.dir==='up'){type='celebrate';thing=sig.thing}
  else if(done){type='acknowledge';thing=done}
  else if(sig.dir==='down'){type='encouragement'}
  var list=pool(type); if(!list.length){type='mantra';list=pool('mantra')}
  if(!list.length) return null;
  var line=pick(list);
  if(line.indexOf('{thing}')>-1){ if(!thing) return null; line=line.replace('{thing}',thing) }
  return {type:type,line:fillName(line)};
}
function reminderHtml(){
  var r=reminderPick(); if(!r) return '';
  return '<div class="fd-block mm-remind" data-view="reminder" data-reminder-type="'+r.type+'"><p class="mm-remind-k">✧ A reminder for you ✧</p><p class="mm-remind-line">'+esc(r.line)+'</p><p class="mm-remind-sub">Carry this with you today.</p></div>';
}

function dripCardHtml(c){var x=dripLoad();if(!x||!x.info.current)return '';var cur=x.info.current,img=covImg(c,cur.slug),done=cur.done;
  var nx=x.info.next,day=nx.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'});
  var foot=done?('Lovely. Your next activation opens '+day+' at 12:00 AM your time.'):(x.info.waiting?'Take your time with this one. Your next activation opens after you’ve done it.':'Your next activation opens '+day+' at 12:00 AM your time, once this one is done.');
  var h='<div class="fd-card fd-block wk-card" data-view="weekly-activation"><p class="fd-lab">Your activation this week</p>';
  h+='<div class="wk-cover" style="background-image:url('+img+')"></div><h3 class="wk-title">'+esc(cur.title)+'</h3><p class="wk-why">'+esc(cur.why)+'</p>';
  h+='<div class="wk-actions">'+(done?'<span class="wk-done">Done this week 🦋</span>':'<button type="button" class="wk-btn" data-drip="done">Mark as done</button>')+'</div>';
  h+='<p class="wk-foot">'+esc(foot)+'</p>';
  if(!window.MYREV_LIVE)h+='<div class="wk-demo"><span>Mock-up only</span><button type="button" data-drip="week">Move forward a week</button><button type="button" data-drip="reset">Start over</button><small>Week '+x.info.week+' since joining · '+x.d.delivered.length+' unlocked'+(x.info.waiting?' · waiting on this one':'')+'</small></div></div>';
  return h;}
function dripAct(a){var x=dripLoad();if(!x)return;var d=x.d;
  if(a==='done'){var cur=d.delivered[d.delivered.length-1];if(cur){cur.done=true;cur.doneAt=new Date(Date.now()+(d.offsetWeeks||0)*6048e5).toISOString()}}
  if(a==='week')d.offsetWeeks=(d.offsetWeeks||0)+1;
  if(a==='reset'){d.offsetWeeks=0;d.delivered=[]}
  RH_RECO.drip(d,REV.reco.queue);localStorage.setItem('mm_drip',JSON.stringify(d));track('tap','drip-'+a);route();}

// Daily Check-In card + grounded summary of what the check-ins show. Only real recorded answers are used.
function dHref(){return 'daily-checkin.html?v='+(MM.V||'')}
function checkinCardHtml(){
  var done=!!todayLogV2(),h='';
  h+='<div class="mm-ci-card fd-block'+(done?' done':'')+'" data-view="daily-card">';
  if(done){
    h+='<p class="mm-ci-p mm-ci-done">You checked in today. See you tomorrow 🦋</p>';
  }else{
    h+='<p class="fd-lab">Your Daily Check-In</p><p class="mm-ci-p">A quick check-in with yourself.</p>';
    h+='<a class="btn mm-ci-btn" href="'+dHref()+'" data-t="daily-card-begin">Begin Daily Check-In</a>';
  }
  h+='</div>';
  if(DLOGS.length) h+=summaryHtml();
  return h;
}
var STATE_LAB={body:'Body',mind:'Mind',emo:'Emotions'};
function trendWord(t){return t.dir==='up'?'Trending up':t.dir==='down'?'Trending lower':'Holding steady'}
function summaryHtml(){
  var h='<div class="fd-card fd-block mm-sum" data-view="checkin-summary"><p class="fd-lab">From your check-ins</p>';
  // Current State
  h+='<div class="mm-state">';
  ['body','mind','emo'].forEach(function(id){
    var s=stateSeries(id),last=s.length?s[s.length-1]:null,b=stateBaseline(id),t=stateTrend(id);
    h+='<div><b>'+STATE_LAB[id]+'</b><span class="mm-n">'+(last==null?'—':last)+'<small>/10</small></span><small>'+(b!=null?'Started at '+Math.round(b/10)+'/10':'')+(s.length>1?(b!=null?' · ':'')+trendWord(t):'')+'</small></div>';
  });
  h+='</div>';
  // Patterns + response (recorded, not skipped)
  var P=DPLAN&&DPLAN.slides[1].qs,R=DPLAN&&DPLAN.slides[2].qs;
  var SHORT={pat_freq:'How often it came up',pat_int:'How strong it felt',pat_aware:'Noticing it right away',res_int:'Stopping it',res_resp:'Choosing differently',res_rec:'Feeling okay again'};
  function line(q){
    var vals=DLOGS.map(function(l){return l.answers?l.answers[q.id]:undefined}).filter(isNum);
    if(!vals.length)return '';
    var last=vals[vals.length-1];
    return '<li><span>'+esc(SHORT[q.id]||q.q)+'</span><b>'+last+'/10</b><small>'+esc(q.lo)+' ←→ '+esc(q.hi)+'</small></li>';
  }
  var pat=(P||[]).map(function(q){return line(q)}).join('');
  var res=(R||[]).map(function(q){return line(q)}).join('');
  if(pat) h+='<ul class="mm-lines">'+pat+'</ul>';
  if(res) h+='<ul class="mm-lines">'+res+'</ul>';
  // Indicators
  var I=DPLAN&&DPLAN.slides[3].qs||[];
  var il=I.map(function(q,n){var vals=DLOGS.map(function(l){return l.answers?l.answers[q.id]:undefined}).filter(isNum);if(!vals.length&&q.baseline==null)return '';return '<li><span>'+esc(q.name)+'</span><b>'+(vals.length?vals[vals.length-1]+'/10':'—')+'</b>'+(q.baseline!=null?'<small>Started at '+q.baseline+'%</small>':'')+'</li>'}).join('');
  if(il) h+='<ul class="mm-lines">'+il+'</ul>';
  h+='<p class="mm-insight">'+esc(insightText())+'</p>';
  h+='</div>';
  return h;
}
function insightText(){
  var n=DLOGS.length;
  if(n<3) return 'You’ve checked in '+(n===1?'once':n===2?'twice':n+' times')+'. A few more check-ins will show your trends. One day doesn’t define your progress.';
  var ups=[],downs=[];
  function dir(id,goodHigh){
    var s=DLOGS.map(function(l){return l.answers?l.answers[id]:undefined}).filter(isNum); if(s.length<3)return;
    var a=avgNums(s.slice(0,Math.floor(s.length/2))),b=avgNums(s.slice(Math.floor(s.length/2)));
    var diff=(b-a)*(goodHigh?1:-1); return diff>=1.5?'up':diff<=-1.5?'down':'flat';
  }
  var labels={body:'feeling more at ease in your body',mind:'a clearer mind',emo:'more emotional peace',pat_freq:'it coming up less often',pat_int:'it feeling less strong',pat_aware:'noticing it sooner',res_int:'stopping it more often',res_resp:'choosing differently more often',res_rec:'feeling okay again sooner'};
  var lows={body:'feeling less at ease in your body',mind:'a busier mind',emo:'feeling less emotionally peaceful'};
  Object.keys(labels).forEach(function(id){var d=dir(id,id==='pat_freq'||id==='pat_int'?false:true);if(d==='up')ups.push(labels[id]);else if(d==='down'&&lows[id])downs.push(lows[id]);});
  ((DPLAN&&DPLAN.slides[3].qs)||[]).forEach(function(q){var d=dir(q.id,true);if(d==='up')ups.push('progress with “'+q.name+'”')});
  if(ups.length) return 'Across your '+n+' check-ins, you’re noticing '+ups.slice(0,3).join(', ')+'. This is a progress estimate from what you reported, not a measured result.';
  return 'Across your '+n+' check-ins, your answers are holding steady. One harder day isn’t counted as going backwards.';
}

S.empty=function(){
  /* Dec 11 2026: welcome screen replaces the bare "Start your revolution today." button. Same link into the full assessment. */
  /* Dec 11 2026: top-left "← Home" button, copied from the live app's rf-back "← Home" button (app-refresh.html). */
  return '<div class="wl" data-view="welcome"><a class="rf-back wl-home" href="index.html?v='+(MM.V||'')+'" data-t="welcome-home" aria-label="Go Home">← Home</a><div class="wl-card"><p class="wl-kicker wl-up" style="--d:0">MY REVOLUTION</p><div class="wl-emb-wrap"><svg class="wl-emblem wl-bfly" viewBox="0 0 200 200" aria-hidden="true" focusable="false"><defs><radialGradient id="wlGlow"><stop offset="0" stop-color="#F6E2AE" stop-opacity=".5"/><stop offset=".55" stop-color="#D2B475" stop-opacity=".13"/><stop offset="1" stop-color="#D2B475" stop-opacity="0"/></radialGradient><linearGradient id="wlGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8E7B8"/><stop offset=".5" stop-color="#D9BA78"/><stop offset="1" stop-color="#B8935A"/></linearGradient></defs><circle class="wl-glow" cx="100" cy="100" r="98" fill="url(#wlGlow)"/><circle class="wl-l wl-ring" cx="100" cy="100" r="92" pathLength="1"/><g class="wl-wing wl-wing-l"><path class="wl-l wl-fill wl-g1" pathLength="1" d="M97 88 C84 64 52 34 30 36 C12 38 8 62 20 80 C30 95 62 100 97 96"/><path class="wl-l wl-fill wl-g1" pathLength="1" d="M97 100 C76 100 36 104 28 124 C22 142 36 164 54 160 C74 156 90 132 97 110"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M97 90 C80 76 58 62 36 48"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M97 92 C76 84 50 76 24 70"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M97 95 C78 94 52 94 28 88"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M70 84 C66 72 64 60 64 48"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M50 90 C46 82 44 72 44 62"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M97 102 C80 112 62 126 44 146"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M97 101 C76 108 54 112 34 118"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M66 122 C60 130 56 140 54 150"/><path class="wl-l wl-ant wl-g3" pathLength="1" d="M98 72 C94 58 86 46 74 38"/><circle class="wl-dot" cx="30" cy="36" r="2.6"/><circle class="wl-dot" cx="20" cy="80" r="2.0"/><circle class="wl-dot" cx="28" cy="124" r="2.0"/><circle class="wl-dot" cx="54" cy="160" r="2.4"/><circle class="wl-dot" cx="36" cy="48" r="1.6"/><circle class="wl-dot" cx="24" cy="70" r="1.6"/><circle class="wl-dot" cx="44" cy="146" r="1.6"/><circle class="wl-dot" cx="74" cy="38" r="2.2"/></g><g class="wl-wing wl-wing-r"><path class="wl-l wl-fill wl-g1" pathLength="1" d="M 103 88 C 116 64 148 34 170 36 C 188 38 192 62 180 80 C 170 95 138 100 103 96"/><path class="wl-l wl-fill wl-g1" pathLength="1" d="M 103 100 C 124 100 164 104 172 124 C 178 142 164 164 146 160 C 126 156 110 132 103 110"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 103 90 C 120 76 142 62 164 48"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 103 92 C 124 84 150 76 176 70"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 103 95 C 122 94 148 94 172 88"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 130 84 C 134 72 136 60 136 48"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 150 90 C 154 82 156 72 156 62"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 103 102 C 120 112 138 126 156 146"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 103 101 C 124 108 146 112 166 118"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 134 122 C 140 130 144 140 146 150"/><path class="wl-l wl-ant wl-g3" pathLength="1" d="M 102 72 C 106 58 114 46 126 38"/><circle class="wl-dot" cx="170" cy="36" r="2.6"/><circle class="wl-dot" cx="180" cy="80" r="2.0"/><circle class="wl-dot" cx="172" cy="124" r="2.0"/><circle class="wl-dot" cx="146" cy="160" r="2.4"/><circle class="wl-dot" cx="164" cy="48" r="1.6"/><circle class="wl-dot" cx="176" cy="70" r="1.6"/><circle class="wl-dot" cx="156" cy="146" r="1.6"/><circle class="wl-dot" cx="126" cy="38" r="2.2"/></g><path class="wl-body" d="M100 72 C104 80 104 112 100 134 C96 112 96 80 100 72 Z"/><circle class="wl-head" cx="100" cy="70" r="3.2"/><path class="wl-star" d="M100,80 C102,96 106,100 122,102 C106,104 102,108 100,124 C98,108 94,104 78,102 C94,100 98,96 100,80 Z"/><circle class="wl-core" cx="100" cy="102" r="2.2"/></svg><div class="wl-parts" aria-hidden="true"></div></div><h1 class="wl-title wl-up" style="--d:1">Your transformation starts here.</h1><p class="wl-lead wl-up" style="--d:2">Most people aren\'t one breakthrough away — they\'re one realization away.</p><p class="wl-sub wl-up" style="--d:3">Discover what\'s keeping you from experiencing the change you desire and unlock a personalized path forward.</p><hr class="wl-div wl-up" style="--d:4"><div class="wl-row wl-up" style="--d:5"><span class="wl-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8"/><path d="M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8"/><path d="M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16"/><path d="M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="12" cy="12" r="2.6"/><path d="M12 6.8v1.6M12 15.6v1.6M6.8 12h1.6M15.6 12h1.6"/></svg></span><span class="wl-row-txt"><b>Discover what\'s holding you back</b><small>Uncover the patterns influencing your current experience.</small></span></div><div class="wl-row wl-up" style="--d:6"><span class="wl-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4c.6 4.2 2.2 5.8 6.4 6.4-4.2.6-5.8 2.2-6.4 6.4-.6-4.2-2.2-5.8-6.4-6.4C8.8 9.8 10.4 8.2 11 4Z"/><path d="M18.5 15.5c.25 1.6.9 2.25 2.5 2.5-1.6.25-2.25.9-2.5 2.5-.25-1.6-.9-2.25-2.5-2.5 1.6-.25 2.25-.9 2.5-2.5Z"/></svg></span><span class="wl-row-txt"><b>Receive your personalized Revolution</b><small>Activations and guidance tailored specifically to you.</small></span></div><div class="wl-row wl-up" style="--d:7"><span class="wl-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h16"/><path d="M5 15.5l4.5-4.5 3.5 3 6-6.5"/><path d="M15 7.5h4v4"/></svg></span><span class="wl-row-txt"><b>Witness your transformation</b><small>Recognize what\'s shifting as your Revolution evolves with you.</small></span></div><a class="wl-btn wl-up" style="--d:8" href="index.html?v='+(MM.V||'')+'#assessment" data-t="empty-start">Begin My Revolution</a><p class="wl-foot wl-up" style="--d:9">Personalized to you. Designed to evolve with you.</p></div></div>';
};
/* Welcome intro animation: once per app session (sessionStorage), ?intro=1 forces it, tap anywhere skips, reduced motion = simple fade. */
function welcomeIntro(){
  var w=document.querySelector('.wl'); if(!w)return;
  var force=/[?&]intro=1(&|$)/.test(location.search), seen=false;
  try{seen=sessionStorage.getItem('mm_welcome_intro')==='1'}catch(e){}
  var reduce=false; try{reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  w.classList.remove('wl-intro','wl-fade','wl-done');
  if(seen&&!force){ w.classList.add('wl-done'); return; }
  try{sessionStorage.setItem('mm_welcome_intro','1')}catch(e){}
  var parts=w.querySelector('.wl-parts');
  if(parts&&!parts.childNodes.length){ for(var i=0;i<18;i++){ var s=document.createElement('i');
      var ang=(i/18)*Math.PI*2+Math.random()*0.3, dist=70+Math.random()*70;
      s.style.setProperty('--x',Math.round(Math.cos(ang)*dist)+'px'); s.style.setProperty('--y',Math.round(Math.sin(ang)*dist)+'px');
      s.style.setProperty('--pd',(0.6+Math.random()*1.1).toFixed(2)+'s'); s.style.setProperty('--ps',(2+Math.random()*3).toFixed(1)+'px');
      parts.appendChild(s);} }
  if(!reduce){ /* Dec 11 2026: emblem draws big and centered in the viewport, then shrinks up into its small spot at the top of the card */
    var wrap=w.querySelector('.wl-emb-wrap');
    if(wrap){ var r=wrap.getBoundingClientRect(), lw=wrap.offsetWidth||r.width, lh=wrap.offsetHeight||r.height, vw=window.innerWidth, vh=window.innerHeight;
      var big=Math.min(vw*0.86,(vh-120)*0.86), sc=big/Math.max(lw,1);
      var dx=(vw/2)-(r.left+lw/2), dy=(vh/2)-(r.top+lh/2);
      wrap.style.setProperty('--sx',sc.toFixed(3)); wrap.style.setProperty('--dx',Math.round(dx)+'px'); wrap.style.setProperty('--dy',Math.round(dy)+'px'); }
  }
  w.classList.add(reduce?'wl-fade':'wl-intro');
  var finish=function(){ w.classList.remove('wl-intro','wl-fade'); w.classList.add('wl-done'); w.removeEventListener('click',skip,true); clearTimeout(timer); };
  var skip=function(e){ if(e.target.closest&&e.target.closest('.wl-btn'))return; finish(); };
  var timer=setTimeout(finish, reduce?900:4900);
  w.addEventListener('click',skip,true);
}
S.notset=function(){ return S.empty(); };
S.details=function(k){
  k=k||st.cat||'energy';var c=cat(k),pi=phaseOf(DAY);
  return '<div class="flow-top"><a class="back" href="#/dashboard/'+k+'" data-t="details-back">← My Revolution</a></div>'+
    '<p class="dash-word" style="margin:8px 0 12px">My Journey &amp; Progress</p>'+
    '<h1 class="rev-name" style="font-size:26px">'+esc(c.name)+'</h1>'+
    '<p class="rev-out" style="margin-bottom:8px">'+outcome(c)+'</p>'+
    '<div class="dash-block" data-view="details-where"><p class="dash-label">Where you are</p>'+whereHtml(pi)+'</div>'+
    '<div class="dash-block" data-view="details-scores"><p class="dash-label">Your scores</p><p class="muted" style="margin-bottom:10px">'+avg(D.SCORE.start)+' → '+avg(D.SCORE.now)+' · re-checked every 2 weeks</p>'+scoresHtml(c)+'</div>'+
    '<div class="dash-block" data-view="details-phases"><p class="dash-label">The four phases</p>'+phasesHtml(pi)+'</div>'+
    '<div class="dash-block"><a class="link" href="#/report/'+k+'" data-t="details-report">Your Month 1 Report →</a></div>'+
    '<a class="btn ghost" style="margin-top:28px" href="#/dashboard/'+k+'" data-t="details-back-btn">Back to my Revolution</a>';
};
S.shifts=function(k){
  k=k||st.cat||'energy';var c=cat(k);
  return '<div class="flow-top"><a class="back" href="#/dashboard/'+k+'" data-t="shifts-back">← My Revolution</a></div>'+
    '<p class="dash-word" style="margin:8px 0 12px">My Shifts &amp; History</p>'+
    '<h1 class="rev-name" style="font-size:26px">'+esc(c.name)+'</h1>'+
    (DEMO?'<div class="dash-block" style="margin-top:28px" data-view="shifts-collect">'+collectHtml()+'</div>':'')+
    '<div class="dash-block" data-view="shifts-list"'+(DEMO?'':' style="margin-top:28px"')+'><p class="dash-label">Your shifts</p>'+(DEMO?shiftsHtml(c):'<p class="muted">Nothing here yet. The shifts you notice will show up here.</p>')+'</div>'+
    pastRevolutionsHtml()+
    '<a class="btn ghost" style="margin-top:28px" href="#/dashboard/'+k+'" data-t="shifts-back-btn">Back to my Revolution</a>';
};
S.deeper=function(k){
  k=k||st.cat||'energy';
  return '<div class="flow-top"><a class="back" href="#/dashboard/'+k+'" data-t="deeper-back">← My Revolution</a></div>'+
    '<p class="dash-word" style="margin:8px 0 12px">Go Deeper</p>'+
    '<h1 class="rev-name">Go deeper with Rachael</h1>'+
    '<p class="rev-out" style="margin-top:4px">When you are ready, there are ways to keep going.</p>'+
    '<div class="dash-block"><p class="muted">'+(NO90?'When you reach your milestone, you’ll get':'At the end of your 90 days, you’ll get')+' a full progress report, and an invitation to go further if you want it — into the Clear Channel Method, mentorship, or certification.</p><p class="muted" style="margin-top:14px">Nothing here is required. This is here when it feels like the right next step.</p></div>'+
    '<a class="btn ghost" style="margin-top:28px" href="#/dashboard/'+k+'" data-t="deeper-back-btn">Back to my Revolution</a>';
};
/* ===== Dec 11 2026: simplified Month 1 report. Three sections, built only from what the member actually answered or recorded. ===== */
function lcFirst(t){t=String(t||'').trim();return /^I\b/.test(t)?t:t.charAt(0).toLowerCase()+t.slice(1)}
function endDot(t){t=String(t||'').trim();return !t?'':(/[.!?]$/.test(t)?t:t+'.')}
function joinAnd(a){a=a.filter(Boolean);return a.length<=1?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}
function reportLogs(){ // check-ins saved by the daily check-in, from the start of this Revolution up to today
  var t=isoToday();return DLOGS.filter(function(l){return l&&l.date&&l.date>=START_ISO&&l.date<=t&&l.answers}).sort(function(a,b){return a.date<b.date?-1:1})}
function indChange(logs,n){ // first vs latest recorded value for one personal indicator (0–10)
  var v=logs.map(function(l){return l.answers['ind'+n]}).filter(isNum);
  return v.length>=2?{first:v[0],last:v[v.length-1],diff:v[v.length-1]-v[0]}:null}
function stateChange(logs,id){
  var v=logs.map(function(l){return l.answers[id]}).filter(isNum);
  return v.length>=2?{first:v[0],last:v[v.length-1],diff:v[v.length-1]-v[0]}:null}
function doneActivations(){ // weekly activations the member marked as done
  try{var d=JSON.parse(localStorage.getItem('mm_drip')||'null');if(!d||d.joinedAt!==(REV.at||''))return [];
    return (d.delivered||[]).filter(function(x){return x&&x.done}).map(function(x){return x.title}).filter(Boolean)}catch(e){return []}}
function pctRing(pct,label){
  var has=pct!=null&&isFinite(pct);
  return '<div class="rl-ring rp-ring">'+ring10Svg(has?Math.max(0,Math.min(100,pct))/10:null).replace(/<text class="rl-ring-n"[\s\S]*?<\/text>/,'<text class="rl-ring-n rp-ring-pct" x="48" y="55" text-anchor="middle">'+(has?Math.round(pct)+'%':'—')+'</text>')+
    '<p class="rp-ring-l">'+label+'</p></div>';
}
function toPct10(v){return v==null?null:Math.round(v*10)}
S.report=function(k){
  k=k||st.cat||'energy';
  var M=MBR||{}, logs=reportLogs(), h='', isEx=!RESULTS&&!(REC&&REC.revolution);
  var inds=(REV.indicators||[]).filter(function(i){return i&&i.label}).slice(0,3);
  h+='<p class="rl-label rp-top-label">MY REVOLUTION</p>';
  h+='<div class="rp rp-card" data-view="report">';
  h+='<p class="rp-kicker">✧ MONTH 01 REPORT ✧</p>';
  h+='<h1 class="rp-title">Look how far you’ve come.</h1>';
  h+='<p class="rp-area">'+esc(AREALABEL)+' · '+esc(REV.name||'')+'</p>';

  // Rings: Where you began (assessment starting point) → Where you are (latest point of the blended progress line)
  var starts=inds.map(indStart10).filter(function(v){return v!=null});
  var beganPct=REV.baseline!=null?Number(REV.baseline):(starts.length?toPct10(avgNums(starts)):null);
  var series=blendSeries(isEx), lastPt=series.pts.filter(function(p){return p.v!=null}).slice(-1)[0];
  var hasNow=logs.length>0||doneActivationList().length>0;
  var nowPct=hasNow&&lastPt?toPct10(lastPt.v):null;
  h+='<div class="rp-rings" data-view="report-rings">'+pctRing(beganPct,'Where you began')+'<span class="rp-arrow" aria-hidden="true">→</span>'+pctRing(nowPct,'Where you are')+'</div>';
  if(nowPct==null) h+='<p class="rp-note">Not enough check-ins yet to show where you are now.</p>';
  h+='<div class="rp-chart" data-view="report-chart"><p class="fd-lab rl-lab">My Progress</p>'+progressSvg(null,isEx)+(isEx?'<p class="rl-example">Example progress</p>':'')+'</div>';

  // Wins as short chips, only from real data
  var chips=[];
  inds.forEach(function(it,n){var st0=indStart10(it);var vals=logs.map(function(l){return l.answers['ind'+n]}).filter(isNum);
    if(st0!=null&&vals.length){var d=Math.round((avgNums(vals)-st0)*10)/10; if(d>=0.5) chips.push('+'+d+' '+lcFirst(it.label));}});
  var stk=streakFromLogs(); if(stk>=2) chips.push(stk+'-day streak');
  var dn=doneActivationList().length; if(dn) chips.push(dn+(dn===1?' activation done':' activations done'));
  if(logs.length) chips.push(logs.length+(logs.length===1?' check-in':' check-ins'));
  var best=null; logs.forEach(function(l){var v=inds.map(function(_,n){return l.answers['ind'+n]}).filter(isNum); if(!v.length)return; var a=avgNums(v); if(!best||a>best.v) best={v:a,d:l.date}});
  if(best&&logs.length>=2){var bd=new Date(best.d+'T12:00:00'); chips.push('Best day: '+bd.toLocaleDateString('en-US',{month:'short',day:'numeric'}));}
  if(chips.length) h+='<div class="rp-chips" data-view="report-wins">'+chips.map(function(c){return '<span class="rp-chip">'+esc(c)+'</span>'}).join('')+'</div>';

  // Original intention (mapped from the old "Where You Began")
  var goal=String(REV.goal||REV.outcome||'').trim();
  if(goal) h+='<div class="rp-intent" data-view="report-intention"><p class="rp-lab">YOUR ORIGINAL INTENTION</p><p class="rp-intent-t">'+esc(endDot(goal))+'</p></div>';

  // 01 · What's Changed: one row per indicator, start% → now% (average of their check-in answers)
  h+='<div class="rp-sec" data-view="report-changed"><p class="rp-sec-k">01 · WHAT’S CHANGED</p>';
  var ups=[],downs=[],anyNow=false;
  inds.forEach(function(it,n){
    var st0=indStart10(it);
    var vals=logs.map(function(l){return l.answers['ind'+n]}).filter(isNum);
    var now=vals.length?avgNums(vals):null; if(now!=null) anyNow=true;
    if(st0!=null&&now!=null){ if(now>st0+0.5) ups.push(it); else if(now<st0-0.5) downs.push(it); }
    var s0=toPct10(st0), n0=toPct10(now);
    h+='<div class="rp-ind"><div class="rp-ind-top"><span>'+esc(it.label)+'</span><b>'+(s0==null?'—':s0+'%')+' <i>→</i> '+(n0==null?'—':n0+'%')+'</b></div>';
    h+='<div class="rp-bar"><span class="rp-bar-start" style="width:'+(s0||0)+'%"></span>'+(n0!=null?'<span class="rp-bar-now" style="width:'+n0+'%"></span>':'')+'</div></div>';
  });
  if(!anyNow) h+='<p class="rp-note">Not enough check-ins yet. Your answers will show here.</p>';

  h+='</div>';

  // 02 · Your Next 30 Days
  var focus=M.primaryName||REV.name||'';
  h+='<div class="rp-sec" data-view="report-next"><p class="rp-sec-k">02 · YOUR NEXT 30 DAYS</p>';
  if(focus) h+='<p class="rp-next-t">Keep going with '+esc(focus)+'.</p>';
  var wk=dripLoad(), cur=wk&&wk.info&&wk.info.current;
  if(cur&&cur.title){
    var art=artFor(cur.slug,cur.title);
    var rArt=artFor(cur.slug,cur.title);
    h+='<p class="fd-lab rl-lab rp-act-k">YOUR RECOMMENDED ACTIVATION</p><a class="rl-act" href="'+actHref(cur.slug)+'"'+ACT_TGT+' data-t="report-activation"><span class="rl-act-ico'+(rArt?' has-art':'')+'"'+(rArt?' style="background-image:url('+rArt+')"':'')+'>'+(rArt?'':PLAYF)+'</span><span class="rl-act-txt"><b>'+esc(cur.title)+'</b><small>'+esc(cur.why||'Chosen for your next step')+'</small></span><span class="chev">›</span></a>';
      '<span class="rp-act-ico'+(art?' has-art':'')+'"'+(art?' style="background-image:url('+art+')"':'')+'>'+(art?'':'🎧')+'</span>'+
      '<b>'+esc(cur.title)+'</b><span class="chev">›</span></div></div>';
  }
  h+='</div>';

  // Gentle optional invite (existing Go Deeper page) and return button
  h+='</div>'+liveDeeperHtml()+'<div class="rp">';
  var indGain=false;
  inds.forEach(function(it,n){var st0=indStart10(it);var vals=logs.map(function(l){return l.answers['ind'+n]}).filter(isNum);
    if(st0!=null&&vals.length&&avgNums(vals)-st0>=1) indGain=true;});
  var gained=indGain||(nowPct!=null&&beganPct!=null&&nowPct>=beganPct+10);
  h+='<p class="rp-reflect" data-view="report-reflect"><span aria-hidden="true">✧</span> '+(nowPct==null?'You’re just getting started. Every check-in counts.':gained?'We’re seeing improvements. You’re on track.':'Keep going, even when the changes feel small.')+'</p>';
  h+='<p class="rp-keep">Keep going. You’re doing it right.</p>';
  h+='<a class="rp-return" href="#/dashboard/'+k+'" data-t="report-continue">Return to My Revolution</a>';
  h+='</div>';
  return h;
};

/* ===== Dec 11 2026: mark a Revolution complete and start a new one (mockup only) ===== */
var REV_HISTORY_KEY='mm_rev_history';
function revHistory(){try{var a=JSON.parse(localStorage.getItem(REV_HISTORY_KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function completeModalHtml(){
  return '<div class="mm-confirm" id="mm-complete" hidden role="dialog" aria-modal="true" aria-label="Is your Revolution complete?"><div class="mm-confirm-back" data-complete-no></div>'+
    '<div class="mm-confirm-box"><p class="mm-confirm-t">Is your Revolution complete?</p>'+
    '<button type="button" class="mm-confirm-yes" data-complete-yes>Yes</button><button type="button" class="mm-confirm-no" data-complete-no>Not yet</button></div></div>';
}
function archiveAndRestart(){
  function get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
  var recKey=(window.MM&&MM.REC_KEY)||'mr_mock_rec_mock-new@example.com';
  var entry={completedAt:new Date().toISOString(), startDate:(REC&&REC.startDate)||chartStartIso(), name:REV.name||'', area:AREALABEL,
    category:REV.category||'', indicators:REV.indicators||[], goal:REV.goal||'', baseline:REV.baseline!=null?REV.baseline:null,
    results:get('mm_app_results'), record:get(recKey), logs:get('mm_daily_logs')||[], opens:get('mm_open_days')||[], drip:get('mm_drip'), plan:get('mm_daily_plan')};
  try{var pts=blendSeries(false).pts.filter(function(p){return p.v!=null});entry.progress=pts.map(function(p){return {day:p.day,v:Math.round(p.v*100)/100}})}catch(e){}
  var hist=revHistory(); hist.push(entry);
  try{
    localStorage.setItem(REV_HISTORY_KEY,JSON.stringify(hist));
    ['mm_app_results',recKey,'mm_prev_rec','mm_daily_logs','mm_drip','mm_daily_plan','mm_open_days','rh_myrev_mock-new@example.com'].forEach(function(k){localStorage.removeItem(k)});
    Object.keys(localStorage).filter(function(k){return k.indexOf('mm_daily_draft_')===0}).forEach(function(k){localStorage.removeItem(k)});
  }catch(e){}
  track('tap','revolution-complete');
  try{window.mmBf&&window.mmBf.show()}catch(e){}
  location.href='index.html?v='+(MM.V||'')+'#assessment';
}
document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('[data-complete-open],[data-complete-yes],[data-complete-no]'); if(!t)return;
  var m=document.getElementById('mm-complete');
  if(t.hasAttribute('data-complete-open')){ if(m)m.hidden=false; return; }
  if(t.hasAttribute('data-complete-yes')){ archiveAndRestart(); return; }
  if(m)m.hidden=true;
});
function pastRevolutionsHtml(){
  var hist=revHistory(); if(!hist.length) return '';
  function fmt(iso){try{var d=new Date(iso.length===10?iso+'T12:00:00':iso);return d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}catch(e){return iso}}
  return '<div class="dash-block" data-view="past-revolutions"><p class="dash-label">Past Revolutions</p>'+hist.slice().reverse().map(function(x){
    var logs=(x.logs||[]).length, inds=(x.indicators||[]).map(function(i){return i.label}).filter(Boolean);
    return '<div class="mm-past"><p class="mm-past-t">'+esc(x.area||'')+' · '+esc(x.name||'')+'</p><p class="mm-past-d">Started '+esc(fmt(x.startDate||''))+' · Completed '+esc(fmt(String(x.completedAt||'').slice(0,10)))+'</p>'+
      (inds.length?'<p class="mm-past-i">'+esc(inds.join(' · '))+'</p>':'')+
      '<p class="mm-past-d">'+(logs===1?'1 daily check-in':logs+' daily check-ins')+(x.baseline!=null?' · Starting point '+esc(String(x.baseline))+'%':'')+'</p></div>';
  }).join('')+'</div>';
}

var LIVE_DEEPER_HTML="<div class=\"mlv5-deeper\" data-view=\"deeper\">\n      <div class=\"mlv5-gd-frame\">\n        <p class=\"mlv5-gd-eye\">When you want more</p>\n        <h3 class=\"mlv5-gd-title\">Go Deeper With Rachael</h3>\n        <p class=\"mlv5-gd-sub\">Work with Rachael</p>\n        <a class=\"mlv5-gd-card\" data-mlv5-book=\"1\" href=\"https://www.rachaelsbutterflyeffect.com/offers/tcwMWNz4\" target=\"_blank\" rel=\"noopener\">\n          <span class=\"mlv5-gd-copy\">\n            <span class=\"ttl\">Book a 1-1 with Rachael</span>\n            <span class=\"line\">Sit with her for 30 minutes.</span>\n          </span>\n          <span class=\"act\">Book \u2192</span>\n        </a>\n        <a class=\"mlv5-gd-card\" data-program-source=\"go_deeper\" href=\"https://activation-quiz-mockup.vercel.app/\" target=\"_blank\" rel=\"noopener\">\n          <span class=\"mlv5-gd-copy\">\n            <span class=\"ttl\">Find Your Next Step</span>\n            <span class=\"line\">Answer a few questions and see which program fits you now.</span>\n          </span>\n          <span class=\"act\">See \u2192</span>\n        </a>\n      </div>\n    </div>";
function liveDeeperHtml(){return LIVE_DEEPER_HTML}
/* ===== Dec 11 2026: Your Revolution Details v2 (What’s changing + personal progress message + two big buttons) ===== */
function detailsStats(){
  var logs=reportLogs(), inds=indList();
  var rows=inds.map(function(it,n){
    var st0=indStart10(it), vals=logs.map(function(l){return l.answers['ind'+n]}).filter(isNum);
    var now=vals.length?Math.round(avgNums(vals)*10)/10:null;
    return {label:it.label||'',start:st0,now:now,n:vals.length};
  });
  var withNow=rows.filter(function(r){return r.now!=null&&r.start!=null});
  var startAvg=withNow.length?avgNums(withNow.map(function(r){return r.start})):null;
  var nowAvg=withNow.length?avgNums(withNow.map(function(r){return r.now})):null;
  // best indicator: biggest gain vs start
  var best=null; withNow.forEach(function(r){var d=r.now-r.start; if(!best||d>best.d) best={d:d,label:r.label}});
  // recent: last 3 check-ins vs the ones before
  var per=logs.map(function(l){var v=inds.map(function(_,n){return l.answers['ind'+n]}).filter(isNum);return v.length?avgNums(v):null}).filter(function(v){return v!=null});
  var recentDip=false, recentUp=false;
  if(per.length>=4){var last3=avgNums(per.slice(-3)), before=avgNums(per.slice(0,-3)); recentDip=last3<before-0.5; recentUp=last3>before+0.5;}
  else if(per.length>=2){recentDip=per[per.length-1]<per[per.length-2]-1;}
  return {logs:logs,rows:rows,days:per.length,startAvg:startAvg,nowAvg:nowAvg,diff:(startAvg!=null&&nowAvg!=null)?nowAvg-startAvg:null,best:best,recentDip:recentDip,recentUp:recentUp};
}
function detailsMessage(S2){
  var focus=(MBR&&MBR.primaryName)||REV.name||AREALABEL;
  var bestName=S2.best&&S2.best.d>=1?lcFirst(S2.best.label):null;
  if(!S2.days||S2.diff==null) return {tier:'none',text:'Your starting point for '+focus+' is set. Check in each day to see what’s changing.'};
  if(S2.days<3) return {tier:'early',text:'You’ve started checking in. Keep going with '+focus+'.'};
  if(S2.recentDip&&S2.diff>=0.5) return {tier:'dip-after-gain',text:'One hard day doesn’t erase your progress with '+focus+'. Keep going.'};
  if(S2.recentDip) return {tier:'dip',text:'Some days feel harder. One hard day doesn’t erase your progress with '+focus+'.'};
  if(S2.diff>=2) return {tier:'strong',text:'Your progress is going great'+(bestName?', especially with '+bestName:'')+'. Keep going.'};
  if(S2.diff>=0.5) return {tier:'small',text:'You’re making progress with '+focus+', even if it feels small. Keep going.'};
  if(S2.diff<=-0.5) return {tier:'lower',text:'Things feel heavier right now. Keep going with '+focus+'. You’re doing it right.'};
  if(S2.recentUp) return {tier:'steady-up',text:'Your recent check-ins are moving up. Keep going with '+focus+'.'};
  return {tier:'steady',text:'You’re holding steady with '+focus+'. Every check-in counts. Keep going.'};
}
function detailsV2Html(k){
  var S2=detailsStats(), msg=detailsMessage(S2), h='';
  h+='<div class="fd-card dv2-box" data-view="changing"><p class="dv2-k">What’s changing</p>';
  S2.rows.forEach(function(r){
    var s0=r.start==null?'—':r.start+'/10', n0=r.now==null?'—':(Math.round(r.now*10)/10)+'/10';
    var cls=r.now!=null&&r.start!=null?(r.now>r.start+0.5?' up':r.now<r.start-0.5?' down':''):'';
    h+='<div class="dv2-row"><span class="dv2-name">'+esc(r.label)+'</span><span class="dv2-val"><span>'+s0+'</span><i>→</i><b class="dv2-now'+cls+'">'+n0+'</b></span></div>';
    var sp=r.start==null?0:r.start*10, np=r.now==null?null:r.now*10;
    h+='<div class="rp-bar dv2-bar"><span class="rp-bar-start" style="width:'+sp+'%"></span>'+(np!=null?'<span class="rp-bar-now" style="width:'+np+'%"></span>':'')+'</div>';
  });
  if(S2.days<1) h+='<p class="dv2-note">Not enough check-ins yet. Your answers will show here.</p>';
  else h+='<p class="dv2-note">Start → your check-in average'+(S2.days===1?' from 1 check-in':' from '+S2.days+' check-ins')+'</p>';
  h+='</div>';
  h+='<div class="dv2-msg" data-view="progress-message" data-tier="'+msg.tier+'"><span aria-hidden="true">✧</span> '+esc(msg.text)+'</div>';
  if(monthPassed()) h+='<a class="dv2-btn" href="#/report/'+k+'" data-t="dashboard-report-card">My 1 Month Report</a>'; /* Dec 12 2026: only once a month has really passed */
  else h+=todayLogV2()?'<div class="dv2-btn dv2-btn-alt dv2-today" data-view="details-today">Checked in today 🦋</div>':'<a class="dv2-btn dv2-btn-alt dv2-today" href="'+dHref()+'" data-t="details-today-checkin">Begin Daily Check-In</a>'; /* before a month: today's check-in instead of any month or report label */
  h+='<a class="dv2-btn dv2-btn-alt" href="#/shifts/'+k+'" data-t="dashboard-shifts">My Shifts &amp; History</a>';
  return h;
}

/* ===== Dec 11 2026: "Mark as done" on the Your activation this week card (main page) =====
   Members with a weekly queue use the existing mm_drip record (same as the old Details "Mark as done"), so celebrations and the progress line read it.
   The ?demo=1 sample has no weekly queue, so its done mark is kept in its own slot, "mm_demo_act_done", read only for the demo. */
function demoDoneList(){ if(!DEMO) return []; try{var a=JSON.parse(localStorage.getItem('mm_demo_act_done')||'[]');return Array.isArray(a)?a:[]}catch(e){return []} }
function actDoneHtml(cur,title,slug){
  var done;
  if(cur) done=!!cur.done;
  else if(DEMO) done=demoDoneList().some(function(x){return x&&x.slug===slug});
  else return '';
  if(done) return '<div class="rl-done-wrap"><span class="rl-done" data-view="activation-done">Done this week ✓</span></div>';
  return '<div class="rl-done-wrap"><button type="button" class="rl-done-btn" data-act-done="1" data-slug="'+esc(slug||'')+'" data-title="'+esc(title||'')+'" data-t="activation-mark-done">Mark as done</button></div>';
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-act-done]'); if(!b)return;
  e.preventDefault();
  var x=dripLoad();
  if(x&&x.info&&x.info.current){ dripAct('done'); return; }
  if(DEMO){
    var a=demoDoneList(), slug=b.getAttribute('data-slug')||'';
    if(!a.some(function(y){return y&&y.slug===slug})) a.push({slug:slug,title:b.getAttribute('data-title')||'',doneAt:new Date().toISOString()});
    try{localStorage.setItem('mm_demo_act_done',JSON.stringify(a))}catch(e2){}
    track('tap','activation-mark-done'); route();
  }
});

function route(){
  closeCI();document.body.classList.remove('rl-sheet-open');
  var hh=(location.hash||'').replace(/^#\/?/,'').split('/');
  if(window.RHFlows&&(hh[0]==='assessment'||hh[0]==='check-in')){
    document.body.classList.remove('dash');document.body.classList.add('flowmode');
    document.getElementById('nav').style.display='none';
    window.scrollTo(0,0);window.RHFlows.render(hh[0],hh[1],app);
    return;
  }
  var h=(location.hash==='#notset'?'#/notset':(location.hash||'#/dashboard')).replace(/^#\/?/,'').split('/'),name=h[0]||'dashboard',arg=h[1],key=name==='start'?'start'+(arg||1):name;
  if(name==='details'){ /* Dec 11 2026: Explore my progress is gone; old links go back to the main page. */
    var dk=h[1]&&D.CATS[h[1]]?h[1]:(st.cat||'energy');
    try{history.replaceState(null,'','#/dashboard/'+dk)}catch(e){}
    name='dashboard';arg=dk;key='dashboard';h=['dashboard',dk];
  }
  var dashCat;
  if(name==='dashboard'){
    if(arg==='calm'){key='calm';dashCat=h[2]||st.cat||'energy'}
    else if(arg==='hybrid'){key='dashboard';dashCat=h[2]||st.cat||'energy'}
    else{key='dashboard';dashCat=arg||st.cat||'energy'}
    if(!D.CATS[dashCat])dashCat=st.cat||'energy';
  }
  if(/^(start[0-9]*|checkin|calm|deeper|notset)$/.test(key)&&key!=='notset'){ /* old 90-day pages are retired: send old links to the main page */
    try{history.replaceState(null,'','#/dashboard')}catch(e){}
    key='dashboard';name='dashboard';arg=undefined;h=['dashboard'];dashCat=st.cat||'energy';
  }
  if(key==='report'&&!monthPassed()){ /* Dec 12 2026: the report opens only once a month has really passed */ try{history.replaceState(null,'','#/dashboard')}catch(e){} key='dashboard';name='dashboard';arg=undefined;h=['dashboard'];dashCat=st.cat||'energy' }
  if(!S[key]){key='dashboard';name='dashboard';dashCat=dashCat||st.cat||'energy'}
  if(EMPTY&&!(window.RHFlows&&(hh[0]==='assessment'||hh[0]==='check-in'))){ /* no finished assessment: clean empty page */
    document.body.classList.remove('flowmode');document.body.classList.add('dash');
    document.getElementById('nav').style.display='';
    app.innerHTML=S.empty();welcomeIntro();window.scrollTo(0,0);return;
  }
  var inner=['dashboard','calm','report','details','shifts','deeper','notset'];
  document.body.classList.toggle('flowmode',/^start|checkin/.test(key));
  document.body.classList.toggle('dash',inner.indexOf(key)>-1);
  document.getElementById('nav').style.display=inner.indexOf(key)>-1?'':'none';
  var pass=(name==='dashboard'||key==='calm')?dashCat:(inner.indexOf(name)>-1?arg:undefined);
  app.innerHTML=S[key](pass);
  if(key==='dashboard') noteOpenDay();
  window.scrollTo(0,0);
  bind(key,dashCat);
  var id=key+((name==='dashboard'||inner.indexOf(name)>-1)?':'+(dashCat||arg||st.cat||'energy'):'');
  track('view',key,id);
  if(key==='start1'&&!st.started){st.started=1;save();track('start','revolution-flow')}
  setupObserver();
}
function bind(key,dashCat){
  app.querySelectorAll('[data-drip]').forEach(function(b){b.onclick=function(){dripAct(b.getAttribute('data-drip'))}});
  var dtb=document.getElementById('mm-det-btn'),dts=document.getElementById('mm-det-sheet');
  if(dtb&&dts){
    dtb.onclick=function(){dts.hidden=false;document.body.classList.add('rl-sheet-open');track('tap','details-open')};
    dts.querySelectorAll('[data-det-close]').forEach(function(x){x.onclick=function(){dts.hidden=true;document.body.classList.remove('rl-sheet-open');track('tap','details-close')}});
  }
  var ck=dashCat||st.cat||'energy';
  var open=document.getElementById('ci-open');
  if(open)open.addEventListener('click',function(){openCI(ck,todayLog(loadCI(ck))?'update':'new')});
  var qa=document.getElementById('qa-checkin');
  if(qa)qa.addEventListener('click',function(){openCI(ck,todayLog(loadCI(ck))?'update':'new')});

  app.querySelectorAll('[data-why]').forEach(function(b){b.onclick=function(){st.why=+b.dataset.why;save();app.querySelectorAll('[data-why]').forEach(function(x){x.classList.toggle('sel',x===b)});var n=document.getElementById('n1');n.style.opacity=1;n.style.pointerEvents='auto'}});
  app.querySelectorAll('[data-cat]').forEach(function(b){b.onclick=function(){if(st.cat!==b.dataset.cat){st.sub=null}st.cat=b.dataset.cat;save();location.hash='#/start/3'}});
  app.querySelectorAll('[data-sub]').forEach(function(b){b.onclick=function(){st.sub=+b.dataset.sub;save();app.querySelectorAll('[data-sub]').forEach(function(x){x.classList.toggle('sel',x===b)});var n=app.querySelector('.btn');n.style.opacity=1;n.style.pointerEvents='auto'}});
  var g=document.getElementById('goal');if(g)g.oninput=function(){st.goal=g.value;save()};
  app.querySelectorAll('input[type=range]').forEach(function(r){r.oninput=function(){document.getElementById('v'+r.dataset.q).textContent=r.value}});
  var b=document.getElementById('begin');if(b)b.addEventListener('click',function(){track('complete','checkin',Array.prototype.map.call(app.querySelectorAll('input[type=range]'),function(r){return +r.value}).join(','));st.cat=st.cat||'energy'; save();});
  var mb=document.getElementById('more-btn'),box=document.getElementById('more-box');
  if(mb&&box)mb.addEventListener('click',function(){
    var on=box.classList.toggle('on');
    mb.textContent=on?'Show less':'View today’s practices →';
    track('tap',on?'today-more-open':'today-more-close');
  });
}
var io;
function setupObserver(){ if(io)io.disconnect(); if(!('IntersectionObserver' in window))return; io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){track('view','section:'+e.target.getAttribute('data-view'));io.unobserve(e.target)}})},{threshold:.5});app.querySelectorAll('[data-view]').forEach(function(el){io.observe(el)})}
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeCI()});
window.addEventListener('hashchange',route);route();
})();
