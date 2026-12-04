/* Preview mockup only. Team roles and a View-as switch. No real auth.
   Demo and ?freeze=1 skip persist of the preview role. */
(function(){
  var STORE = "apexAdminTeam";
  var ROLE_STORE = "apexAdminRole";
  var demo = false;
  var role = "owner";
  var people = [];
  var toast = "";
  var ROLES = ["owner","sales","warehouse","viewer"];
  var LABELS = {owner:"Owner", sales:"Sales", warehouse:"Warehouse", viewer:"Viewer"};
  var ALLOW = {
    owner: null,
    sales: {overview:1,chats:1,reminders:1,replies:1,customers:1,warehouse:1,master:1,orders:1,inbox:1,distributors:1,compliance:1,notifications:1,toolkit:1,analytics:1,lots:1,activity:1},
    warehouse: {overview:1,chats:1,warehouse:1,customers:1,notifications:1,lots:1,activity:1},
    viewer: {overview:1,chats:1,reminders:1,replies:1,customers:1,warehouse:1,master:1,orders:1,inbox:1,distributors:1,payouts:1,compliance:1,notifications:1,toolkit:1,brands:1,"brands-edit":1,automations:1,team:1,analytics:1,lots:1,activity:1}
  };
  var ACTIONS = {
    owner: null,
    sales: {"chat.send":1,"quote.build":1,"warehouse.send":1,"reminders.approve":1,"replies.edit":1,"notes.edit":1,"toolkit.edit":0},
    warehouse: {"chat.send":1,"warehouse.fulfill":1,"warehouse.send":1},
    viewer: {}
  };

  function isDemoNow(){
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    var demoParam = params.get("demo");
    if(demoParam==="team") hash = "team";
    if(demoParam==="team-sales" || demoParam==="role-sales") hash = "team-sales";
    if(demoParam==="team-warehouse" || demoParam==="role-warehouse") hash = "team-warehouse";
    if(demoParam==="team-viewer" || demoParam==="role-viewer") hash = "team-viewer";
    demo = !!demoParam || params.get("freeze")==="1";
    return {demo:demo, hash:hash};
  }
  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function seedPeople(){
    return [
      {id:"alex", name:"Alex Rivera", email:"alex@example.com", role:"owner", status:"Active", you:true},
      {id:"priya", name:"Priya Shah", email:"priya@example.com", role:"sales", status:"Active"},
      {id:"sam", name:"Sam Cole", email:"sam@example.com", role:"sales", status:"Active"},
      {id:"riley", name:"Riley Brooks", email:"riley@example.com", role:"warehouse", status:"Active"},
      {id:"ken", name:"Ken Ortiz", email:"ken@example.com", role:"warehouse", status:"Active"},
      {id:"morgan", name:"Morgan Lee", email:"morgan@example.com", role:"warehouse", status:"Active"},
      {id:"quinn", name:"Quinn Hale", email:"quinn@example.com", role:"viewer", status:"Active"}
    ];
  }
  function persist(){
    if(demo) return;
    try{
      localStorage.setItem(STORE, JSON.stringify({people:people}));
      localStorage.setItem(ROLE_STORE, role);
    }catch(e){}
  }
  function load(){
    people = seedPeople();
    role = "owner";
    if(demo) return;
    try{
      var raw = localStorage.getItem(STORE);
      if(raw){
        var saved = JSON.parse(raw);
        if(saved && saved.people && saved.people.length){
          var by = {};
          people.forEach(function(p){ by[p.id]=p; });
          saved.people.forEach(function(s){
            if(by[s.id] && s.role && LABELS[s.role]) by[s.id].role = s.role;
          });
        }
      }
      var r = localStorage.getItem(ROLE_STORE);
      if(r && LABELS[r]) role = r;
    }catch(e){}
  }
  function canView(view){
    if(role==="owner") return true;
    var map = ALLOW[role] || {};
    return !!map[view];
  }
  function can(action){
    if(role==="owner") return true;
    var map = ACTIONS[role] || {};
    return !!map[action];
  }
  function label(){ return LABELS[role] || role; }

  function applyChrome(){
    document.body.classList.remove("role-owner","role-sales","role-warehouse","role-viewer");
    document.body.classList.add("role-"+role);
    document.querySelectorAll(".navbtn").forEach(function(btn){
      var v = btn.getAttribute("data-view");
      var show = canView(v) || (v==="brands" && canView("brands-edit"));
      btn.hidden = !show;
    });
    var sel = document.getElementById("role-switch");
    if(sel && sel.value!==role) sel.value = role;
    var banner = document.getElementById("role-banner");
    if(banner){
      banner.hidden = role==="owner";
      banner.innerHTML = role==="owner" ? "" : "Viewing as <strong>"+esc(label())+"</strong>. This is a preview of that role. Nothing is a real sign-in. <button type=\"button\" class=\"linkish\" data-role-reset>Back to Owner</button>";
    }
    var on = document.querySelector(".navbtn.is-on");
    var current = on && on.getAttribute("data-view");
    if(current && !canView(current) && !(current==="brands-edit" && canView("brands"))){
      var fallback = canView("warehouse") && role==="warehouse" ? "warehouse" : "overview";
      if(window.apexAdmin && window.apexAdmin.showView) window.apexAdmin.showView(fallback, fallback);
    }
  }

  function renderTeam(){
    var root = document.getElementById("team-root");
    if(!root) return;
    var owner = can("team.edit") || role==="owner";
    var rows = people.map(function(p){
      var roleCell = owner
        ? '<select data-team-role="'+esc(p.id)+'">'+ROLES.map(function(r){
            return '<option value="'+r+'"'+(p.role===r?" selected":"")+'>'+esc(LABELS[r])+'</option>';
          }).join("")+'</select>'
        : esc(LABELS[p.role]);
      return '<tr>'+
        '<td>'+esc(p.name)+(p.you?' <span class="muted">(you)</span>':'')+'</td>'+
        '<td>'+esc(p.email)+'</td>'+
        '<td>'+roleCell+'</td>'+
        '<td><span class="pill on">'+esc(p.status)+'</span></td>'+
        '<td>'+(owner?'<button type="button" class="btn ghost sm" data-view-as="'+esc(p.role)+'">View as this role</button>':'')+'</td>'+
      '</tr>';
    }).join("");
    root.innerHTML = '<h1>Team and roles</h1>'+
      '<p class="lead">People on the supplier team, with a preview "View as" switch. Owner sees everything, including brands, payouts and team. Sales can chat, quote and send work to the warehouse. Warehouse can fulfill, but cannot edit prices or payouts. Viewer is read-only. This is not a real sign-in. <span class="ex">Example data</span></p>'+
      (toast?'<p class="toast">'+esc(toast)+'</p>':'')+
      '<div class="card" style="overflow-x:auto;margin-bottom:16px">'+
        '<table class="rem-table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '</div>'+
      '<div class="grid-2">'+
        '<div class="card"><h2>What each role can do</h2>'+
          '<ul class="team-perm">'+
            '<li><strong>Owner.</strong> Every screen, including brands, payouts and this team list.</li>'+
            '<li><strong>Sales.</strong> Chats, quotes, reminders, replies, customers and sending a paid order to the warehouse. No payouts, brand settings or team edits.</li>'+
            '<li><strong>Warehouse.</strong> Fulfillment, stock and tracking. No price edits and no payouts.</li>'+
            '<li><strong>Viewer.</strong> Read-only. Compose, approve, restock and export stay off.</li>'+
          '</ul></div>'+
        '<div class="card"><h2>View as</h2>'+
          '<p class="muted">Switch the preview role from the control in the top bar, or use a button in the table. The choice is saved on this device only.</p>'+
          '<p>Current preview role: <strong>'+esc(label())+'</strong></p></div>'+
      '</div>'+
      '<p class="legal">For research use only. Not for human consumption. Role switching is a design mockup. There is no real authentication.</p>';
    toast = "";
  }

  function setRole(next, announce){
    if(!LABELS[next]) return;
    role = next;
    persist();
    applyChrome();
    renderTeam();
    document.dispatchEvent(new CustomEvent("apex-role", {detail:{role:role, label:label()}}));
    if(announce) toast = "Preview role is now "+LABELS[next]+". No real sign-in happened.";
  }

  function bind(){
    if(document.body.dataset.teamBound) return;
    document.body.dataset.teamBound = "1";
    var sel = document.getElementById("role-switch");
    if(sel) sel.addEventListener("change", function(){ setRole(sel.value, true); renderTeam(); });
    document.addEventListener("click", function(e){
      var reset = e.target.closest("[data-role-reset]");
      if(reset){ setRole("owner", true); return; }
      var as = e.target.closest("[data-view-as]");
      if(as){ setRole(as.getAttribute("data-view-as"), true); }
    });
    var root = document.getElementById("team-root");
    if(root) root.addEventListener("change", function(e){
      var selp = e.target.closest("[data-team-role]");
      if(!selp) return;
      if(role!=="owner") return;
      var id = selp.getAttribute("data-team-role");
      people.forEach(function(p){ if(p.id===id) p.role = selp.value; });
      persist();
      toast = "Role updated on this device. Preview only.";
      renderTeam();
    });
  }

  function applyHash(hash){
    hash = (hash||location.hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    var demoParam = params.get("demo");
    if(demoParam==="team") hash = "team";
    if(demoParam==="team-sales" || demoParam==="role-sales") hash = "team-sales";
    if(demoParam==="team-warehouse" || demoParam==="role-warehouse") hash = "team-warehouse";
    if(demoParam==="team-viewer" || demoParam==="role-viewer") hash = "team-viewer";
    if(hash==="team-sales"){ role="sales"; applyChrome(); window.scrollTo(0,0); return; }
    if(hash==="team-warehouse"){ role="warehouse"; applyChrome(); window.scrollTo(0,0); return; }
    if(hash==="team-viewer"){ role="viewer"; applyChrome(); }
    if(hash==="team" || hash==="team-viewer"){
      if(!canView("team")){
        if(window.apexAdmin) window.apexAdmin.showView(role==="warehouse"?"warehouse":"overview");
        return;
      }
      renderTeam();
      window.scrollTo(0,0);
    }
  }

  function init(){
    var info = isDemoNow();
    load();
    if(info.hash==="team-sales") role="sales";
    if(info.hash==="team-warehouse") role="warehouse";
    if(info.hash==="team-viewer") role="viewer";
    bind();
    applyChrome();
    if(/^team/.test(info.hash)) applyHash(info.hash);
  }

  document.addEventListener("apex-view", function(e){
    if(!e.detail) return;
    applyChrome();
    if(e.detail.view==="team" || /^team-/.test(e.detail.hash||"")) applyHash(e.detail.hash || "team");
  });

  window.apexTeam = {
    role: function(){ return role; },
    label: label,
    can: can,
    canView: canView,
    setRole: setRole,
    people: function(){ return people.slice(); }
  };

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
