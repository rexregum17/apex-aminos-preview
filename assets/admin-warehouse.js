/* Preview mockup only. Example data. Nothing is sent. localStorage may save warehouse edits on this device unless a demo link is open. */
(function(){
  "use strict";

  var STAGES = [
    {id:"new", label:"New (paid)"},
    {id:"reserved", label:"Stock checked/reserved"},
    {id:"picking", label:"Picking"},
    {id:"packed", label:"Packed"},
    {id:"label", label:"Label created"},
    {id:"shipped", label:"Shipped"},
    {id:"delivered", label:"Delivered"}
  ];
  var EXCEPTIONS = [
    {id:"backorder", label:"Backorder/out of stock"},
    {id:"problem", label:"Problem (lost/damaged)"},
    {id:"return", label:"Return/reship"}
  ];
  var ALL_STAGES = STAGES.concat(EXCEPTIONS);
  var TEAM = [
    {id:"riley", name:"Riley", initials:"RL", role:"warehouse"},
    {id:"ken", name:"Ken", initials:"KN", role:"warehouse"},
    {id:"morgan", name:"Morgan", initials:"MG", role:"warehouse"}
  ];
  var CARRIERS = ["USPS", "UPS", "FedEx", "DHL", "Other"];
  var STORE = "apexAdminWarehouse";
  var LOW = 8;

  var demo = false;
  var orders = [];
  var inventory = [];
  var threads = {};
  var filters = {q:"", assignee:""};
  var selectedId = null;
  var sideMode = "detail";
  var mobileSide = false;
  var toastText = "";
  var labLot = "";
  var pendingOpen = null;
  var replyAs = "warehouse";

  function chats(){ return window.apexChats || null; }
  function esc(s){
    if(chats() && chats().esc) return chats().esc(s);
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }
  function now(){
    if(chats() && chats().now) return chats().now();
    return Date.now();
  }
  function isoNow(){
    if(chats() && chats().isoNow) return chats().isoNow();
    return new Date(now()).toISOString();
  }
  function clock(iso){
    if(chats() && chats().clock) return chats().clock(iso);
    var t = Date.parse(iso);
    if(!t) return "";
    return new Date(t).toLocaleString("en-US", {month:"short", day:"numeric", hour:"numeric", minute:"2-digit", timeZone:"America/New_York"});
  }
  function relTime(iso){
    if(chats() && chats().relTime) return chats().relTime(iso);
    return "";
  }
  function channelChip(ch){
    if(chats() && chats().channelChip) return chats().channelChip(ch);
    return esc(ch === "whatsapp" ? "WhatsApp" : "Website");
  }
  function stageLabel(id){
    for(var i=0;i<ALL_STAGES.length;i++) if(ALL_STAGES[i].id===id) return ALL_STAGES[i].label;
    return id;
  }
  function isException(id){
    return id==="backorder" || id==="problem" || id==="return";
  }
  function team(id){
    for(var i=0;i<TEAM.length;i++) if(TEAM[i].id===id) return TEAM[i];
    return null;
  }
  function teamName(id){
    var t = team(id);
    return t ? t.name : "Unassigned";
  }
  function byId(id){
    for(var i=0;i<orders.length;i++) if(orders[i].id===id) return orders[i];
    return null;
  }
  function byChat(chatId){
    for(var i=0;i<orders.length;i++) if(orders[i].chatId===chatId) return orders[i];
    return null;
  }
  function parseProduct(s){
    var raw = String(s||"");
    var m = raw.match(/^(.*),\s*(\d+)\s+(vials?|kits?)$/i);
    if(m) return {item:m[1], qty:Number(m[2]), unit:m[3]};
    return {item:raw || "Item", qty:1, unit:"vials"};
  }
  function blankChecks(){
    return {payment:false, reserved:false, picked:false, packed:false, label:false, tracking:false};
  }
  function threadFor(id){
    if(!threads[id]) threads[id] = [];
    return threads[id];
  }

  function seedInventory(){
    return [
      {id:"bpc-5", name:"BPC-157, 5 mg", onHand:42},
      {id:"bpc-10", name:"BPC-157, 10 mg", onHand:18},
      {id:"ghk-50", name:"GHK-Cu, 50 mg", onHand:27},
      {id:"reta-10", name:"Retatrutide, 10 mg", onHand:6},
      {id:"tirz-20", name:"Tirzepatide, 20 mg", onHand:2},
      {id:"tesa-10", name:"Tesamorelin, 10 mg", onHand:14},
      {id:"ipa-5", name:"Ipamorelin, 5 mg", onHand:21},
      {id:"tb-5", name:"TB-500, 5 mg", onHand:11},
      {id:"sel-10", name:"Selank, 10 mg", onHand:16},
      {id:"glu-600", name:"Glutathione, 600 mg", onHand:13},
      {id:"mots-10", name:"MOTS-c, 10 mg", onHand:19},
      {id:"nad-500", name:"NAD+, 500 mg", onHand:9}
    ];
  }

  function makeOrder(opt){
    var p = parseProduct(opt.product);
    return {
      id: opt.id,
      chatId: opt.chatId,
      order: opt.order,
      firstName: opt.firstName,
      channel: opt.channel || "website",
      code: opt.code,
      distributor: opt.distributor || "",
      product: opt.product,
      item: p.item,
      qty: p.qty,
      unit: p.unit,
      lot: opt.lot || "",
      assignee: opt.assignee || "",
      stage: opt.stage || "new",
      stageAt: opt.stageAt,
      createdAt: opt.createdAt,
      checks: opt.checks || blankChecks(),
      photo: !!opt.photo,
      tracking: opt.tracking || "",
      carrier: opt.carrier || "",
      trackLinked: !!opt.trackLinked,
      history: opt.history || [{stage:opt.stage||"new", at:opt.createdAt, by:opt.by||"System"}]
    };
  }

  function seedOrders(){
    return [
      makeOrder({
        id:"w1", chatId:"c7", order:"APX-1049", firstName:"Omar", channel:"whatsapp",
        code:"APX-MAYA", distributor:"Maya", product:"TB-500, 5 mg, 2 vials",
        assignee:"riley", stage:"new",
        createdAt:"2026-12-01T08:52:00-05:00", stageAt:"2026-12-01T08:52:00-05:00",
        checks:{payment:true, reserved:false, picked:false, packed:false, label:false, tracking:false},
        history:[{stage:"new", at:"2026-12-01T08:52:00-05:00", by:"Sam"}]
      }),
      makeOrder({
        id:"w2", chatId:"c8", order:"APX-1044", firstName:"Tess", channel:"website",
        code:"APX-RUI", distributor:"Rui", product:"Selank, 10 mg, 3 vials",
        lot:"LOT-SEL-2503", assignee:"riley", stage:"shipped",
        createdAt:"2026-11-30T09:22:00-05:00", stageAt:"2026-12-01T09:05:00-05:00",
        checks:{payment:true, reserved:true, picked:true, packed:true, label:true, tracking:true},
        photo:true, tracking:"9400 1000 0000 0000 0000 00", carrier:"USPS", trackLinked:true,
        history:[
          {stage:"new", at:"2026-11-30T09:22:00-05:00", by:"Alex"},
          {stage:"reserved", at:"2026-11-30T11:00:00-05:00", by:"Riley"},
          {stage:"picking", at:"2026-12-01T08:10:00-05:00", by:"Riley"},
          {stage:"packed", at:"2026-12-01T08:40:00-05:00", by:"Riley"},
          {stage:"label", at:"2026-12-01T08:55:00-05:00", by:"Riley"},
          {stage:"shipped", at:"2026-12-01T09:05:00-05:00", by:"Riley"}
        ]
      }),
      makeOrder({
        id:"w3", chatId:"c9", order:"APX-1038", firstName:"Wes", channel:"whatsapp",
        code:"APX-JOHN", distributor:"John", product:"BPC-157, 10 mg, 5 vials",
        lot:"LOT-BPC-2411", assignee:"morgan", stage:"delivered",
        createdAt:"2026-11-27T09:15:00-05:00", stageAt:"2026-11-28T16:40:00-05:00",
        checks:{payment:true, reserved:true, picked:true, packed:true, label:true, tracking:true},
        photo:true, tracking:"9400 1000 0000 0000 0000 11", carrier:"USPS", trackLinked:true,
        history:[
          {stage:"new", at:"2026-11-27T09:15:00-05:00", by:"Priya"},
          {stage:"reserved", at:"2026-11-27T10:00:00-05:00", by:"Morgan"},
          {stage:"picking", at:"2026-11-27T14:00:00-05:00", by:"Morgan"},
          {stage:"packed", at:"2026-11-28T09:00:00-05:00", by:"Morgan"},
          {stage:"label", at:"2026-11-28T09:40:00-05:00", by:"Morgan"},
          {stage:"shipped", at:"2026-11-28T10:00:00-05:00", by:"Morgan"},
          {stage:"delivered", at:"2026-11-28T16:40:00-05:00", by:"Morgan"}
        ]
      }),
      makeOrder({
        id:"w4", chatId:"c10", order:"APX-1050", firstName:"Kai", channel:"website",
        code:"APX-JOHN", distributor:"John", product:"MOTS-c, 10 mg, 2 vials",
        lot:"LOT-MOT-2501", assignee:"ken", stage:"reserved",
        createdAt:"2026-12-01T09:32:00-05:00", stageAt:"2026-12-01T09:48:00-05:00",
        checks:{payment:true, reserved:true, picked:false, packed:false, label:false, tracking:false},
        history:[
          {stage:"new", at:"2026-12-01T09:32:00-05:00", by:"Alex"},
          {stage:"reserved", at:"2026-12-01T09:48:00-05:00", by:"Ken"}
        ]
      }),
      makeOrder({
        id:"w5", chatId:"c11", order:"APX-1051", firstName:"Pia", channel:"whatsapp",
        code:"APX-RUI", distributor:"Rui", product:"Glutathione, 600 mg, 2 vials",
        lot:"LOT-GLU-2448", assignee:"riley", stage:"picking",
        createdAt:"2026-12-01T10:08:00-05:00", stageAt:"2026-12-01T10:40:00-05:00",
        checks:{payment:true, reserved:true, picked:false, packed:false, label:false, tracking:false},
        history:[
          {stage:"new", at:"2026-12-01T10:08:00-05:00", by:"Priya"},
          {stage:"reserved", at:"2026-12-01T10:20:00-05:00", by:"Riley"},
          {stage:"picking", at:"2026-12-01T10:40:00-05:00", by:"Riley"}
        ]
      }),
      makeOrder({
        id:"w6", chatId:"c12", order:"APX-1047", firstName:"Drew", channel:"website",
        code:"APX-JOHN", distributor:"John", product:"NAD+, 500 mg, 1 vial",
        lot:"LOT-NAD-2502", assignee:"ken", stage:"packed",
        createdAt:"2026-11-30T17:12:00-05:00", stageAt:"2026-12-01T12:15:00-05:00",
        checks:{payment:true, reserved:true, picked:true, packed:true, label:false, tracking:false},
        photo:true,
        history:[
          {stage:"new", at:"2026-11-30T17:12:00-05:00", by:"Alex"},
          {stage:"reserved", at:"2026-11-30T17:40:00-05:00", by:"Ken"},
          {stage:"picking", at:"2026-12-01T11:30:00-05:00", by:"Ken"},
          {stage:"packed", at:"2026-12-01T12:15:00-05:00", by:"Ken"}
        ]
      }),
      makeOrder({
        id:"w7", chatId:"c13", order:"APX-1046", firstName:"Lina", channel:"whatsapp",
        code:"APX-MAYA", distributor:"Maya", product:"Tirzepatide, 20 mg, 2 kits",
        assignee:"morgan", stage:"backorder",
        createdAt:"2026-12-01T11:12:00-05:00", stageAt:"2026-12-01T11:18:00-05:00",
        checks:{payment:true, reserved:false, picked:false, packed:false, label:false, tracking:false},
        history:[
          {stage:"new", at:"2026-12-01T11:12:00-05:00", by:"Sam"},
          {stage:"backorder", at:"2026-12-01T11:18:00-05:00", by:"Riley"}
        ]
      }),
      makeOrder({
        id:"w8", chatId:"c14", order:"APX-1043", firstName:"Bo", channel:"website",
        code:"APX-JOHN", distributor:"John", product:"GHK-Cu, 50 mg, 1 vial",
        lot:"LOT-GHK-2439", assignee:"ken", stage:"problem",
        createdAt:"2026-11-30T10:32:00-05:00", stageAt:"2026-12-01T08:20:00-05:00",
        checks:{payment:true, reserved:true, picked:true, packed:false, label:false, tracking:false},
        history:[
          {stage:"new", at:"2026-11-30T10:32:00-05:00", by:"Priya"},
          {stage:"reserved", at:"2026-11-30T11:10:00-05:00", by:"Ken"},
          {stage:"picking", at:"2026-11-30T16:00:00-05:00", by:"Ken"},
          {stage:"problem", at:"2026-12-01T08:20:00-05:00", by:"Ken"}
        ]
      }),
      makeOrder({
        id:"w9", chatId:"c3", order:"APX-1028", firstName:"Jordan", channel:"website",
        code:"APX-JOHN", distributor:"John", product:"BPC-157, 5 mg, 1 × 10 vials",
        lot:"LOT-BPC-2517", assignee:"morgan", stage:"delivered",
        createdAt:"2026-11-20T10:12:00-05:00", stageAt:"2026-11-28T16:10:00-05:00",
        checks:{payment:true, reserved:true, picked:true, packed:true, label:true, tracking:true},
        photo:true, tracking:"9400 1000 0000 0000 0000 22", carrier:"USPS", trackLinked:true,
        history:[
          {stage:"new", at:"2026-11-20T10:12:00-05:00", by:"Alex"},
          {stage:"reserved", at:"2026-11-20T11:00:00-05:00", by:"Morgan"},
          {stage:"picking", at:"2026-11-21T09:00:00-05:00", by:"Morgan"},
          {stage:"packed", at:"2026-11-21T11:20:00-05:00", by:"Morgan"},
          {stage:"label", at:"2026-11-21T11:40:00-05:00", by:"Morgan"},
          {stage:"shipped", at:"2026-11-21T13:00:00-05:00", by:"Morgan"},
          {stage:"delivered", at:"2026-11-28T16:10:00-05:00", by:"Morgan"}
        ]
      }),
      makeOrder({
        id:"w10", chatId:"c3", order:"APX-1032", firstName:"Jordan", channel:"website",
        code:"APX-JOHN", distributor:"John", product:"Retatrutide, 10 mg, 1 × 10 vials",
        lot:"LOT-RET-2501", assignee:"riley", stage:"shipped",
        createdAt:"2026-11-26T14:20:00-05:00", stageAt:"2026-12-01T09:20:00-05:00",
        checks:{payment:true, reserved:true, picked:true, packed:true, label:true, tracking:true},
        photo:true, tracking:"9400 1000 0000 0000 0000 33", carrier:"USPS", trackLinked:true,
        history:[
          {stage:"new", at:"2026-11-26T14:20:00-05:00", by:"Alex"},
          {stage:"reserved", at:"2026-11-26T15:10:00-05:00", by:"Riley"},
          {stage:"picking", at:"2026-11-30T09:30:00-05:00", by:"Riley"},
          {stage:"packed", at:"2026-11-30T11:15:00-05:00", by:"Riley"},
          {stage:"label", at:"2026-11-30T11:40:00-05:00", by:"Riley"},
          {stage:"shipped", at:"2026-12-01T09:20:00-05:00", by:"Riley"}
        ]
      }),
      makeOrder({
        id:"w11", chatId:"c3", order:"APX-1041", firstName:"Jordan", channel:"website",
        code:"APX-JOHN", distributor:"John", product:"NAD+, 500 mg, 1 × 10 vials",
        lot:"LOT-NAD-2540", assignee:"ken", stage:"packed",
        createdAt:"2026-11-30T16:40:00-05:00", stageAt:"2026-12-01T12:40:00-05:00",
        checks:{payment:true, reserved:true, picked:true, packed:true, label:false, tracking:false},
        photo:true,
        history:[
          {stage:"new", at:"2026-11-30T16:40:00-05:00", by:"Alex"},
          {stage:"reserved", at:"2026-11-30T17:05:00-05:00", by:"Ken"},
          {stage:"picking", at:"2026-12-01T11:50:00-05:00", by:"Ken"},
          {stage:"packed", at:"2026-12-01T12:40:00-05:00", by:"Ken"}
        ]
      })
    ];
  }

  function seedThreads(){
    return {
      w1:[
        {who:"sales", by:"Sam", text:"Payment is confirmed on APX-1049. Can you check stock on TB-500, 5 mg, 2 vials?", at:"2026-12-01T08:54:00-05:00"}
      ],
      w2:[
        {who:"sales", by:"Alex", text:"APX-1044 is paid. Please check Selank, 10 mg, 3 vials and fulfill.", at:"2026-11-30T09:24:00-05:00"},
        {who:"warehouse", by:"Riley", text:"In stock. We can reserve and pick this order.", at:"2026-11-30T11:00:00-05:00"},
        {who:"warehouse", by:"Riley", text:"Packed and labeled. Tracking is linked to the customer.", at:"2026-12-01T09:05:00-05:00"}
      ],
      w3:[
        {who:"sales", by:"Priya", text:"APX-1038 is paid. Please reserve BPC-157, 10 mg, 5 vials.", at:"2026-11-27T09:16:00-05:00"},
        {who:"warehouse", by:"Morgan", text:"In stock. Reserved and ready to pick.", at:"2026-11-27T10:00:00-05:00"}
      ],
      w4:[
        {who:"sales", by:"Alex", text:"Please check stock on MOTS-c, 10 mg, 2 vials for APX-1050.", at:"2026-12-01T09:33:00-05:00"},
        {who:"warehouse", by:"Ken", text:"In stock. We can reserve and pick this order.", at:"2026-12-01T09:48:00-05:00"}
      ],
      w5:[
        {who:"sales", by:"Priya", text:"APX-1051 is paid. Glutathione, 600 mg, 2 vials. Can you check stock?", at:"2026-12-01T10:09:00-05:00"},
        {who:"warehouse", by:"Riley", text:"In stock. Reserved. Starting the pick now.", at:"2026-12-01T10:20:00-05:00"}
      ],
      w6:[
        {who:"sales", by:"Alex", text:"Please check NAD+, 500 mg, 1 vial for APX-1047.", at:"2026-11-30T17:14:00-05:00"},
        {who:"warehouse", by:"Ken", text:"In stock. Packed and waiting on the label.", at:"2026-12-01T12:15:00-05:00"}
      ],
      w7:[
        {who:"sales", by:"Sam", text:"Payment is in on APX-1046. Can you check Tirzepatide, 20 mg, 2 kits?", at:"2026-12-01T11:13:00-05:00"},
        {who:"warehouse", by:"Riley", text:"This item is on backorder / out of stock.", at:"2026-12-01T11:18:00-05:00"}
      ],
      w8:[
        {who:"sales", by:"Priya", text:"APX-1043 is paid. Please fulfill GHK-Cu, 50 mg, 1 vial.", at:"2026-11-30T10:34:00-05:00"},
        {who:"warehouse", by:"Ken", text:"In stock. Reserved.", at:"2026-11-30T11:10:00-05:00"},
        {who:"warehouse", by:"Ken", text:"One vial was damaged in handling. Moving this to a problem hold.", at:"2026-12-01T08:20:00-05:00"}
      ]
    };
  }

  function isDemoNow(){
    if(chats() && chats().isDemo && chats().isDemo()) return true;
    return demo;
  }
  function persist(){
    if(isDemoNow()) return;
    try{
      localStorage.setItem(STORE, JSON.stringify({orders:orders, inventory:inventory, threads:threads}));
    }catch(e){}
  }
  function load(){
    orders = seedOrders();
    inventory = seedInventory();
    threads = seedThreads();
    if(isDemoNow()) return;
    try{
      var raw = localStorage.getItem(STORE);
      if(!raw) return;
      var saved = JSON.parse(raw);
      if(!saved) return;
      if(saved.orders && saved.orders.length){
        var bySaved = {};
        saved.orders.forEach(function(o){ bySaved[o.id] = o; });
        orders.forEach(function(o){
          var s = bySaved[o.id];
          if(!s) return;
          ["stage","stageAt","assignee","lot","tracking","carrier"].forEach(function(k){
            if(typeof s[k] === "string") o[k] = s[k];
          });
          if(s.checks) o.checks = s.checks;
          if(typeof s.photo === "boolean") o.photo = s.photo;
          if(typeof s.trackLinked === "boolean") o.trackLinked = s.trackLinked;
          if(s.history && s.history.length) o.history = s.history;
        });
        saved.orders.forEach(function(s){
          if(!byId(s.id)) orders.push(s);
        });
      }
      if(saved.inventory && saved.inventory.length){
        var invBy = {};
        saved.inventory.forEach(function(i){ invBy[i.id] = i; });
        inventory.forEach(function(i){
          if(invBy[i.id] && typeof invBy[i.id].onHand === "number") i.onHand = invBy[i.id].onHand;
        });
      }
      if(saved.threads){
        Object.keys(saved.threads).forEach(function(id){
          if(saved.threads[id] && saved.threads[id].length) threads[id] = saved.threads[id];
        });
      }
    }catch(e){}
  }

  function syncChat(order, extra){
    if(!chats() || !chats().setWarehouse) return;
    extra = extra || {};
    var info = {whId:order.id, whStage:order.stage};
    if(order.tracking) info.tracking = order.tracking;
    if(order.carrier) info.carrier = order.carrier;
    if(order.stage === "shipped") info.salesStage = "shipped";
    if(order.stage === "delivered") info.salesStage = "closed";
    if(extra.salesStage) info.salesStage = extra.salesStage;
    chats().setWarehouse(order.chatId, info);
  }

  function nextId(){
    var n = 0;
    orders.forEach(function(o){
      var m = String(o.id).match(/^w(\d+)$/);
      if(m) n = Math.max(n, Number(m[1]));
    });
    return "w" + (n + 1);
  }

  function createFromChat(chatId, opener){
    var existing = byChat(chatId);
    if(existing) return existing;
    var api = chats();
    var chat = api && api.get ? api.get(chatId) : null;
    if(!chat) return null;
    var order = makeOrder({
      id: nextId(),
      chatId: chat.id,
      order: chat.order,
      firstName: chat.firstName,
      channel: (api.channelOf ? api.channelOf(chat) : chat.channel) || "website",
      code: chat.code,
      distributor: chat.distributor,
      product: chat.product,
      assignee: "riley",
      stage: "new",
      createdAt: isoNow(),
      stageAt: isoNow(),
      by: "Alex",
      checks:{payment:true, reserved:false, picked:false, packed:false, label:false, tracking:false}
    });
    orders.unshift(order);
    threadFor(order.id).push({
      who:"sales",
      by:"Alex",
      text:"Payment is confirmed on "+order.order+". Please check stock on "+order.product+".",
      at:isoNow()
    });
    persist();
    syncChat(order);
    return order;
  }

  function moveStage(order, stage, by){
    if(!order || !stage || order.stage===stage) return;
    order.stage = stage;
    order.stageAt = isoNow();
    order.history.push({stage:stage, at:order.stageAt, by:by || (replyAs==="warehouse" ? "Riley" : "Alex")});
    if(stage==="reserved") order.checks.reserved = true;
    if(stage==="picking" || stage==="packed") order.checks.reserved = true;
    if(stage==="packed") order.checks.picked = true;
    if(stage==="label"){ order.checks.packed = true; order.checks.label = true; }
    if(stage==="shipped" || stage==="delivered"){
      order.checks.label = true;
      if(order.tracking) order.checks.tracking = true;
    }
    persist();
    syncChat(order);
    render();
  }

  function visible(){
    var q = (filters.q||"").trim().toLowerCase();
    return orders.filter(function(o){
      if(filters.assignee && o.assignee !== filters.assignee) return false;
      if(!q) return true;
      var blob = [o.order, o.firstName, o.code, o.product, o.lot, o.tracking, stageLabel(o.stage)].join(" ").toLowerCase();
      return blob.indexOf(q) !== -1;
    });
  }

  function flagChip(o){
    if(!isException(o.stage)) return "";
    return '<span class="wh-flag is-'+o.stage+'">'+esc(stageLabel(o.stage))+'</span>';
  }

  function cardHtml(o){
    var open = selectedId===o.id ? " is-open" : "";
    var lot = o.lot ? '<a href="#" class="wh-lot" data-lab="'+esc(o.lot)+'">'+esc(o.lot)+'</a>' : '<span class="muted">No lot yet</span>';
    var chat = chats() && chats().get ? chats().get(o.chatId) : null;
    var tags = (chat && chats().tagChips) ? chats().tagChips(chat.tags) : "";
    return '<button type="button" class="wh-card'+open+'" draggable="true" data-id="'+esc(o.id)+'">'+
      '<div class="wh-card-top"><strong>'+esc(o.order)+'</strong><span class="when">'+esc(relTime(o.stageAt))+'</span></div>'+
      '<div class="who">'+esc(o.firstName)+'</div>'+
      '<div class="tags">'+channelChip(o.channel)+'<span class="code">'+esc(o.code)+'</span>'+tags+'</div>'+
      '<div class="prod">'+esc(o.items && o.items.length ? o.items.map(function(l){ return (l.product||o.item||"")+(l.strength?", "+l.strength:"")+", "+l.qty+" × "+(l.pack||o.unit||""); }).join("; ") : (o.item+' · '+String(o.qty)+' '+o.unit))+'</div>'+
      '<div class="lot">'+lot+'</div>'+
      '<div class="meta">'+esc(teamName(o.assignee))+' · '+esc(relTime(o.stageAt))+' in stage</div>'+
      flagChip(o)+
      '</button>';
  }

  function laneHtml(st, list){
    var items = list.filter(function(o){ return o.stage===st.id; });
    var cards = items.map(cardHtml).join("") || '<p class="wh-empty">No orders in this stage.</p>';
    return '<section class="wh-col'+(isException(st.id)?" is-ex":"")+'" data-stage="'+st.id+'">'+
      '<header class="wh-col-head"><h2>'+esc(st.label)+'</h2><span class="n">'+items.length+'</span></header>'+
      '<div class="wh-col-body" data-drop="'+st.id+'">'+cards+'</div>'+
      '</section>';
  }

  function renderInv(){
    var root = document.getElementById("wh-inv");
    if(!root) return;
    root.innerHTML = '<div class="wh-inv-head"><h2>Inventory on hand</h2><span class="ex">Example data</span></div>'+
      '<div class="wh-inv-row">'+inventory.map(function(i){
        var low = i.onHand <= LOW;
        return '<div class="wh-inv-item'+(low?" is-low":"")+'">'+
          '<div class="name">'+esc(i.name)+'</div>'+
          '<div class="qty">'+i.onHand+' <span>on hand</span></div>'+
          (low ? '<span class="wh-low">Low stock</span>' : '')+
          '<button type="button" class="btn ghost sm" data-restock="'+esc(i.id)+'">Restock</button>'+
          '</div>';
      }).join("")+'</div>';
  }

  function checkRow(key, label, on, extra){
    return '<label class="wh-check"><input type="checkbox" data-check="'+key+'"'+(on?" checked":"")+'> <span>'+label+"</span></label>"+(extra||"");
  }

  function detailHtml(o){
    var assign = '<option value="">Unassigned</option>' + TEAM.map(function(t){
      return '<option value="'+t.id+'"'+(o.assignee===t.id?" selected":"")+'>'+esc(t.name)+'</option>';
    }).join("");
    var stageOpts = ALL_STAGES.map(function(s){
      return '<option value="'+s.id+'"'+(s.id===o.stage?" selected":"")+'>'+esc(s.label)+'</option>';
    }).join("");
    var carrierOpts = ['<option value="">Select a carrier</option>'].concat(CARRIERS.map(function(c){
      return '<option value="'+c+'"'+(o.carrier===c?" selected":"")+'>'+c+'</option>';
    })).join("");
    var lotLink = o.lot ? '<a href="#" data-lab="'+esc(o.lot)+'">View placeholder lab report</a>' : '<span class="muted">Add a lot number to open the placeholder report.</span>';
    var hist = o.history.map(function(h){
      return '<li><strong>'+esc(stageLabel(h.stage))+'</strong><br>'+esc(clock(h.at))+' · '+esc(h.by)+'</li>';
    }).join("");
    var toast = toastText ? '<p class="toast" id="wh-toast">'+esc(toastText)+'</p>' : '<p class="toast" id="wh-toast" hidden></p>';
    return '<div class="wh-side-head">'+
        '<button type="button" class="chat-iconbtn chat-back" data-wh-back aria-label="Back to board">←</button>'+
        '<div class="id"><h2>'+esc(o.order)+'</h2><p>'+channelChip(o.channel)+'<span>'+esc(o.firstName)+' · '+esc(o.code)+'</span></p></div>'+
        '<button type="button" class="chat-iconbtn" data-wh-close title="Close">×</button>'+
      '</div>'+
      '<div class="wh-tabs" role="tablist">'+
        '<button type="button" class="is-on" data-side="detail" role="tab" aria-selected="true">Order</button>'+
        '<button type="button" data-side="chat" role="tab" aria-selected="false">Team chat</button>'+
      '</div>'+
      '<div class="wh-side-body">'+
        '<p class="wh-product">'+esc(o.item)+' · '+esc(String(o.qty))+' '+esc(o.unit)+'</p>'+
        '<p class="muted">'+esc(stageLabel(o.stage))+' · '+esc(relTime(o.stageAt))+' in stage · '+esc(teamName(o.assignee))+'</p>'+
        '<div class="wh-two">'+
          '<div class="field"><label for="wh-stage">Stage</label><select id="wh-stage" data-wh-stage>'+stageOpts+'</select></div>'+
          '<div class="field"><label for="wh-assign">Assignee</label><select id="wh-assign" data-wh-assign>'+assign+'</select></div>'+
        '</div>'+
        '<h3>Tracking</h3>'+
        '<div class="field"><label for="wh-track">Tracking number</label><input id="wh-track" data-wh-track type="text" value="'+esc(o.tracking)+'" placeholder="Enter tracking number"></div>'+
        '<div class="field"><label for="wh-carrier">Carrier</label><select id="wh-carrier" data-wh-carrier>'+carrierOpts+'</select></div>'+
        '<button type="button" class="btn sm" data-wh-save-track>Save tracking and link to customer</button>'+
        toast+
        '<p class="chat-hint">Preview only. The tracking message is added to the customer chat on this device. Nothing is sent.</p>'+
        '<h3>Fulfillment checklist</h3>'+
        checkRow("payment", "Payment confirmed", o.checks.payment)+
        checkRow("reserved", "Stock reserved", o.checks.reserved)+
        checkRow("picked", "Picked, with lot number", o.checks.picked)+
        '<div class="field"><label for="wh-lot">Lot number</label><input id="wh-lot" data-wh-lot type="text" value="'+esc(o.lot)+'" placeholder="LOT-XXXX"></div>'+
        '<p class="wh-lab-link">'+lotLink+'</p>'+
        checkRow("packed", "Pack check", o.checks.packed)+
        '<div class="wh-photo'+(o.photo?" is-on":"")+'">'+
          '<span>'+(o.photo?"Pack photo attached (preview placeholder).":"Pack photo (optional). Preview placeholder only.")+'</span>'+
          '<button type="button" class="btn ghost sm" data-wh-photo>'+(o.photo?"Photo added":"Add photo")+'</button>'+
        '</div>'+
        checkRow("label", "Label created", o.checks.label)+
        checkRow("tracking", "Tracking added", o.checks.tracking)+
        '<div class="row-actions" style="margin-top:12px">'+
          '<button type="button" class="btn ghost sm" data-side="chat">Open team chat</button>'+
          '<button type="button" class="btn ghost sm" data-wh-customer>View customer chat</button>'+
        '</div>'+
        '<h3>Stage history</h3><ul class="wh-hist">'+hist+'</ul>'+
      '</div>';
  }

  function chatHtml(o){
    var msgs = threadFor(o.id);
    var body = msgs.map(function(m){
      var cls = "wh-msg" + (m.who==="warehouse" ? " ware" : " sales");
      var role = m.who==="warehouse" ? "Warehouse" : "Sales";
      return '<div class="'+cls+'"><div class="by">'+esc(role)+' · '+esc(m.by)+' · '+esc(clock(m.at))+'</div>'+esc(m.text)+'</div>';
    }).join("") || '<p class="wh-empty">No internal messages yet.</p>';
    var asLabel = replyAs==="warehouse" ? "Riley (warehouse)" : "Alex (sales)";
    return '<div class="wh-side-head">'+
        '<button type="button" class="chat-iconbtn chat-back" data-wh-back aria-label="Back to board">←</button>'+
        '<div class="id"><h2>Team chat</h2><p><span class="wh-internal-chip">Internal</span><span>'+esc(o.order)+' · '+esc(o.firstName)+'</span></p></div>'+
        '<button type="button" class="chat-iconbtn" data-wh-close title="Close">×</button>'+
      '</div>'+
      '<div class="wh-tabs" role="tablist">'+
        '<button type="button" data-side="detail" role="tab" aria-selected="false">Order</button>'+
        '<button type="button" class="is-on" data-side="chat" role="tab" aria-selected="true">Team chat</button>'+
      '</div>'+
      '<div class="wh-chat-body">'+
        '<p class="wh-internal-banner">Internal team chat for this order. This is not a customer conversation, and nothing is sent to the customer from here.</p>'+
        '<div class="wh-thread" data-wh-thread>'+body+'</div>'+
      '</div>'+
      '<div class="wh-compose">'+
        '<div class="chat-quick">'+
          '<button type="button" data-wh-quick="in">In stock</button>'+
          '<button type="button" data-wh-quick="low">Low</button>'+
          '<button type="button" data-wh-quick="back">Backorder</button>'+
        '</div>'+
        '<form class="chat-form" data-wh-reply="'+esc(o.id)+'">'+
          '<textarea rows="1" placeholder="Write an internal reply"></textarea>'+
          '<button class="btn sm" type="submit">Send</button>'+
        '</form>'+
        '<p class="chat-hint">Replying as '+esc(asLabel)+'. Preview only. Nothing is sent.</p>'+
      '</div>';
  }

  function renderBoard(){
    var list = visible();
    var board = document.getElementById("wh-board");
    var except = document.getElementById("wh-except");
    if(board) board.innerHTML = STAGES.map(function(st){ return laneHtml(st, list); }).join("");
    if(except) except.innerHTML = EXCEPTIONS.map(function(st){ return laneHtml(st, list); }).join("");
  }

  function renderSide(){
    var side = document.getElementById("wh-side");
    var main = document.getElementById("wh-main");
    var o = byId(selectedId);
    var open = !!(o && mobileSide);
    if(main) main.classList.toggle("is-side", !!(o && (sideMode==="detail" || sideMode==="chat")));
    if(side){
      if(!o){
        side.className = "wh-side hidden";
        side.innerHTML = "";
      } else {
        side.className = "wh-side is-"+sideMode;
        side.innerHTML = sideMode==="chat" ? chatHtml(o) : detailHtml(o);
        var thread = side.querySelector("[data-wh-thread]");
        if(thread) thread.scrollTop = thread.scrollHeight;
      }
    }
    document.body.classList.toggle("wh-side-open", open);
    var lab = document.getElementById("wh-lab");
    if(lab){
      if(labLot){
        lab.classList.remove("hidden");
        lab.innerHTML = '<div class="wh-lab-card">'+
          '<h2>Lab report (placeholder)</h2>'+
          '<p>Lot <strong>'+esc(labLot)+'</strong></p>'+
          '<p>This is a placeholder lab report for this lot. Example data only. It does not make any product claims. Preview only.</p>'+
          '<p><span class="ex">Example data</span></p>'+
          '<button type="button" class="btn sm" data-lab-close>Close</button>'+
          '</div>';
      } else {
        lab.classList.add("hidden");
        lab.innerHTML = "";
      }
    }
  }

  function renderToolbar(){
    var search = document.getElementById("wh-search");
    var assign = document.getElementById("wh-assignee");
    if(search && search.value !== filters.q) search.value = filters.q;
    if(assign && assign.options.length <= 1){
      assign.innerHTML = '<option value="">All assignees</option>' + TEAM.map(function(t){
        return '<option value="'+t.id+'">'+esc(t.name)+'</option>';
      }).join("");
    }
    if(assign && assign.value !== filters.assignee) assign.value = filters.assignee;
  }

  function render(){
    renderInv();
    renderToolbar();
    renderBoard();
    renderSide();
  }

  function showToast(text){
    toastText = text;
    render();
    var el = document.getElementById("wh-toast");
    if(el){ el.hidden = false; el.textContent = text; }
  }

  function saveTracking(order){
    var side = document.getElementById("wh-side");
    if(!side) return;
    var num = side.querySelector("[data-wh-track]");
    var car = side.querySelector("[data-wh-carrier]");
    var tracking = num ? num.value.trim() : "";
    var carrier = car ? car.value : "";
    if(!tracking){
      showToast("Enter a tracking number to link it to the customer.");
      return;
    }
    order.tracking = tracking;
    order.carrier = carrier;
    order.checks.tracking = true;
    order.checks.label = true;
    if(order.stage==="packed" || order.stage==="picking" || order.stage==="reserved" || order.stage==="new"){
      if(order.stage!=="label" && order.stage!=="shipped"){
        order.stage = "label";
        order.stageAt = isoNow();
        order.history.push({stage:"label", at:order.stageAt, by:"Riley"});
      }
    }
    var already = order.trackLinked && chats() && chats().get && (function(){
      var c = chats().get(order.chatId);
      return c && c.messages && c.messages.some(function(m){ return m.kind==="tracking" && m.text && m.text.indexOf(tracking)!==-1; });
    })();
    order.stage = "shipped";
    order.stageAt = isoNow();
    order.history.push({stage:"shipped", at:order.stageAt, by:"Riley"});
    order.trackLinked = true;
    persist();
    syncChat(order);
    if(!already && chats() && chats().addMessage){
      var whoLine = "Your order is on its way. Tracking number "+tracking+".";
      if(carrier) whoLine = "Your order is on its way with "+carrier+". Tracking number "+tracking+".";
      chats().addMessage(order.chatId, {who:"supplier", kind:"tracking", text:whoLine, by:"Alex"});
    }
    showToast("Tracking linked to customer");
  }

  function setCheck(order, key, on){
    order.checks[key] = on;
    if(key==="payment" && !on){ order.checks.payment = true; }
    if(key==="reserved" && on && (order.stage==="new")) moveStage(order, "reserved", "Riley");
    else if(key==="picked" && on){
      if(!order.lot){
        order.checks.picked = false;
        showToast("Add a lot number before marking this picked.");
        return;
      }
      if(order.stage==="new" || order.stage==="reserved") moveStage(order, "picking", "Riley");
      else { persist(); syncChat(order); render(); }
    } else if(key==="packed" && on){
      if(order.stage!=="packed" && order.stage!=="label" && order.stage!=="shipped" && order.stage!=="delivered"){
        moveStage(order, "packed", "Riley");
      } else { persist(); render(); }
    } else if(key==="label" && on){
      if(order.stage!=="label" && order.stage!=="shipped" && order.stage!=="delivered"){
        moveStage(order, "label", "Riley");
      } else { persist(); render(); }
    } else if(key==="tracking" && on){
      saveTracking(order);
    } else {
      persist();
      render();
    }
  }

  function postInternal(order, text, kind){
    text = (text||"").trim();
    if(!order || !text) return;
    var who = replyAs==="sales" ? "sales" : "warehouse";
    var by = who==="warehouse" ? "Riley" : "Alex";
    threadFor(order.id).push({who:who, by:by, text:text, at:isoNow()});
    if(kind==="backorder"){
      moveStage(order, "backorder", "Riley");
      if(chats() && chats().addMessage){
        chats().addMessage(order.chatId, {
          who:"internal",
          by:"Riley",
          text:"Warehouse: this item is on backorder. We will update sales when stock is back."
        });
      }
    } else if(kind==="in" && (order.stage==="new" || order.stage==="backorder")){
      moveStage(order, "reserved", "Riley");
    } else {
      persist();
      render();
    }
  }

  function openOrder(id, mode){
    var o = byId(id);
    if(!o) return;
    selectedId = id;
    sideMode = mode === "chat" ? "chat" : "detail";
    mobileSide = true;
    if(mode!=="chat") toastText = toastText || "";
    render();
  }

  function openFromChat(chatId, mode){
    var order = createFromChat(chatId) || byChat(chatId);
    if(!order) return;
    pendingOpen = {id:order.id, mode: mode === "chat" ? "chat" : "detail"};
    if(window.apexAdmin) window.apexAdmin.showView("warehouse", mode === "chat" ? "warehouse-chat" : "warehouse-order");
    else applyHash(mode === "chat" ? "warehouse-chat" : "warehouse-order");
  }

  function applyHash(hash){
    hash = (hash||"").replace(/^#/, "");
    filters.q = "";
    filters.assignee = "";
    labLot = "";
    if(pendingOpen){
      openOrder(pendingOpen.id, pendingOpen.mode);
      if(pendingOpen.mode==="detail" && pendingOpen.id==="w2") toastText = "Tracking linked to customer";
      pendingOpen = null;
      window.scrollTo(0,0);
      return;
    }
    if(hash==="warehouse-order"){
      toastText = "Tracking linked to customer";
      openOrder("w2", "detail");
    } else if(hash==="warehouse-chat"){
      toastText = "";
      openOrder("w1", "chat");
    } else {
      toastText = "";
      selectedId = null;
      sideMode = "detail";
      mobileSide = false;
      render();
    }
    window.scrollTo(0,0);
  }

  function bind(){
    var root = document.getElementById("view-warehouse");
    if(!root || root.dataset.bound) return;
    root.dataset.bound = "1";

    var search = document.getElementById("wh-search");
    if(search) search.addEventListener("input", function(){ filters.q = search.value; render(); });
    var assign = document.getElementById("wh-assignee");
    if(assign) assign.addEventListener("change", function(){ filters.assignee = assign.value; render(); });

    root.addEventListener("click", function(e){
      var restock = e.target.closest("[data-restock]");
      if(restock){
        if(window.apexTeam && !window.apexTeam.can("warehouse.fulfill")) return;
        var id = restock.getAttribute("data-restock");
        var item = null;
        inventory.forEach(function(i){ if(i.id===id) item = i; });
        if(item){
          item.onHand += 20;
          persist();
          render();
          restock = document.querySelector('[data-restock="'+id+'"]');
        }
        var note = document.getElementById("wh-restock-note");
        if(!note){
          note = document.createElement("p");
          note.id = "wh-restock-note";
          note.className = "toast";
          var inv = document.getElementById("wh-inv");
          if(inv) inv.appendChild(note);
        }
        if(note) note.textContent = "Restock requested in this preview only. Nothing was sent.";
        return;
      }
      var lab = e.target.closest("[data-lab]");
      if(lab){
        e.preventDefault();
        labLot = lab.getAttribute("data-lab") || lab.textContent;
        render();
        return;
      }
      var labClose = e.target.closest("[data-lab-close]");
      if(labClose){ labLot = ""; render(); return; }
      var card = e.target.closest(".wh-card");
      if(card && !e.target.closest("[data-lab]")){
        openOrder(card.getAttribute("data-id"), "detail");
        return;
      }
    });

    function bindBoard(el){
      if(!el) return;
      el.addEventListener("dragstart", function(e){
        var card = e.target.closest(".wh-card");
        if(!card) return;
        card.classList.add("is-dragging");
        e.dataTransfer.setData("text/plain", card.getAttribute("data-id"));
        e.dataTransfer.effectAllowed = "move";
      });
      el.addEventListener("dragend", function(e){
        var card = e.target.closest(".wh-card");
        if(card) card.classList.remove("is-dragging");
        root.querySelectorAll(".wh-col.is-over").forEach(function(col){ col.classList.remove("is-over"); });
      });
      el.addEventListener("dragover", function(e){
        var col = e.target.closest(".wh-col");
        if(!col) return;
        e.preventDefault();
        root.querySelectorAll(".wh-col.is-over").forEach(function(c){ if(c!==col) c.classList.remove("is-over"); });
        col.classList.add("is-over");
        e.dataTransfer.dropEffect = "move";
      });
      el.addEventListener("drop", function(e){
        var col = e.target.closest(".wh-col");
        if(!col) return;
        e.preventDefault();
        if(window.apexTeam && !window.apexTeam.can("warehouse.fulfill")) return;
        var order = byId(e.dataTransfer.getData("text/plain"));
        var st = col.getAttribute("data-stage");
        col.classList.remove("is-over");
        if(order && st) moveStage(order, st, "Riley");
      });
    }
    bindBoard(document.getElementById("wh-board"));
    bindBoard(document.getElementById("wh-except"));

    var side = document.getElementById("wh-side");
    if(side){
      side.addEventListener("click", function(e){
        var back = e.target.closest("[data-wh-back], [data-wh-close]");
        if(back){
          selectedId = null;
          mobileSide = false;
          toastText = "";
          render();
          return;
        }
        var tab = e.target.closest("[data-side]");
        if(tab){
          sideMode = tab.getAttribute("data-side")==="chat" ? "chat" : "detail";
          mobileSide = true;
          render();
          return;
        }
        var lab2 = e.target.closest("[data-lab]");
        if(lab2){
          e.preventDefault();
          var lotInput = side.querySelector("[data-wh-lot]");
          labLot = lab2.getAttribute("data-lab") || (lotInput && lotInput.value) || "";
          render();
          return;
        }
        var photo = e.target.closest("[data-wh-photo]");
        if(photo){
          var o = byId(selectedId);
          if(!o) return;
          o.photo = true;
          persist();
          showToast("Photo attached in this preview only. No file was uploaded.");
          return;
        }
        var save = e.target.closest("[data-wh-save-track]");
        if(save){
          var o2 = byId(selectedId);
          if(o2) saveTracking(o2);
          return;
        }
        var cust = e.target.closest("[data-wh-customer]");
        if(cust){
          var o3 = byId(selectedId);
          if(o3 && chats() && chats().openChat) chats().openChat(o3.chatId);
          return;
        }
        var quick = e.target.closest("[data-wh-quick]");
        if(quick){
          var o4 = byId(selectedId);
          var kind = quick.getAttribute("data-wh-quick");
          var map = {
            in: "In stock. We can reserve and pick this order.",
            low: "Stock is low. We can fill this order, then a restock is needed.",
            back: "This item is on backorder / out of stock."
          };
          replyAs = "warehouse";
          postInternal(o4, map[kind], kind);
          return;
        }
      });
      side.addEventListener("change", function(e){
        var o = byId(selectedId);
        if(!o) return;
        if(e.target.getAttribute("data-wh-stage")){
          moveStage(o, e.target.value, "Riley");
          return;
        }
        if(e.target.getAttribute("data-wh-assign")){
          o.assignee = e.target.value;
          persist();
          render();
          return;
        }
        if(e.target.getAttribute("data-check")){
          setCheck(o, e.target.getAttribute("data-check"), e.target.checked);
          return;
        }
        if(e.target.getAttribute("data-wh-lot")){
          o.lot = e.target.value.trim();
          persist();
          return;
        }
      });
      side.addEventListener("input", function(e){
        var o = byId(selectedId);
        if(!o) return;
        if(e.target.getAttribute("data-wh-lot")) o.lot = e.target.value;
        if(e.target.getAttribute("data-wh-track")) o.tracking = e.target.value;
      });
      side.addEventListener("submit", function(e){
        var form = e.target.closest("[data-wh-reply]");
        if(!form) return;
        e.preventDefault();
        var area = form.querySelector("textarea");
        postInternal(byId(form.getAttribute("data-wh-reply")), area && area.value);
      });
      side.addEventListener("keydown", function(e){
        if(e.key!=="Enter" || e.shiftKey) return;
        var area = e.target.closest("[data-wh-reply] textarea");
        if(!area) return;
        e.preventDefault();
        var form = area.closest("[data-wh-reply]");
        postInternal(byId(form.getAttribute("data-wh-reply")), area.value);
      });
    }
  }

  function init(){
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    var demoParam = params.get("demo");
    if(demoParam==="warehouse" || demoParam==="wh-board" || demoParam==="wh-list") hash = "warehouse";
    if(demoParam==="wh-order") hash = "warehouse-order";
    if(demoParam==="wh-chat") hash = "warehouse-chat";
    if(demoParam==="track") hash = "chats-track";
    demo = /^(warehouse|warehouse-chat|warehouse-order|warehouse-list|chats-track)$/.test(hash) || !!demoParam || params.get("freeze")==="1" || (chats() && chats().isDemo && chats().isDemo());
    load();
    bind();
    if(document.body.classList.contains("is-warehouse")) applyHash(hash || "warehouse");
  }

  function getStock(ref){
    if(!ref) return null;
    var key = String(ref.id || ref || "").toLowerCase();
    var name = String(ref.name || ref || "").toLowerCase();
    for(var i=0;i<inventory.length;i++){
      var it = inventory[i];
      if(it.id===ref || it.id===ref.id) return it;
      if(it.id.toLowerCase()===key) return it;
      if(it.name.toLowerCase()===name) return it;
    }
    return null;
  }
  function ensureInventory(items){
    (items||[]).forEach(function(it){
      if(!it || !it.id) return;
      if(getStock(it.id)) return;
      inventory.push({id:it.id, name:it.name || (it.product+", "+it.strength), onHand: typeof it.onHand==="number" ? it.onHand : 16});
    });
  }
  function setOnHand(id, n){
    var it = getStock(id);
    if(!it) return;
    it.onHand = Math.max(0, Number(n)||0);
    persist();
    if(document.body.classList.contains("is-warehouse")) render();
  }
  function reserveLines(lines){
    (lines||[]).forEach(function(line){
      var it = getStock(line.id) || getStock({name: line.name || (line.product+", "+line.strength)});
      if(!it) return;
      it.onHand = Math.max(0, it.onHand - (Number(line.qty)||0));
    });
    persist();
    if(document.body.classList.contains("is-warehouse")) render();
  }
  function createFromQuote(quote, chat){
    if(!quote) return null;
    var chatId = (chat && chat.id) || quote.chatId;
    var existing = chatId ? byChat(chatId) : null;
    if(existing) return existing;
    var chatObj = chats() && chats().get ? chats().get(chatId) : chat;
    var lines = quote.lines || [];
    var first = lines[0] || {};
    var product = lines.map(function(l){
      return (l.product||l.name||"") + (l.strength?", "+l.strength:"") + ", "+l.qty+" × "+(l.pack||"kit");
    }).join("; ") || (chatObj && chatObj.product) || "Quote items";
    var qty = lines.length===1 ? (Number(first.qty)||1) : lines.reduce(function(n,l){ return n+(Number(l.qty)||0); },0);
    var order = makeOrder({
      id: nextId(),
      chatId: chatId,
      order: quote.order || (chatObj && chatObj.order) || ("APX-"+String(1000+orders.length)),
      firstName: (chatObj && chatObj.firstName) || quote.customer || "Customer",
      channel: (chatObj && chats() && chats().channelOf ? chats().channelOf(chatObj) : (chatObj && chatObj.channel)) || "website",
      code: quote.code || (chatObj && chatObj.code) || "",
      distributor: quote.distributor || (chatObj && chatObj.distributor) || "",
      product: product,
      assignee: "riley",
      stage: "reserved",
      createdAt: isoNow(),
      stageAt: isoNow(),
      by: "Alex",
      lot: first.lot || "",
      checks:{payment:true, reserved:true, picked:false, packed:false, label:false, tracking:false}
    });
    order.items = lines.map(function(l){
      return {id:l.id, product:l.product, strength:l.strength, qty:l.qty, pack:l.pack, sku:l.sku, lot:l.lot||""};
    });
    if(lines.length===1 && first.qty){ order.qty = Number(first.qty)||order.qty; order.item = (first.product||"") + (first.strength?", "+first.strength:""); order.unit = first.pack || order.unit; }
    orders.unshift(order);
    threadFor(order.id).push({
      who:"sales",
      by:"Alex",
      text:"Quote "+(quote.id||"")+" was accepted and paid. Please reserve stock and fulfill "+order.order+".",
      at:isoNow()
    });
    reserveLines(lines);
    persist();
    syncChat(order);
    render();
    return order;
  }

  window.apexWarehouse = {
    createFromChat: function(chatId){ return createFromChat(chatId); },
    createFromQuote: createFromQuote,
    openFromChat: openFromChat,
    openOrder: openOrder,
    applyHash: applyHash,
    getInventory: function(){ return inventory; },
    getStock: getStock,
    ensureInventory: ensureInventory,
    setOnHand: setOnHand,
    reserveLines: reserveLines,
    lowMark: function(){ return LOW; }
  };

  document.addEventListener("apex-view", function(e){
    if(!e.detail || e.detail.view!=="warehouse"){
      document.body.classList.remove("wh-side-open");
      return;
    }
    if(!orders.length) load();
    bind();
    applyHash(e.detail.hash || "warehouse");
  });

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
