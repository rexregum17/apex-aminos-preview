/* Preview mockup only. Front-end demo gate: sends visitors without the sign-in flag back to the gate.
   Not real security, since the flag is only checked in this browser. */
(function(){
  var root = document.documentElement;
  root.className += " gate-pending";
  var style = document.createElement("style");
  style.textContent = "html.gate-pending body{visibility:hidden}";
  (document.head || root).appendChild(style);

  var ok = false;
  try{
    var s = JSON.parse(localStorage.getItem("apexGateSession") || "null");
    ok = !!(s && s.signedIn);
  }catch(e){}

  if(!ok){
    var page = (location.pathname.split("/").pop() || "").toLowerCase();
    var next = "";
    if(page && page !== "index.html") next = "?next=" + encodeURIComponent(page + location.search + location.hash);
    location.replace("index.html" + next);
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
