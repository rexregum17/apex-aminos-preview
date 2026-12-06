/* Preview mockup only. Customer list, access-request queue, and change-distributor
   approval. localStorage only. Nothing is sent. Demo and ?freeze=1 skip persist. */
(function(){
  var STORE = "apexAdminCustomers";
  var HOUSE = {code:"APX-KING", name:"King"};
  var HEAR = {friend:"Friend or family", social:"Social media", search:"Search", distributor:"Distributor", other:"Other"};
  var filter = {q:"", date:"all"};
  var data = {assignments:{}, changes:[]};
  var demo = false;
  var chatFilter = {q:"", tag:""};

  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function isDemoNow(){
    var params = new URLSearchParams(location.search);
    demo = !!params.get("demo") || params.get("freeze")==="1";
    return demo;
  }
  function nyYmd(iso){
    var d = iso ? new Date(iso) : new Date();
    if(isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("en-CA", {timeZone:"America/New_York", year:"numeric", month:"2-digit", day:"2-digit"}).format(d);
  }
  function clockDate(iso){
    var t = Date.parse(iso);
    if(!t) return "";
    return new Date(t).toLocaleDateString("en-US", {month:"short", day:"numeric", year:"numeric", timeZone:"America/New_York"});
  }
  function clockTime(iso){
    var t = Date.parse(iso);
    if(!t) return "";
    return new Date(t).toLocaleString("en-US", {month:"short", day:"numeric", year:"numeric", hour:"numeric", minute:"2-digit", timeZone:"America/New_York"});
  }
  function previewTag(){ return '<span class="cust-preview">Preview only</span>'; }
  function isOwner(){ return !window.apexTeam || window.apexTeam.role()==="owner"; }
  function roleName(){
    if(window.apexTeam && window.apexTeam.label) return window.apexTeam.label();
    return "Owner";
  }
  function canRequestChange(){
    if(!window.apexTeam) return true;
    var r = window.apexTeam.role();
    return r==="owner" || r==="sales";
  }
  function go(hash){
    if(window.apexAdmin && window.apexAdmin.showView) window.apexAdmin.showView("customers", hash);
    else location.hash = hash;
  }
  function parseHash(hash){
    hash = (hash||location.hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    if(params.get("demo")==="customers" || params.get("demo")==="customers-vip"){
      if(!hash || hash==="customers") hash = "customers";
    }
    var m;
    if(hash==="customers-history") return {screen:"history"};
    if(hash==="customers-queue") return {screen:"list", focusQueue:true};
    if((m = hash.match(/^customers-detail-(.+)$/))) return {screen:"detail", id:decodeURIComponent(m[1])};
    if((m = hash.match(/^customers-change-(.+)$/))) return {screen:"change", id:decodeURIComponent(m[1])};
    if((m = hash.match(/^customers-approve-(.+)$/))) return {screen:"approve", changeId:decodeURIComponent(m[1])};
    if((m = hash.match(/^customers-confirm-(.+)$/))) return {screen:"confirm", changeId:decodeURIComponent(m[1])};
    if(hash==="customers" || hash.indexOf("customers")===0) return {screen:"list"};
    return null;
  }

  function seedChanges(){
    return [{
      id:"chg-demo-tess",
      customerId:"demo-tess",
      fromCode:HOUSE.code,
      fromName:HOUSE.name,
      toCode:"APX-JOHN",
      toName:"John Ellis",
      reason:"John says Tess is a friend and signed up last week without a code.",
      requestedBy:"Sales",
      requestedAt:"2026-12-03T10:05:00-05:00",
      status:"pending",
      demo:true
    }];
  }
  function persist(){
    if(demo) return;
    try{ localStorage.setItem(STORE, JSON.stringify({assignments:data.assignments, changes:data.changes, reviews:data.reviews, reviewLog:data.reviewLog})); }catch(e){}
  }
  function load(){
    data = {assignments:{}, changes:seedChanges(), reviews:{}, reviewLog:[]};
    if(demo) return;
    try{
      var raw = localStorage.getItem(STORE);
      if(!raw) return;
      var saved = JSON.parse(raw);
      if(saved && saved.assignments) data.assignments = saved.assignments;
      if(saved && Array.isArray(saved.changes)) data.changes = saved.changes;
      if(saved && saved.reviews) data.reviews = saved.reviews;
      if(saved && Array.isArray(saved.reviewLog)) data.reviewLog = saved.reviewLog;
    }catch(e){}
  }

  function distributors(){
    var list = [{code:HOUSE.code, name:HOUSE.name, status:"Active", house:true}];
    var extra = (window.apexAdmin && window.apexAdmin.getDistributors)
      ? window.apexAdmin.getDistributors()
      : [
          {code:"APX-JOHN", name:"John Ellis", status:"Active"},
          {code:"APX-MAYA", name:"Maya Chen", status:"Active"},
          {code:"APX-RUI", name:"Rui Patel", status:"Paused"}
        ];
    extra.forEach(function(d){
      if(d && d.code && d.code !== HOUSE.code){
        list.push({code:d.code, name:d.name, status:d.status||"Active"});
      }
    });
    return list;
  }
  function distByCode(code){
    var list = distributors();
    for(var i=0;i<list.length;i++) if(list[i].code===code) return list[i];
    if(code) return {code:code, name:code, status:"Active"};
    return HOUSE;
  }
  function distLabel(code){
    var d = distByCode(code || HOUSE.code);
    if(d.code === HOUSE.code) return d.name;
    return d.name + " (" + d.code + ")";
  }

  function codeRows(c){
    var T = window.APEX_TIERS;
    var used = c.codeUsed || "";
    if(!used){
      return '<dt>Code used</dt><dd>No code used</dd>'+
        '<dt>Locked markup</dt><dd id="cust-locked-markup">0%<div class="muted">Default customer of King. No distributor markup.</div></dd>';
    }
    var tier = T ? T.byCode(used) : null;
    var m = T ? T.lockedFor(c) : 0;
    return '<dt>Code used</dt><dd id="cust-code-used"><strong>'+esc(used)+'</strong>'+(tier?' <span class="muted">('+esc(tier.label)+')</span>':'')+'</dd>'+
      '<dt>Locked markup</dt><dd id="cust-locked-markup"><strong>'+esc(m)+'%</strong><div class="muted">Locked when they joined. The customer never sees this percentage.</div></dd>';
  }
  function seedCustomers(){
    return [
      {id:"demo-sam", name:"Sam Rivera", email:"sam.rivera@example.com", phone:"", at:"2026-12-02T16:40:00-05:00", code:"", demo:true},
      {id:"demo-jordan", name:"Jordan Hale", email:"jordan@example.com", phone:"", at:"2026-11-20T11:00:00-05:00", code:"APX-JOHN", codeUsed:"APX-J11-PAL", demo:true},
      {id:"demo-tess", name:"Tess Nguyen", email:"tess@example.com", phone:"", at:"2026-11-28T09:15:00-05:00", code:"", demo:true},
      {id:"demo-luis", name:"Luis Ortega", email:"luis@example.com", phone:"", at:"2026-12-01T14:22:00-05:00", code:"APX-MAYA", codeUsed:"APX-MAYA", demo:true},
      {id:"demo-priya", name:"Priya Walsh", email:"priya.walsh@example.com", phone:"", at:"2026-12-03T09:14:00-05:00", code:"", source:"request", review:"needs-look", hear:"friend", hearLabel:"Friend or family", demo:true},
      {id:"demo-chris", name:"Chris Hale", email:"chris.hale@example.com", phone:"", at:"2026-12-02T18:05:00-05:00", code:"", source:"request", review:"needs-look", hear:"social", hearLabel:"Social media", demo:true}
    ];
  }
  function gateId(acc){
    var key = (acc.email || acc.phone || acc.name || "account").toLowerCase();
    return "gate-" + key.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
  function allCustomers(){
    var list = seedCustomers().slice();
    var seen = {};
    list.forEach(function(c){ seen[(c.email||"").toLowerCase()] = true; });
    if(window.APEX_GATE && APEX_GATE.accounts){
      APEX_GATE.accounts().forEach(function(acc){
        var email = (acc.email||"").toLowerCase();
        if(email && seen[email]) return;
        if(email) seen[email] = true;
        list.push({
          id: gateId(acc),
          name: acc.name || "",
          email: acc.email || "",
          phone: acc.phone || "",
          at: acc.at || "",
          code: acc.code || "",
          codeUsed: acc.codeUsed || acc.code || "",
          markup: (acc.markup===0 || isFinite(acc.markup)) && acc.markup!=="" && acc.markup!==null ? +acc.markup : undefined,
          gate: true,
          raw: acc
        });
      });
    }
    /* Denied people stay visible in the list, marked Denied. */
    if(window.APEX_GATE && APEX_GATE.deniedRecords){
      APEX_GATE.deniedRecords().forEach(function(d){
        var keys = [normKey(d.email), normPhoneKey(d.phone)].filter(Boolean);
        var dup = list.some(function(c){
          var ck = [normKey(c.email), normPhoneKey(c.phone)].filter(Boolean);
          return ck.some(function(k){ return keys.indexOf(k) !== -1; });
        });
        if(dup) return;
        list.push({
          id: "denied-" + gateId(d).replace(/^gate-/, ""),
          name: d.name || "",
          email: d.email || "",
          phone: d.phone || "",
          at: d.at || d.deniedAt || "",
          code: d.code || "",
          gate: true,
          deniedRecord: true
        });
      });
    }
    return list;
  }
  function normKey(email){ return email ? "e:" + String(email).trim().toLowerCase() : ""; }
  function normPhoneKey(phone){
    var d = String(phone || "").replace(/\D/g, "");
    if(d.length === 11 && d.charAt(0) === "1") d = d.slice(1);
    return d ? "p:" + d : "";
  }
  function isDeniedCustomer(c){
    if(!c) return false;
    if(c.deniedRecord) return true;
    if(effectiveReview(c) === "denied") return true;
    if(window.APEX_GATE && APEX_GATE.isDenied){
      if(c.email && APEX_GATE.isDenied(c.email)) return true;
      if(c.phone && APEX_GATE.isDenied(c.phone)) return true;
    }
    return false;
  }
  function findCustomer(id){
    var list = allCustomers();
    for(var i=0;i<list.length;i++) if(list[i].id===id) return list[i];
    return null;
  }
  function effectiveCode(cust){
    if(!cust) return HOUSE.code;
    if(data.assignments[cust.id]) return data.assignments[cust.id];
    if(cust.code) return cust.code;
    return HOUSE.code;
  }
  function hearLabelOf(r){
    if(r.hearLabel) return r.hearLabel;
    if(r.hear==="other" && r.hearOther) return "Other: " + r.hearOther;
    if(r.hear && HEAR[r.hear]) return HEAR[r.hear];
    if(r.note) return "Note: " + r.note;
    return "Not given";
  }
  function reviewKey(item){
    if(!item) return "";
    if(item.id) return item.id;
    return String(item.email || "").toLowerCase();
  }
  function effectiveReview(item){
    if(!item) return "";
    if(item.id && data.reviews[item.id]) return data.reviews[item.id];
    var email = String(item.email || "").toLowerCase();
    if(email && data.reviews[email]) return data.reviews[email];
    if(item.review) return item.review;
    return "";
  }
  function needsLookQueue(){
    var list = [];
    var seen = {};
    function add(r){
      if(!r) return;
      if(effectiveReview(r) !== "needs-look") return;
      var key = String(r.email || r.id || "").toLowerCase();
      if(key && seen[key]) return;
      if(key) seen[key] = true;
      list.push(r);
    }
    allCustomers().forEach(function(c){
      add({
        id: c.id,
        customerId: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        hear: c.hear,
        hearLabel: c.hearLabel || hearLabelOf(c),
        at: c.at,
        demo: !!c.demo,
        review: effectiveReview(c) || c.review
      });
    });
    if(window.APEX_GATE && APEX_GATE.requests){
      APEX_GATE.requests().forEach(function(r){
        var review = r.review || (r.status === "auto-approved" ? "needs-look" : "");
        add({
          id: r.id || ("req-gate-" + String(r.email || "").toLowerCase()),
          customerId: r.id,
          name: r.name || "",
          email: r.email || "",
          phone: r.phone || "",
          hear: r.hear || "",
          hearOther: r.hearOther || "",
          hearLabel: hearLabelOf(r),
          at: r.at || r.approvedAt || "",
          demo: false,
          review: review
        });
      });
    }
    return list.sort(function(a,b){ return (Date.parse(b.at)||0) - (Date.parse(a.at)||0); });
  }
  function pendingChanges(){
    return data.changes.filter(function(c){ return c.status==="pending"; })
      .sort(function(a,b){ return (Date.parse(b.requestedAt)||0) - (Date.parse(a.requestedAt)||0); });
  }
  function findChange(id){
    for(var i=0;i<data.changes.length;i++) if(data.changes[i].id===id) return data.changes[i];
    return null;
  }
  function historyFor(customerId){
    var rows = data.changes.filter(function(c){
      if(customerId && c.customerId!==customerId) return false;
      return c.status==="approved" || c.status==="declined" || c.status==="pending";
    });
    (data.reviewLog || []).forEach(function(e){
      if(customerId && e.customerId!==customerId && e.id!==customerId){
        var cust = findCustomer(customerId);
        if(!cust || String(cust.email||"").toLowerCase() !== String(e.email||"").toLowerCase()) return;
      }
      rows.push(e);
    });
    return rows.sort(function(a,b){
      var ta = Date.parse(a.decidedAt || a.requestedAt) || 0;
      var tb = Date.parse(b.decidedAt || b.requestedAt) || 0;
      return tb - ta;
    });
  }
  function newChangeId(){
    return "chg-" + Date.now().toString(36) + "-" + Math.floor(Math.random()*1000).toString(36);
  }
  function inDateFilter(iso){
    if(filter.date==="all" || !filter.date) return true;
    var ymd = nyYmd(iso);
    if(!ymd) return false;
    var today = nyYmd();
    if(filter.date==="today") return ymd===today;
    if(filter.date==="yesterday"){
      var d = new Date();
      d.setDate(d.getDate()-1);
      return ymd===nyYmd(d.toISOString());
    }
    if(filter.date==="week"){
      var start = new Date();
      start.setDate(start.getDate()-6);
      return ymd >= nyYmd(start.toISOString()) && ymd <= today;
    }
    return ymd===filter.date;
  }
  function filteredCustomers(){
    var q = (filter.q||"").toLowerCase().trim();
    return allCustomers().filter(function(c){
      if(!inDateFilter(c.at)) return false;
      if(!q) return true;
      var code = effectiveCode(c);
      var blob = [c.name, c.email, c.phone, code, distLabel(code), clockDate(c.at), nyYmd(c.at), c.at].join(" ").toLowerCase();
      return blob.indexOf(q)!==-1;
    }).sort(function(a,b){ return (Date.parse(b.at)||0) - (Date.parse(a.at)||0); });
  }
  function applyAssignment(change){
    data.assignments[change.customerId] = change.toCode;
    var cust = findCustomer(change.customerId);
    if(cust && cust.gate && cust.raw && window.APEX_GATE && APEX_GATE.saveAccount){
      var acc = cust.raw;
      acc.code = change.toCode;
      APEX_GATE.saveAccount(acc);
    }
  }

  function backLink(hash, label){
    return '<p class="cust-back"><button type="button" class="linkish" data-cust-go="'+esc(hash)+'">'+esc(label)+'</button></p>';
  }

  function renderQueue(){
    var access = needsLookQueue();
    var changes = pendingChanges();
    var accessRows = access.map(function(r){
      var actions = isOwner()
        ? '<div class="cust-q-actions">'+
            '<button type="button" class="btn sm blue" data-cust-review="keep" data-cust-review-id="'+esc(r.id)+'">Keep</button>'+
            '<button type="button" class="btn sm ghost" data-cust-review="deny" data-cust-review-id="'+esc(r.id)+'">Deny</button>'+
          '</div>'
        : '<p class="note">Only King can keep or deny an auto-approved request. In this preview, switch View as to Owner.</p>';
      return '<article class="cust-q-item" data-review-id="'+esc(r.id)+'">'+
        '<h3>'+esc(r.name||"Request")+(r.demo?(" "+previewTag()):"")+'</h3>'+
        '<p class="muted">'+esc(r.email||"")+(r.email && r.at ? " · " : "")+esc(clockTime(r.at))+'</p>'+
        '<p><strong>Auto-approved, needs a look</strong></p>'+
        '<p><strong>How they heard about us:</strong> '+esc(hearLabelOf(r))+'</p>'+
        '<p class="muted">Assigned to King by default.</p>'+
        actions+
      '</article>';
    }).join("") || '<p class="muted">No auto-approved accounts waiting for a look.</p>';
    var changeRows = changes.map(function(c){
      var cust = findCustomer(c.customerId);
      var name = cust ? cust.name : c.customerId;
      return '<article class="cust-q-item">'+
        '<h3>'+esc(name)+(c.demo?(" "+previewTag()):"")+'</h3>'+
        '<p>'+esc(distLabel(c.fromCode))+' to '+esc(distLabel(c.toCode))+'</p>'+
        '<p class="muted">'+esc(c.reason)+'</p>'+
        '<p class="muted">Requested by '+esc(c.requestedBy)+' on '+esc(clockTime(c.requestedAt))+'</p>'+
        '<div class="cust-q-actions">'+
          '<button type="button" class="btn sm blue" data-cust-go="customers-approve-'+esc(c.id)+'">Review</button>'+
        '</div>'+
      '</article>';
    }).join("") || '<p class="muted">No distributor changes waiting on approval.</p>';
    return '<div id="cust-queue" class="cust-queue-grid">'+
      '<div><h2>Access requests</h2><p class="muted" style="margin:0 0 8px">Auto-approved accounts that still need a look. Keep marks them reviewed. Deny removes access. They will see a short notice if they come back. Nothing is sent.</p><div class="cust-queue">'+accessRows+'</div></div>'+
      '<div><h2>Distributor changes</h2><div class="cust-queue">'+changeRows+'</div></div>'+
    '</div>';
  }

  function renderList(){
    var list = filteredCustomers();
    var rows = list.map(function(c){
      var code = effectiveCode(c);
      var pending = data.changes.some(function(ch){ return ch.customerId===c.id && ch.status==="pending"; });
      var needsLook = effectiveReview(c)==="needs-look";
      var denied = isDeniedCustomer(c);
      return '<tr>'+
        '<td><button type="button" class="linkish" data-cust-go="customers-detail-'+esc(c.id)+'">'+esc(c.name||"Unnamed")+'</button>'+(c.demo||c.gate?(" "+previewTag()):"")+'</td>'+
        '<td>'+esc(c.email||"")+'</td>'+
        '<td>'+esc(distLabel(code))+(pending?'<div class="muted">Change pending approval</div>':'')+(needsLook?'<div class="muted">Auto-approved, needs a look</div>':'')+(denied?'<div class="cust-denied">Denied</div>':'')+'</td>'+
        '<td>'+esc(clockDate(c.at))+'</td>'+
        '<td><button type="button" class="btn ghost sm" data-cust-go="customers-detail-'+esc(c.id)+'">Open</button></td>'+
      '</tr>';
    }).join("") || '<tr><td colspan="5">No customers match these filters.</td></tr>';
    var dateOpts = [["all","All dates"],["today","Today"],["yesterday","Yesterday"],["week","This week"]].map(function(o){
      return '<option value="'+o[0]+'"'+(filter.date===o[0]?" selected":"")+'>'+o[1]+'</option>';
    }).join("");
    return '<h1>Customers</h1>'+
      '<p class="lead">Search and open a customer to see their distributor, or to submit a change for King\'s approval. A customer who signs up with no distributor code is assigned to King by default. You cannot edit the distributor field directly. The customer is not notified. <span class="ex">Example data</span></p>'+
      renderQueue()+
      '<div class="sr-tools">'+
        '<label class="chats-search"><span class="visually-hidden">Search customers</span>'+
          '<input id="cust-search" type="search" placeholder="Search name, email or signup date" value="'+esc(filter.q)+'"></label>'+
        '<label class="visually-hidden" for="cust-date">Signup date</label>'+
        '<select id="cust-date">'+dateOpts+'</select>'+
        '<button type="button" class="btn ghost sm" data-cust-go="customers-history">Assignment history</button>'+
      '</div>'+
      '<div class="card" style="overflow-x:auto">'+
        '<table class="rem-table"><thead><tr>'+
        '<th>Customer</th><th>Email</th><th>Distributor</th><th>Signed up</th><th></th>'+
        '</tr></thead><tbody>'+rows+'</tbody></table>'+
        '<p class="note">Preview only. Gate accounts from this browser are included with the sample customers. Nothing is sent.</p>'+
      '</div>'+
      renderChatNotes()+
      '<p class="legal">For research use only. Not for human consumption. Customer records stay on the supplier side.</p>';
  }

  function renderChatNotes(){
    var api = window.apexChats || null;
    var list = api && api.all ? api.all().slice() : [];
    var q = (chatFilter.q||"").toLowerCase().trim();
    list = list.filter(function(c){
      if(chatFilter.tag && (c.tags||[]).indexOf(chatFilter.tag)===-1) return false;
      if(!q) return true;
      var blob = [c.firstName, c.email, c.code, c.order, c.notes, (c.tags||[]).join(" ")].join(" ").toLowerCase();
      return blob.indexOf(q)!==-1;
    }).sort(function(a,b){ return String(a.firstName).localeCompare(String(b.firstName)); });
    var tags = (api && api.allTags) ? api.allTags() : ["VIP","Wholesale","Follow up","New","Repeat"];
    var chips = (api && api.tagChips) ? api.tagChips : function(t){ return (t||[]).map(function(x){ return '<span class="cust-tag">'+esc(x)+'</span>'; }).join(""); };
    var opts = '<option value="">All tags</option>'+tags.map(function(tg){
      return '<option value="'+esc(tg)+'"'+(chatFilter.tag===tg?" selected":"")+'>'+esc(tg)+'</option>';
    }).join("");
    var rows = list.map(function(c){
      var note = (c.notes||"").trim();
      var preview = note ? (note.length>80 ? note.slice(0,80)+"..." : note) : "No internal note yet.";
      return '<tr>'+
        '<td><button type="button" class="linkish" data-cust-open="'+esc(c.id)+'">'+esc(c.firstName)+'</button></td>'+
        '<td>'+esc(c.email||"")+'</td>'+
        '<td>'+chips(c.tags)+'</td>'+
        '<td class="muted">'+esc(preview)+'</td>'+
        '<td>'+esc(c.order||"")+'</td>'+
        '<td><button type="button" class="btn ghost sm" data-cust-open="'+esc(c.id)+'">Open chat</button></td>'+
      '</tr>';
    }).join("") || '<tr><td colspan="6">No customers match these filters.</td></tr>';
    return '<h2 style="margin:28px 0 8px;font-size:18px;font-weight:500">Chat notes and tags</h2>'+
      '<p class="lead">Internal notes and tags for every conversation. Notes are never shown to the customer. <span class="ex">Example data</span></p>'+
      '<div class="sr-tools">'+
        '<label class="chats-search"><span class="visually-hidden">Search chat customers</span>'+
          '<input id="chat-cust-search" type="search" placeholder="Search name, tag or note" value="'+esc(chatFilter.q)+'"></label>'+
        '<label class="visually-hidden" for="cust-tag">Filter by tag</label>'+
        '<select id="cust-tag">'+opts+'</select>'+
      '</div>'+
      '<div class="card" style="overflow-x:auto">'+
        '<table class="rem-table"><thead><tr>'+
        '<th>Customer</th><th>Email</th><th>Tags</th><th>Internal note</th><th>Order</th><th></th>'+
        '</tr></thead><tbody>'+rows+'</tbody></table>'+
      '</div>';
  }

  function renderDetail(id){
    var c = findCustomer(id);
    if(!c) return backLink("customers", "Back to customer list")+'<p>That customer was not found.</p>';
    var code = effectiveCode(c);
    var pending = data.changes.filter(function(ch){ return ch.customerId===c.id && ch.status==="pending"; })[0];
    var hist = historyFor(c.id).filter(function(ch){ return ch.status!=="pending"; });
    var changeBtn = "";
    var deniedNote = isDeniedCustomer(c) ? '<p class="note cust-denied-note"><strong class="cust-denied">Denied</strong> This person was denied access. They are blocked on Sign in, Join with a distributor code and Request access.</p>' : "";
    if(isDeniedCustomer(c)){
      changeBtn = "";
    }else if(pending){
      changeBtn = '<p class="note">A change is already waiting on King\'s approval. You cannot start another until that one is decided.</p>'+
        '<div class="cust-actions"><button type="button" class="btn blue" data-cust-go="customers-approve-'+esc(pending.id)+'">Open approval</button></div>';
    }else if(canRequestChange()){
      changeBtn = '<div class="cust-actions"><button type="button" class="btn blue" data-cust-go="customers-change-'+esc(c.id)+'">Change distributor</button></div>';
    }else{
      changeBtn = '<p class="note">Only the owner or sales can submit a distributor change.</p>';
    }
    var histRows = hist.map(function(ch){
      if(ch.kind==="review"){
        return '<tr>'+
          '<td>'+esc(clockTime(ch.decidedAt))+'</td>'+
          '<td>'+esc(ch.status==="kept"?"Kept":"Access denied")+'</td>'+
          '<td>Access review</td>'+
          '<td>'+esc(ch.decidedBy||"King")+'</td>'+
          '<td class="muted">'+esc(ch.reason||"")+'</td>'+
        '</tr>';
      }
      return '<tr>'+
        '<td>'+esc(clockTime(ch.decidedAt||ch.requestedAt))+'</td>'+
        '<td>'+esc(ch.status==="approved"?"Approved":"Declined")+'</td>'+
        '<td>'+esc(distLabel(ch.fromCode))+' to '+esc(distLabel(ch.toCode))+'</td>'+
        '<td>'+esc(ch.decidedBy||"")+'</td>'+
        '<td class="muted">'+esc(ch.reason)+'</td>'+
      '</tr>';
    }).join("") || '<tr><td colspan="5">No assignment history for this customer yet.</td></tr>';
    return backLink("customers", "Back to customer list")+
      '<h1>'+esc(c.name||"Customer")+(c.demo||c.gate?(" "+previewTag()):"")+'</h1>'+
      '<p class="lead">Current distributor is shown below. It cannot be edited directly. Use Change distributor to submit a request for King\'s approval. The customer is not notified.</p>'+
      deniedNote+
      '<div class="card">'+
        '<dl class="cust-dl">'+
          '<dt>Name</dt><dd>'+esc(c.name||"")+'</dd>'+
          '<dt>Email</dt><dd>'+esc(c.email||"")+'</dd>'+
          (c.phone ? ('<dt>Phone</dt><dd>'+esc(c.phone)+'</dd>') : '')+
          '<dt>Signed up</dt><dd>'+esc(clockTime(c.at) || "Date not saved")+'</dd>'+
          '<dt>Current distributor</dt><dd id="cust-current-dist"><strong>'+esc(distLabel(code))+'</strong>'+(code===HOUSE.code?'<div class="muted">Default when no distributor code was used.</div>':'')+'</dd>'+
          codeRows(c)+
          '<dt>Source</dt><dd>'+(c.gate?"Gate account in this browser":(c.demo?"Sample customer":"Customer"))+'</dd>'+
        '</dl>'+
        changeBtn+
        '<p class="note">Preview only. Nothing is sent or charged.</p>'+
      '</div>'+
      '<div class="cust-hist">'+
        '<h2 style="font-size:18px;font-weight:500;margin:0 0 8px">History</h2>'+
        '<div class="card" style="overflow-x:auto">'+
          '<table class="rem-table"><thead><tr><th>When</th><th>Decision</th><th>Change</th><th>Who</th><th>Reason</th></tr></thead><tbody>'+histRows+'</tbody></table>'+
        '</div>'+
      '</div>'+
      '<p class="legal">For research use only. Not for human consumption.</p>';
  }

  function renderChange(id){
    var c = findCustomer(id);
    if(!c) return backLink("customers", "Back to customer list")+'<p>That customer was not found.</p>';
    if(!canRequestChange()){
      return backLink("customers-detail-"+id, "Back to customer")+'<p>Only the owner or sales can submit a distributor change.</p>';
    }
    if(data.changes.some(function(ch){ return ch.customerId===c.id && ch.status==="pending"; })){
      return backLink("customers-detail-"+id, "Back to customer")+'<p>A change is already waiting on approval for this customer.</p>';
    }
    var code = effectiveCode(c);
    var opts = distributors().map(function(d){
      if(d.code===code) return "";
      if(d.status && d.status!=="Active") return ""; /* paused distributors cannot be picked */
      var label = d.code===HOUSE.code ? d.name : (d.name+" ("+d.code+")");
      if(d.status && d.status!=="Active") label += " · "+d.status;
      return '<option value="'+esc(d.code)+'">'+esc(label)+'</option>';
    }).join("");
    return backLink("customers-detail-"+id, "Back to customer")+
      '<h1>Change distributor</h1>'+
      '<p class="lead">Pick the new distributor and add a reason. This is sent to King for approval. It is not a free edit. The customer is not notified. <span class="ex">Example data</span></p>'+
      '<form id="cust-change-form" class="card cust-form" data-cust-id="'+esc(c.id)+'">'+
        '<p class="cust-kicker">'+esc(c.name)+(c.demo||c.gate?(" "+previewTag()):"")+'</p>'+
        '<div class="field">'+
          '<span>Current distributor</span>'+
          '<div class="cust-readonly" id="cust-change-current">'+esc(distLabel(code))+'</div>'+
        '</div>'+
        '<div class="field">'+
          '<label for="cust-new-dist">New distributor</label>'+
          '<select id="cust-new-dist" required><option value="">Select a distributor</option>'+opts+'</select>'+
        '</div>'+
        '<div class="field">'+
          '<label for="cust-reason">Reason</label>'+
          '<textarea id="cust-reason" required maxlength="280" placeholder="For example, friend referral, signed up yesterday."></textarea>'+
        '</div>'+
        '<p class="status" id="cust-change-status" role="status" aria-live="polite"></p>'+
        '<div class="cust-actions">'+
          '<button type="submit" class="btn blue">Submit for approval</button>'+
          '<button type="button" class="btn ghost" data-cust-go="customers-detail-'+esc(c.id)+'">Cancel</button>'+
        '</div>'+
        '<p class="note">Preview only. The request stays in this browser. Nothing is sent.</p>'+
      '</form>';
  }

  function renderApprove(changeId){
    var ch = findChange(changeId);
    if(!ch) return backLink("customers", "Back to customer list")+'<p>That request was not found.</p>';
    var c = findCustomer(ch.customerId);
    var name = c ? c.name : ch.customerId;
    var decided = ch.status!=="pending";
    var actions = "";
    if(decided){
      actions = '<p class="note">This request was already '+esc(ch.status)+'.</p>'+
        '<div class="cust-actions"><button type="button" class="btn" data-cust-go="customers-confirm-'+esc(ch.id)+'">View confirmation</button></div>';
    }else if(isOwner()){
      actions = '<p class="note">In this preview you are acting as King. Only King can approve or decline a change. The customer is not notified.</p>'+
        '<div class="cust-actions">'+
          '<button type="button" class="btn blue" data-cust-decide="approve" data-cust-change="'+esc(ch.id)+'">Approve</button>'+
          '<button type="button" class="btn ghost" data-cust-decide="decline" data-cust-change="'+esc(ch.id)+'">Decline</button>'+
        '</div>';
    }else{
      actions = '<p class="note">Only King can approve or decline this change. In this preview, switch View as to Owner to act as King.</p>';
    }
    return backLink("customers", "Back to customer list")+
      '<h1>Approval</h1>'+
      '<p class="lead">Review the requested distributor change. Approving moves the customer. Declining leaves them where they are. Either way, the decision is logged in history.</p>'+
      '<div class="card cust-confirm">'+
        '<p class="cust-kicker">Approval gate'+(ch.demo||(c&&c.demo)?(" "+previewTag()):"")+'</p>'+
        '<dl class="cust-dl">'+
          '<dt>Customer</dt><dd>'+esc(name)+'</dd>'+
          '<dt>Current distributor</dt><dd>'+esc(distLabel(ch.fromCode))+'</dd>'+
          '<dt>Requested distributor</dt><dd><strong>'+esc(distLabel(ch.toCode))+'</strong></dd>'+
          '<dt>Reason</dt><dd>'+esc(ch.reason)+'</dd>'+
          '<dt>Requested by</dt><dd>'+esc(ch.requestedBy)+' on '+esc(clockTime(ch.requestedAt))+'</dd>'+
        '</dl>'+
        actions+
        '<p class="note">Preview only. Nothing is sent.</p>'+
      '</div>';
  }

  function renderConfirm(changeId){
    var ch = findChange(changeId);
    if(!ch || ch.status==="pending") return backLink("customers", "Back to customer list")+'<p>That confirmation is not ready yet.</p>';
    var c = findCustomer(ch.customerId);
    var name = c ? c.name : ch.customerId;
    var approved = ch.status==="approved";
    var title = approved ? "Customer moved" : "Change declined";
    var body = approved
      ? "This customer is now under the new distributor. The change is saved in history. The customer was not notified."
      : "This customer stays with their current distributor. The decline is saved in history. The customer was not notified.";
    return backLink("customers", "Back to customer list")+
      '<div class="card cust-confirm" id="cust-confirm">'+
        '<h2>'+esc(title)+(ch.demo||(c&&c.demo)?(" "+previewTag()):"")+'</h2>'+
        '<p class="lead">'+esc(body)+'</p>'+
        '<dl class="cust-dl">'+
          '<dt>Customer</dt><dd>'+esc(name)+'</dd>'+
          '<dt>Previous distributor</dt><dd>'+esc(distLabel(ch.fromCode))+'</dd>'+
          '<dt>Requested distributor</dt><dd>'+esc(distLabel(ch.toCode))+'</dd>'+
          (approved?'<dt>New distributor</dt><dd><strong>'+esc(distLabel(ch.toCode))+'</strong></dd>':'<dt>Current distributor</dt><dd><strong>'+esc(distLabel(ch.fromCode))+'</strong></dd>')+
          '<dt>'+(approved?"Approved by":"Declined by")+'</dt><dd>'+esc(ch.decidedBy||"King")+'</dd>'+
          '<dt>Date</dt><dd>'+esc(clockTime(ch.decidedAt))+'</dd>'+
          '<dt>Reason</dt><dd>'+esc(ch.reason)+'</dd>'+
        '</dl>'+
        '<div class="cust-actions">'+
          (c?'<button type="button" class="btn blue" data-cust-go="customers-detail-'+esc(c.id)+'">Back to customer</button>':'')+
          '<button type="button" class="btn ghost" data-cust-go="customers-history">View history</button>'+
        '</div>'+
        '<p class="note">Preview only. This decision stays in this browser. Nothing was sent.</p>'+
      '</div>'+
      '<p class="legal">For research use only. Not for human consumption.</p>';
  }

  function renderHistory(){
    var hist = historyFor();
    var rows = hist.map(function(ch){
      var c = findCustomer(ch.customerId);
      var name = c ? c.name : (ch.name || ch.customerId || "");
      if(ch.kind==="review"){
        var st = ch.status==="kept" ? "Kept" : "Access denied";
        return '<tr>'+
          '<td>'+esc(clockTime(ch.decidedAt))+'</td>'+
          '<td>'+esc(name)+(ch.demo?(" "+previewTag()):"")+'</td>'+
          '<td>'+esc(st)+'</td>'+
          '<td>Access review</td>'+
          '<td>'+esc(ch.decidedBy||"King")+'</td>'+
          '<td class="muted">'+esc(ch.reason||"")+'</td>'+
          '<td></td>'+
        '</tr>';
      }
      var status = ch.status==="pending" ? "Pending" : (ch.status==="approved" ? "Approved" : "Declined");
      return '<tr>'+
        '<td>'+esc(clockTime(ch.decidedAt||ch.requestedAt))+'</td>'+
        '<td>'+esc(name)+(ch.demo||(c&&c.demo)?(" "+previewTag()):"")+'</td>'+
        '<td>'+esc(status)+'</td>'+
        '<td>'+esc(distLabel(ch.fromCode))+' to '+esc(distLabel(ch.toCode))+'</td>'+
        '<td>'+esc(ch.decidedBy || ch.requestedBy || "")+'</td>'+
        '<td class="muted">'+esc(ch.reason)+'</td>'+
        '<td>'+(ch.status==="pending"
          ? '<button type="button" class="btn ghost sm" data-cust-go="customers-approve-'+esc(ch.id)+'">Review</button>'
          : '<button type="button" class="btn ghost sm" data-cust-go="customers-confirm-'+esc(ch.id)+'">Open</button>')+'</td>'+
      '</tr>';
    }).join("") || '<tr><td colspan="7">No history yet.</td></tr>';
    return backLink("customers", "Back to customer list")+
      '<h1>Assignment history</h1>'+
      '<p class="lead">Every requested distributor change, plus Keep and Deny on auto-approved access requests. Times are in the America/New_York zone. The customer is not notified. <span class="ex">Example data</span></p>'+
      '<div class="card" style="overflow-x:auto">'+
        '<table class="rem-table"><thead><tr><th>When</th><th>Customer</th><th>Status</th><th>Change</th><th>Who</th><th>Reason</th><th></th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '</div>'+
      '<p class="legal">For research use only. Not for human consumption. This log stays in this browser.</p>';
  }

  function render(){
    var root = document.getElementById("customers-root");
    if(!root) return;
    var route = parseHash();
    if(!route) return;
    if(route.screen==="detail") root.innerHTML = renderDetail(route.id);
    else if(route.screen==="change") root.innerHTML = renderChange(route.id);
    else if(route.screen==="approve") root.innerHTML = renderApprove(route.changeId);
    else if(route.screen==="confirm") root.innerHTML = renderConfirm(route.changeId);
    else if(route.screen==="history") root.innerHTML = renderHistory();
    else {
      root.innerHTML = renderList();
      var search = document.getElementById("cust-search");
      if(search) search.addEventListener("input", function(){
        filter.q = search.value;
        render();
        var n = document.getElementById("cust-search");
        if(n){ n.focus(); n.setSelectionRange(n.value.length, n.value.length); }
      });
      var dateSel = document.getElementById("cust-date");
      if(dateSel) dateSel.addEventListener("change", function(){ filter.date = dateSel.value; render(); });
      var chatSearch = document.getElementById("chat-cust-search");
      if(chatSearch) chatSearch.addEventListener("input", function(){
        chatFilter.q = chatSearch.value;
        render();
        var n = document.getElementById("chat-cust-search");
        if(n){ n.focus(); n.setSelectionRange(n.value.length, n.value.length); }
      });
      var tagSel = document.getElementById("cust-tag");
      if(tagSel) tagSel.addEventListener("change", function(){ chatFilter.tag = tagSel.value; render(); });
      if(route.focusQueue){
        var q = document.getElementById("cust-queue");
        if(q) q.scrollIntoView();
      }
    }
  }

  function submitChange(id, toCode, reason){
    var c = findCustomer(id);
    if(!c) return "That customer was not found.";
    if(!canRequestChange()) return "Only the owner or sales can submit a distributor change.";
    if(data.changes.some(function(ch){ return ch.customerId===id && ch.status==="pending"; })){
      return "A change is already waiting on approval for this customer.";
    }
    var from = effectiveCode(c);
    if(!toCode) return "Pick a new distributor.";
    if(toCode===from) return "Pick a different distributor than the current one.";
    var toDist = distByCode(toCode);
    if(toDist && toDist.status && toDist.status!=="Active") return "That distributor is paused. Pick an active distributor.";
    if(!reason) return "Add a reason for this change.";
    var to = distByCode(toCode);
    var ch = {
      id: newChangeId(),
      customerId: id,
      fromCode: from,
      fromName: distByCode(from).name,
      toCode: to.code,
      toName: to.name,
      reason: reason,
      requestedBy: roleName(),
      requestedAt: new Date().toISOString(),
      status: "pending",
      demo: !!c.demo
    };
    data.changes.unshift(ch);
    persist();
    go("customers-approve-"+ch.id);
    return "";
  }

  function decide(changeId, action){
    var ch = findChange(changeId);
    if(!ch) return;
    if(!isOwner()) return;
    if(ch.status!=="pending"){ go("customers-confirm-"+ch.id); return; }
    ch.status = action==="approve" ? "approved" : "declined";
    ch.decidedBy = "King";
    ch.decidedAt = new Date().toISOString();
    if(ch.status==="approved") applyAssignment(ch);
    persist();
    go("customers-confirm-"+ch.id);
  }

  function findQueueItem(id){
    var list = needsLookQueue();
    for(var i=0;i<list.length;i++) if(list[i].id===id) return list[i];
    return findCustomer(id);
  }
  function reviewAccess(id, action){
    if(!isOwner()) return;
    if(action!=="keep" && action!=="deny") return;
    var item = findQueueItem(id);
    if(!item) return;
    var status = action==="keep" ? "kept" : "denied";
    data.reviews[item.id] = status;
    if(item.email) data.reviews[String(item.email).toLowerCase()] = status;
    data.reviewLog.unshift({
      id: "rev-" + Date.now().toString(36),
      kind: "review",
      customerId: item.customerId || item.id,
      name: item.name,
      email: item.email,
      status: status,
      decidedBy: "King",
      decidedAt: new Date().toISOString(),
      reason: status==="kept" ? "Auto-approved request kept." : "Access denied. They will see a notice if they come back.",
      demo: !!item.demo
    });
    persist();
    if(window.APEX_GATE){
      if(status==="denied" && window.APEX_GATE.denyAccess) window.APEX_GATE.denyAccess(item);
      if(status==="kept" && window.APEX_GATE.keepReview) window.APEX_GATE.keepReview(item);
    }
    render();
  }

  function applyHash(hash){
    var route = parseHash(hash);
    if(!route) return;
    window.scrollTo(0,0);
    render();
  }

  function init(){
    isDemoNow();
    load();
    var root = document.getElementById("customers-root");
    if(root && !root.dataset.bound){
      root.dataset.bound = "1";
      root.addEventListener("click", function(e){
        var open = e.target.closest("[data-cust-open]");
        if(open){
          var id = open.getAttribute("data-cust-open");
          if(window.apexChats && window.apexChats.openChat) window.apexChats.openChat(id);
          return;
        }
        var goBtn = e.target.closest("[data-cust-go]");
        if(goBtn){ go(goBtn.getAttribute("data-cust-go")); return; }
        var dec = e.target.closest("[data-cust-decide]");
        if(dec){ decide(dec.getAttribute("data-cust-change"), dec.getAttribute("data-cust-decide")); return; }
        var rev = e.target.closest("[data-cust-review]");
        if(rev){ reviewAccess(rev.getAttribute("data-cust-review-id"), rev.getAttribute("data-cust-review")); }
      });
      root.addEventListener("submit", function(e){
        var form = e.target.closest("#cust-change-form");
        if(!form) return;
        e.preventDefault();
        var id = form.getAttribute("data-cust-id");
        var to = (document.getElementById("cust-new-dist")||{}).value;
        var reason = ((document.getElementById("cust-reason")||{}).value || "").trim();
        var err = submitChange(id, to, reason);
        var status = document.getElementById("cust-change-status");
        if(err && status){ status.textContent = err; status.classList.add("is-bad"); }
      });
    }
    var hash = (location.hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    if(params.get("demo")==="customers-vip") chatFilter.tag = "VIP";
    if(/^customers/.test(hash) || params.get("demo")==="customers" || params.get("demo")==="customers-vip"){
      applyHash(hash || "customers");
    }
  }

  document.addEventListener("apex-view", function(e){
    if(e.detail && e.detail.view==="customers") applyHash(e.detail.hash || "customers");
  });
  /* View as changed: re-render so Keep/Deny and Change distributor follow the current role. */
  document.addEventListener("apex-role", function(){
    var view = document.getElementById("view-customers");
    if(view && !view.classList.contains("hidden")) render();
  });

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
