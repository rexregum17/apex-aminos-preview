/* Preview mockup only. Admin Distributors tab: signup codes per distributor, each with its own markup.
   Add, edit and pause. A change for everyone on a code waits for Owner approval and is logged.
   localStorage only. Nothing is sent or charged. */
(function(){
  var T = window.APEX_TIERS;
  var selected = "APX-JOHN";
  var editing = "";
  var msg = {kind:"", text:"", suggestions:[]};
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g, function(c){ return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c]; }); }
  function when(iso){
    var t = Date.parse(iso);
    if(!t) return "";
    return new Date(t).toLocaleString("en-US", {month:"short", day:"numeric", year:"numeric", hour:"numeric", minute:"2-digit", timeZone:"America/New_York"});
  }
  function role(){ return window.apexTeam ? window.apexTeam.role() : "owner"; }
  function isOwner(){ return role()==="owner"; }
  function canEdit(){ var r = role(); return r==="owner" || r==="sales"; }
  function roleName(){ return window.apexTeam && window.apexTeam.label ? window.apexTeam.label() : "Owner"; }

  function say(kind, text, sugg){ msg = {kind:kind, text:text, suggestions:sugg||[]}; }

  function msgHtml(){
    if(!msg.text) return "";
    var s = '<p class="note" id="tier-msg" role="status" style="'+(msg.kind==="bad"?"color:#b3261e":"")+'">'+esc(msg.text)+'</p>';
    if(msg.suggestions && msg.suggestions.length){
      s += '<p class="muted">Try: '+msg.suggestions.map(function(c){ return '<button type="button" class="btn sm ghost" data-tier-fill="'+esc(c)+'">'+esc(c)+'</button>'; }).join(" ")+'</p>';
    }
    return s;
  }

  function render(){
    var root = document.getElementById("tier-root");
    if(!root || !T) return;
    var dists = T.distributors();
    if(!T.distByKey(selected)) selected = dists[0] ? dists[0].code : "";
    var r = T.range();
    var codes = T.codes(selected);
    var editable = canEdit();
    var rows = codes.map(function(c){
      var st = c.paused ? '<span class="pill off">Paused</span>' : '<span class="pill on">Active</span>';
      var pendingForCode = T.pending().some(function(p){ return p.codeId===c.id; });
      var act = "";
      if(editable){
        act = '<button type="button" class="btn sm ghost" data-tier-edit="'+esc(c.id)+'">Edit</button> '+
          (c.codePaused
            ? '<button type="button" class="btn sm ghost" data-tier-status="active" data-tier-id="'+esc(c.id)+'">Resume</button>'
            : '<button type="button" class="btn sm ghost" data-tier-status="paused" data-tier-id="'+esc(c.id)+'">Pause</button>');
      }
      var row = '<tr data-tier-row="'+esc(c.code)+'"><td><strong>'+esc(c.code)+'</strong></td><td>'+esc(c.label)+'</td><td>'+esc(c.markup)+'%'+(pendingForCode?' <span class="muted">(change waiting)</span>':'')+'</td><td>'+esc(c.count)+'</td><td>'+st+(c.distPaused&&!c.codePaused?' <span class="muted">(distributor paused)</span>':'')+'</td><td>'+act+'</td></tr>';
      if(editing===c.id && editable){
        var opts = "";
        for(var m=r.min; m<=r.max; m++) opts += '<option value="'+m+'"'+(m===c.markup?" selected":"")+'>'+m+'%</option>';
        row += '<tr><td colspan="6"><div class="cust-q-item" id="tier-edit-panel">'+
          '<h3>Edit markup for '+esc(c.code)+'</h3>'+
          '<div class="field"><label for="tier-edit-markup">New markup</label><select id="tier-edit-markup">'+opts+'</select></div>'+
          '<fieldset class="field" style="border:0;padding:0"><legend style="font-weight:600;margin-bottom:6px">Who should get the new markup?</legend>'+
            '<label style="display:block;margin-bottom:6px"><input type="radio" name="tier-scope" value="new" checked> New sign-ups only <span class="muted">(existing customers keep their locked markup)</span></label>'+
            '<label style="display:block"><input type="radio" name="tier-scope" value="everyone"> Everyone on this code <span class="muted">(needs Owner approval, '+esc(c.count)+' customer'+(c.count===1?"":"s")+')</span></label>'+
          '</fieldset>'+
          '<div class="cust-q-actions"><button type="button" class="btn sm blue" data-tier-save="'+esc(c.id)+'">Apply</button>'+
          '<button type="button" class="btn sm ghost" data-tier-cancel="1">Cancel</button></div>'+
        '</div></td></tr>';
      }
      return row;
    }).join("") || '<tr><td colspan="6" class="muted">No codes yet.</td></tr>';

    var addOpts = "";
    for(var k=r.min; k<=r.max; k++) addOpts += '<option value="'+k+'">'+k+'%</option>';
    var addForm = editable
      ? '<form id="tier-add" class="grid-2" novalidate style="align-items:end">'+
          '<div class="field"><label for="tier-add-code">New code</label><input id="tier-add-code" placeholder="APX-J11-FAM" maxlength="14" autocomplete="off"></div>'+
          '<div class="field"><label for="tier-add-label">Label</label><input id="tier-add-label" placeholder="For example, Family" maxlength="20"></div>'+
          '<div class="field"><label for="tier-add-markup">Markup</label><select id="tier-add-markup">'+addOpts+'</select></div>'+
          '<div><button class="btn" type="submit">Add code</button></div>'+
        '</form>'
      : '<p class="note">Your role can view codes. Owner and Sales can add, edit or pause them. Use View as to switch.</p>';

    var pend = T.pending();
    var pendHtml = pend.length ? pend.map(function(p){
      var buttons = isOwner()
        ? '<div class="cust-q-actions"><button type="button" class="btn sm blue" data-tier-decide="approve" data-tier-pid="'+esc(p.id)+'">Approve for everyone</button><button type="button" class="btn sm ghost" data-tier-decide="decline" data-tier-pid="'+esc(p.id)+'">Decline</button></div>'
        : '<p class="note">Only the Owner can approve this. In this preview, switch View as to Owner.</p>';
      var cc = T.byCode(p.code);
      return '<article class="cust-q-item" data-tier-pending="'+esc(p.id)+'"><h3>'+esc(p.code)+': '+esc(p.from)+'% to '+esc(p.to)+'% for everyone</h3>'+
        '<p class="muted">Asked by '+esc(p.requestedBy)+', '+esc(when(p.requestedAt))+'. Affects '+esc(cc?cc.count:0)+' customer'+((cc&&cc.count===1)?"":"s")+'.</p>'+buttons+'</article>';
    }).join("") : '<p class="muted">Nothing waiting. A change for everyone on a code shows up here for the Owner.</p>';

    var entries = T.log().slice(0, 12);
    var logHtml = entries.length ? '<table id="tier-log"><thead><tr><th>When</th><th>Code</th><th>What happened</th><th>By</th></tr></thead><tbody>'+
      entries.map(function(l){ return '<tr><td>'+esc(when(l.at))+'</td><td>'+esc(l.code||"All codes")+'</td><td>'+esc(l.text)+'</td><td>'+esc(l.by)+'</td></tr>'; }).join("")+'</tbody></table>'
      : '<p class="muted">No changes yet.</p>';

    var rangeForm = isOwner()
      ? '<form id="tier-range" class="grid-2" novalidate style="align-items:end">'+
          '<div class="field"><label for="tier-min">Lowest markup %</label><input id="tier-min" type="number" min="0" max="100" value="'+r.min+'"></div>'+
          '<div class="field"><label for="tier-max">Highest markup %</label><input id="tier-max" type="number" min="0" max="100" value="'+r.max+'"></div>'+
          '<div><button class="btn ghost" type="submit">Save range</button></div></form>'
      : '<p class="note">Only the Owner can change the range.</p>';

    root.innerHTML =
      '<div class="card" id="tier-card">'+
        '<h2>Signup codes and markup</h2>'+
        '<p class="muted" style="margin-bottom:12px">Each distributor can have several codes. A customer who joins with a code keeps that code\'s markup, locked at sign-up. Customers never see the percentage. <span class="ex">Example data</span></p>'+
        '<div class="field"><label for="tier-dist">Distributor</label><select id="tier-dist">'+
          dists.map(function(d){ return '<option value="'+esc(d.code)+'"'+(d.code===selected?" selected":"")+'>'+esc(d.name)+' ('+esc(d.code)+')</option>'; }).join("")+
        '</select></div>'+
        '<div style="overflow-x:auto"><table id="tier-table"><thead><tr><th>Code</th><th>Label</th><th>Markup</th><th>Customers</th><th>Status</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
        '<h3 style="margin-top:16px">Add a code</h3>'+addForm+msgHtml()+
        '<p class="note">Preview only. Nothing is sent or charged.</p>'+
      '</div>'+
      '<div class="grid-2">'+
        '<div class="card" id="tier-pending-card"><h2>Waiting for Owner approval</h2>'+pendHtml+'</div>'+
        '<div class="card" id="tier-range-card"><h2>Markup range</h2><p class="muted" style="margin-bottom:12px">Codes can use any whole number in this range. Right now: '+r.min+'% to '+r.max+'%. Changing it does not change codes that already exist.</p>'+rangeForm+'</div>'+
      '</div>'+
      '<div class="card" id="tier-history-card"><h2>Code history</h2>'+logHtml+'</div>';
    adjustPresetInputs();
  }

  function adjustPresetInputs(){
    var r = T.range();
    ["d-markup","m-pct"].forEach(function(id){
      var el = document.getElementById(id);
      if(el) el.max = r.max;
    });
  }

  function init(){
    var root = document.getElementById("tier-root");
    if(!root || !T) return;
    root.addEventListener("change", function(e){
      if(e.target && e.target.id==="tier-dist"){ selected = e.target.value; editing = ""; say("",""); render(); }
    });
    root.addEventListener("submit", function(e){
      e.preventDefault();
      if(e.target.id==="tier-add"){
        var res = T.addCode({dist:selected, code:document.getElementById("tier-add-code").value, label:document.getElementById("tier-add-label").value, markup:document.getElementById("tier-add-markup").value, by:roleName()});
        if(res.ok) say("ok", res.code.code+" added with "+res.code.markup+"% markup. It works on Join right away.");
        else say("bad", res.error, res.suggestions);
        render();
      }else if(e.target.id==="tier-range"){
        var rr = T.setRange(document.getElementById("tier-min").value, document.getElementById("tier-max").value, roleName());
        if(rr.ok) say("ok", "Range saved: "+rr.range.min+"% to "+rr.range.max+"%.");
        else say("bad", rr.error);
        render();
      }
    });
    root.addEventListener("click", function(e){
      var b;
      if((b = e.target.closest("[data-tier-edit]"))){ editing = editing===b.getAttribute("data-tier-edit") ? "" : b.getAttribute("data-tier-edit"); say("",""); render(); return; }
      if(e.target.closest("[data-tier-cancel]")){ editing = ""; render(); return; }
      if((b = e.target.closest("[data-tier-fill]"))){
        var inp = document.getElementById("tier-add-code");
        if(inp){ inp.value = b.getAttribute("data-tier-fill"); inp.focus(); }
        return;
      }
      if((b = e.target.closest("[data-tier-status]"))){
        if(!canEdit()) return;
        var s = T.setStatus(b.getAttribute("data-tier-id"), b.getAttribute("data-tier-status"), roleName());
        say(s.ok?"ok":"bad", s.ok ? (s.code.code+(b.getAttribute("data-tier-status")==="paused"?" is paused. New sign-ups with it are blocked.":" is active again.")) : s.error);
        render(); return;
      }
      if((b = e.target.closest("[data-tier-save]"))){
        if(!canEdit()) return;
        var scope = (root.querySelector('input[name="tier-scope"]:checked')||{}).value || "new";
        var res = T.editMarkup(b.getAttribute("data-tier-save"), document.getElementById("tier-edit-markup").value, scope, roleName());
        if(res.ok){
          editing = "";
          say("ok", scope==="everyone" ? "Request saved. The Owner needs to approve a change for everyone on this code." : "Markup updated for new sign-ups. Existing customers keep their locked markup.");
        }else say("bad", res.error);
        render(); return;
      }
      if((b = e.target.closest("[data-tier-decide]"))){
        if(!isOwner()) return;
        var d = T.decide(b.getAttribute("data-tier-pid"), b.getAttribute("data-tier-decide"), roleName());
        say(d.ok?"ok":"bad", d.ok ? (d.request.status==="approved" ? "Approved. The markup changed for everyone on "+d.request.code+"." : "Declined. Nothing changed.") : d.error);
        render(); return;
      }
    });
    render();
  }
  document.addEventListener("apex-role", render);
  document.addEventListener("apex-view", function(e){ if(e.detail && e.detail.view==="distributors") render(); });
  window.addEventListener("storage", function(e){ if(/^apexTier|^apexAdminPreview/.test(e.key||"")) render(); });
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
