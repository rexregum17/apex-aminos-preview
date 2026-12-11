/* Preview mockup only. Distributor applications queue in admin: Approve, Decline (releases the code),
   Ask for more info (adds a note for the applicant, then back to review). localStorage only. Nothing is sent. */
(function(){
  var D = window.APEX_DIST;
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g, function(c){ return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c]; }); }
  function when(iso){
    var t = Date.parse(iso);
    if(!t) return "";
    return new Date(t).toLocaleString("en-US", {month:"short", day:"numeric", year:"numeric", hour:"numeric", minute:"2-digit", timeZone:"America/New_York"});
  }
  function isOwner(){ return !window.apexTeam || window.apexTeam.role()==="owner"; }
  function roleName(){ return window.apexTeam && window.apexTeam.label ? window.apexTeam.label() : "Owner"; }
  function statusLabel(s){
    return {pending:"Waiting for review", "more-info":"Asked for more info", approved:"Approved", declined:"Declined"}[s] || s;
  }
  function pill(s){
    var cls = "pill";
    if(s==="approved") cls += " on";
    if(s==="more-info" || s==="declined") cls += " off";
    return '<span class="'+cls+'">'+esc(statusLabel(s))+'</span>';
  }
  var openInfoFor = "";

  function render(){
    var root = document.getElementById("dist-apps-root");
    if(!root || !D) return;
    var apps = D.applications().slice().sort(function(a,b){ return (Date.parse(b.at)||0) - (Date.parse(a.at)||0); });
    var open = apps.filter(function(a){ return a.status==="pending" || a.status==="more-info"; });
    var done = apps.filter(function(a){ return a.status==="approved" || a.status==="declined"; });
    function card(a){
      var notes = (a.notes||[]).map(function(n){
        return '<p class="muted">'+esc(n.from==="admin" ? (n.by || "Admin") : "Applicant")+', '+esc(when(n.at))+': '+esc(n.text)+'</p>';
      }).join("");
      var actions = "";
      if(a.status==="pending" || a.status==="more-info"){
        if(isOwner()){
          actions = '<div class="cust-q-actions">'+
            '<button type="button" class="btn sm blue" data-dapp="approve" data-dapp-id="'+esc(a.id)+'">Approve</button>'+
            '<button type="button" class="btn sm ghost" data-dapp="decline" data-dapp-id="'+esc(a.id)+'">Decline</button>'+
            '<button type="button" class="btn sm ghost" data-dapp="more" data-dapp-id="'+esc(a.id)+'">Ask for more info</button>'+
          '</div>';
          if(openInfoFor===a.id){
            actions += '<div class="field" style="margin-top:10px"><label for="dapp-note-'+esc(a.id)+'">Note for the applicant</label>'+
              '<textarea id="dapp-note-'+esc(a.id)+'" rows="2" maxlength="300"></textarea>'+
              '<div class="cust-q-actions"><button type="button" class="btn sm blue" data-dapp="send-more" data-dapp-id="'+esc(a.id)+'">Save note</button>'+
              '<button type="button" class="btn sm ghost" data-dapp="cancel-more">Cancel</button></div></div>';
          }
        }else{
          actions = '<p class="note">Only the Owner can approve or decline a distributor application. In this preview, switch View as to Owner.</p>';
        }
      }else if(a.status==="approved"){
        actions = '<p class="note">Code is live and works on Join with a distributor code. <a href="distributor-welcome.html?app='+esc(a.id)+'" target="_blank" rel="noopener">Open welcome page</a></p>';
      }else if(a.status==="declined"){
        actions = '<p class="note">Code released. Someone else can choose it now.</p>';
      }
      return '<article class="cust-q-item" data-dapp-card="'+esc(a.id)+'">'+
        '<h3>'+esc(a.name||"Applicant")+' '+pill(a.status)+'</h3>'+
        '<p><strong>Code:</strong> '+esc(a.code)+(a.status==="pending"||a.status==="more-info"?' <span class="muted">(held)</span>':'')+'</p>'+
        '<p class="muted">'+esc(a.email||"")+(a.phone?" · "+esc(a.phone):"")+'</p>'+
        (a.business?'<p class="muted">Business: '+esc(a.business)+'</p>':'')+
        '<p class="muted">'+esc([a.city, a.state].filter(Boolean).join(", "))+'</p>'+
        '<p><strong>How they\'ll share Relay:</strong> '+esc((a.share||[]).join(", ") || "Not given")+'</p>'+
        (a.link?'<p class="muted">Link: '+esc(a.link)+'</p>':'')+
        '<p class="muted">Applied '+esc(when(a.at))+'</p>'+
        notes+
        actions+
      '</article>';
    }
    root.innerHTML = '<h2 style="margin:8px 0 8px;font-size:18px;font-weight:500">Distributor applications'+(open.length?' <span class="pill">'+open.length+'</span>':'')+'</h2>'+
      '<p class="lead">People who applied on the Become a distributor page. Each applicant picks a code, which is held while you review. Approve makes the code live. Decline releases it. Ask for more info adds a note the applicant sees. Nothing is sent. <span class="ex">Example data</span></p>'+
      '<div class="cust-queue">'+(open.map(card).join("") || '<p class="muted">No distributor applications waiting for review.</p>')+'</div>'+
      (done.length ? '<h3 style="margin:0 0 8px;font-size:16px;font-weight:500">Decided applications</h3><div class="cust-queue">'+done.map(card).join("")+'</div>' : '');
  }

  function act(kind, id){
    if(!isOwner()) return;
    var app = D.findApplication(id);
    if(!app) return;
    var now = new Date().toISOString();
    if(kind==="approve"){
      if(app.status==="approved") return;
      D.updateApplication(id, {status:"approved", decidedAt:now, decidedBy:roleName()});
      var approved = D.findApplication(id);
      if(window.apexAdmin && window.apexAdmin.addDistributor){
        window.apexAdmin.addDistributor({code: approved.code, name: approved.business ? (approved.name + ", " + approved.business) : approved.name, email: approved.email});
      }else{
        D.addToAdminDistributors(approved);
      }
    }else if(kind==="decline"){
      D.updateApplication(id, {status:"declined", decidedAt:now, decidedBy:roleName()});
    }else if(kind==="more"){
      openInfoFor = id;
    }else if(kind==="cancel-more"){
      openInfoFor = "";
    }else if(kind==="send-more"){
      var ta = document.getElementById("dapp-note-"+id);
      var text = ta ? ta.value.trim() : "";
      if(!text){ if(ta) ta.focus(); return; }
      var notes = (app.notes||[]).slice();
      notes.push({from:"admin", by:roleName(), text:text, at:now});
      D.updateApplication(id, {status:"more-info", notes:notes});
      openInfoFor = "";
    }
    render();
  }

  function init(){
    var root = document.getElementById("dist-apps-root");
    if(!root) return;
    root.addEventListener("click", function(e){
      var b = e.target.closest("[data-dapp]");
      if(!b) return;
      act(b.getAttribute("data-dapp"), b.getAttribute("data-dapp-id"));
    });
    render();
  }
  document.addEventListener("apex-role", render);
  document.addEventListener("apex-view", function(e){ if(e.detail && e.detail.view==="distributors") render(); });
  window.addEventListener("storage", function(e){ if(e.key==="apexDistApplications") render(); });
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
