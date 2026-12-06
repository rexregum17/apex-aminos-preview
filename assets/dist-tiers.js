/* Preview mockup only. Distributor signup codes, each with its own markup. Markup is locked on the
   customer when they join with a code. localStorage only. Nothing is sent, stored on a server or charged. */
(function(w){
  var STORE = "apexTierCodes";
  var SETTINGS = "apexTierSettings";
  var ACCTS = "apexGateAccounts";
  var ADMIN = "apexAdminPreview";
  var APPS = "apexDistApplications";
  var DEFAULT_RANGE = {min:0, max:15};
  var DISTS = [
    {code:"APX-KING", name:"King", status:"Active", house:true},
    {code:"APX-JOHN", name:"John Ellis", status:"Active"},
    {code:"APX-MAYA", name:"Maya Chen", status:"Active"},
    {code:"APX-RUI", name:"Rui Patel", status:"Paused"}
  ];

  function readJSON(key){
    try{ return JSON.parse(localStorage.getItem(key) || "null"); }catch(e){ return null; }
  }
  function writeJSON(key, val){
    try{ localStorage.setItem(key, JSON.stringify(val)); }catch(e){}
  }
  function norm(code){
    return String(code || "").trim().toUpperCase().replace(/\s+/g, "-");
  }
  function nowIso(){ return new Date().toISOString(); }

  /* ---------- range setting ---------- */
  function range(){
    var s = readJSON(SETTINGS);
    var min = s && isFinite(s.min) ? Math.round(+s.min) : DEFAULT_RANGE.min;
    var max = s && isFinite(s.max) ? Math.round(+s.max) : DEFAULT_RANGE.max;
    if(min < 0) min = 0;
    if(max > 100) max = 100;
    if(max < min) max = min;
    return {min:min, max:max};
  }
  function setRange(min, max, by){
    min = Math.round(+min); max = Math.round(+max);
    if(!isFinite(min) || !isFinite(max)) return {ok:false, error:"Enter whole numbers for the range."};
    if(min < 0 || max > 100) return {ok:false, error:"The range has to stay between 0 and 100."};
    if(min > max) return {ok:false, error:"The lowest markup can't be higher than the highest."};
    var before = range();
    writeJSON(SETTINGS, {min:min, max:max});
    var d = load();
    addLog(d, {code:"", text:"Markup range changed from " + before.min + " to " + before.max + " percent, to " + min + " to " + max + " percent. Existing codes keep their markup.", by:by});
    save(d);
    return {ok:true, range:range()};
  }
  function inRange(m){
    var r = range();
    return isFinite(m) && m >= r.min && m <= r.max && Math.round(m) === +m;
  }

  /* ---------- distributors ---------- */
  function distributors(){
    var map = {}, order = [];
    function put(code, name, status, house){
      code = norm(code);
      if(!code) return;
      if(!map[code]) order.push(code);
      map[code] = {code:code, name:name || code, status:status || "Active", house:!!house, markup:(map[code] && map[code].markup)};
    }
    DISTS.forEach(function(d){ put(d.code, d.name, d.status, d.house); });
    var a = readJSON(ADMIN);
    if(a && Array.isArray(a.distributors)){
      a.distributors.forEach(function(d){
        if(d && d.code){
          put(d.code, d.name, d.status);
          map[norm(d.code)].markup = d.markup;
        }
      });
    }
    var apps = readJSON(APPS);
    if(Array.isArray(apps)){
      apps.forEach(function(p){
        if(p && p.code && p.status === "approved" && !map[norm(p.code)]) put(p.code, p.name, "Active");
      });
    }
    return order.map(function(k){ return map[k]; });
  }
  function distByKey(key){
    key = norm(key);
    var list = distributors();
    for(var i = 0; i < list.length; i++) if(list[i].code === key) return list[i];
    return null;
  }
  function distPaused(key){
    var d = distByKey(key);
    return !!(d && /^paused$/i.test(d.status));
  }

  /* ---------- store ---------- */
  function seed(){
    return {
      codes:[
        {id:"tc-king-house", dist:"APX-KING", distName:"King", code:"APX-KING", label:"House", markup:0, status:"active", seedCount:4},
        {id:"tc-john-main", dist:"APX-JOHN", distName:"John Ellis", code:"APX-JOHN", label:"Original", markup:15, status:"active", seedCount:0},
        {id:"tc-john-mom", dist:"APX-JOHN", distName:"John Ellis", code:"APX-J11-MOM", label:"Mom", markup:0, status:"active", seedCount:4},
        {id:"tc-john-pal", dist:"APX-JOHN", distName:"John Ellis", code:"APX-J11-PAL", label:"Pal", markup:10, status:"active", seedCount:5},
        {id:"tc-john-vip", dist:"APX-JOHN", distName:"John Ellis", code:"APX-J11-VIP", label:"VIP", markup:15, status:"active", seedCount:3},
        {id:"tc-maya-main", dist:"APX-MAYA", distName:"Maya Chen", code:"APX-MAYA", label:"Main", markup:12, status:"active", seedCount:1},
        {id:"tc-rui-main", dist:"APX-RUI", distName:"Rui Patel", code:"APX-RUI", label:"Main", markup:10, status:"active", seedCount:0}
      ],
      pending:[],
      log:[]
    };
  }
  function load(){
    var d = readJSON(STORE);
    if(!d || !Array.isArray(d.codes)) d = seed();
    if(!Array.isArray(d.pending)) d.pending = [];
    if(!Array.isArray(d.log)) d.log = [];
    /* Distributors without any code yet get a Main code at their set markup. */
    distributors().forEach(function(dist){
      var has = d.codes.some(function(c){ return c.dist === dist.code; });
      if(!has){
        var m = isFinite(dist.markup) ? Math.round(+dist.markup) : 0;
        var r = range();
        if(m > r.max) m = r.max;
        if(m < r.min) m = r.min;
        d.codes.push({id:"tc-main-" + dist.code.toLowerCase().replace(/[^a-z0-9]+/g, "-"), dist:dist.code, distName:dist.name, code:dist.code, label:"Main", markup:m, status:"active", seedCount:0});
      }
    });
    return d;
  }
  function save(d){ writeJSON(STORE, d); }
  function addLog(d, entry){
    entry.at = entry.at || nowIso();
    entry.by = entry.by || "System";
    d.log.unshift(entry);
    if(d.log.length > 80) d.log.length = 80;
  }

  function gateAccounts(){
    var a = readJSON(ACCTS);
    return Array.isArray(a) ? a : [];
  }
  function usedCode(acc){ return norm(acc.codeUsed || acc.code); }
  function count(c){
    var n = c.seedCount || 0;
    gateAccounts().forEach(function(acc){ if(usedCode(acc) === c.code) n++; });
    return n;
  }
  function decorate(c){
    var out = {};
    for(var k in c) out[k] = c[k];
    out.paused = c.status === "paused" || distPaused(c.dist);
    out.codePaused = c.status === "paused";
    out.distPaused = distPaused(c.dist);
    out.count = count(c);
    return out;
  }
  function rawCodes(){ return load().codes; }
  function codes(distKey){
    distKey = distKey ? norm(distKey) : "";
    return load().codes.filter(function(c){ return !distKey || c.dist === distKey; }).map(decorate);
  }
  function byCode(code){
    code = norm(code);
    var list = load().codes;
    for(var i = 0; i < list.length; i++) if(list[i].code === code) return decorate(list[i]);
    return null;
  }
  function byId(id){
    var list = load().codes;
    for(var i = 0; i < list.length; i++) if(list[i].id === id) return decorate(list[i]);
    return null;
  }
  /* What Join stores on the customer. Falls back to 0 for any live code without an entry. */
  function resolve(code){
    var c = byCode(code);
    if(!c) return null;
    return {id:c.id, code:c.code, label:c.label, dist:c.dist, distName:c.distName, markup:c.markup, paused:c.paused};
  }
  /* Locked markup for a stored customer. Customers keep their own value. */
  function lockedFor(acc){
    if(acc && isFinite(acc.markup) && acc.markup !== null && acc.markup !== "") return +acc.markup;
    var c = byCode(acc && (acc.codeUsed || acc.code));
    if(!c) return 0;
    return c.seedMarkup != null ? +c.seedMarkup : +c.markup;
  }

  function newId(){ return "tc-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1296).toString(36); }

  function addCode(opts){
    opts = opts || {};
    var D = w.APEX_DIST;
    var dist = distByKey(opts.dist);
    var code = norm(opts.code);
    var label = String(opts.label || "").trim();
    var markup = Math.round(+opts.markup);
    if(!dist) return {ok:false, error:"Pick a distributor first."};
    if(!code) return {ok:false, error:"Enter a code."};
    if(D && !D.validFormat(code)) return {ok:false, error:"Use APX- then 3 to 10 letters, numbers or dashes."};
    if(D && D.isTaken(code)) return {ok:false, error:code + " is already taken.", taken:true, suggestions:D.suggestions(code)};
    if(!label) return {ok:false, error:"Add a short label so you can tell the codes apart."};
    if(label.length > 20) return {ok:false, error:"Keep the label to 20 characters or fewer."};
    if(!inRange(markup)){
      var r = range();
      return {ok:false, error:"Markup has to be a whole number from " + r.min + " to " + r.max + " percent."};
    }
    var d = load();
    var c = {id:newId(), dist:dist.code, distName:dist.name, code:code, label:label, markup:markup, status:"active", seedCount:0, createdAt:nowIso()};
    d.codes.push(c);
    addLog(d, {code:code, text:"Code added with " + markup + " percent markup.", by:opts.by});
    save(d);
    return {ok:true, code:decorate(c)};
  }
  function setStatus(id, status, by){
    var d = load();
    var hit = null;
    d.codes.forEach(function(c){ if(c.id === id) hit = c; });
    if(!hit) return {ok:false, error:"Code not found."};
    if(status !== "paused" && status !== "active") return {ok:false, error:"Unknown status."};
    if(hit.status === status) return {ok:true, code:decorate(hit)};
    hit.status = status;
    addLog(d, {code:hit.code, text:status === "paused" ? "Code paused. New sign-ups are blocked. Existing customers are not changed." : "Code resumed.", by:by});
    save(d);
    return {ok:true, code:decorate(hit)};
  }
  /* scope "new": applies to new sign-ups only. scope "everyone": waits for Owner approval. */
  function editMarkup(id, markup, scope, by){
    markup = Math.round(+markup);
    var d = load();
    var hit = null;
    d.codes.forEach(function(c){ if(c.id === id) hit = c; });
    if(!hit) return {ok:false, error:"Code not found."};
    if(!inRange(markup)){
      var r = range();
      return {ok:false, error:"Markup has to be a whole number from " + r.min + " to " + r.max + " percent."};
    }
    if(markup === hit.markup) return {ok:false, error:"That is already the markup on this code."};
    if(scope === "everyone"){
      var dup = d.pending.some(function(p){ return p.codeId === id && p.status === "pending"; });
      if(dup) return {ok:false, error:"A change for everyone on this code is already waiting for the Owner."};
      var req = {id:"tp-" + Date.now().toString(36), codeId:id, code:hit.code, from:hit.markup, to:markup, scope:"everyone", status:"pending", requestedBy:by || "Team", requestedAt:nowIso()};
      d.pending.unshift(req);
      addLog(d, {code:hit.code, text:"Asked to change markup from " + hit.markup + " to " + markup + " percent for everyone on this code. Waiting for Owner approval.", by:by});
      save(d);
      return {ok:true, pending:req};
    }
    if(hit.seedMarkup == null) hit.seedMarkup = hit.markup;
    var old = hit.markup;
    hit.markup = markup;
    addLog(d, {code:hit.code, text:"Markup changed from " + old + " to " + markup + " percent. New sign-ups only. Existing customers keep their locked markup.", by:by});
    save(d);
    return {ok:true, code:decorate(hit)};
  }
  function applyEveryone(d, hit, to){
    hit.markup = to;
    hit.seedMarkup = to;
    var list = gateAccounts();
    var n = 0;
    list.forEach(function(acc){
      if(usedCode(acc) === hit.code){ acc.markup = to; n++; }
    });
    if(n) writeJSON(ACCTS, list);
    return n + (hit.seedCount || 0);
  }
  function decide(pendingId, action, by){
    var d = load();
    var req = null;
    d.pending.forEach(function(p){ if(p.id === pendingId) req = p; });
    if(!req || req.status !== "pending") return {ok:false, error:"That request is already decided."};
    var hit = null;
    d.codes.forEach(function(c){ if(c.id === req.codeId) hit = c; });
    req.decidedBy = by || "Owner";
    req.decidedAt = nowIso();
    if(action === "approve" && hit){
      var from = hit.markup;
      var n = applyEveryone(d, hit, req.to);
      req.status = "approved";
      req.affected = n;
      addLog(d, {code:hit.code, text:"Owner approved: markup changed from " + from + " to " + req.to + " percent for everyone on this code (" + n + " customer" + (n === 1 ? "" : "s") + ").", by:by});
    }else{
      req.status = "declined";
      addLog(d, {code:req.code, text:"Owner declined the change to " + req.to + " percent for everyone on this code. Nothing changed.", by:by});
    }
    save(d);
    return {ok:true, request:req};
  }
  function pending(){ return load().pending.filter(function(p){ return p.status === "pending"; }); }
  function log(codeKey){
    var list = load().log;
    if(!codeKey) return list;
    codeKey = norm(codeKey);
    return list.filter(function(l){ return l.code === codeKey; });
  }
  function accountCountForCode(code){
    var c = byCode(code);
    return c ? c.count : 0;
  }
  /* Whole-dollar-and-cents math for the signed-in pricing note. Never returns a percent. */
  function priced(base, markup){
    var add = Math.round(base * markup) / 100;
    return {base:base, add:add, total:Math.round((base + add) * 100) / 100};
  }

  w.APEX_TIERS = {
    norm: norm, range: range, setRange: setRange, inRange: inRange,
    distributors: distributors, distByKey: distByKey,
    rawCodes: rawCodes, codes: codes, byCode: byCode, byId: byId, resolve: resolve, lockedFor: lockedFor,
    addCode: addCode, setStatus: setStatus, editMarkup: editMarkup, decide: decide,
    pending: pending, log: log, count: accountCountForCode, priced: priced
  };
})(window);
