/* Preview mockup only. Distributor referral helper. Uses localStorage at most. Nothing is sent. */
(function(w){
  var KEY = "apexDistRef";
  var KNOWN = {
    "APX-JOHN": "John",
    "APX-MAYA": "Maya",
    "APX-RUI": "Rui"
  };
  function norm(code){
    return String(code || "").trim().toUpperCase().replace(/\s+/g, "-");
  }
  function nameFor(code){
    code = norm(code);
    return KNOWN[code] || "";
  }
  function readStored(){
    try{
      var raw = localStorage.getItem(KEY);
      if(!raw) return null;
      var data = JSON.parse(raw);
      if(!data || !data.code) return null;
      return {code: norm(data.code), name: data.name || nameFor(data.code)};
    }catch(e){ return null; }
  }
  function save(code){
    code = norm(code);
    if(!code) return null;
    var data = {code: code, name: nameFor(code)};
    try{ localStorage.setItem(KEY, JSON.stringify(data)); }catch(e){}
    return data;
  }
  function clear(){
    try{ localStorage.removeItem(KEY); }catch(e){}
  }
  function fromQuery(){
    var params = new URLSearchParams(w.location.search);
    var code = params.get("ref") || params.get("code") || "";
    return norm(code);
  }
  function current(){
    var q = fromQuery();
    if(q) return save(q);
    return readStored();
  }
  w.APEX_REF = {known: KNOWN, norm: norm, nameFor: nameFor, save: save, read: readStored, clear: clear, fromQuery: fromQuery, current: current};
})(window);
