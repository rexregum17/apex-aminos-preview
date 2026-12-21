/* Preview mockup only. Customer portal Research log tab (free bonus).
   Sample logs, weights and vials are example data. Entries are saved on this device only,
   and demo links skip saving. Nothing is sent or uploaded. */
(function(){
  var KEY = "apexCustomerResearch";
  var GOAL = 190;
  var PLAN_RUNS = 18;
  var BASE_RUNS = 17;
  var state = null;
  var filter = "all";
  var ctx = null;

  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function fmtDate(iso){
    var t = Date.parse(iso + (iso.length===10 ? "T12:00:00-05:00" : ""));
    if(!t) return iso;
    return new Date(t).toLocaleDateString("en-US", {month:"short", day:"numeric", year:"numeric", timeZone:"America/New_York"});
  }
  function fmtShort(iso){
    var t = Date.parse(iso + (iso.length===10 ? "T12:00:00-05:00" : ""));
    if(!t) return iso;
    return new Date(t).toLocaleDateString("en-US", {month:"short", day:"numeric", timeZone:"America/New_York"});
  }

  function seed(){
    return {
      logs: [
        {id:"s1", date:"2026-12-15", lot:"LOT-BPC-2517", item:"BPC-157", note:"Stored at -20 C, sealed", obs:"Label matches lot, seal intact", status:"Logged"},
        {id:"s2", date:"2026-12-08", lot:"LOT-BPC-2517", item:"BPC-157", note:"Moved to lab freezer, kept dry", obs:"Vials counted: 10 of 10", status:"Logged"},
        {id:"s3", date:"2026-11-28", lot:"LOT-BPC-2517", item:"BPC-157", note:"Received, checked against lab report", obs:"Lot label matches order APX-1028", status:"Logged"},
        {id:"s4", date:"2026-12-01", lot:"LOT-NAD-2540", item:"NAD+", note:"Packed by supplier", obs:"Lot assigned at packing", status:"Noted"},
        {id:"d1", date:"2026-12-22", lot:"LOT-BPC-2517", item:"BPC-157", note:"Stability check, every 7 days", obs:"Scheduled check", status:"Due"}
      ],
      weights: [
        {week:1, lb:214.0}, {week:2, lb:212.6}, {week:3, lb:211.4}, {week:4, lb:209.8},
        {week:5, lb:207.3}, {week:6, lb:205.0}, {week:7, lb:203.6}, {week:8, lb:201.9},
        {week:9, lb:200.2}, {week:10, lb:198.7}, {week:11, lb:197.4}, {week:12, lb:196.0}
      ],
      marked: {},
      photos: [],
      shelf: seedShelf(),
      vseq: 1,
      seq: 1
    };
  }
  function load(){
    state = seed();
    if(ctx && ctx.demo) return;
    try{
      var raw = localStorage.getItem(KEY);
      if(!raw) return;
      var s = JSON.parse(raw);
      if(s && Array.isArray(s.logs) && Array.isArray(s.weights)){
        state.logs = s.logs;
        state.weights = s.weights;
        state.marked = s.marked || {};
        state.photos = Array.isArray(s.photos) ? s.photos : [];
        state.seq = s.seq || 1;
        if(Array.isArray(s.shelf)){ state.shelf = s.shelf; state.vseq = s.vseq || 1; }
      }
    }catch(e){}
  }
  function save(){
    if(ctx && ctx.demo) return;
    try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){}
  }

  var LOTS = {
    "LOT-BPC-2517": {img:"assets/vial-bpc-157.webp", short:"BPC-157"},
    "LOT-RET-2501": {img:"assets/vial-retatrutide.webp", short:"Retatrutide"},
    "LOT-NAD-2540": {img:"assets/vial-nad.webp", short:"NAD+"}
  };
  function lotImg(lot){ return LOTS[lot] ? LOTS[lot].img : "assets/vial-bpc-157.webp"; }

  function runsLogged(){
    var n = BASE_RUNS;
    state.logs.forEach(function(l){ if(String(l.id).charAt(0)==="u" && l.status==="Logged") n++; });
    return n;
  }

  function ring(n){
    var size = 124, r = 54, sw = 10, c = 2*Math.PI*r;
    var total = Math.max(PLAN_RUNS, n);
    var pct = Math.max(0, Math.min(1, n/total));
    return '<div class="rl-ring"><svg width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" aria-hidden="true">'+
      '<circle cx="62" cy="62" r="'+r+'" stroke="rgba(255,255,255,.14)" stroke-width="'+sw+'" fill="none"/>'+
      '<circle cx="62" cy="62" r="'+r+'" stroke="#0EA5E9" stroke-width="'+sw+'" fill="none" stroke-linecap="round" stroke-dasharray="'+(c*pct).toFixed(1)+' '+c.toFixed(1)+'"/></svg>'+
      '<div class="rl-ring-c"><b>'+n+'<span>/'+total+'</span></b><span>runs logged</span></div></div>';
  }

  function hero(){
    var dots = "";
    for(var i=0;i<8;i++) dots += '<i'+(i<6?' class="on"':'')+'></i>';
    return '<section class="rl-hero">'+
      '<div class="rl-hero-bg" aria-hidden="true"></div>'+
      '<div class="rl-hero-in">'+
        '<div class="rl-eyebrow">Research log · Free bonus</div>'+
        '<h1>Your log, start to finish.</h1>'+
        '<p>Every lot from your Orders tab links in automatically. Track lab runs, storage notes, weight entries and reminders in one place, then export the full log.</p>'+
        '<div class="rl-acts"><button type="button" class="rl-btn cyan" data-rl="log-entry">+ Log entry</button>'+
        '<button type="button" class="rl-btn dark-ghost" data-rl="csv">Export CSV</button>'+
        '<button type="button" class="rl-btn dark-ghost" data-rl="pdf">Print PDF</button></div>'+
      '</div>'+
      '<div class="rl-hero-side">'+ ring(runsLogged()) +
        '<div class="rl-streak"><div class="l">Logging streak</div><div class="v">6 <small>weeks</small></div><div class="rl-dots">'+dots+'</div></div>'+
      '</div>'+
    '</section>';
  }

  function sortedWeights(){
    return state.weights.slice().sort(function(a,b){ return a.week-b.week; });
  }

  function weightChart(w, h, small){
    var pts = sortedWeights();
    var n = pts.length;
    var L = small ? 30 : 36, R = small ? 12 : 18, T = 26, B = 30;
    var maxWeek = Math.max(12, pts[n-1].week);
    var vals = pts.map(function(p){ return p.lb; });
    var lo = Math.min.apply(null, vals.concat([GOAL])) - 3;
    var hi = Math.max.apply(null, vals.concat([GOAL])) + 3;
    lo = Math.floor(lo/5)*5; hi = Math.ceil(hi/5)*5;
    function X(wk){ return L + (w-L-R) * (wk-1)/(maxWeek-1); }
    function Y(v){ return T + (h-T-B) * (1 - (v-lo)/(hi-lo)); }
    var d = "";
    pts.forEach(function(p,i){
      var x = X(p.week), y = Y(p.lb);
      if(i===0){ d = "M"+x.toFixed(1)+","+y.toFixed(1); return; }
      var px = X(pts[i-1].week), py = Y(pts[i-1].lb), mx = (px+x)/2;
      d += " C"+mx.toFixed(1)+","+py.toFixed(1)+" "+mx.toFixed(1)+","+y.toFixed(1)+" "+x.toFixed(1)+","+y.toFixed(1);
    });
    var area = d + " L"+X(pts[n-1].week).toFixed(1)+","+Y(lo).toFixed(1)+" L"+X(pts[0].week).toFixed(1)+","+Y(lo).toFixed(1)+" Z";
    var grid = "";
    var step = (hi-lo) > 30 ? 10 : 5;
    for(var v=lo; v<=hi; v+=step){
      grid += '<line x1="'+L+'" x2="'+(w-R)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'" stroke="#ececeb"/>'+
        '<text x="'+(L-7)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end" font-size="'+(small?10:11)+'" fill="#8a8d91">'+v+'</text>';
    }
    var gy = Y(GOAL);
    var goal = '<line x1="'+L+'" x2="'+(w-R)+'" y1="'+gy.toFixed(1)+'" y2="'+gy.toFixed(1)+'" stroke="#101112" stroke-width="1.5" stroke-dasharray="5 5" opacity=".55"/>'+
      '<text x="'+(w-R-2)+'" y="'+(gy-6).toFixed(1)+'" text-anchor="end" font-size="'+(small?10.5:11.5)+'" fill="#3d4043">Goal '+GOAL+' lb</text>';
    var first = pts[0], last = pts[n-1];
    var mid = null;
    pts.forEach(function(p){ if(p.week===6) mid = p; });
    var marks = [[first, "Start: "+fmtLb(first.lb), "start"]];
    if(mid && mid!==first && mid!==last) marks.push([mid, "Week 6: "+fmtLb(mid.lb), "middle"]);
    marks.push([last, (last.week===first.week ? "Start: " : "Now: ") + fmtLb(last.lb), "end"]);
    var mk = marks.map(function(m, idx){
      var p = m[0], x = X(p.week), y = Y(p.lb);
      var anchor = m[2];
      if(idx===marks.length-1 && marks.length===1) anchor = "start";
      var dx = anchor==="start" ? 6 : anchor==="end" ? -6 : 0;
      var ly = y - 12;
      if(anchor==="end" && Math.abs(y-gy) < 26) ly = y + 22;
      return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="5.5" fill="#fff" stroke="#0EA5E9" stroke-width="3"/>'+
        '<text x="'+(x+dx).toFixed(1)+'" y="'+ly.toFixed(1)+'" text-anchor="'+anchor+'" font-size="'+(small?11:12)+'" font-weight="500" fill="#101112">'+esc(m[1])+'</text>';
    }).join("");
    pts.forEach(function(p){
      if(p===first || p===last || p===mid) return;
      mk += '<circle cx="'+X(p.week).toFixed(1)+'" cy="'+Y(p.lb).toFixed(1)+'" r="2.5" fill="#0EA5E9" opacity=".55"/>';
    });
    var xl = '<text x="'+X(1).toFixed(1)+'" y="'+(h-8)+'" text-anchor="start" font-size="'+(small?10.5:11.5)+'" fill="#6b6e72">Week 1 · Start</text>';
    if(maxWeek > 6) xl += '<text x="'+X(6).toFixed(1)+'" y="'+(h-8)+'" text-anchor="middle" font-size="'+(small?10.5:11.5)+'" fill="#6b6e72">Week 6</text>';
    xl += '<text x="'+X(maxWeek).toFixed(1)+'" y="'+(h-8)+'" text-anchor="end" font-size="'+(small?10.5:11.5)+'" fill="#6b6e72">Week '+last.week+' · '+(last.week===1?"Start":"Now")+'</text>';
    return '<svg class="rl-chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Weight log chart, example data" font-family="Inter Tight, sans-serif">'+
      '<defs><linearGradient id="rlg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0EA5E9" stop-opacity=".28"/><stop offset="1" stop-color="#0EA5E9" stop-opacity=".02"/></linearGradient></defs>'+
      grid + goal + '<path d="'+area+'" fill="url(#rlg)"/>'+
      '<path d="'+d+'" fill="none" stroke="#0EA5E9" stroke-width="3" stroke-linecap="round"/>'+ mk + xl + '</svg>';
  }
  function fmtLb(v){
    var n = Math.round(v*10)/10;
    return (n % 1 === 0 ? String(n) : n.toFixed(1)) + " lb";
  }
  function signed(v){
    var n = Math.round(v*10)/10;
    if(n < 0) return "−" + Math.abs(n).toFixed(n % 1 === 0 ? 0 : 1) + " lb";
    if(n > 0) return "+" + n.toFixed(n % 1 === 0 ? 0 : 1) + " lb";
    return "0 lb";
  }

  function weightCard(small){
    var pts = sortedWeights();
    var start = pts[0].lb, cur = pts[pts.length-1].lb;
    return '<section class="rl-card rl-weight">'+
      '<div class="rl-hd"><div><h2>Weight log, start to finish</h2><div class="rl-sub">Weekly entries, Week 1 to Week '+pts[pts.length-1].week+'. <span class="ex">Example data</span></div></div>'+
      '<button type="button" class="rl-btn sm" data-rl="log-weight">+ Log weight</button></div>'+
      '<div class="rl-stats">'+
        '<div class="rl-stat"><div class="l">Start · Week '+pts[0].week+'</div><div class="v">'+fmtLb(start)+'</div></div>'+
        '<div class="rl-stat hl"><div class="l">Current · Week '+pts[pts.length-1].week+'</div><div class="v">'+fmtLb(cur)+'</div></div>'+
        '<div class="rl-stat"><div class="l">Total change</div><div class="v">'+signed(cur-start)+'</div></div>'+
        '<div class="rl-stat"><div class="l">Goal</div><div class="v">'+GOAL+' lb</div></div>'+
      '</div>'+
      (small ? weightChart(330, 230, true) : weightChart(600, 250, false)) +
      '<div class="rl-legend"><span><i></i>Weight</span><span><i class="g"></i>Goal</span></div>'+
    '</section>';
  }

  /* Compound log: dots per compound along a Week / Month / Year timeline. Example data. */
  var range = "month";
  var tipId = null;
  var DAY = 86400000;
  var COMPOUNDS = [
    {name:"BPC-157", spec:"5 mg", lot:"LOT-BPC-2517", color:"#0EA5E9"},
    {name:"Retatrutide", spec:"10 mg", lot:"LOT-RET-2501", color:"#1E3A8A"},
    {name:"NAD+", spec:"500 mg", lot:"LOT-NAD-2540", color:"#0F9D8A"}
  ];
  var HISTORY = [
    ["2026-01-14","BPC-157","Received, checked against lab report","Lot label matches order"],
    ["2026-02-10","NAD+","Stored at 2 to 8 C, sealed","Seal intact"],
    ["2026-03-05","Retatrutide","Received, checked against lab report","Vials counted: 10 of 10"],
    ["2026-03-24","BPC-157","Moved to lab freezer, kept dry","Label matches lot"],
    ["2026-04-16","NAD+","Storage check, kept sealed","Seal intact"],
    ["2026-05-12","BPC-157","Stored at -20 C, sealed","Label matches lot, seal intact"],
    ["2026-06-03","Retatrutide","Checked outer box on arrival","Box sealed"],
    ["2026-06-25","NAD+","Stored at 2 to 8 C, sealed","Vials counted: 10 of 10"],
    ["2026-07-15","BPC-157","Stability check, stored at -20 C, sealed","Seal intact"],
    ["2026-08-06","Retatrutide","Received, checked against lab report","Lot label matches order"],
    ["2026-08-27","NAD+","Storage check, kept sealed","Label matches lot"],
    ["2026-09-17","BPC-157","Stored at -20 C, sealed","Vials counted: 10 of 10"],
    ["2026-10-08","Retatrutide","Checked seal and lot label on arrival","Seal intact"],
    ["2026-10-29","NAD+","Stored at 2 to 8 C, sealed","Seal intact"],
    ["2026-11-12","BPC-157","Moved to lab freezer, kept dry","Label matches lot"],
    ["2026-12-03","Retatrutide","Shipped by supplier","Lot assigned at packing"]
  ];
  function dayNum(iso){
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso||""));
    if(!m) return NaN;
    return Date.UTC(+m[1], +m[2]-1, +m[3]) / DAY;
  }
  function isoOf(n){ return new Date(n*DAY).toISOString().slice(0,10); }
  function fmtDayN(n, withYear){
    return new Date(n*DAY).toLocaleDateString("en-US", withYear ? {month:"short", day:"numeric", year:"numeric", timeZone:"UTC"} : {month:"short", day:"numeric", timeZone:"UTC"});
  }
  function compIndex(item, lot){
    for(var i=0;i<COMPOUNDS.length;i++) if(COMPOUNDS[i].name===item || COMPOUNDS[i].lot===lot) return i;
    return -1;
  }
  function compoundPoints(){
    var pts = [];
    HISTORY.forEach(function(h, i){
      var ci = compIndex(h[1], "");
      pts.push({id:"h"+i, day:dayNum(h[0]), ci:ci, lot:COMPOUNDS[ci].lot, note:h[2], obs:h[3], status:"Logged", history:true});
    });
    state.logs.forEach(function(l){
      if(l.status==="Due") return;
      var ci = compIndex(l.item, l.lot);
      if(ci < 0) return;
      var d = dayNum(l.date);
      if(!isFinite(d)) return;
      pts.push({id:String(l.id), day:d, ci:ci, lot:l.lot, note:l.note, obs:l.obs, status:l.status, history:false});
    });
    return pts;
  }
  function latestDay(pts){
    var end = dayNum("2026-12-21");
    pts.forEach(function(p){ if(!p.history && p.day > end) end = p.day; });
    return end;
  }
  function rangeInfo(pts){
    var end = latestDay(pts);
    if(range==="week"){
      var s = end - 6;
      var ticks = [];
      for(var d=s; d<=end; d++) ticks.push([d, fmtDayN(d)]);
      return {start:s-0.5, end:end+0.5, ticks:ticks, label:fmtDayN(s)+" to "+fmtDayN(end, true)};
    }
    if(range==="year"){
      var t = [];
      for(var m=0;m<12;m++) t.push([Date.UTC(2026,m,1)/DAY, new Date(Date.UTC(2026,m,1)).toLocaleDateString("en-US",{month:"short", timeZone:"UTC"})]);
      return {start:Date.UTC(2026,0,1)/DAY - 4, end:Math.max(Date.UTC(2026,11,31)/DAY, end) + 4, ticks:t, label:"Jan to Dec 2026", monthStart:true};
    }
    var ms = dayNum("2026-11-28"), me = Math.max(dayNum("2026-12-21"), end);
    var tk = [[ms,"Nov 28"],[dayNum("2026-12-05"),"Dec 5"],[dayNum("2026-12-12"),"Dec 12"],[dayNum("2026-12-19"),"Dec 19"]];
    if(me > dayNum("2026-12-21")) tk.push([me, fmtDayN(me)]);
    return {start:ms-1.5, end:me+1.5, ticks:tk, label:fmtDayN(ms)+" to "+fmtDayN(me, true)};
  }
  function compoundChart(w, h, small){
    var pts = compoundPoints();
    var ri = rangeInfo(pts);
    var L = small ? 78 : 92, R = small ? 12 : 18, T = 14, B = 30;
    var lanes = COMPOUNDS.length;
    function X(d){ return L + (w-L-R) * (d - ri.start) / (ri.end - ri.start); }
    var laneH = (h-T-B)/lanes;
    function LY(i){ return T + laneH*i + laneH/2; }
    var g = "";
    COMPOUNDS.forEach(function(c, i){
      var y = LY(i);
      g += '<rect x="'+L+'" y="'+(T+laneH*i+3).toFixed(1)+'" width="'+(w-L-R)+'" height="'+(laneH-6).toFixed(1)+'" rx="8" fill="'+(i%2?'#fafafa':'#f6f8f9')+'"/>'+
        '<circle cx="12" cy="'+y.toFixed(1)+'" r="5" fill="'+c.color+'"/>'+
        '<text x="24" y="'+(y+4).toFixed(1)+'" font-size="'+(small?11:12)+'" fill="#3d4043">'+esc(c.name)+'</text>';
    });
    var xl = "";
    ri.ticks.forEach(function(t, i){
      var x = X(ri.monthStart ? t[0] + 14 : t[0]);
      if(ri.monthStart && small && i%2===1) return;
      xl += '<line x1="'+x.toFixed(1)+'" x2="'+x.toFixed(1)+'" y1="'+T+'" y2="'+(h-B)+'" stroke="#e6e6e4" stroke-dasharray="2 4"/>'+
        '<text x="'+x.toFixed(1)+'" y="'+(h-9)+'" text-anchor="middle" font-size="'+(small?10:11)+'" fill="#6b6e72">'+esc(t[1])+'</text>';
    });
    var vis = pts.filter(function(p){ return p.day >= ri.start && p.day <= ri.end; });
    var groups = {};
    vis.forEach(function(p){ var k = p.ci+"|"+p.day; (groups[k] = groups[k] || []).push(p); });
    var dots = "";
    vis.forEach(function(p){
      var c = COMPOUNDS[p.ci];
      var grp = groups[p.ci+"|"+p.day];
      var off = (grp.indexOf(p) - (grp.length-1)/2) * 13;
      var x = X(p.day) + off, y = LY(p.ci);
      var r = small ? 6.5 : 7;
      dots += '<g class="rl-cl-dot" tabindex="0" role="button" data-cl-dot="'+esc(p.id)+'" aria-label="'+esc(c.name+' '+c.spec+', '+p.lot+', '+fmtDayN(p.day, true)+', '+p.note)+'">'+
        '<circle class="hit" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(r+9)+'" fill="transparent"/>'+
        '<circle class="dot" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="'+c.color+'" stroke="#fff" stroke-width="2.5"/>'+
        '</g>';
    });
    return {svg:'<svg class="rl-chart rl-cl-svg" viewBox="0 0 '+w+' '+h+'" role="group" aria-label="Compound log chart, '+esc(range)+' view, example data" font-family="Inter Tight, sans-serif">'+
      g + xl + '<line x1="'+L+'" x2="'+(w-R)+'" y1="'+(h-B)+'" y2="'+(h-B)+'" stroke="#dcdcd9"/>' + dots + '</svg>',
      count: vis.length, label: ri.label};
  }
  function tipHtml(id){
    var p = null;
    compoundPoints().forEach(function(q){ if(q.id===id) p = q; });
    if(!p) return "";
    var c = COMPOUNDS[p.ci];
    var what = p.note + (p.obs ? " · " + p.obs : "");
    return '<div class="t-hd"><i style="background:'+c.color+'"></i><b>'+esc(c.name)+' · '+esc(c.spec)+'</b></div>'+
      '<div class="t-row"><span>'+esc(p.lot)+'</span><span>'+esc(fmtDayN(p.day, true))+'</span></div>'+
      '<div class="t-note">'+esc(what)+'</div>'+
      (p.status && p.status!=="Logged" ? '<div class="t-st">'+esc(p.status)+'</div>' : '');
  }
  function compoundCard(small){
    var ch = small ? compoundChart(330, 236, true) : compoundChart(520, 262, false);
    var seg = [["week","Week"],["month","Month"],["year","Year"]].map(function(s){
      return '<button type="button" class="rl-seg-b'+(range===s[0]?' on':'')+'" data-rl-range="'+s[0]+'" aria-pressed="'+(range===s[0])+'">'+s[1]+'</button>';
    }).join("");
    var legend = COMPOUNDS.map(function(c){ return '<span><i style="background:'+c.color+'"></i>'+esc(c.name)+'</span>'; }).join("");
    return '<section class="rl-card rl-compound" id="rl-compound">'+
      '<div class="rl-hd"><div><h2>Compound log</h2><div class="rl-sub">Logged entries by timeframe. <span class="ex">Example data</span></div></div>'+
      '<div class="rl-seg" role="group" aria-label="Timeframe">'+seg+'</div></div>'+
      '<div class="rl-cl-meta"><span id="rl-cl-range">'+esc(ch.label)+'</span><span>'+ch.count+' logged</span></div>'+
      '<div class="rl-cl-plot" id="rl-cl-plot">'+ ch.svg + '<div class="rl-tip" id="rl-tip" role="status" hidden></div></div>'+
      '<div class="rl-legend rl-cl-legend">'+legend+'<span class="hint">'+(small?'Tap a dot to see what it was':'Hover over a dot to see what it was')+'</span></div>'+
    '</section>';
  }
  function placeTip(dot){
    var plot = document.getElementById("rl-cl-plot");
    var tip = document.getElementById("rl-tip");
    if(!plot || !tip || !dot) return;
    var id = dot.getAttribute("data-cl-dot");
    tip.innerHTML = tipHtml(id);
    tip.hidden = false;
    var pr = plot.getBoundingClientRect();
    var c = dot.querySelector(".dot");
    var cr = c.getBoundingClientRect();
    var cx = cr.left + cr.width/2 - pr.left, cy = cr.top + cr.height/2 - pr.top;
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    var left = Math.max(4, Math.min(pr.width - tw - 4, cx - tw/2));
    var top = cy - th - 14;
    var below = false;
    if(top < 2){ top = cy + 14; below = true; }
    if(top + th > pr.height + 24) top = Math.max(2, pr.height + 24 - th);
    tip.style.left = left.toFixed(1)+"px";
    tip.style.top = top.toFixed(1)+"px";
    tip.classList.toggle("below", below);
    plot.querySelectorAll(".rl-cl-dot.is-active").forEach(function(d){ d.classList.remove("is-active"); });
    dot.classList.add("is-active");
    tipId = id;
  }
  function hideTip(){
    var tip = document.getElementById("rl-tip");
    if(tip) tip.hidden = true;
    var plot = document.getElementById("rl-cl-plot");
    if(plot) plot.querySelectorAll(".rl-cl-dot.is-active").forEach(function(d){ d.classList.remove("is-active"); });
    tipId = null;
  }
  var tipBound = false;
  function bindTips(){
    if(tipBound) return;
    tipBound = true;
    document.addEventListener("pointerover", function(e){
      if(e.pointerType && e.pointerType!=="mouse") return;
      var d = e.target.closest && e.target.closest(".rl-cl-dot");
      if(d) placeTip(d);
    });
    document.addEventListener("pointerout", function(e){
      if(e.pointerType && e.pointerType!=="mouse") return;
      var d = e.target.closest && e.target.closest(".rl-cl-dot");
      if(!d) return;
      var to = e.relatedTarget;
      if(to && to.closest && (to.closest(".rl-cl-dot")===d || to.closest("#rl-tip"))) return;
      hideTip();
    });
    document.addEventListener("focusin", function(e){
      var d = e.target.closest && e.target.closest(".rl-cl-dot");
      if(d) placeTip(d);
    });
    document.addEventListener("focusout", function(e){
      var d = e.target.closest && e.target.closest(".rl-cl-dot");
      if(d) hideTip();
    });
    document.addEventListener("click", function(e){
      var d = e.target.closest && e.target.closest(".rl-cl-dot");
      if(d){
        if(tipId === d.getAttribute("data-cl-dot")) hideTip(); else placeTip(d);
        return;
      }
      if(tipId && !(e.target.closest && e.target.closest("#rl-tip"))) hideTip();
    });
    document.addEventListener("keydown", function(e){
      if(e.key==="Escape" && tipId) hideTip();
      if((e.key==="Enter" || e.key===" ") && e.target.closest && e.target.closest(".rl-cl-dot")){
        e.preventDefault();
        var d = e.target.closest(".rl-cl-dot");
        if(tipId === d.getAttribute("data-cl-dot")) hideTip(); else placeTip(d);
      }
    });
    window.addEventListener("scroll", function(){ if(tipId) hideTip(); }, {passive:true});
  }

  /* Vial shelf: pick a cap color and a name. No uploads. */
  var CAPS = [
    {id:"blue", name:"Blue", dot:"#3FB6DC"},
    {id:"navy", name:"Navy", dot:"#23408E"},
    {id:"teal", name:"Teal", dot:"#1FA39A"},
    {id:"green", name:"Green", dot:"#4CAF50"},
    {id:"purple", name:"Purple", dot:"#7E4BC4"},
    {id:"red", name:"Red", dot:"#C8323C"},
    {id:"orange", name:"Orange", dot:"#E07B2A"},
    {id:"charcoal", name:"Charcoal", dot:"#3A3D40"}
  ];
  var PRESET_NAMES = ["BPC-157","Retatrutide","NAD+","TB-500","GHK-Cu","CJC-1295","Ipamorelin"];
  var pick = {color:"purple", name:"", editId:null};
  function capOf(id){
    for(var i=0;i<CAPS.length;i++) if(CAPS[i].id===id) return CAPS[i];
    return CAPS[0];
  }
  function seedShelf(){
    return [
      {id:"v1", color:"blue", name:"BPC-157", lot:"LOT-BPC-2517", date:"2026-11-28", note:"Received"},
      {id:"v2", color:"navy", name:"Retatrutide", lot:"LOT-RET-2501", date:"", note:"In transit"},
      {id:"v3", color:"teal", name:"NAD+", lot:"LOT-NAD-2540", date:"", note:"Packed"}
    ];
  }
  function vialPic(color, name, cls){
    var fs = name.length > 6 ? " sm" : "";
    if(name.length > 8){
      fs = " fit";
      var longest = name.split(/[\s\-\/+.]+/).reduce(function(m,w){ return Math.max(m,w.length); }, 0);
      if(longest > 8) fs = " fit2";
    }
    return '<div class="rl-vpic'+(cls?' '+cls:'')+'" data-n="'+name.length+'"><img src="assets/vials/vial-'+esc(capOf(color).id)+'.webp" alt="Blank label vial with a '+esc(capOf(color).name.toLowerCase())+' cap">'+
      '<span class="rl-vlbl'+fs+'">'+esc(name)+'</span></div>';
  }
  function shelfCard(){
    var shelf = state.shelf || [];
    var cards = shelf.map(function(v){
      var c = capOf(v.color);
      var meta = (v.lot ? esc(v.lot) : "Added by you") + (v.date ? " · " + esc(fmtShort(v.date)) : "");
      return '<article class="rl-vcard" data-vial-id="'+esc(v.id)+'">'+
        vialPic(v.color, v.name) +
        '<div class="rl-vbody"><b class="rl-vname">'+esc(v.name)+'</b>'+
        '<span class="rl-vcap"><i style="background:'+c.dot+'"></i>'+esc(c.name)+' cap</span>'+
        '<span class="rl-vmeta">'+meta+(v.note ? ' · '+esc(v.note) : '')+'</span>'+
        '<div class="rl-vacts"><button type="button" class="rl-vbtn" data-vial-edit="'+esc(v.id)+'">Edit</button>'+
        '<button type="button" class="rl-vbtn" data-vial-remove="'+esc(v.id)+'" aria-label="Remove '+esc(v.name)+'">Remove</button></div></div>'+
      '</article>';
    }).join("");
    var add = '<button type="button" class="rl-vcard rl-vadd" data-rl="pick-vial"><span class="plus">+</span><span>Pick a vial</span></button>';
    return '<section class="rl-card rl-shelf" id="rl-shelf">'+
      '<div class="rl-hd"><div><h2>Vial shelf</h2><div class="rl-sub">Pick a cap color and name. No uploads needed. <span class="ex">Example data</span></div></div>'+
      '<button type="button" class="rl-btn sm" data-rl="pick-vial">+ Pick a vial</button></div>'+
      '<div class="rl-vgrid">'+ cards + add +'</div>'+
    '</section>';
  }
  function pickerHtml(){
    var grid = CAPS.map(function(c){
      var on = pick.color===c.id;
      return '<button type="button" class="rl-pick'+(on?' on':'')+'" data-vial-color="'+c.id+'" aria-pressed="'+on+'">'+
        '<img src="assets/vials/vial-'+c.id+'.webp" alt="'+esc(c.name)+' cap vial"><span><i style="background:'+c.dot+'"></i>'+esc(c.name)+'</span></button>';
    }).join("");
    var chips = PRESET_NAMES.map(function(n){
      return '<button type="button" class="rl-chip'+(pick.name===n?' on':'')+'" data-vial-name="'+esc(n)+'">'+esc(n)+'</button>';
    }).join("");
    chips += '<button type="button" class="rl-chip rl-chip-custom'+(pick.name && PRESET_NAMES.indexOf(pick.name)===-1?' on':'')+'" data-vial-custom="1">Custom</button>';
    return '<form id="rl-vial-form" class="rl-form rl-picker">'+
      '<p class="rl-form-note">Just pick and go. No uploads needed.</p>'+
      '<div class="rl-pk-top"><div class="rl-pk-prev" id="rl-pk-prev">'+vialPic(pick.color, pick.name || "Name")+'</div>'+
      '<div class="rl-pk-step"><div class="rl-pk-h"><span>1</span>Pick a cap color</div><div class="rl-pickgrid">'+grid+'</div></div></div>'+
      '<div class="rl-pk-step"><div class="rl-pk-h"><span>2</span>Pick a name or type your own</div>'+
      '<div class="rl-chips" id="rl-name-chips">'+chips+'</div>'+
      '<input id="rl-v-name" type="text" maxlength="22" placeholder="Type any name..." value="'+esc(pick.name)+'" autocomplete="off" aria-label="Vial name"></div>'+
      '<button type="submit" class="rl-btn cyan rl-pk-add">'+(pick.editId ? "Save vial" : "Add to shelf")+'</button>'+
      '<p class="rl-form-note rl-pk-foot">Saved on this device only. Nothing is sent or uploaded.</p>'+
      '</form>';
  }
  function openPicker(editId){
    pick.editId = editId || null;
    if(editId){
      (state.shelf||[]).forEach(function(v){ if(v.id===editId){ pick.color = v.color; pick.name = v.name; } });
    }else{
      pick.color = "purple"; pick.name = "";
    }
    modal(editId ? "Edit vial" : "Pick a vial", pickerHtml());
    var card = document.querySelector("#acct-modal .acct-modal-card");
    if(card) card.classList.add("rl-pickmodal");
  }
  function refreshPicker(){
    var prev = document.getElementById("rl-pk-prev");
    if(prev) prev.innerHTML = vialPic(pick.color, pick.name || "Name");
    document.querySelectorAll("[data-vial-color]").forEach(function(b){
      var on = b.getAttribute("data-vial-color")===pick.color;
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
    });
    document.querySelectorAll("[data-vial-name]").forEach(function(b){
      b.classList.toggle("on", b.getAttribute("data-vial-name")===pick.name);
    });
    var cu = document.querySelector("[data-vial-custom]");
    if(cu) cu.classList.toggle("on", !!pick.name && PRESET_NAMES.indexOf(pick.name)===-1);
  }
  var modalBound = false;
  function bindModal(){
    if(modalBound) return;
    modalBound = true;
    var m = document.getElementById("acct-modal");
    if(!m) return;
    m.addEventListener("click", function(e){
      var c = e.target.closest("[data-vial-color]");
      if(c){ pick.color = c.getAttribute("data-vial-color"); refreshPicker(); return; }
      if(e.target.closest("[data-vial-custom]")){
        var ci = document.getElementById("rl-v-name");
        if(ci){ ci.focus(); ci.select(); }
        return;
      }
      var n = e.target.closest("[data-vial-name]");
      if(n){
        pick.name = n.getAttribute("data-vial-name");
        var inp = document.getElementById("rl-v-name");
        if(inp) inp.value = pick.name;
        refreshPicker();
      }
    });
    m.addEventListener("input", function(e){
      if(e.target && e.target.id==="rl-v-name"){ pick.name = e.target.value.trim(); refreshPicker(); }
    });
  }

  function schedule(){
    var orders = ctx.orders || [];
    function stageOf(lot){
      for(var i=0;i<orders.length;i++) if(orders[i].lot===lot) return ctx.stage(orders[i]);
      return "";
    }
    var cards = [
      {lot:"LOT-BPC-2517", title:"Stability check", item:"BPC-157, 5 mg", lines:["Every 7 days", "Next check: <b>Dec 22, 2026</b>", "Storage: -20 C, sealed"], canMark:true},
      {lot:"LOT-RET-2501", title:"Receipt check", item:"Retatrutide, 10 mg", lines:["Once, on arrival", "Check seal and lot label on arrival"], canMark:false, wait:"In transit"},
      {lot:"LOT-NAD-2540", title:"Storage check", item:"NAD+, 500 mg", lines:["Every 14 days", "Starts when delivered", "Storage: 2 to 8 C, sealed"], canMark:false, wait:"Waiting on delivery"}
    ];
    return '<section class="rl-sec"><div class="rl-sec-hd"><h2>Active schedule and reminders</h2><span class="rl-sub">Next check: Dec 22, 2026</span></div>'+
      '<div class="rl-sched">' + cards.map(function(c){
        var ft;
        if(c.canMark){
          ft = state.marked[c.lot]
            ? '<span class="rl-pill on">Logged Dec 22</span>'
            : '<button type="button" class="rl-btn ghost sm" data-rl-mark="'+c.lot+'">Mark logged</button><span class="rl-pill due">Due soon</span>';
        }else{
          ft = '<span class="rl-pill wait">'+esc(c.wait)+'</span>';
        }
        return '<article class="rl-card rl-sc"><div class="rl-thumb"><img src="'+lotImg(c.lot)+'" alt="'+esc(c.item)+' vial"></div><div class="rl-bd">'+
          '<span class="rl-lot">'+esc(c.lot)+'</span><h3>'+esc(c.title)+'</h3>'+
          '<p>'+esc(c.item)+' · '+c.lines.join('<br>')+'</p>'+
          '<div class="rl-ft">'+ft+'</div></div></article>';
      }).join("") + '</div></section>';
  }

  function visibleLogs(){
    var rows = state.logs.slice().sort(function(a,b){ return Date.parse(b.date) - Date.parse(a.date); });
    if(filter==="all") return rows;
    if(filter==="Logged") return rows.filter(function(l){ return l.status==="Logged"; });
    if(filter==="Due") return rows.filter(function(l){ return l.status==="Due"; });
    return rows.filter(function(l){ return l.lot===filter; });
  }
  function statusPill(s){
    var cls = s==="Logged" ? " on" : s==="Due" ? " due" : "";
    return '<span class="rl-pill'+cls+'">'+esc(s)+'</span>';
  }

  function timeline(){
    var chips = [["all","All lots"],["LOT-BPC-2517","LOT-BPC-2517"],["Logged","Logged"],["Due","Due"]];
    var rows = visibleLogs();
    var lotChips = ["LOT-RET-2501","LOT-NAD-2540"];
    if(lotChips.indexOf(filter)!==-1) chips.splice(2, 0, [filter, filter]);
    var body = rows.map(function(l){
      return '<tr><td class="c-date">'+esc(fmtDate(l.date))+'</td>'+
        '<td class="c-item">'+esc(l.item)+'<span class="rl-lot">'+esc(l.lot)+'</span></td>'+
        '<td>'+esc(l.note)+'</td><td>'+esc(l.obs)+'</td>'+
        '<td class="c-status">'+statusPill(l.status)+'</td></tr>';
    }).join("") || '<tr><td colspan="5" class="rl-empty">No entries match this filter yet.</td></tr>';
    return '<section class="rl-card rl-tl" id="rl-timeline">'+
      '<div class="rl-hd"><h2>Research log timeline</h2><div class="rl-filters">'+
        chips.map(function(c){ return '<button type="button" class="rl-chip'+(filter===c[0]?' on':'')+'" data-rl-filter="'+esc(c[0])+'">'+esc(c[1])+'</button>'; }).join("")+
      '</div></div>'+
      '<table class="rl-table"><thead><tr><th>Date</th><th>Compound and lot</th><th>Storage / prep note</th><th>Lab observation</th><th>Status</th></tr></thead><tbody>'+body+'</tbody></table>'+
      '<div class="rl-ft"><button type="button" class="rl-btn sm" data-rl="log-entry">+ Log entry</button><button type="button" class="rl-btn ghost sm" data-rl="csv">Export CSV</button></div>'+
    '</section>';
  }

  function linked(){
    var orders = (ctx.orders || []).filter(function(o){ return !!o.lot; });
    var items = orders.map(function(o){
      var st = ctx.stage(o);
      var when = "";
      if(st==="delivered") when = "Received " + fmtDate(ctx.histAt(o, ["delivered"]));
      else if(st==="shipped") when = "Shipped " + fmtDate(ctx.histAt(o, ["shipped"]));
      else if(st==="packed") when = "Packed " + fmtDate(ctx.histAt(o, ["packed","label"]));
      else when = "Placed " + fmtDate(o.createdAt);
      var link = st==="delivered"
        ? '<button type="button" class="rl-link" data-rl-view="'+esc(o.lot)+'">View log</button>'
        : '<span class="rl-link off">Start log when delivered</span>';
      return '<div class="rl-li"><div class="rl-thumb"><img src="'+lotImg(o.lot)+'" alt="'+esc(o.product)+'"></div><div>'+
        '<div class="rl-r1"><b>'+esc(o.lot)+'</b><span class="rl-pill'+(st==="delivered"||st==="shipped"?" on":"")+'">'+esc(ctx.statusLabel(st))+'</span></div>'+
        '<p>'+esc(o.product)+'</p><p class="rl-st">Order '+esc(o.order)+(when ? ' · '+esc(when) : '')+'</p>'+ link +
      '</div></div>';
    }).join("") || '<p class="rl-sub">Lot numbers appear here when your orders are packed.</p>';
    return '<aside class="rl-card rl-lk"><h2>Linked order lots</h2>'+
      '<div class="rl-adv">Auto-pulled from your Relay Orders tab. A standalone tracker app cannot do this.</div>'+
      items + '</aside>';
  }

  function render(main, c, small){
    ctx = c;
    if(typeof small !== "boolean") small = ctx.small ? ctx.small() : window.innerWidth <= 720;
    if(!state) load();
    main.innerHTML =
      '<div class="rl" id="rl">'+
      '<div class="rl-ruo"><span>For research use only. Not for human consumption. Personal tracking only, not medical guidance.</span><span class="ex">Example data</span></div>'+
      hero() +
      '<div class="rl-grid rl-charts">'+ weightCard(small) + compoundCard(small) +'</div>'+
      '<div class="rl-photorow">'+ shelfCard() +'</div>'+
      schedule() +
      '<div class="rl-two">'+ timeline() + linked() +'</div>'+
      '<p class="rl-toast" id="rl-toast" role="status" aria-live="polite" hidden></p>'+
      '</div>';
    tipId = null;
    bindTips();
    bindModal();
  }
  function rerender(keepScroll){
    var y = window.scrollY;
    render(ctx.main, ctx, ctx.small());
    if(keepScroll!==false) window.scrollTo(0, y);
  }
  function toastMsg(t){
    var el = document.getElementById("rl-toast");
    if(!el) return;
    el.textContent = t;
    el.hidden = false;
  }

  function modal(title, html){
    var card = document.querySelector("#acct-modal .acct-modal-card");
    if(card) card.classList.remove("rl-pickmodal");
    ctx.openModal(title, html);
  }

  function lotOptions(sel){
    return Object.keys(LOTS).map(function(l){
      return '<option value="'+l+'"'+(l===sel?' selected':'')+'>'+l+' · '+esc(LOTS[l].short)+'</option>';
    }).join("");
  }

  function entryForm(){
    modal("Log entry",
      '<form id="rl-entry-form" class="rl-form">'+
      '<div class="field"><label for="rl-e-lot">Lot</label><select id="rl-e-lot">'+lotOptions("LOT-BPC-2517")+'</select></div>'+
      '<div class="field"><label for="rl-e-date">Date</label><input id="rl-e-date" type="date" value="2026-12-21"></div>'+
      '<div class="field"><label for="rl-e-note">Storage / prep note</label><input id="rl-e-note" type="text" maxlength="120" placeholder="For example, stored at -20 C, sealed"></div>'+
      '<div class="field"><label for="rl-e-obs">Lab observation</label><input id="rl-e-obs" type="text" maxlength="120" placeholder="For example, seal intact"></div>'+
      '<p class="rl-form-note">Saved on this device only. Nothing is sent.</p>'+
      '<button type="submit" class="rl-btn cyan">Save entry</button>'+
      '</form>');
  }
  function weightForm(){
    var pts = sortedWeights();
    var nextWeek = pts[pts.length-1].week + 1;
    modal("Log weight",
      '<form id="rl-weight-form" class="rl-form">'+
      '<div class="field"><label for="rl-w-week">Week</label><input id="rl-w-week" type="number" min="1" max="104" step="1" value="'+nextWeek+'"></div>'+
      '<div class="field"><label for="rl-w-lb">Weight (lb)</label><input id="rl-w-lb" type="number" min="50" max="700" step="0.1" inputmode="decimal" placeholder="For example, 195.2"></div>'+
      '<p class="rl-form-note">Example data. Saved on this device only. Nothing is sent.</p>'+
      '<button type="submit" class="rl-btn cyan">Save weight</button>'+
      '</form>');
  }

  function csvCell(v){
    v = String(v==null?"":v);
    return /[",\n]/.test(v) ? '"'+v.replace(/"/g,'""')+'"' : v;
  }
  function exportCsv(){
    var lines = ["Research log (example data). For research use only. Not for human consumption.", "", "Date,Lot,Compound,Storage / prep note,Lab observation,Status"];
    state.logs.slice().sort(function(a,b){ return Date.parse(a.date)-Date.parse(b.date); }).forEach(function(l){
      lines.push([fmtDate(l.date), l.lot, l.item, l.note, l.obs, l.status].map(csvCell).join(","));
    });
    lines.push("", "Weight log (example data)", "Week,Weight (lb)");
    sortedWeights().forEach(function(p){ lines.push(p.week + "," + p.lb); });
    lines.push("Goal (lb)," + GOAL);
    var blob = new Blob([lines.join("\n")], {type:"text/csv;charset=utf-8"});
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "relay-research-log.csv";
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toastMsg("CSV downloaded. Example data only.");
  }

  function onClick(e){
    var t = e.target.closest("[data-rl], [data-rl-mark], [data-rl-filter], [data-rl-view], [data-rl-range], [data-vial-edit], [data-vial-remove]");
    if(!t || !ctx) return;
    if(t.hasAttribute("data-rl-range")){
      range = t.getAttribute("data-rl-range");
      rerender();
      return;
    }
    if(t.hasAttribute("data-vial-edit")){
      openPicker(t.getAttribute("data-vial-edit"));
      return;
    }
    if(t.hasAttribute("data-vial-remove")){
      var rid = t.getAttribute("data-vial-remove");
      var gone = "";
      state.shelf = (state.shelf||[]).filter(function(v){ if(v.id===rid){ gone = v.name; return false; } return true; });
      save();
      rerender();
      toastMsg((gone ? gone + " removed" : "Vial removed") + " from your shelf. Saved on this device only.");
      return;
    }
    if(t.hasAttribute("data-rl-filter")){
      filter = t.getAttribute("data-rl-filter");
      rerender();
      return;
    }
    if(t.hasAttribute("data-rl-view")){
      filter = t.getAttribute("data-rl-view");
      rerender(false);
      var el = document.getElementById("rl-timeline");
      if(el) el.scrollIntoView({behavior:"smooth", block:"start"});
      return;
    }
    if(t.hasAttribute("data-rl-mark")){
      var lot = t.getAttribute("data-rl-mark");
      if(state.marked[lot]) return;
      state.marked[lot] = true;
      state.logs.push({id:"u"+(state.seq++), date:"2026-12-22", lot:lot, item:LOTS[lot]?LOTS[lot].short:lot, note:"Stability check, stored at -20 C, sealed", obs:"Marked logged from the schedule", status:"Logged"});
      state.logs = state.logs.filter(function(l){ return l.id!=="d1"; });
      save();
      rerender();
      toastMsg("Stability check marked logged and added to the timeline.");
      return;
    }
    var a = t.getAttribute("data-rl");
    if(a==="pick-vial") openPicker(null);
    else if(a==="log-entry") entryForm();
    else if(a==="log-weight") weightForm();
    else if(a==="csv") exportCsv();
    else if(a==="pdf") window.print();
  }

  function onSubmit(e){
    var f = e.target;
    if(f.id==="rl-entry-form"){
      e.preventDefault();
      var lot = document.getElementById("rl-e-lot").value;
      var date = document.getElementById("rl-e-date").value || "2026-12-21";
      var note = document.getElementById("rl-e-note").value.trim() || "No storage note";
      var obs = document.getElementById("rl-e-obs").value.trim() || "No observation";
      state.logs.push({id:"u"+(state.seq++), date:date, lot:lot, item:LOTS[lot]?LOTS[lot].short:lot, note:note, obs:obs, status:"Logged"});
      save();
      ctx.closeModal();
      filter = "all";
      rerender();
      toastMsg("Entry saved on this device only. Nothing was sent.");
      return true;
    }
    if(f.id==="rl-vial-form"){
      e.preventDefault();
      var inp = document.getElementById("rl-v-name");
      var nm = (inp ? inp.value : pick.name).trim();
      if(!nm){
        if(inp){ inp.focus(); inp.classList.add("is-bad"); }
        return true;
      }
      if(!state.shelf) state.shelf = seedShelf();
      if(pick.editId){
        state.shelf.forEach(function(v){ if(v.id===pick.editId){ v.color = pick.color; v.name = nm; } });
      }else{
        state.shelf.push({id:"n"+(++state.vseq), color:pick.color, name:nm, lot:"", date:"2026-12-21", note:""});
      }
      save();
      ctx.closeModal();
      rerender();
      toastMsg(nm + (pick.editId ? " updated" : " added") + " on your vial shelf. Saved on this device only.");
      pick.editId = null;
      return true;
    }
    if(f.id==="rl-weight-form"){
      e.preventDefault();
      var wk = parseInt(document.getElementById("rl-w-week").value, 10);
      var lb = parseFloat(document.getElementById("rl-w-lb").value);
      if(!(wk>=1) || !(lb>0)){
        var n = document.getElementById("rl-w-lb");
        if(n) n.focus();
        return true;
      }
      var found = false;
      state.weights.forEach(function(p){ if(p.week===wk){ p.lb = lb; found = true; } });
      if(!found) state.weights.push({week:wk, lb:lb});
      save();
      ctx.closeModal();
      rerender();
      toastMsg("Weight saved on this device only. Nothing was sent.");
      return true;
    }
    return false;
  }

  function onChange(e){
    /* Photo uploads were removed. The vial shelf uses picked cap colors only. */
  }

  window.RelayResearch = {
    render: render,
    onClick: onClick,
    onSubmit: onSubmit,
    onChange: onChange,
    reset: function(){ state = null; filter = "all"; }
  };
})();
