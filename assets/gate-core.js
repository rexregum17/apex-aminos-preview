/* Preview mockup only. Front-end demo gate for the gated preview. Not real security:
   the flag lives in this browser only, and nothing is sent, stored on a server or charged. */
(function(w){
  var SESSION = "apexGateSession";
  var ACCOUNTS = "apexGateAccounts";
  var CUSTOMER = "apexCustomerSession";
  var REQUESTS = "apexGateRequests";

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
      var sameEmail = normId(a.email) === normId(acc.email);
      var samePhone = acc.phone && a.phone && normPhone(a.phone) === normPhone(acc.phone);
      return !(sameEmail || samePhone);
    });
    keep.push(acc);
    writeJSON(ACCOUNTS, keep);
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

  function requests(){
    var a = readJSON(REQUESTS);
    return Array.isArray(a) ? a : [];
  }
  function saveRequest(req){
    var list = requests();
    list.push(req);
    writeJSON(REQUESTS, list);
    return req;
  }

  w.APEX_GATE = {
    session: session, signIn: signIn, signOut: signOut,
    accounts: accounts, findAccount: findAccount, saveAccount: saveAccount,
    requests: requests, saveRequest: saveRequest,
    idKind: idKind, isEmail: isEmail, isPhone: isPhone, digits: digits
  };
})(window);
