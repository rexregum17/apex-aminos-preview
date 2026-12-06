/* Preview mockup only. "My codes" card on the distributor dashboard. Each code carries its own markup,
   locked on the customer when they join. Add a code or pause one. localStorage only. Nothing is sent. */
(function(){
  var T = window.APEX_TIERS;
  var DIST = "APX-JOHN";
  var msg = {kind:"", text:"", suggestions:[]};
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g, function(c){ return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c]; }); }
  function render(){
    var root = document.getElementById("codes-root");
    if(!root || !T) return;
    var r = T.range();
    var codes = T.codes(DIST);
    var rows = codes.map(function(c){
      var st = c.paused ? '<span class="pill off">Paused</span>' : '<span class="pill on">Active</span>';
      var btn = c.codePaused
        ? '<button type="button" class="btn sm ghost" data-code-status="active" data-code-id="'+esc(c.id)+'">Resume</button>'
        : '<button type="button" class="btn sm ghost" data-code-status="paused" data-code-id="'+esc(c.id)+'">Pause</button>';
      return '<tr data-code-row="'+esc(c.code)+'"><td><strong>'+esc(c.code)+'</strong></td><td>'+esc(c.label)+'</td><td>'+esc(c.markup)+'%</td><td>'+esc(c.count)+'</td><td>'+st+'</td><td>'+btn+'</td></tr>';
    }).join("");
    var opts = "";
    for(var m=r.min; m<=r.max; m++) opts += '<option value="'+m+'">'+m+'%</option>';
    var out = "";
    if(msg.text){
      out = '<p class="note" id="codes-msg" role="status" style="'+(msg.kind==="bad"?"color:#b3261e":"")+'">'+esc(msg.text)+'</p>';
      if(msg.suggestions && msg.suggestions.length){
        out += '<p class="muted">Try: '+msg.suggestions.map(function(c){ return '<button type="button" class="btn sm ghost" data-code-fill="'+esc(c)+'">'+esc(c)+'</button>'; }).join(" ")+'</p>';
      }
    }
    root.innerHTML =
      '<div style="overflow-x:auto"><table id="my-codes-table"><thead><tr><th>Code</th><th>Label</th><th>Markup</th><th>Customers</th><th>Status</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
      '<h3 style="margin-top:16px">Add a code</h3>'+
      '<form id="my-codes-add" class="grid-2" novalidate style="align-items:end">'+
        '<div class="field"><label for="mc-code">New code</label><input id="mc-code" placeholder="APX-J11-FAM" maxlength="14" autocomplete="off"></div>'+
        '<div class="field"><label for="mc-label">Label</label><input id="mc-label" placeholder="For example, Family" maxlength="20"></div>'+
        '<div class="field"><label for="mc-markup">Markup for this code</label><select id="mc-markup">'+opts+'</select></div>'+
        '<div><button class="btn" type="submit">Add code</button></div>'+
      '</form>'+out+
      '<p class="note">Markup can be '+r.min+'% to '+r.max+'%. A customer keeps the markup of the code they joined with. Changing a code later only affects new sign-ups, unless the supplier approves a change for everyone. Customers never see the percentage. Pausing a code blocks new sign-ups and does not change existing customers.</p>';
  }
  function init(){
    var root = document.getElementById("codes-root");
    if(!root || !T) return;
    root.addEventListener("submit", function(e){
      e.preventDefault();
      if(e.target.id !== "my-codes-add") return;
      var res = T.addCode({dist:DIST, code:document.getElementById("mc-code").value, label:document.getElementById("mc-label").value, markup:document.getElementById("mc-markup").value, by:"John Ellis"});
      if(res.ok) msg = {kind:"ok", text:res.code.code+" added with "+res.code.markup+"% markup. Customers can join with it right away.", suggestions:[]};
      else msg = {kind:"bad", text:res.error, suggestions:res.suggestions||[]};
      render();
    });
    root.addEventListener("click", function(e){
      var f = e.target.closest("[data-code-fill]");
      if(f){ var i = document.getElementById("mc-code"); if(i){ i.value = f.getAttribute("data-code-fill"); i.focus(); } return; }
      var b = e.target.closest("[data-code-status]");
      if(!b) return;
      var s = T.setStatus(b.getAttribute("data-code-id"), b.getAttribute("data-code-status"), "John Ellis");
      msg = {kind:s.ok?"ok":"bad", text:s.ok ? (s.code.code+(b.getAttribute("data-code-status")==="paused"?" is paused. New sign-ups with it are blocked.":" is active again.")) : s.error, suggestions:[]};
      render();
    });
    render();
  }
  window.addEventListener("storage", function(e){ if(/^apexTier|^apexGateAccounts/.test(e.key||"")) render(); });
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
