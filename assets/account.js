/* Preview mockup only. Customer portal. Prices appear only on the private Your pricing tab, as clearly labeled
   sample amounts, and never as a percentage. Nothing is sent or charged.
   Order status syncs from warehouse data in localStorage when present. Demo hashes skip persist. */
(function(){
  var AUTH_KEY = "apexCustomerSession";
  var ADDR_KEY = "apexCustomerAddresses";
  var CHAT_KEY = "apexCustomerChat";
  var WH_KEY = "apexAdminWarehouse";
  var ADMIN_CHATS = "apexAdminChats";
  var previewNow = null;
  var demo = false;
  var session = null;
  var orders = [];
  var addresses = [];
  var messages = [];
  var currentView = "orders";
  var currentOrderId = "";
  var toast = "";

  function now(){
    return previewNow || Date.now();
  }
  function isoNow(){
    return new Date(now()).toISOString();
  }
  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function isDemoNow(){
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    var demoParam = params.get("demo");
    if(demoParam==="account" || demoParam==="orders") hash = hash || "orders";
    if(demoParam==="order") hash = hash || "order";
    if(demoParam==="reorder") hash = hash || "reorder";
    if(demoParam==="chat") hash = hash || "chat";
    if(demoParam==="addresses") hash = hash || "addresses";
    if(demoParam==="pricing") hash = hash || "pricing";
    if(demoParam==="research") hash = hash || "research";
    demo = !!demoParam || params.get("freeze")==="1";
    if(demo) previewNow = Date.parse("2026-12-01T14:01:00-05:00");
    return demo;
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

  function defaultSession(){
    return {name:"Jordan", email:"jordan@example.com", at:isoNow()};
  }
  function readSession(){
    if(demo) return defaultSession();
    try{
      var raw = localStorage.getItem(AUTH_KEY);
      if(!raw) return null;
      var s = JSON.parse(raw);
      if(s && s.email) return s;
    }catch(e){}
    return null;
  }
  function saveSession(s){
    session = s;
    if(demo) return;
    try{ localStorage.setItem(AUTH_KEY, JSON.stringify(s)); }catch(e){}
  }
  function clearSession(){
    try{ localStorage.removeItem(AUTH_KEY); }catch(e){}
  }

  function seedJordanOrders(){
    return [
      {
        id:"w9", chatId:"c3", order:"APX-1028", firstName:"Jordan", channel:"website",
        product:"BPC-157, 5 mg, 1 × 10 vials",
        lot:"LOT-BPC-2517", stage:"delivered",
        createdAt:"2026-11-20T10:12:00-05:00",
        tracking:"9400 1000 0000 0000 0000 22", carrier:"USPS",
        history:[
          {stage:"new", at:"2026-11-20T10:12:00-05:00"},
          {stage:"packed", at:"2026-11-21T11:20:00-05:00"},
          {stage:"shipped", at:"2026-11-21T13:00:00-05:00"},
          {stage:"delivered", at:"2026-11-28T16:10:00-05:00"}
        ]
      },
      {
        id:"w10", chatId:"c3", order:"APX-1032", firstName:"Jordan", channel:"website",
        product:"Retatrutide, 10 mg, 1 × 10 vials",
        lot:"LOT-RET-2501", stage:"shipped",
        createdAt:"2026-11-26T14:20:00-05:00",
        tracking:"9400 1000 0000 0000 0000 33", carrier:"USPS",
        history:[
          {stage:"new", at:"2026-11-26T14:20:00-05:00"},
          {stage:"packed", at:"2026-11-30T11:15:00-05:00"},
          {stage:"shipped", at:"2026-12-01T09:20:00-05:00"}
        ]
      },
      {
        id:"w11", chatId:"c3", order:"APX-1041", firstName:"Jordan", channel:"website",
        product:"NAD+, 500 mg, 1 × 10 vials",
        lot:"LOT-NAD-2540", stage:"packed",
        createdAt:"2026-11-30T16:40:00-05:00",
        tracking:"", carrier:"",
        history:[
          {stage:"new", at:"2026-11-30T16:40:00-05:00"},
          {stage:"packed", at:"2026-12-01T12:40:00-05:00"}
        ]
      }
    ];
  }
  function loadOrders(){
    var list = seedJordanOrders();
    try{
      var raw = localStorage.getItem(WH_KEY);
      if(raw){
        var saved = JSON.parse(raw);
        if(saved && saved.orders && saved.orders.length){
          var byId = {};
          list.forEach(function(o){ byId[o.id]=o; });
          saved.orders.forEach(function(s){
            if(byId[s.id]){
              ["stage","lot","tracking","carrier","product","firstName","history","createdAt"].forEach(function(k){
                if(s[k]!=null && s[k]!=="") byId[s.id][k]=s[k];
              });
            }else if(s.firstName && session && s.firstName===session.name){
              list.push(s);
            }
          });
        }
      }
    }catch(e){}
    var name = session && session.name;
    orders = list.filter(function(o){ return !name || o.firstName===name; });
    orders.sort(function(a,b){ return Date.parse(b.createdAt||0)-Date.parse(a.createdAt||0); });
  }

  function defaultAddresses(){
    return [
      {id:"home", label:"Home", line1:"18 Pine Street, Apt 4", city:"Brooklyn", region:"NY", postal:"11201", country:"United States"},
      {id:"lab", label:"Lab", line1:"400 Research Way, Suite 200", city:"Cambridge", region:"MA", postal:"02139", country:"United States"}
    ];
  }
  function loadAddresses(){
    addresses = defaultAddresses();
    if(demo) return;
    try{
      var raw = localStorage.getItem(ADDR_KEY);
      if(!raw) return;
      var saved = JSON.parse(raw);
      if(saved && saved.length) addresses = saved;
    }catch(e){}
  }
  function saveAddresses(){
    if(demo) return;
    try{ localStorage.setItem(ADDR_KEY, JSON.stringify(addresses)); }catch(e){}
  }

  function seedMessages(){
    return [
      {who:"customer", text:"I need a quote for Retatrutide, 10 mg, 10 kits.", at:"2026-12-01T11:10:00-05:00"},
      {who:"supplier", text:"Thanks, Jordan. I'll check stock and follow up in this chat.", at:"2026-12-01T11:18:00-05:00", by:"Alex"},
      {who:"customer", text:"Great. I'm using APX-JOHN.", at:"2026-12-01T11:20:00-05:00"},
      {who:"supplier", text:"We have that size in stock. I'll send the next step in this chat.", at:"2026-12-01T12:40:00-05:00", by:"Alex"},
      {who:"supplier", text:"Quote APX-1058 is ready in this chat.", at:"2026-12-01T13:05:00-05:00", by:"Alex"}
    ];
  }
  function loadMessages(){
    messages = seedMessages();
    if(demo && currentView!=="reorder") return;
    try{
      var raw = localStorage.getItem(CHAT_KEY);
      if(raw){
        var saved = JSON.parse(raw);
        if(saved && saved.messages && saved.messages.length) messages = saved.messages;
      }
    }catch(e){}
  }
  function persistMessages(){
    if(demo) return;
    try{ localStorage.setItem(CHAT_KEY, JSON.stringify({messages:messages})); }catch(e){}
    try{
      var raw = localStorage.getItem(ADMIN_CHATS);
      var saved = raw ? JSON.parse(raw) : {chats:[]};
      if(!saved || !saved.chats) saved = {chats:[]};
      var found = null;
      saved.chats.forEach(function(c){ if(c.id==="c3") found=c; });
      if(found){
        found.messages = messages.slice();
        found.unread = (found.unread||0)+1;
      }else{
        saved.chats.push({id:"c3", messages:messages.slice(), unread:1});
      }
      localStorage.setItem(ADMIN_CHATS, JSON.stringify(saved));
    }catch(e){}
  }

  function customerStage(o){
    if(!o) return "paid";
    if(o.stage==="delivered") return "delivered";
    if(o.stage==="shipped") return "shipped";
    if(o.stage==="packed" || o.stage==="label") return "packed";
    return "paid";
  }
  function statusLabel(s){
    return ({paid:"Paid", packed:"Packed", shipped:"Shipped", delivered:"Delivered"})[s] || "Paid";
  }
  function histAt(o, names){
    var h = o.history||[];
    for(var i=h.length-1;i>=0;i--){
      if(names.indexOf(h[i].stage)!==-1) return h[i].at;
    }
    if(names.indexOf("paid")!==-1 || names.indexOf("new")!==-1) return o.createdAt;
    return "";
  }
  function orderById(id){
    for(var i=0;i<orders.length;i++) if(orders[i].id===id || orders[i].order===id) return orders[i];
    return orders[0] || null;
  }
  function itemName(product){
    return product||"Research item";
  }

  function openModal(title, html){
    var modal = document.getElementById("acct-modal");
    document.getElementById("acct-modal-title").textContent = title;
    document.getElementById("acct-modal-body").innerHTML = html;
    modal.hidden = false;
  }
  function closeModal(){
    document.getElementById("acct-modal").hidden = true;
  }

  function renderGate(){
    document.getElementById("acct-nav").hidden = true;
    document.getElementById("acct-who").textContent = "";
    document.getElementById("acct-main").innerHTML =
      '<div class="acct-gate">'+
        '<h1>Sign in to see your orders</h1>'+
        '<p class="lead">Use the email and 4-digit passcode on your account. This preview does not store a real account.</p>'+
        '<p><a class="btn" href="signin.html">Sign in</a></p>'+
        '<p class="note">For research use only. Not for human consumption. Order pages do not show prices.</p>'+
      '</div>';
  }

  function sampleMarkup(){
    var T = window.APEX_TIERS;
    if(demo) return T && T.byCode("APX-J11-PAL") ? T.byCode("APX-J11-PAL").markup : 10;
    var email = String(session && session.email || "").toLowerCase();
    var found = null;
    try{
      var list = JSON.parse(localStorage.getItem("apexGateAccounts") || "[]");
      if(Array.isArray(list)) list.forEach(function(a){ if(a && String(a.email||"").toLowerCase()===email) found = a; });
    }catch(e){}
    if(!found) return 0;
    return T ? T.lockedFor(found) : (isFinite(found.markup) ? +found.markup : 0);
  }
  function money(n){
    return "$" + (Math.round(n*100)/100).toFixed(2);
  }
  function renderPricing(){
    var T = window.APEX_TIERS;
    var m = sampleMarkup();
    var items = [
      {name:"Sample item A", base:48},
      {name:"Sample item B", base:135},
      {name:"Sample item C", base:260}
    ];
    var rows = items.map(function(it){
      var p = T ? T.priced(it.base, m) : {base:it.base, add:0, total:it.base};
      return '<tr><td>'+esc(it.name)+'</td><td>'+esc(money(p.base))+'</td><td>+ '+esc(money(p.add))+'</td><td><strong>'+esc(money(p.total))+'</strong></td></tr>';
    }).join("");
    document.getElementById("acct-main").innerHTML =
      '<div class="acct-head"><div><h1>Your pricing</h1>'+
      '<p class="lead">Your price is the base price plus your distributor\'s markup. Your markup was set when you joined and stays the same on every order. <span class="ex">Example data</span></p></div></div>'+
      '<div class="acct-items" id="acct-pricing"><div class="acct-item">'+
        '<table class="acct-price-table"><thead><tr><th>Item</th><th>Sample base price</th><th>Your markup</th><th>Your price</th></tr></thead><tbody>'+rows+'</tbody></table>'+
        '<p class="note">These are sample amounts only, to show how the math works. They are not a quote and not an offer. Real totals come on the private quote card in chat. Nothing is sent or charged from this preview.</p>'+
      '</div></div>';
  }

  function renderOrders(){
    var rows = orders.map(function(o){
      var st = customerStage(o);
      return '<button type="button" class="acct-order" data-open-order="'+esc(o.id)+'">'+
        '<div class="acct-order-top"><strong>'+esc(o.order)+'</strong><span class="pill '+(st==="delivered"||st==="shipped"?"on":"")+'">'+esc(statusLabel(st))+'</span></div>'+
        '<p>'+esc(itemName(o.product))+'</p>'+
        '<p class="meta">Placed '+esc(clockDate(o.createdAt))+' · <span class="ex">Example data</span></p>'+
        '</button>';
    }).join("") || '<p class="acct-note">No orders on this account yet.</p>';
    document.getElementById("acct-main").innerHTML =
      '<div class="acct-head"><div><h1>Your orders</h1>'+
      '<p class="lead">Status comes from the warehouse record on this device. Order pages do not show prices. <span class="ex">Example data</span></p></div></div>'+
      '<div class="acct-list">'+rows+'</div>';
  }

  function renderOrder(id){
    var o = orderById(id);
    if(!o){ renderOrders(); return; }
    currentOrderId = o.id;
    var st = customerStage(o);
    var steps = [
      {id:"paid", label:"Paid", at:histAt(o,["new","paid","reserved","picking"])},
      {id:"packed", label:"Packed", at:histAt(o,["packed","label"])},
      {id:"shipped", label:"Shipped", at:histAt(o,["shipped"])},
      {id:"delivered", label:"Delivered", at:histAt(o,["delivered"])}
    ];
    var reached = {paid:1, packed:2, shipped:3, delivered:4}[st] || 1;
    var tl = '<ol class="acct-tl">'+steps.map(function(s, i){
      var n = i+1;
      var cls = n<reached ? "is-done" : (n===reached ? "is-done is-now" : "");
      return '<li class="'+cls+'"><span class="dot" aria-hidden="true"></span><span class="lab">'+esc(s.label)+'</span>'+
        (s.at && n<=reached ? '<span class="when">'+esc(clockDate(s.at))+'</span>' : '<span class="when">'+ (n>reached ? "Pending" : "") +'</span>')+
        '</li>';
    }).join("")+'</ol>';
    var hold = "";
    if(o.stage==="backorder") hold = '<p class="acct-note">This item is waiting on stock. Message the team for an update.</p>';
    if(o.stage==="problem") hold = '<p class="acct-note">The team is reviewing this order. Message them for an update.</p>';
    var track = '<div class="acct-track"><h3>Tracking</h3>';
    if(o.tracking){
      track += '<p>'+esc(o.carrier||"Carrier")+' · '+esc(o.tracking)+' <span class="ex">Example data</span></p>'+
        '<div class="acct-actions"><button type="button" class="btn ghost sm" data-track="'+esc(o.id)+'">Track shipment</button></div>';
    }else{
      track += '<p>Tracking will appear here when this order ships.</p>';
    }
    track += '</div>';
    var lot = o.lot
      ? '<p>Lot '+esc(o.lot)+' <span class="ex">Example data</span></p><div class="row-actions"><button type="button" class="btn ghost sm" data-lab="'+esc(o.id)+'">View lab report</button></div>'
      : '<p>A lot number and lab report will appear when this order is packed.</p>';
    document.getElementById("acct-main").innerHTML =
      '<button type="button" class="acct-back" data-go="orders">Back to orders</button>'+
      '<div class="acct-head"><div><h1>'+esc(o.order)+'</h1>'+
      '<p class="lead">'+esc(itemName(o.product))+' · <span class="pill '+(st==="delivered"||st==="shipped"?"on":"")+'">'+esc(statusLabel(st))+'</span> <span class="ex">Example data</span></p></div></div>'+
      hold+tl+
      '<div class="acct-items"><div class="acct-item"><h3>'+esc(itemName(o.product))+'</h3>'+lot+'</div></div>'+
      track+
      '<div class="acct-actions">'+
        '<button type="button" class="btn sm" data-reorder="'+esc(o.id)+'">Reorder</button>'+
        '<button type="button" class="btn ghost sm" data-go="chat">Message the team</button>'+
      '</div>'+
      '<p class="note">Reorder opens a chat with a prefilled request. The team will follow up with a quote. Order pages do not show prices. Nothing is sent from this preview.</p>';
  }

  function renderChat(opts){
    opts = opts || {};
    var thread = messages.map(function(m){
      var who = m.who==="customer" ? "You" : (m.by||"Relay");
      return '<div class="acct-msg '+(m.who==="customer"?"out":"")+'"><span class="by">'+esc(who)+' · '+esc(clockTime(m.at))+'</span>'+esc(m.text)+'</div>';
    }).join("");
    var note = opts.reordered
      ? '<p class="acct-toast">Your reorder request is in this chat. The team will follow up with a quote. Nothing was sent from this preview.</p>'
      : '<p class="note">This chat stays on this page. WhatsApp is a placeholder only. Nothing is sent. Quote totals, when ready, appear only on the private quote card, not on this page.</p>';
    document.getElementById("acct-main").innerHTML =
      '<div class="acct-head"><div><h1>Message the team</h1>'+
      '<p class="lead">A conversation with the supplier about your orders and new quote requests.</p></div></div>'+
      '<div class="acct-chat" id="acct-thread">'+thread+'</div>'+
      '<form class="acct-compose" id="acct-compose">'+
        '<label class="visually-hidden" for="acct-msg">Write a message</label>'+
        '<textarea id="acct-msg" name="msg" rows="2" placeholder="Write a message" required></textarea>'+
        '<button type="submit" class="btn sm">Send</button>'+
      '</form>'+note;
    var box = document.getElementById("acct-thread");
    if(box) box.scrollTop = box.scrollHeight;
  }

  function renderAddresses(){
    var cards = addresses.map(function(a){
      return '<article data-addr="'+esc(a.id)+'">'+
        '<h3>'+esc(a.label)+'</h3>'+
        '<p>'+esc(a.line1)+'<br>'+esc(a.city)+', '+esc(a.region)+' '+esc(a.postal)+'<br>'+esc(a.country)+'</p>'+
        '<button type="button" class="btn ghost sm" data-edit-addr="'+esc(a.id)+'">Edit</button>'+
        '</article>';
    }).join("");
    document.getElementById("acct-main").innerHTML =
      '<div class="acct-head"><div><h1>Saved addresses</h1>'+
      '<p class="lead">Mock addresses for this preview. Saved on this device only. <span class="ex">Example data</span></p></div></div>'+
      '<div class="acct-addr">'+cards+'</div>'+(toast?'<p class="acct-toast">'+esc(toast)+'</p>':'');
    toast = "";
  }
  function renderAddrEdit(id){
    var a = null;
    addresses.forEach(function(x){ if(x.id===id) a=x; });
    if(!a){ renderAddresses(); return; }
    document.getElementById("acct-main").innerHTML =
      '<button type="button" class="acct-back" data-go="addresses">Back to addresses</button>'+
      '<h1>Edit '+esc(a.label)+'</h1>'+
      '<form class="card" id="acct-addr-form" data-addr="'+esc(a.id)+'" style="max-width:480px">'+
        '<div class="field"><label for="a-line1">Street</label><input id="a-line1" name="line1" value="'+esc(a.line1)+'" required></div>'+
        '<div class="field"><label for="a-city">City</label><input id="a-city" name="city" value="'+esc(a.city)+'" required></div>'+
        '<div class="field"><label for="a-region">State</label><input id="a-region" name="region" value="'+esc(a.region)+'" required></div>'+
        '<div class="field"><label for="a-postal">Postal code</label><input id="a-postal" name="postal" value="'+esc(a.postal)+'" required></div>'+
        '<button type="submit" class="btn sm">Save address</button>'+
        '<p class="note">Saved on this device only. Nothing was sent.</p>'+
      '</form>';
  }

  function setNav(view){
    var nav = document.getElementById("acct-nav");
    nav.hidden = false;
    nav.querySelectorAll("a").forEach(function(a){
      var go = a.getAttribute("data-go");
      var on = (view==="orders"||view==="order") && go==="orders";
      if(view==="addresses" && go==="addresses") on = true;
      if(view==="pricing" && go==="pricing") on = true;
      if(view==="research" && go==="research") on = true;
      if((view==="chat"||view==="reorder") && go==="chat") on = true;
      a.classList.toggle("is-on", !!on);
    });
    var who = document.getElementById("acct-who");
    if(session) who.textContent = session.name;
  }

  function renderResearch(){
    var main = document.getElementById("acct-main");
    document.body.classList.add("is-research");
    if(window.RelayResearch){
      window.RelayResearch.render(main, {
        main: main,
        demo: demo,
        orders: orders,
        stage: customerStage,
        statusLabel: statusLabel,
        histAt: histAt,
        openModal: openModal,
        closeModal: closeModal,
        small: function(){ return window.innerWidth <= 720; }
      });
    }
  }

  function render(){
    if(!session){ renderGate(); return; }
    document.body.classList.toggle("is-research", currentView==="research");
    setNav(currentView);
    if(currentView==="order") renderOrder(currentOrderId);
    else if(currentView==="chat") renderChat({});
    else if(currentView==="reorder") renderChat({reordered:true});
    else if(currentView==="addresses") renderAddresses();
    else if(currentView==="pricing") renderPricing();
    else if(currentView==="research") renderResearch();
    else if(currentView==="addr-edit") renderAddrEdit(currentOrderId);
    else renderOrders();
  }

  function go(view, id, setHash){
    currentView = view;
    if(id) currentOrderId = id;
    if(setHash!==false){
      var h = "orders";
      if(view==="order") h = "order";
      else if(view==="reorder") h = "reorder";
      else if(view==="chat") h = "chat";
      else if(view==="addresses" || view==="addr-edit") h = "addresses";
      else if(view==="pricing") h = "pricing";
      else if(view==="research") h = "research";
      if(location.hash.replace(/^#/,"")!==h) history.replaceState(null,"","#"+h);
    }
    render();
  }

  function postMessage(text){
    messages.push({who:"customer", text:text, at:isoNow()});
    persistMessages();
  }

  function doReorder(id){
    var o = orderById(id);
    if(!o) return;
    var text = "I'd like to reorder "+itemName(o.product)+".";
    var already = messages.some(function(m){ return m.text===text; });
    if(!already) postMessage(text);
    go("reorder");
  }

  function applyHash(){
    var hash = (location.hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    var demoParam = params.get("demo");
    if(demoParam==="order") hash = hash || "order";
    if(demoParam==="reorder") hash = hash || "reorder";
    if(demoParam==="chat") hash = hash || "chat";
    if(demoParam==="addresses") hash = hash || "addresses";
    if(demoParam==="pricing") hash = hash || "pricing";
    if(demoParam==="research") hash = hash || "research";
    if(demoParam==="account" || demoParam==="orders") hash = hash || "orders";
    var base = hash.split(/[=\/]/)[0];
    if(base==="order"){
      var oid = hash.replace(/^order[=/-]?/, "") || "w9";
      if(oid==="order") oid = "w9";
      currentOrderId = oid;
      currentView = "order";
    }else if(base==="reorder"){
      currentView = "reorder";
      if(demo || !messages.some(function(m){ return /I'd like to reorder/.test(m.text); })){
        var o = orderById("w9") || orders[orders.length-1];
        if(o){
          var text = "I'd like to reorder "+itemName(o.product)+".";
          if(!messages.some(function(m){ return m.text===text; })){
            messages.push({who:"customer", text:text, at:isoNow()});
          }
        }
      }
    }else if(base==="chat") currentView = "chat";
    else if(base==="addresses") currentView = "addresses";
    else if(base==="pricing") currentView = "pricing";
    else if(base==="research") currentView = "research";
    else currentView = "orders";
    render();
  }

  function bind(){
    var main = document.getElementById("acct-main");
    var nav = document.getElementById("acct-nav");
    nav.addEventListener("click", function(e){
      var a = e.target.closest("[data-go]");
      if(!a) return;
      e.preventDefault();
      go(a.getAttribute("data-go"));
    });
    main.addEventListener("click", function(e){
      if(currentView==="research" && window.RelayResearch && e.target.closest("[data-rl], [data-rl-mark], [data-rl-filter], [data-rl-view], [data-rl-range], [data-vial-edit], [data-vial-remove]")){ e.preventDefault(); window.RelayResearch.onClick(e); return; }
      var back = e.target.closest("[data-go]");
      if(back){ e.preventDefault(); go(back.getAttribute("data-go")); return; }
      var open = e.target.closest("[data-open-order]");
      if(open){ e.preventDefault(); go("order", open.getAttribute("data-open-order")); return; }
      var re = e.target.closest("[data-reorder]");
      if(re){ e.preventDefault(); doReorder(re.getAttribute("data-reorder")); return; }
      var lab = e.target.closest("[data-lab]");
      if(lab){
        var o = orderById(lab.getAttribute("data-lab"));
        openModal("Lab report",
          '<p>This is a placeholder for the lab report on lot '+(o&&o.lot?esc(o.lot):"this item")+'. This preview does not open a live file. Nothing was sent.</p>'+
          '<p><span class="ex">Example data</span></p>');
        return;
      }
      var tr = e.target.closest("[data-track]");
      if(tr){
        var t = orderById(tr.getAttribute("data-track"));
        openModal("Track shipment",
          '<p>'+esc((t&&t.carrier)||"Carrier")+' tracking '+(t&&t.tracking?esc(t.tracking):"")+'.</p>'+
          '<p>Tracking preview only. This is not a live carrier page and nothing was opened.</p>'+
          '<p><span class="ex">Example data</span></p>');
        return;
      }
      var ed = e.target.closest("[data-edit-addr]");
      if(ed){ currentOrderId = ed.getAttribute("data-edit-addr"); currentView="addr-edit"; render(); }
    });
    main.addEventListener("submit", function(e){
      var compose = e.target.closest("#acct-compose");
      if(compose){
        e.preventDefault();
        var area = document.getElementById("acct-msg");
        var text = area && area.value.trim();
        if(!text) return;
        postMessage(text);
        area.value = "";
        renderChat(currentView==="reorder"?{reordered:true}:{});
        return;
      }
      var form = e.target.closest("#acct-addr-form");
      if(form){
        e.preventDefault();
        var id = form.getAttribute("data-addr");
        addresses.forEach(function(a){
          if(a.id!==id) return;
          a.line1 = document.getElementById("a-line1").value.trim();
          a.city = document.getElementById("a-city").value.trim();
          a.region = document.getElementById("a-region").value.trim();
          a.postal = document.getElementById("a-postal").value.trim();
        });
        saveAddresses();
        toast = "Address saved on this device only. Nothing was sent.";
        go("addresses");
      }
    });
    document.getElementById("acct-modal").addEventListener("submit", function(e){
      if(window.RelayResearch && window.RelayResearch.onSubmit(e)) return;
    });
    main.addEventListener("change", function(e){
      if(currentView==="research" && window.RelayResearch) window.RelayResearch.onChange(e);
    });
    document.getElementById("acct-modal-close").addEventListener("click", closeModal);
    document.getElementById("acct-modal").addEventListener("click", function(e){
      if(e.target.id==="acct-modal") closeModal();
    });
    document.getElementById("acct-out").addEventListener("click", function(e){
      if(!demo) clearSession();
    });
    window.addEventListener("hashchange", applyHash);
  }

  isDemoNow();
  session = readSession();
  if(session) loadOrders();
  loadAddresses();
  loadMessages();
  bind();
  if(session) applyHash();
  else renderGate();

  window.apexAccount = {go:go, session:function(){ return session; }};
})();
