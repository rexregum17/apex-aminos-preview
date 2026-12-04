/* Preview mockup only. Front-end demo gate for the gated preview. Not real security:
   the flag lives in this browser only, and nothing is sent, stored on a server or charged. */
(function(w){
  var SESSION = "apexGateSession";
  var ACCOUNTS = "apexGateAccounts";
  var CUSTOMER = "apexCustomerSession";
  var REQUESTS = "apexGateRequests";
  var DENIED = "apexGateDenied";

  function readJSON(key){
    try{ return JSON.parse(localStorage.getItem(key) || "null"); }catch(e){ return null; }
  }
  function writeJSON(key, val){
    try{ localStorage.setItem(key, JSON.stringify(val)); }catch(e){}
  }
  function remove(key){
    try{ localStorage.removeItem(key); }catch(e){}
  }

  function digits(s){ return String(s || "").replace(/\D/g, ""); }
  function isEmail(s){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || "").trim()); }
  function isPhone(s){
    s = String(s || "").trim();
    if(!/^[+\d\s().-]+$/.test(s)) return false;
    var d = digits(s);
    return d.length >= 7 && d.length <= 15;
  }
  function normPhone(s){
    var d = digits(s);
    if(d.length === 11 && d.charAt(0) === "1") d = d.slice(1);
    return d;
  }
  function idKind(s){
    if(isEmail(s)) return "email";
    if(isPhone(s)) return "phone";
    return "";
  }
  function normId(s){
    var k = idKind(s);
    if(k === "email") return "e:" + String(s).trim().toLowerCase();
    if(k === "phone") return "p:" + normPhone(s);
    return "";
  }

  function accounts(){
    var a = readJSON(ACCOUNTS);
    return Array.isArray(a) ? a : [];
  }
  function findAccount(id){
    var n = normId(id);
    if(!n) return null;
    var list = accounts();
    for(var i = 0; i < list.length; i++){
      var acc = list[i];
      if(normId(acc.email) === n || (acc.phone && normId(acc.phone) === n)) return acc;
    }
    return null;
  }
  function saveAccount(acc){
    var list = accounts();
    var keep = list.filter(function(a){
      var sameEmail = acc.email && a.email && normId(a.email) === normId(acc.email);
      var samePhone = acc.phone && a.phone && normPhone(a.phone) === normPhone(acc.phone);
      return !(sameEmail || samePhone);
    });
    keep.push(acc);
    writeJSON(ACCOUNTS, keep);
  }
  function removeAccount(acc){
    var list = accounts().filter(function(a){
      var sameEmail = acc.email && a.email && normId(a.email) === normId(acc.email);
      var samePhone = acc.phone && a.phone && normPhone(a.phone) === normPhone(acc.phone);
      return !(sameEmail || samePhone);
    });
    writeJSON(ACCOUNTS, list);
  }

  function deniedList(){
    var a = readJSON(DENIED);
    return Array.isArray(a) ? a : [];
  }
  function isDenied(id){
    var n = normId(id);
    if(!n) return false;
    return deniedList().indexOf(n) !== -1;
  }
  function addDenied(acc){
    var list = deniedList();
    function add(v){
      var n = normId(v);
      if(n && list.indexOf(n) === -1) list.push(n);
    }
    if(!acc) return;
    if(typeof acc === "string") add(acc);
    else {
      if(acc.email) add(acc.email);
      if(acc.phone) add(acc.phone);
    }
    writeJSON(DENIED, list);
  }
  function clearDenied(acc){
    if(!acc) return;
    var drop = {};
    if(typeof acc === "string"){
      var n = normId(acc);
      if(n) drop[n] = 1;
    }else{
      if(acc.email) drop[normId(acc.email)] = 1;
      if(acc.phone) drop[normId(acc.phone)] = 1;
    }
    writeJSON(DENIED, deniedList().filter(function(x){ return !drop[x]; }));
  }
  function sessionMatches(s, acc){
    if(!s || !acc) return false;
    if(acc.email && s.email && normId(acc.email) === normId(s.email)) return true;
    if(acc.phone && s.phone && normPhone(acc.phone) === normPhone(s.phone)) return true;
    return false;
  }
  function sessionDenied(){
    var s = readJSON(SESSION);
    if(!s || !s.signedIn) return false;
    return isDenied(s.email) || (s.phone && isDenied(s.phone));
  }

  function session(){
    var s = readJSON(SESSION);
    return s && s.signedIn ? s : null;
  }
  function signIn(data){
    data = data || {};
    var s = {signedIn:true, name:data.name || "", email:data.email || "", phone:data.phone || "", at:new Date().toISOString()};
    writeJSON(SESSION, s);
    var cust = readJSON(CUSTOMER) || {};
    cust.name = s.name || cust.name || "Jordan";
    cust.email = s.email || cust.email || "jordan@example.com";
    cust.at = s.at;
    writeJSON(CUSTOMER, cust);
    return s;
  }
  function signOut(){
    remove(SESSION);
    remove(CUSTOMER);
  }

  function newId(prefix){
    return (prefix || "id") + "-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1000).toString(36);
  }
  function requests(){
    var a = readJSON(REQUESTS);
    return Array.isArray(a) ? a : [];
  }
  function saveRequest(req){
    var list = requests();
    if(!req.id) req.id = newId("req");
    var keep = list.filter(function(r){
      if(req.id && r.id === req.id) return false;
      var sameEmail = req.email && r.email && String(r.email).toLowerCase() === String(req.email).toLowerCase();
      return !sameEmail;
    });
    keep.push(req);
    writeJSON(REQUESTS, keep);
    return req;
  }
  function updateRequest(id, patch){
    var list = requests();
    var found = null;
    list.forEach(function(r){
      if(r.id === id || (id && r.email && r.email.toLowerCase() === String(id).toLowerCase())){
        for(var k in patch) r[k] = patch[k];
        found = r;
      }
    });
    if(found) writeJSON(REQUESTS, list);
    return found;
  }

  /* Denied people are kept on record (name, email, phone) so admin can still show them as Denied. */
  var DENIED_RECORDS = "apexGateDeniedRecords";
  function deniedRecords(){
    var a = readJSON(DENIED_RECORDS);
    return Array.isArray(a) ? a : [];
  }
  function saveDeniedRecord(acc){
    var list = deniedRecords();
    var keys = [normId(acc.email), normId(acc.phone)].filter(Boolean);
    var found = null;
    list.forEach(function(r){
      var rk = [normId(r.email), normId(r.phone)].filter(Boolean);
      if(rk.some(function(k){ return keys.indexOf(k) !== -1; })) found = r;
    });
    if(found){
      if(acc.name && !found.name) found.name = acc.name;
      if(acc.email && !found.email) found.email = acc.email;
      if(acc.phone && !found.phone) found.phone = acc.phone;
    }else{
      list.push({name: acc.name || "", email: acc.email || "", phone: acc.phone || "", code: acc.code || "", source: acc.source || "", at: acc.at || "", deniedAt: new Date().toISOString()});
    }
    writeJSON(DENIED_RECORDS, list);
  }
  function dropDeniedRecord(acc){
    var keys = [];
    if(typeof acc === "string") keys.push(normId(acc));
    else { keys.push(normId(acc.email)); keys.push(normId(acc.phone)); }
    keys = keys.filter(Boolean);
    writeJSON(DENIED_RECORDS, deniedRecords().filter(function(r){
      var rk = [normId(r.email), normId(r.phone)].filter(Boolean);
      return !rk.some(function(k){ return keys.indexOf(k) !== -1; });
    }));
  }

  function denyAccess(acc){
    if(!acc) return;
    addDenied(acc);
    var existing = acc.email ? findAccount(acc.email) : (acc.phone ? findAccount(acc.phone) : null);
    saveDeniedRecord(existing ? {name: existing.name || acc.name, email: existing.email || acc.email, phone: existing.phone || acc.phone, code: existing.code, source: existing.source, at: existing.at} : acc);
    if(existing) removeAccount(existing);
    if(acc.email || acc.id) updateRequest(acc.id || acc.email, {review:"denied", status:"denied", decidedAt:new Date().toISOString()});
    /* Leave any open session in place so the next page load can bounce them
       to the front door with the denied notice. */
  }
  function keepReview(acc){
    if(!acc) return;
    clearDenied(acc);
    dropDeniedRecord(acc);
    var existing = acc.email ? findAccount(acc.email) : (acc.phone ? findAccount(acc.phone) : null);
    if(existing){
      existing.review = "kept";
      saveAccount(existing);
    }
    if(acc.email || acc.id) updateRequest(acc.id || acc.email, {review:"kept", status:"kept", decidedAt:new Date().toISOString()});
  }

  w.APEX_GATE = {
    session: session, signIn: signIn, signOut: signOut,
    accounts: accounts, findAccount: findAccount, saveAccount: saveAccount, removeAccount: removeAccount,
    requests: requests, saveRequest: saveRequest, updateRequest: updateRequest,
    isDenied: isDenied, sessionDenied: sessionDenied, denyAccess: denyAccess, keepReview: keepReview, clearDenied: clearDenied,
    deniedRecords: deniedRecords,
    idKind: idKind, isEmail: isEmail, isPhone: isPhone, digits: digits, normId: normId, newId: newId
  };
})(window);
