/* Preview mockup only. Example notification data. Nothing is emailed or pushed.
   Demo and ?freeze=1 skip persist. */
(function(){
  var STORE = "apexAdminNotifications";
  var demo = false;
  var previewNow = null;
  var notes = [];
  var panelOpen = false;
  var toast = "";

  function isDemoNow(){
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    var demoParam = params.get("demo");
    if(demoParam==="notifications" || demoParam==="notice" || demoParam==="notices") hash = "notifications";
    if(demoParam==="notice-panel" || demoParam==="notifications-panel") hash = "notifications-panel";
    demo = !!demoParam || params.get("freeze")==="1";
    if(demo) previewNow = Date.parse("2026-12-01T14:01:00-05:00");
    return {demo:demo, hash:hash};
  }
  function now(){
    if(previewNow) return previewNow;
    if(window.apexChats && window.apexChats.now) return window.apexChats.now();
    return Date.now();
  }
  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function relTime(iso){
    if(window.apexChats && window.apexChats.relTime) return window.apexChats.relTime(iso);
    return iso;
  }
  function seedNotes(){
    return [
      {id:"n-maya", type:"new_chat", title:"New chat",
        body:"Maya started a WhatsApp chat about BPC-157, 5 mg.",
        at:"2026-12-01T13:58:40-05:00", read:false, chatId:"c1"},
      {id:"n-omar", type:"quote_accepted", title:"Quote accepted",
        body:"Omar accepted quote APX-1049.",
        at:"2026-12-01T08:40:00-05:00", read:false, chatId:"c7"},
      {id:"n-tirz", type:"low_stock", title:"Low stock",
        body:"Tirzepatide, 20 mg, is down to 2 on hand.",
        at:"2026-12-01T09:15:00-05:00", read:false, view:"warehouse", sku:"tirz-20"},
      {id:"n-reta", type:"low_stock", title:"Low stock",
        body:"Retatrutide, 10 mg, is down to 6 on hand.",
        at:"2026-12-01T09:15:30-05:00", read:true, view:"warehouse", sku:"reta-10"},
      {id:"n-bo", type:"stuck", title:"Order in a warehouse stage too long",
        body:"Bo's order APX-1043 has been on a problem hold since this morning.",
        at:"2026-12-01T14:00:00-05:00", read:false, orderId:"w8", chatId:"c14"},
      {id:"n-lina", type:"stuck", title:"Order in a warehouse stage too long",
        body:"Lina's order APX-1046 has been in backorder longer than usual.",
        at:"2026-12-01T11:00:00-05:00", read:true, orderId:"w7", chatId:"c13"}
    ];
  }
  function persist(){
    if(demo) return;
    try{ localStorage.setItem(STORE, JSON.stringify({notes:notes})); }catch(e){}
  }
  function load(){
    notes = seedNotes();
    if(demo) return;
    try{
      var raw = localStorage.getItem(STORE);
      if(!raw) return;
      var saved = JSON.parse(raw);
      if(!saved || !saved.notes) return;
      var by = {};
      notes.forEach(function(n){ by[n.id]=n; });
      saved.notes.forEach(function(s){
        if(by[s.id]){
          if(typeof s.read==="boolean") by[s.id].read=s.read;
        }else notes.push(s);
      });
    }catch(e){}
  }
  function byId(id){
    for(var i=0;i<notes.length;i++) if(notes[i].id===id) return notes[i];
    return null;
  }
  function unread(){
    return notes.filter(function(n){ return !n.read; }).length;
  }
  function sorted(){
    return notes.slice().sort(function(a,b){ return Date.parse(b.at||0)-Date.parse(a.at||0); });
  }
  function markRead(n){
    if(!n || n.read) return;
    n.read = true;
    persist();
    renderBadge();
  }
  function markAll(){
    notes.forEach(function(n){ n.read=true; });
    persist();
    renderBadge();
  }
  function goTo(n){
    if(!n) return;
    markRead(n);
    panelOpen = false;
    renderPanel();
    if(n.orderId && window.apexWarehouse && window.apexWarehouse.openOrder){
      window.apexWarehouse.openOrder(n.orderId, "detail");
      return;
    }
    if(n.chatId && window.apexChats && window.apexChats.openChat){
      window.apexChats.openChat(n.chatId);
      return;
    }
    if(n.view && window.apexAdmin) window.apexAdmin.showView(n.view, n.view);
  }

  function itemHtml(n, compact){
    return '<button type="button" class="note-item'+(n.read?"":" is-unread")+'" data-note-open="'+esc(n.id)+'">'+
      '<span class="note-kind">'+esc(n.title)+'</span>'+
      '<span class="note-body">'+esc(n.body)+'</span>'+
      '<span class="note-when">'+esc(relTime(n.at))+(n.read?"":" · Unread")+'</span>'+
    '</button>';
  }

  function renderBadge(){
    var n = unread();
    var badge = document.getElementById("note-bell-n");
    var bell = document.getElementById("note-bell");
    if(badge){
      badge.textContent = String(n);
      badge.hidden = n<1;
    }
    if(bell) bell.setAttribute("aria-label", n ? ("Notifications, "+n+" unread") : "Notifications");
  }

  function ensurePanel(){
    var el = document.getElementById("note-panel");
    if(el) return el;
    el = document.createElement("div");
    el.id = "note-panel";
    el.className = "note-panel hidden";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Notifications");
    var host = document.querySelector(".top .right") || document.body;
    host.appendChild(el);
    return el;
  }

  function renderPanel(){
    var el = ensurePanel();
    var list = sorted().slice(0,6);
    el.innerHTML = '<div class="note-panel-head"><strong>Notifications</strong>'+
      (unread()?'<button type="button" class="linkish" data-note-all>Mark all as read</button>':'')+
      '</div>'+
      (list.length?list.map(function(n){ return itemHtml(n,true); }).join(""):'<p class="muted">No notifications.</p>')+
      '<p class="note">Example data only. Nothing is emailed or pushed. <button type="button" class="linkish" data-note-allview>See all</button></p>';
    el.classList.toggle("hidden", !panelOpen);
  }

  function renderView(){
    var root = document.getElementById("notifications-root");
    if(!root) return;
    var list = sorted();
    root.innerHTML = '<h1>Notifications</h1>'+
      '<p class="lead">Alerts for a new chat, a quote accepted, low stock, and an order that has stayed in a warehouse stage too long. Mark as read or open the related chat or order. Example data only. Nothing is emailed or pushed. <span class="ex">Example data</span></p>'+
      (toast?'<p class="toast">'+esc(toast)+'</p>':'')+
      '<div class="row-actions" style="margin-bottom:14px">'+
        (unread()?'<button type="button" class="btn sm" data-note-all>Mark all as read</button>':'')+
        '<span class="muted">'+unread()+' unread</span>'+
      '</div>'+
      '<div class="note-list">'+list.map(function(n){ return itemHtml(n,false); }).join("")+'</div>'+
      '<p class="legal">For research use only. Not for human consumption. This list is a design mockup. Nothing is emailed, texted or pushed.</p>';
    toast = "";
  }

  function onClick(e){
    var bell = e.target.closest("[data-note-bell], #note-bell");
    if(bell){
      e.preventDefault();
      panelOpen = !panelOpen;
      renderPanel();
      return;
    }
    var all = e.target.closest("[data-note-all]");
    if(all){
      markAll();
      toast = "All notifications marked as read on this device. Nothing was sent.";
      renderPanel();
      renderView();
      return;
    }
    var allv = e.target.closest("[data-note-allview]");
    if(allv){
      panelOpen = false;
      renderPanel();
      if(window.apexAdmin) window.apexAdmin.showView("notifications", "notifications");
      else location.hash = "notifications";
      return;
    }
    var open = e.target.closest("[data-note-open]");
    if(open){
      goTo(byId(open.getAttribute("data-note-open")));
      renderView();
      return;
    }
    if(panelOpen && !e.target.closest("#note-panel") && !e.target.closest("#note-bell")){
      panelOpen = false;
      renderPanel();
    }
  }

  function applyHash(hash){
    hash = (hash||location.hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    var demoParam = params.get("demo");
    if(demoParam==="notifications" || demoParam==="notice" || demoParam==="notices") hash = "notifications";
    if(demoParam==="notice-panel" || demoParam==="notifications-panel") hash = "notifications-panel";
    if(hash==="notifications"){
      panelOpen = false;
      renderPanel();
      renderView();
      window.scrollTo(0,0);
    } else if(hash==="notifications-panel"){
      panelOpen = true;
      renderPanel();
      window.scrollTo(0,0);
    }
  }

  function init(){
    var info = isDemoNow();
    load();
    renderBadge();
    ensurePanel();
    renderPanel();
    document.addEventListener("click", onClick);
    if(info.hash==="notifications" || info.hash==="notifications-panel") applyHash(info.hash);
  }

  document.addEventListener("apex-view", function(e){
    if(!e.detail) return;
    if(e.detail.view==="notifications" || e.detail.hash==="notifications-panel") applyHash(e.detail.hash || e.detail.view);
  });

  window.apexNotes = {unread:unread, renderBadge:renderBadge, openPanel:function(){ panelOpen=true; renderPanel(); }};

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
