/* Preview mockup only. Shared list of distributor codes for the gate, the distributor
   application and admin. localStorage only. Nothing is sent, stored on a server or charged. */
(function(w){
  var APPS = "apexDistApplications";
  var ADMIN = "apexAdminPreview";
  var BASE = [
    {code:"APX-KING", name:"King", status:"Active"},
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
  /* APX- plus 3 to 10 letters, numbers or dashes. */
  function validFormat(code){
    return /^APX-[A-Z0-9-]{3,10}$/.test(norm(code));
  }
  function applications(){
    var a = readJSON(APPS);
    return Array.isArray(a) ? a : [];
  }
  function saveApplications(list){ writeJSON(APPS, list); }
  function adminDistributors(){
    var a = readJSON(ADMIN);
    return a && Array.isArray(a.distributors) ? a.distributors : [];
  }
  function liveCodes(){
    var map = {};
    BASE.forEach(function(d){ map[d.code] = {code:d.code, name:d.name, status:d.status}; });
    adminDistributors().forEach(function(d){
      if(d && d.code) map[norm(d.code)] = {code:norm(d.code), name:d.name || norm(d.code), status:d.status || "Active"};
    });
    applications().forEach(function(a){
      if(a && a.code && a.status === "approved"){
        var c = norm(a.code);
        if(!map[c]) map[c] = {code:c, name:a.name || c, status:"Active", application:true};
      }
    });
    if(w.APEX_TIERS){
      w.APEX_TIERS.rawCodes().forEach(function(t){
        var base = map[t.dist];
        var paused = t.status === "paused" || (base && /^paused$/i.test(base.status));
        map[t.code] = {code:t.code, name:(base && base.name) || t.distName || t.code, status:paused ? "Paused" : "Active", tier:true};
      });
    }
    return map;
  }
  function heldCodes(exceptId){
    var map = {};
    applications().forEach(function(a){
      if(!a || !a.code) return;
      if(exceptId && a.id === exceptId) return;
      if(a.status === "pending" || a.status === "more-info") map[norm(a.code)] = {code:norm(a.code), name:a.name || "", status:"Held"};
    });
    return map;
  }
  function lookup(code){
    code = norm(code);
    if(!code) return null;
    var live = liveCodes();
    if(live[code]) return {state: /^paused$/i.test(live[code].status) ? "paused" : "live", name: live[code].name};
    var held = heldCodes();
    if(held[code]) return {state:"held", name: held[code].name};
    return null;
  }
  /* For Join: ok, paused, unknown */
  function joinCheck(code){
    var l = lookup(code);
    if(!l) return {ok:false, reason:"unknown"};
    if(l.state === "paused") return {ok:false, reason:"paused"};
    if(l.state === "held") return {ok:false, reason:"unknown"};
    return {ok:true, name:l.name};
  }
  function isTaken(code, exceptId){
    code = norm(code);
    if(liveCodes()[code]) return true;
    if(heldCodes(exceptId)[code]) return true;
    return false;
  }
  function suggestions(code, exceptId){
    code = norm(code);
    var tail = code.replace(/^APX-?/, "").replace(/^-+|-+$/g, "") || "TEAM";
    var cands = [tail + "1", tail + "-HQ", tail + "2", tail + "X", tail.slice(0, 8) + "-" + (10 + Math.floor(Math.random() * 89)), tail + "-PRO"];
    var out = [];
    cands.forEach(function(t){
      t = t.replace(/-{2,}/g, "-").slice(0, 10).replace(/-+$/, "");
      var c = "APX-" + t;
      if(t.length < 3) return;
      if(!validFormat(c) || isTaken(c, exceptId) || out.indexOf(c) !== -1 || c === code) return;
      out.push(c);
    });
    return out.slice(0, 3);
  }
  function newId(){
    return "dapp-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1000).toString(36);
  }
  function findApplication(id){
    var list = applications();
    for(var i = 0; i < list.length; i++) if(list[i].id === id) return list[i];
    return null;
  }
  function updateApplication(id, patch){
    var list = applications();
    var found = null;
    list.forEach(function(a){
      if(a.id === id){ for(var k in patch) a[k] = patch[k]; found = a; }
    });
    if(found) saveApplications(list);
    return found;
  }
  function addToAdminDistributors(app){
    var a = readJSON(ADMIN);
    if(!a || typeof a !== "object") a = {};
    if(!Array.isArray(a.distributors)){
      a.distributors = BASE.filter(function(d){ return d.code !== "APX-KING"; }).map(function(d){
        return {code:d.code, name:d.name, email:"", markup:12, status:d.status, orders:0, owed:0};
      });
    }
    var code = norm(app.code);
    var exists = a.distributors.some(function(d){ return norm(d.code) === code; });
    if(!exists){
      a.distributors.push({code:code, name:app.business ? (app.name + ", " + app.business) : app.name, email:app.email || "", markup:12, status:"Active", orders:0, owed:0, application:true});
      writeJSON(ADMIN, a);
    }
  }

  w.APEX_DIST = {
    norm: norm, validFormat: validFormat,
    applications: applications, saveApplications: saveApplications,
    findApplication: findApplication, updateApplication: updateApplication, newId: newId,
    liveCodes: liveCodes, heldCodes: heldCodes, lookup: lookup, joinCheck: joinCheck,
    isTaken: isTaken, suggestions: suggestions, addToAdminDistributors: addToAdminDistributors
  };
})(window);
