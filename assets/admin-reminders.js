/* Preview mockup only. Reorder reminders. Example data. No use or dosage claims.
   Nothing is sent. Demo and ?freeze=1 skip persist. */
(function(){
  var STORE = "apexAdminReminders";
  var demo = false;
  var previewNow = null;
  var reminders = [];
  var previewId = "";
  var toast = "";

  function isDemoNow(){
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    var demoParam = params.get("demo");
    if(demoParam==="reminders") hash = "reminders";
    if(demoParam==="reminder-preview" || demoParam==="reminders-preview") hash = "reminders-preview";
    if(demoParam==="reminder-chat" || demoParam==="reminders-chat") hash = "reminders-chat";
    demo = !!demoParam || params.get("freeze")==="1";
    if(demo) previewNow = Date.parse("2026-12-01T14:01:00-05:00");
    return {demo:demo, hash:hash};
  }
  function now(){
    if(previewNow) return previewNow;
    if(window.apexChats && window.apexChats.now) return window.apexChats.now();
    return Date.now();
  }
  function isoNow(){
    if(window.apexChats && window.apexChats.isoNow) return window.apexChats.isoNow();
    return new Date(now()).toISOString();
  }
  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function clockDate(iso){
    var t = Date.parse(iso);
    if(!t) return "";
    return new Date(t).toLocaleDateString("en-US", {month:"short", day:"numeric", year:"numeric", timeZone:"America/New_York"});
  }

  function seedReminders(){
    return [
      {
        id:"r-jordan", chatId:"c3", customer:"Jordan", channel:"website",
        order:"APX-1028", product:"BPC-157, 5 mg, 1 × 10 vials", sku:"bpc-5",
        lastOrderAt:"2026-11-17T16:10:00-05:00", windowDays:14,
        dueAt:"2026-12-01T09:00:00-05:00",
        status:"draft", kind:"quote", quoteId:"",
        text:"Hi Jordan. It's a good time to reorder BPC-157, 5 mg, from your last order. A quote is ready in this chat if you'd like to go ahead. For research use only. Not for human consumption.",
        note:"Usual reorder window: 14 days after the last delivered order. Example data from this customer's past order spacing. This is not a use, treatment or dosage recommendation.",
        updatedAt:"2026-12-01T09:00:00-05:00"
      },
      {
        id:"r-wes", chatId:"c9", customer:"Wes", channel:"whatsapp",
        order:"APX-1038", product:"BPC-157, 10 mg, 5 vials", sku:"bpc-10",
        lastOrderAt:"2026-11-28T16:40:00-05:00", windowDays:14,
        dueAt:"2026-12-12T09:00:00-05:00",
        status:"queued", kind:"request", quoteId:"",
        text:"Hi Wes. It's a good time to reorder BPC-157, 10 mg, from your last order. Reply in this chat if you'd like a new quote. For research use only. Not for human consumption.",
        note:"Usual reorder window: 14 days after the last delivered order. Example data from this customer's past order spacing. This is not a use, treatment or dosage recommendation.",
        updatedAt:"2026-12-01T10:00:00-05:00"
      },
      {
        id:"r-tess", chatId:"c8", customer:"Tess", channel:"website",
        order:"APX-1035", product:"Selank, 10 mg, 1 × 10 vials", sku:"sel-10",
        lastOrderAt:"2026-10-19T16:00:00-05:00", windowDays:30,
        dueAt:"2026-11-18T09:00:00-05:00",
        status:"sent", kind:"quote", quoteId:"q-r-c8",
        sentAt:"2026-11-18T10:04:00-05:00",
        text:"Hi Tess. It's a good time to reorder Selank, 10 mg, from your last order. A quote is ready in this chat if you'd like to go ahead. For research use only. Not for human consumption.",
        note:"Usual reorder window: 30 days after the last delivered order. Example data from this customer's past order spacing. This is not a use, treatment or dosage recommendation.",
        updatedAt:"2026-11-18T10:04:00-05:00"
      },
      {
        id:"r-drew", chatId:"c12", customer:"Drew", channel:"website",
        order:"APX-1022", product:"NAD+, 500 mg, 1 × 10 vials", sku:"nad-500",
        lastOrderAt:"2026-10-28T12:00:00-05:00", windowDays:28,
        dueAt:"2026-11-25T09:00:00-05:00",
        status:"dismissed", kind:"request", quoteId:"",
        text:"Hi Drew. It's a good time to reorder NAD+, 500 mg, from your last order. Reply in this chat if you'd like a new quote. For research use only. Not for human consumption.",
        note:"Usual reorder window: 28 days after the last delivered order. Example data from this customer's past order spacing. This is not a use, treatment or dosage recommendation.",
        updatedAt:"2026-11-24T15:10:00-05:00"
      }
    ];
  }

  function persist(){
    if(demo) return;
    try{ localStorage.setItem(STORE, JSON.stringify({reminders:reminders})); }catch(e){}
  }
  function load(){
    reminders = seedReminders();
    if(demo) return;
    try{
      var raw = localStorage.getItem(STORE);
      if(!raw) return;
      var saved = JSON.parse(raw);
      if(!saved || !saved.reminders) return;
      var byId = {};
      reminders.forEach(function(r){ byId[r.id]=r; });
      saved.reminders.forEach(function(s){
        if(byId[s.id]){
          ["status","text","sentAt","quoteId","updatedAt"].forEach(function(k){
            if(s[k]!=null && s[k]!=="") byId[s.id][k]=s[k];
          });
        }else reminders.push(s);
      });
    }catch(e){}
  }
  function byId(id){
    for(var i=0;i<reminders.length;i++) if(reminders[i].id===id) return reminders[i];
    return null;
  }
  function statusLabel(s){
    return ({draft:"Draft", queued:"Queued", sent:"Sent", dismissed:"Dismissed"})[s] || s;
  }
  function channelChip(ch){
    if(window.apexChats && window.apexChats.channelChip) return window.apexChats.channelChip(ch);
    var label = ch==="whatsapp" ? "WhatsApp" : "Website";
    return '<span class="ch-chip '+(ch==="whatsapp"?"ch-chip-wa":"ch-chip-web")+'">'+label+'</span>';
  }

  function introText(r){
    return r.text || ("Hi "+r.customer+". It's a good time to reorder from your last order. For research use only. Not for human consumption.");
  }

  function ensureQuote(r){
    if(r.quoteId && window.apexQuotes && window.apexQuotes.quoteById && window.apexQuotes.quoteById(r.quoteId)) return r.quoteId;
    if(r.kind!=="quote" || !window.apexQuotes || !window.apexQuotes.createReorderQuote) return "";
    var q = window.apexQuotes.createReorderQuote({
      id: r.quoteId || ("q-r-"+r.chatId),
      chatId: r.chatId,
      customer: r.customer,
      channel: r.channel,
      order: r.order,
      sku: r.sku,
      product: (r.product||"").split(",")[0],
      status: "sent"
    });
    if(q){ r.quoteId = q.id; return q.id; }
    return r.quoteId||"";
  }

  function previewHtml(r){
    if(!r) return "";
    var qhtml = "";
    if(r.kind==="quote" && window.apexQuotes && window.apexQuotes.quoteCardHtml){
      var qid = r.quoteId;
      var q = qid && window.apexQuotes.quoteById ? window.apexQuotes.quoteById(qid) : null;
      if(!q && window.apexQuotes.createReorderQuote){
        q = window.apexQuotes.createReorderQuote({
          id: "q-preview-"+r.id,
          chatId: r.chatId,
          customer: r.customer,
          channel: r.channel,
          order: r.order,
          sku: r.sku,
          product: (r.product||"").split(",")[0],
          status: "sent",
          persist: false
        });
      }
      if(q) qhtml = window.apexQuotes.quoteCardHtml(q, {preview:true});
    }
    var wa = r.channel==="whatsapp" ? " is-wa" : "";
    return '<div class="rem-preview-thread'+wa+'">'+
      '<p class="rem-preview-kicker">'+(r.channel==="whatsapp"?"WhatsApp thread preview":"Website chat preview")+' · What the customer would see</p>'+
      '<div class="chat-msg out"><div class="by">Alex · preview</div>'+esc(introText(r))+'</div>'+
      (qhtml?'<div class="chat-msg out is-quote">'+qhtml+'</div>':'')+
      '<p class="note">Preview only. This message is not sent until you approve it. No use, treatment or dosage language. Public customer pages do not show prices. Totals on a quote card are a private preview mock, labeled example data.</p>'+
      '</div>';
  }

  function renderList(){
    var root = document.getElementById("reminders-root");
    if(!root) return;
    var rows = reminders.slice().sort(function(a,b){ return Date.parse(a.dueAt||0)-Date.parse(b.dueAt||0); }).map(function(r){
      var st = r.status;
      var pill = st==="sent"?"on":(st==="dismissed"?"off":"");
      return '<tr class="'+(previewId===r.id?"is-open":"")+'" data-preview-rem="'+esc(r.id)+'">'+
        '<td><button type="button" class="linkish" data-preview-rem="'+esc(r.id)+'">'+esc(r.customer)+'</button></td>'+
        '<td>'+channelChip(r.channel)+'</td>'+
        '<td>'+esc(r.product)+'<div class="muted">Last order '+esc(r.order)+' · '+esc(clockDate(r.lastOrderAt))+'</div></td>'+
        '<td>'+esc(String(r.windowDays))+' days</td>'+
        '<td>'+esc(clockDate(r.dueAt))+'</td>'+
        '<td><span class="pill '+pill+'">'+esc(statusLabel(st))+'</span></td>'+
        '<td class="row-actions">'+
          '<button type="button" class="btn ghost sm" data-preview-rem="'+esc(r.id)+'">Preview</button>'+
          (st==="draft"||st==="queued"?'<button type="button" class="btn sm" data-approve-rem="'+esc(r.id)+'">Approve</button>':'')+
          (st==="draft"?'<button type="button" class="btn ghost sm" data-queue-rem="'+esc(r.id)+'">Queue</button>':'')+
          (st==="draft"||st==="queued"?'<button type="button" class="btn ghost sm" data-dismiss-rem="'+esc(r.id)+'">Dismiss</button>':'')+
        '</td></tr>';
    }).join("");
    var prev = previewId ? byId(previewId) : null;
    var side = prev ? '<aside class="rem-side">'+
      '<h2>Preview and approve</h2>'+
      '<p class="muted">'+esc(prev.customer)+' · '+esc(prev.order)+'</p>'+
      '<p class="note">'+esc(prev.note)+' <span class="ex">Example data</span></p>'+
      '<div class="row-actions" style="margin:8px 0 12px">'+
        (prev.status==="draft"||prev.status==="queued"?'<button type="button" class="btn sm" data-approve-rem="'+esc(prev.id)+'">Approve and add to chat</button>':'')+
        (prev.status==="draft"?'<button type="button" class="btn ghost sm" data-queue-rem="'+esc(prev.id)+'">Queue</button>':'')+
        (prev.status==="draft"||prev.status==="queued"?'<button type="button" class="btn ghost sm" data-dismiss-rem="'+esc(prev.id)+'">Dismiss</button>':'')+
        (prev.status==="sent"?'<button type="button" class="btn ghost sm" data-open-rem-chat="'+esc(prev.chatId)+'">Open chat</button>':'')+
      '</div>'+previewHtml(prev)+'</aside>' : '<aside class="rem-side rem-side-empty"><p>Select a reminder to preview the exact message that would go into the Website or WhatsApp thread. Nothing is sent until you approve it.</p></aside>';
    root.innerHTML = '<h1>Reorder reminders</h1>'+
      '<p class="lead">When a customer may be ready to reorder, based on the last delivered order date and a typical reorder window, a nudge is queued here. Sales preview and approve it, then a mock message is added to that customer\'s chat. Windows are example data from past order spacing. This is a time-to-reorder check only, not a use, treatment or dosage recommendation. Nothing is actually sent. <span class="ex">Example data</span></p>'+
      (toast?'<p class="toast">'+esc(toast)+'</p>':'')+
      '<div class="rem-layout'+(prev?" is-preview":"")+'">'+
        '<div class="card" style="overflow-x:auto">'+
          '<table class="rem-table"><thead><tr>'+
          '<th>Customer</th><th>Channel</th><th>Last order</th><th>Window</th><th>Due</th><th>Status</th><th>Actions</th>'+
          '</tr></thead><tbody>'+rows+'</tbody></table>'+
        '</div>'+side+
      '</div>'+
      '<p class="legal">For research use only. Not for human consumption. Reminder copy stays on "time to reorder" language. Public customer pages do not show prices. This is a design mockup. Nothing is emailed, texted or sent through WhatsApp.</p>';
    toast = "";
  }

  function deliverApprove(r){
    if(r.kind==="quote") ensureQuote(r);
    r.status = "sent";
    r.sentAt = isoNow();
    r.updatedAt = isoNow();
    persist();
    var api = window.apexChats;
    if(api && api.addMessage){
      api.addMessage(r.chatId, {who:"supplier", text:introText(r), by:"Alex"});
      if(r.kind==="quote" && r.quoteId){
        api.addMessage(r.chatId, {who:"supplier", kind:"quote", quoteId:r.quoteId, text:"Quote "+r.order+" is in this chat.", by:"Alex"});
      }
    }
    toast = "Reminder added to the chat. Preview only. Nothing was sent.";
  }
  function approve(r){
    if(!r || (r.status!=="draft" && r.status!=="queued")) return;
    var text = introText(r);
    if(window.apexCompliance && window.apexCompliance.confirmSend){
      window.apexCompliance.confirmSend(text, {label:"Reorder reminder for "+(r.customer||"the customer"), kind:"reminder", id:r.id}, function(next){
        if(next && next!==text) r.text = next;
        deliverApprove(r);
        renderList();
      });
      return;
    }
    deliverApprove(r);
  }
  function queue(r){
    if(!r || r.status!=="draft") return;
    r.status = "queued";
    r.updatedAt = isoNow();
    persist();
    toast = "Reminder queued. It will not go out until someone approves it. Nothing was sent.";
  }
  function dismiss(r){
    if(!r) return;
    r.status = "dismissed";
    r.updatedAt = isoNow();
    persist();
    toast = "Reminder dismissed. Nothing was sent.";
  }

  function openChat(id){
    if(window.apexChats && window.apexChats.openChat) window.apexChats.openChat(id);
    else if(window.apexAdmin) window.apexAdmin.showView("chats", "chats");
  }

  function bind(){
    var root = document.getElementById("view-reminders");
    if(!root || root.dataset.bound) return;
    root.dataset.bound = "1";
    root.addEventListener("click", function(e){
      var prev = e.target.closest("[data-preview-rem]");
      if(prev){ previewId = prev.getAttribute("data-preview-rem"); renderList(); return; }
      var ap = e.target.closest("[data-approve-rem]");
      if(ap){ approve(byId(ap.getAttribute("data-approve-rem"))); renderList(); return; }
      var qu = e.target.closest("[data-queue-rem]");
      if(qu){ queue(byId(qu.getAttribute("data-queue-rem"))); renderList(); return; }
      var di = e.target.closest("[data-dismiss-rem]");
      if(di){ dismiss(byId(di.getAttribute("data-dismiss-rem"))); renderList(); return; }
      var open = e.target.closest("[data-open-rem-chat]");
      if(open){ openChat(open.getAttribute("data-open-rem-chat")); }
    });
  }

  function applyHash(hash){
    hash = (hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    var demoParam = params.get("demo");
    if(demoParam==="reminder-preview" || demoParam==="reminders-preview") hash = "reminders-preview";
    if(demoParam==="reminder-chat" || demoParam==="reminders-chat") hash = "reminders-chat";
    if(hash==="reminders-preview"){
      previewId = "r-jordan";
      renderList();
      window.scrollTo(0,0);
    }else if(hash==="reminders-chat"){
      openChat("c8");
    }else if(hash==="reminders"){
      previewId = "";
      renderList();
      window.scrollTo(0,0);
    }
  }

  function init(){
    var info = isDemoNow();
    load();
    bind();
    if(info.hash==="reminders" || info.hash==="reminders-preview" || info.hash==="reminders-chat") applyHash(info.hash);
  }

  document.addEventListener("apex-view", function(e){
    if(!e.detail) return;
    if(e.detail.view==="reminders") applyHash(e.detail.hash || "reminders");
  });

  window.apexReminders = { list: function(){ return reminders.slice(); } };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
