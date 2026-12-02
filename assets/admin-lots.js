/* Preview mockup only. Lot and recall center. Example data. Nothing is sent.
   Demo and ?freeze=1 skip persist. */
(function(){
  var STORE = "apexAdminLots";
  var demo = false;
  var lots = [];
  var toast = "";
  var recallId = "";

  function isDemoNow(){
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    var demoParam = params.get("demo");
    if(demoParam==="lots") hash = "lots";
    if(demoParam==="lots-recall" || demoParam==="recall") hash = "lots-recall";
    demo = !!demoParam || params.get("freeze")==="1";
    return {demo:demo, hash:hash};
  }
  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function seedLots(){
    return [
      {id:"LOT-RET-2501", product:"Retatrutide, 10 mg", remaining:6, status:"active", lab:"LOT-RET-2501",
        orders:[{order:"APX-1032", firstName:"Jordan", chatId:"c3", whId:"w10"}]},
      {id:"LOT-BPC-2517", product:"BPC-157, 5 mg", remaining:14, status:"active", lab:"LOT-BPC-2517",
        orders:[{order:"APX-1028", firstName:"Jordan", chatId:"c3", whId:"w9"}]},
      {id:"LOT-BPC-2411", product:"BPC-157, 10 mg", remaining:18, status:"active", lab:"LOT-BPC-2411",
        orders:[{order:"APX-1038", firstName:"Wes", chatId:"c9", whId:"w3"}]},
      {id:"LOT-SEL-2503", product:"Selank, 10 mg", remaining:8, status:"active", lab:"LOT-SEL-2503",
        orders:[{order:"APX-1044", firstName:"Tess", chatId:"c8", whId:"w2"}]},
      {id:"LOT-MOT-2501", product:"MOTS-c, 10 mg", remaining:11, status:"active", lab:"LOT-MOT-2501",
        orders:[{order:"APX-1050", firstName:"Kai", chatId:"c10", whId:"w4"}]},
      {id:"LOT-NAD-2502", product:"NAD+, 500 mg", remaining:9, status:"active", lab:"LOT-NAD-2502",
        orders:[{order:"APX-1047", firstName:"Drew", chatId:"c12", whId:"w6"},
                {order:"APX-1041", firstName:"Jordan", chatId:"c3", whId:"w11", lotNote:"LOT-NAD-2540 is a later pack of the same product; listed here for the NAD+ 500 mg family in this preview."}]},
      {id:"LOT-GLU-2448", product:"Glutathione, 600 mg", remaining:7, status:"active", lab:"LOT-GLU-2448",
        orders:[{order:"APX-1051", firstName:"Pia", chatId:"c11", whId:"w5"}]},
      {id:"LOT-GHK-2439", product:"GHK-Cu, 50 mg", remaining:3, status:"hold", lab:"LOT-GHK-2439",
        orders:[{order:"APX-1043", firstName:"Bo", chatId:"c14", whId:"w8"}]},
      {id:"LOT-TIR-2510", product:"Tirzepatide, 20 mg", remaining:2, status:"hold", lab:"LOT-TIR-2510",
        orders:[{order:"APX-1046", firstName:"Lina", chatId:"c13", whId:"w7"}]},
      {id:"LOT-IPA-2488", product:"Ipamorelin, 5 mg", remaining:0, status:"recalled", lab:"LOT-IPA-2488",
        noticeAt:"2026-11-20T11:00:00-05:00",
        orders:[{order:"APX-1055", firstName:"Asha", chatId:"c6"},
                {order:"APX-1018", firstName:"Ren", chatId:""}]}
    ];
  }
  function persist(){
    if(demo) return;
    try{ localStorage.setItem(STORE, JSON.stringify({lots:lots})); }catch(e){}
  }
  function load(){
    lots = seedLots();
    if(demo) return;
    try{
      var raw = localStorage.getItem(STORE);
      if(!raw) return;
      var saved = JSON.parse(raw);
      if(!saved || !saved.lots) return;
      var by = {};
      lots.forEach(function(l){ by[l.id]=l; });
      saved.lots.forEach(function(s){
        if(by[s.id]){
          if(s.status) by[s.id].status = s.status;
          if(s.noticeAt) by[s.id].noticeAt = s.noticeAt;
        }
      });
    }catch(e){}
  }
  function byId(id){
    for(var i=0;i<lots.length;i++) if(lots[i].id===id) return lots[i];
    return null;
  }
  function statusLabel(s){ return ({active:"Active", hold:"Hold", recalled:"Recalled"})[s] || s; }
  function statusPill(s){ return s==="active"?"on":(s==="recalled"||s==="hold"?"off":""); }
  function noticeText(lot, order){
    return "Hi "+order.firstName+". We're writing about order "+order.order+", lot "+lot.id+". Please hold this shipment and reply in this chat so we can follow up. For research use only. Not for human consumption.";
  }

  function renderList(){
    var root = document.getElementById("lots-root");
    if(!root) return;
    if(recallId && byId(recallId)){ renderRecall(); return; }
    var rows = lots.map(function(l){
      var names = l.orders.map(function(o){ return o.firstName+" ("+o.order+")"; }).join(", ");
      return '<tr>'+
        '<td><button type="button" class="linkish" data-lot-open="'+esc(l.id)+'">'+esc(l.id)+'</button></td>'+
        '<td>'+esc(l.product)+'</td>'+
        '<td>'+l.remaining+'</td>'+
        '<td><a href="#" data-lab="'+esc(l.lab)+'">Lab report placeholder</a></td>'+
        '<td>'+esc(names)+'</td>'+
        '<td><span class="pill '+statusPill(l.status)+'">'+statusLabel(l.status)+'</span></td>'+
        '<td><button type="button" class="btn sm" data-lot-open="'+esc(l.id)+'">'+(l.status==="recalled"?"View recall":"Start recall notice")+'</button></td>'+
      '</tr>';
    }).join("");
    root.innerHTML = '<h1>Lot and recall center</h1>'+
      '<p class="lead">Every batch in this preview, with quantity remaining, a lab report placeholder, and the first names on orders tied to that lot. You can start a recall notice that would go into those customers\' chats. Nothing is sent. <span class="ex">Example data</span></p>'+
      (toast?'<p class="toast">'+esc(toast)+'</p>':'')+
      '<div class="card" style="overflow-x:auto">'+
        '<table class="rem-table"><thead><tr>'+
        '<th>Lot</th><th>Product</th><th>Qty remaining</th><th>Lab report</th><th>Orders and customers</th><th>Status</th><th></th>'+
        '</tr></thead><tbody>'+rows+'</tbody></table>'+
      '</div>'+
      '<p class="legal">For research use only. Not for human consumption. Lab reports here are placeholders. A recall notice is a preview only and is not sent by email, chat or WhatsApp.</p>';
    toast = "";
  }

  function renderRecall(){
    var root = document.getElementById("lots-root");
    var lot = byId(recallId);
    if(!root || !lot) return;
    var sent = !!lot.noticeAt;
    var rows = lot.orders.map(function(o){
      return '<tr><td>'+esc(o.firstName)+'</td><td>'+esc(o.order)+'</td>'+
        '<td>'+(o.chatId?"Website or WhatsApp chat on file":"No chat in this preview")+'</td></tr>';
    }).join("");
    var drafts = lot.orders.map(function(o){
      return '<article class="promo"><h3>'+esc(o.firstName)+' · '+esc(o.order)+'</h3><pre>'+esc(noticeText(lot,o))+'</pre></article>';
    }).join("");
    root.innerHTML = '<p><button type="button" class="linkish" data-lot-back>Back to lots</button></p>'+
      '<h1>Recall notice</h1>'+
      '<p class="lead">Lot '+esc(lot.id)+' · '+esc(lot.product)+' · Status: '+statusLabel(lot.status)+'. This draft would be added to each customer chat below. Preview only. Nothing is sent. <span class="ex">Example data</span></p>'+
      (toast?'<p class="toast">'+esc(toast)+'</p>':'')+
      '<div class="card" style="overflow-x:auto;margin-bottom:16px">'+
        '<h2>Affected orders</h2>'+
        '<table class="rem-table"><thead><tr><th>Customer</th><th>Order</th><th>Channel</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '</div>'+
      '<h2>Draft notices</h2>'+
      drafts+
      '<div class="row-actions" style="margin:12px 0 8px">'+
        (sent?'<p class="muted">A mock notice was already added to the chats that exist in this preview. Nothing was actually sent.</p>':
          '<button type="button" class="btn" data-lot-send="'+esc(lot.id)+'">Add notice to chats</button>')+
        '<button type="button" class="btn ghost" data-lot-back>Cancel</button>'+
      '</div>'+
      '<p class="legal">For research use only. Not for human consumption. This is a design mockup. The notice is not emailed, texted or sent through WhatsApp.</p>';
    toast = "";
  }

  function sendNotice(lot){
    if(!lot || lot.noticeAt) return;
    var api = window.apexChats;
    lot.orders.forEach(function(o){
      if(api && api.addMessage && o.chatId){
        api.addMessage(o.chatId, {who:"supplier", text:noticeText(lot,o), by:"Alex"});
      }
    });
    lot.status = "recalled";
    lot.noticeAt = (api && api.isoNow) ? api.isoNow() : new Date().toISOString();
    persist();
    toast = "Mock recall notices were added to the customer chats that exist in this preview. Nothing was actually sent.";
  }

  function openLab(lot){
    if(window.apexWarehouse && window.apexWarehouse.openLab){
      window.apexWarehouse.openLab(lot);
      return;
    }
    toast = "Lab report placeholder for "+lot+". Example only.";
    renderList();
  }

  function bind(){
    var root = document.getElementById("lots-root") || document.getElementById("view-lots");
    if(!root || root.dataset.bound) return;
    root.dataset.bound="1";
    root.addEventListener("click", function(e){
      var lab = e.target.closest("[data-lab]");
      if(lab){ e.preventDefault(); openLab(lab.getAttribute("data-lab")); return; }
      var back = e.target.closest("[data-lot-back]");
      if(back){
        recallId = "";
        if(window.apexAdmin) window.apexAdmin.showView("lots","lots");
        else renderList();
        return;
      }
      var open = e.target.closest("[data-lot-open]");
      if(open){
        recallId = open.getAttribute("data-lot-open");
        if(window.apexAdmin) window.apexAdmin.showView("lots","lots-recall");
        else renderRecall();
        return;
      }
      var send = e.target.closest("[data-lot-send]");
      if(send){ sendNotice(byId(send.getAttribute("data-lot-send"))); renderRecall(); }
    });
  }

  function applyHash(hash){
    hash = (hash||location.hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    var demoParam = params.get("demo");
    if(demoParam==="lots") hash = "lots";
    if(demoParam==="lots-recall" || demoParam==="recall") hash = "lots-recall";
    if(hash==="lots-recall"){
      recallId = recallId || "LOT-GHK-2439";
      renderRecall();
      window.scrollTo(0,0);
    } else if(hash==="lots"){
      recallId = "";
      renderList();
      window.scrollTo(0,0);
    }
  }

  function init(){
    var info = isDemoNow();
    load();
    bind();
    if(info.hash==="lots" || info.hash==="lots-recall") applyHash(info.hash);
  }

  document.addEventListener("apex-view", function(e){
    if(!e.detail) return;
    if(e.detail.view==="lots" || e.detail.hash==="lots-recall") applyHash(e.detail.hash || "lots");
  });

  window.apexLots = {list:function(){ return lots.slice(); }};

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
