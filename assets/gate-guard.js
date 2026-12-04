/* Preview mockup only. Front-end demo gate: sends visitors without the sign-in flag back to the gate.
   Not real security, since the flag is only checked in this browser. */
(function(){
  var root = document.documentElement;
  root.className += " gate-pending";
  var style = document.createElement("style");
  style.textContent = "html.gate-pending body{visibility:hidden}";
  (document.head || root).appendChild(style);

  function digits(s){ return String(s || "").replace(/\D/g, ""); }
  function normId(s){
    s = String(s || "").trim();
    if(!s) return "";
    if(s.indexOf("@") !== -1) return "e:" + s.toLowerCase();
    var d = digits(s);
    if(d.length === 11 && d.charAt(0) === "1") d = d.slice(1);
    return d ? "p:" + d : "";
  }
  function isDenied(s){
    if(!s) return false;
    var list = [];
    try{ list = JSON.parse(localStorage.getItem("apexGateDenied") || "[]"); }catch(e){ list = []; }
    if(!Array.isArray(list) || !list.length) return false;
    var keys = [normId(s.email), normId(s.phone)].filter(Boolean);
    for(var i = 0; i < keys.length; i++){
      if(list.indexOf(keys[i]) !== -1) return true;
    }
    return false;
  }

  var ok = false;
  var denied = false;
  try{
    var s = JSON.parse(localStorage.getItem("apexGateSession") || "null");
    ok = !!(s && s.signedIn);
    if(ok && isDenied(s)){
      ok = false;
      denied = true;
      try{ localStorage.removeItem("apexGateSession"); }catch(e2){}
      try{ localStorage.removeItem("apexCustomerSession"); }catch(e3){}
    }
  }catch(e){}

  if(!ok){
    var page = (location.pathname.split("/").pop() || "").toLowerCase();
    var next = "";
    if(!denied && page && page !== "index.html") next = "next=" + encodeURIComponent(page + location.search + location.hash);
    var q = denied ? "notice=denied" : next;
    location.replace("index.html" + (q ? "?" + q : ""));
    return;
  }
  root.classList.remove("gate-pending");

  document.addEventListener("click", function(e){
    var out = e.target.closest && e.target.closest("[data-gate-signout]");
    if(!out) return;
    e.preventDefault();
    try{ localStorage.removeItem("apexGateSession"); }catch(e2){}
    try{ localStorage.removeItem("apexCustomerSession"); }catch(e3){}
    location.href = "index.html";
  });
})();
