/* Preview mockup only. Example data. Nothing is sent. localStorage may save stage, notes and replies on this device unless a demo link is open. */
(function(){
  "use strict";

  var STAGES = [
    {id:"new", label:"New request"},
    {id:"quoting", label:"Quoting"},
    {id:"link", label:"Payment link sent"},
    {id:"paid", label:"Paid"},
    {id:"shipped", label:"Shipped"},
    {id:"closed", label:"Closed"}
  ];
  var STAGE_IDS = STAGES.map(function(s){ return s.id; });
  var TEAM = [
    {id:"alex", name:"Alex", initials:"AX", you:true},
    {id:"priya", name:"Priya", initials:"PR"},
    {id:"sam", name:"Sam", initials:"SM"}
  ];
  var ME = "alex";
  var STORE = "apexAdminChats";
  var TINT_STORE = "apexChatTint";
  var AVATAR_PALETTES = [
    ["#101112","#ffffff"],
    ["#d7f3fa","#0a5a70"],
    ["#efe7d8","#5a4520"],
    ["#e4eee8","#21543a"],
    ["#ece8f3","#43365c"],
    ["#f3e8e4","#6a3a30"]
  ];
  var QUICK = [
    {id:"supplier", label:"Request supplier quote", text:"Thanks for your request. I'll check with our vetted supplier and send your quote back here."},
    {id:"approved", label:"Send approved quote", text:"Your approved quote is ready in this chat. Reply here if you have any questions before you go ahead."},
    {id:"tracking", label:"Share tracking", text:"Your order is on its way from the supplier. I'll share the tracking number here as soon as the supplier posts it."},
    {id:"lab", label:"Send lab report", text:"If a lab report is on file for this lot from the supplier, I can share it here."}
  ];
  var DESK_STEPS = [
    {id:"new", label:"New"},
    {id:"waiting", label:"Waiting on supplier"},
    {id:"approved", label:"Quote approved"},
    {id:"link", label:"Link sent"},
    {id:"paid", label:"Paid"},
    {id:"shipped", label:"Shipped"}
  ];
  var DESK_IDS = DESK_STEPS.map(function(s){ return s.id; });

  function team(id){
    for(var i=0;i<TEAM.length;i++) if(TEAM[i].id===id) return TEAM[i];
    return null;
  }
  function stageLabel(id){
    for(var i=0;i<STAGES.length;i++) if(STAGES[i].id===id) return STAGES[i].label;
    return id;
  }
  var WH_STAGE_LABELS = {
    new:"New (paid)",
    reserved:"Stock checked/reserved",
    picking:"Picking",
    packed:"Packed",
    label:"Label created",
    shipped:"Shipped",
    delivered:"Delivered",
    backorder:"Backorder/out of stock",
    problem:"Problem (lost/damaged)",
    "return":"Return/reship"
  };
  function displayStage(c){
    if(c && c.whStage && WH_STAGE_LABELS[c.whStage]) return WH_STAGE_LABELS[c.whStage];
    return stageLabel(c && c.stage);
  }
  function isPaidEnough(c){
    if(!c) return false;
    if(c.whId) return true;
    return c.stage==="paid" || c.stage==="shipped" || c.stage==="closed";
  }
  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }

  function channelOf(c){
    return (c && c.channel === "whatsapp") ? "whatsapp" : "website";
  }
  function channelLabel(ch){
    return ch === "whatsapp" ? "WhatsApp" : "Website";
  }
  function channelChip(ch){
    var isWa = ch === "whatsapp";
    var icon = isWa ? '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.25" d="M3.2 3.2h9.6v7.4H7L3.2 13V3.2z"/></svg>' : '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><rect x="2.2" y="3.2" width="11.6" height="8.6" fill="none" stroke="currentColor" stroke-width="1.25"/><path fill="none" stroke="currentColor" stroke-width="1.25" d="M2.2 5.8h11.6"/></svg>';
    var cls = isWa ? "ch-chip ch-chip-wa" : "ch-chip ch-chip-web";
    return '<span class="'+cls+'">'+icon+" "+esc(channelLabel(ch))+"</span>";
  }
  function applyTint(){
    document.body.classList.toggle("wa-tint-green", waTint !== "blue");
    document.body.classList.toggle("wa-tint-blue", waTint === "blue");
    document.querySelectorAll('input[name="wa-tint"]').forEach(function(r){
      r.checked = r.value === waTint;
    });
  }
  function loadTint(){
    try{
      var v = localStorage.getItem(TINT_STORE);
      if(v === "blue" || v === "green") waTint = v;
    }catch(e){}
  }
  function saveTint(){
    if(demo) return;
    try{ localStorage.setItem(TINT_STORE, waTint); }catch(e){}
  }


  function seedChats(){
    var list = [
      {
        id:"c1", channel:"whatsapp", firstName:"Maya", email:"maya@example.com",
        code:"APX-JOHN", distributor:"John",
        product:"BPC-157, 5 mg, 5 vials", order:"APX-1062",
        stage:"new", assignee:"alex", unread:2, quoteId:"q-c1",
        quoteTotal:"$84.00", notes:"Asked about kit count. Waiting on a stock check.",
        tracking:"",
        history:[{stage:"new", at:"2026-12-01T13:58:00-05:00", by:"System"}],
        messages:[
          {who:"customer", text:"Hi, I'd like a quote for BPC-157, 5 mg, 5 vials.", at:"2026-12-01T13:58:00-05:00"},
          {who:"customer", text:"This is through John's code, APX-JOHN.", at:"2026-12-01T13:58:40-05:00"}
        ]
      },
      {
        id:"c2", channel:"website", firstName:"Luis", email:"luis@example.com",
        code:"APX-MAYA", distributor:"Maya",
        product:"GHK-Cu, 50 mg, 2 vials", order:"APX-1063",
        stage:"quoting", assignee:"alex", unread:0, quoteId:"q-c2v2",
        quoteTotal:"$94.08", notes:"Revised shipping at the customer's request.",
        tracking:"",
        history:[
          {stage:"new", at:"2026-12-01T13:42:00-05:00", by:"System"},
          {stage:"quoting", at:"2026-12-01T13:50:00-05:00", by:"Alex"}
        ],
        messages:[
          {who:"customer", text:"Can you quote GHK-Cu, 50 mg, 2 vials? I was referred by Maya.", at:"2026-12-01T13:42:00-05:00"},
          {who:"supplier", kind:"quote", quoteId:"q-c2v1", text:"Quote APX-1063 is in this chat.", at:"2026-12-01T13:50:00-05:00", by:"Alex"},
          {who:"customer", text:"Could you revise this with no shipping charge?", at:"2026-12-01T13:54:00-05:00"},
          {who:"supplier", kind:"quote", quoteId:"q-c2v2", text:"Quote APX-1063 v2 is in this chat.", at:"2026-12-01T13:56:00-05:00", by:"Alex"}
        ]
      },
      {
        id:"c3", channel:"website", firstName:"Jordan", email:"jordan@example.com",
        code:"APX-JOHN", distributor:"John",
        product:"Retatrutide, 10 mg, 10 kits", order:"APX-1058",
        stage:"quoting", assignee:"alex", unread:0, quoteId:"q-c3",
        quoteTotal:"$150.00", notes:"Stock confirmed. Quote is ready in this chat.",
        tracking:"",
        history:[
          {stage:"new", at:"2026-12-01T11:10:00-05:00", by:"System"},
          {stage:"quoting", at:"2026-12-01T11:22:00-05:00", by:"Alex"}
        ],
        messages:[
          {who:"customer", text:"I need a quote for Retatrutide, 10 mg, 10 kits.", at:"2026-12-01T11:10:00-05:00"},
          {who:"supplier", text:"Thanks, Jordan. I'll check stock and follow up in this chat.", at:"2026-12-01T11:18:00-05:00", by:"Alex"},
          {who:"customer", text:"Great. I'm using APX-JOHN.", at:"2026-12-01T11:20:00-05:00"},
          {who:"supplier", text:"Checking stock now.", at:"2026-12-01T11:22:00-05:00", by:"Alex"},
          {who:"supplier", text:"We have that size in stock. I'll send the next step in this chat.", at:"2026-12-01T12:40:00-05:00", by:"Alex"},
          {who:"customer", text:"Sounds good, I'll wait here.", at:"2026-12-01T13:00:00-05:00"},
          {who:"supplier", kind:"quote", quoteId:"q-c3", text:"Quote APX-1058 is ready in this chat.", at:"2026-12-01T13:05:00-05:00", by:"Alex"}
        ]
      },
      {
        id:"c4", channel:"whatsapp", firstName:"Nora", email:"nora@example.com",
        code:"APX-RUI", distributor:"Rui",
        product:"Tirzepatide, 20 mg, 5 kits", order:"APX-1059",
        stage:"quoting", assignee:"priya", unread:0, quoteId:"q-c4",
        quoteTotal:"$182.00", notes:"Rui referred. Quote is in this chat.",
        tracking:"",
        history:[
          {stage:"new", at:"2026-12-01T10:05:00-05:00", by:"System"},
          {stage:"quoting", at:"2026-12-01T10:20:00-05:00", by:"Priya"}
        ],
        messages:[
          {who:"customer", text:"Looking for Tirzepatide, 20 mg, 5 kits. Rui sent me.", at:"2026-12-01T10:05:00-05:00"},
          {who:"supplier", text:"Thanks, Nora. I'm putting the quote together now.", at:"2026-12-01T10:20:00-05:00", by:"Priya"},
          {who:"customer", text:"Any update on timing?", at:"2026-12-01T11:02:00-05:00"},
          {who:"supplier", kind:"quote", quoteId:"q-c4", text:"Quote APX-1059 is in this chat.", at:"2026-12-01T11:08:00-05:00", by:"Priya"}
        ]
      },
      {
        id:"c5", channel:"whatsapp", firstName:"Elena", email:"elena@example.com",
        code:"APX-JOHN", distributor:"John",
        product:"Tesamorelin, 10 mg, 2 vials", order:"APX-1056",
        stage:"link", assignee:"alex", unread:0,
        quoteTotal:"$110.00", notes:"Payment link sent. Follow up if we don't see a payment today.",
        tracking:"",
        history:[
          {stage:"new", at:"2026-11-30T16:40:00-05:00", by:"System"},
          {stage:"quoting", at:"2026-11-30T17:05:00-05:00", by:"Alex"},
          {stage:"link", at:"2026-12-01T09:50:00-05:00", by:"Alex"}
        ],
        messages:[
          {who:"customer", text:"I'd like Tesamorelin, 10 mg, 2 vials, through John.", at:"2026-11-30T16:40:00-05:00"},
          {who:"supplier", text:"Thanks, Elena. I'll check stock and send the next step here.", at:"2026-11-30T17:05:00-05:00", by:"Alex"},
          {who:"supplier", text:"Here's your payment link. You can pay from this conversation.", at:"2026-12-01T09:50:00-05:00", by:"Alex"},
          {who:"customer", text:"Got it, I'll take care of it today.", at:"2026-12-01T10:05:00-05:00"}
        ]
      },
      {
        id:"c6", channel:"website", firstName:"Asha", email:"asha@example.com",
        code:"APX-MAYA", distributor:"Maya",
        product:"Ipamorelin, 5 mg, 10 vials", order:"APX-1055",
        stage:"link", assignee:"priya", unread:0,
        quoteTotal:"$142.00", notes:"",
        tracking:"",
        history:[
          {stage:"new", at:"2026-11-30T15:12:00-05:00", by:"System"},
          {stage:"quoting", at:"2026-11-30T15:40:00-05:00", by:"Priya"},
          {stage:"link", at:"2026-12-01T08:15:00-05:00", by:"Priya"}
        ],
        messages:[
          {who:"customer", text:"Quote for Ipamorelin, 5 mg, 10 vials please. Maya's code.", at:"2026-11-30T15:12:00-05:00"},
          {who:"supplier", text:"Here's your payment link. You can pay from this conversation.", at:"2026-12-01T08:15:00-05:00", by:"Priya"},
          {who:"customer", text:"Opening it now.", at:"2026-12-01T08:22:00-05:00"}
        ]
      },
      {
        id:"c7", channel:"whatsapp", firstName:"Omar", email:"omar@example.com",
        code:"APX-MAYA", distributor:"Maya",
        product:"TB-500, 5 mg, 2 vials", order:"APX-1049",
        stage:"paid", assignee:"sam", unread:0,
        quoteTotal:"$88.00", notes:"Payment confirmed. Pack this afternoon.",
        tracking:"", whId:"w1", whStage:"new",
        history:[
          {stage:"new", at:"2026-11-30T12:00:00-05:00", by:"System"},
          {stage:"quoting", at:"2026-11-30T12:30:00-05:00", by:"Sam"},
          {stage:"link", at:"2026-11-30T13:10:00-05:00", by:"Sam"},
          {stage:"paid", at:"2026-12-01T08:50:00-05:00", by:"Sam"}
        ],
        messages:[
          {who:"customer", text:"TB-500, 5 mg, 2 vials, through Maya.", at:"2026-11-30T12:00:00-05:00"},
          {who:"supplier", text:"Here's your payment link. You can pay from this conversation.", at:"2026-11-30T13:10:00-05:00", by:"Sam"},
          {who:"customer", text:"Paid just now. Please confirm when you see it.", at:"2026-12-01T08:44:00-05:00"},
          {who:"supplier", text:"We have the payment. We'll pack this and add tracking when it ships.", at:"2026-12-01T08:50:00-05:00", by:"Sam"}
        ]
      },
      {
        id:"c8", channel:"website", firstName:"Tess", email:"tess@example.com",
        code:"APX-RUI", distributor:"Rui",
        product:"Selank, 10 mg, 3 vials", order:"APX-1044",
        stage:"shipped", assignee:"alex", unread:0,
        quoteTotal:"$76.00", notes:"Shipped this morning.",
        tracking:"9400 1000 0000 0000 0000 00",
        carrier:"USPS", whId:"w2", whStage:"shipped",
        history:[
          {stage:"new", at:"2026-11-29T14:20:00-05:00", by:"System"},
          {stage:"quoting", at:"2026-11-29T14:45:00-05:00", by:"Alex"},
          {stage:"link", at:"2026-11-29T15:10:00-05:00", by:"Alex"},
          {stage:"paid", at:"2026-11-30T09:20:00-05:00", by:"Alex"},
          {stage:"shipped", at:"2026-12-01T09:05:00-05:00", by:"Alex"}
        ],
        messages:[
          {who:"supplier", text:"Hi Tess. It's a good time to reorder Selank, 10 mg, from your last order. A quote is ready in this chat if you'd like to go ahead. For research use only. Not for human consumption.", at:"2026-11-18T10:04:00-05:00", by:"Alex"},
          {who:"supplier", kind:"quote", quoteId:"q-r-c8", text:"Quote APX-1035 is in this chat.", at:"2026-11-18T10:04:20-05:00", by:"Alex"},
          {who:"customer", text:"I'd like Selank, 10 mg, 3 vials. Rui referred me.", at:"2026-11-29T14:20:00-05:00"},
          {who:"supplier", text:"Here's your payment link. You can pay from this conversation.", at:"2026-11-29T15:10:00-05:00", by:"Alex"},
          {who:"customer", text:"Paid, thank you.", at:"2026-11-30T09:16:00-05:00"},
          {who:"supplier", kind:"tracking", text:"Your order is on its way. Tracking number 9400 1000 0000 0000 0000 00.", at:"2026-12-01T09:05:00-05:00", by:"Alex"}
        ]
      },
      {
        id:"c9", channel:"whatsapp", firstName:"Wes", email:"wes@example.com",
        code:"APX-JOHN", distributor:"John",
        product:"BPC-157, 10 mg, 5 vials", order:"APX-1038",
        stage:"closed", assignee:"priya", unread:0,
        quoteTotal:"$102.00", notes:"Delivered. Closed after the customer confirmed.",
        tracking:"9400 1000 0000 0000 0000 11",
        carrier:"USPS", whId:"w3", whStage:"delivered",
        history:[
          {stage:"new", at:"2026-11-26T11:00:00-05:00", by:"System"},
          {stage:"quoting", at:"2026-11-26T11:30:00-05:00", by:"Priya"},
          {stage:"link", at:"2026-11-26T12:00:00-05:00", by:"Priya"},
          {stage:"paid", at:"2026-11-27T09:10:00-05:00", by:"Priya"},
          {stage:"shipped", at:"2026-11-28T10:00:00-05:00", by:"Priya"},
          {stage:"closed", at:"2026-11-28T16:40:00-05:00", by:"Priya"}
        ],
        messages:[
          {who:"customer", text:"BPC-157, 10 mg, 5 vials, APX-JOHN.", at:"2026-11-26T11:00:00-05:00"},
          {who:"supplier", text:"Here's your payment link. You can pay from this conversation.", at:"2026-11-26T12:00:00-05:00", by:"Priya"},
          {who:"supplier", kind:"tracking", text:"Your order is on its way. Tracking number 9400 1000 0000 0000 0000 11.", at:"2026-11-28T10:00:00-05:00", by:"Priya"},
          {who:"customer", text:"It arrived. Thank you.", at:"2026-11-28T16:20:00-05:00"},
          {who:"supplier", text:"Glad it arrived. I'll close this conversation.", at:"2026-11-28T16:40:00-05:00", by:"Priya"}
        ]
      },
      {
        id:"c10", channel:"website", firstName:"Kai", email:"kai@example.com",
        code:"APX-JOHN", distributor:"John",
        product:"MOTS-c, 10 mg, 2 vials", order:"APX-1050",
        stage:"paid", assignee:"alex", unread:0,
        quoteTotal:"$94.00", notes:"Sent to the warehouse to reserve stock.",
        tracking:"", whId:"w4", whStage:"reserved",
        history:[
          {stage:"new", at:"2026-11-30T16:00:00-05:00", by:"System"},
          {stage:"quoting", at:"2026-11-30T16:20:00-05:00", by:"Alex"},
          {stage:"link", at:"2026-11-30T16:40:00-05:00", by:"Alex"},
          {stage:"paid", at:"2026-12-01T09:30:00-05:00", by:"Alex"}
        ],
        messages:[
          {who:"customer", text:"MOTS-c, 10 mg, 2 vials, APX-JOHN.", at:"2026-11-30T16:00:00-05:00"},
          {who:"supplier", text:"Here's your payment link. You can pay from this conversation.", at:"2026-11-30T16:40:00-05:00", by:"Alex"},
          {who:"customer", text:"Paid just now.", at:"2026-12-01T09:24:00-05:00"},
          {who:"supplier", text:"Payment is in. I'll check stock with the warehouse and follow up here.", at:"2026-12-01T09:30:00-05:00", by:"Alex"}
        ]
      },
      {
        id:"c11", channel:"whatsapp", firstName:"Pia", email:"pia@example.com",
        code:"APX-RUI", distributor:"Rui",
        product:"Glutathione, 600 mg, 2 vials", order:"APX-1051",
        stage:"paid", assignee:"priya", unread:0,
        quoteTotal:"$80.00", notes:"Warehouse is picking this order.",
        tracking:"", whId:"w5", whStage:"picking",
        history:[
          {stage:"new", at:"2026-11-30T14:10:00-05:00", by:"System"},
          {stage:"quoting", at:"2026-11-30T14:30:00-05:00", by:"Priya"},
          {stage:"link", at:"2026-11-30T14:50:00-05:00", by:"Priya"},
          {stage:"paid", at:"2026-12-01T10:05:00-05:00", by:"Priya"}
        ],
        messages:[
          {who:"customer", text:"Glutathione, 600 mg, 2 vials. Rui sent me.", at:"2026-11-30T14:10:00-05:00"},
          {who:"supplier", text:"Here's your payment link. You can pay from this conversation.", at:"2026-11-30T14:50:00-05:00", by:"Priya"},
          {who:"customer", text:"Paid, thank you.", at:"2026-12-01T10:00:00-05:00"},
          {who:"supplier", text:"We have the payment. The warehouse is picking this now.", at:"2026-12-01T10:05:00-05:00", by:"Priya"}
        ]
      },
      {
        id:"c12", channel:"website", firstName:"Drew", email:"drew@example.com",
        code:"APX-JOHN", distributor:"John",
        product:"NAD+, 500 mg, 1 vial", order:"APX-1047",
        stage:"paid", assignee:"alex", unread:0,
        quoteTotal:"$70.00", notes:"Packed. Waiting on the label.",
        tracking:"", whId:"w6", whStage:"packed",
        history:[
          {stage:"new", at:"2026-11-30T11:00:00-05:00", by:"System"},
          {stage:"quoting", at:"2026-11-30T11:20:00-05:00", by:"Alex"},
          {stage:"link", at:"2026-11-30T11:40:00-05:00", by:"Alex"},
          {stage:"paid", at:"2026-11-30T17:10:00-05:00", by:"Alex"}
        ],
        messages:[
          {who:"customer", text:"NAD+, 500 mg, 1 vial, through John.", at:"2026-11-30T11:00:00-05:00"},
          {who:"supplier", text:"Here's your payment link. You can pay from this conversation.", at:"2026-11-30T11:40:00-05:00", by:"Alex"},
          {who:"customer", text:"All paid.", at:"2026-11-30T17:06:00-05:00"},
          {who:"supplier", text:"Payment confirmed. We'll pack this next.", at:"2026-11-30T17:10:00-05:00", by:"Alex"}
        ]
      },
      {
        id:"c13", channel:"whatsapp", firstName:"Lina", email:"lina@example.com",
        code:"APX-MAYA", distributor:"Maya",
        product:"Tirzepatide, 20 mg, 2 kits", order:"APX-1046",
        stage:"paid", assignee:"sam", unread:0,
        quoteTotal:"$160.00", notes:"Warehouse flagged a backorder.",
        tracking:"", whId:"w7", whStage:"backorder",
        history:[
          {stage:"new", at:"2026-11-30T13:00:00-05:00", by:"System"},
          {stage:"quoting", at:"2026-11-30T13:20:00-05:00", by:"Sam"},
          {stage:"link", at:"2026-11-30T13:40:00-05:00", by:"Sam"},
          {stage:"paid", at:"2026-12-01T11:10:00-05:00", by:"Sam"}
        ],
        messages:[
          {who:"customer", text:"Tirzepatide, 20 mg, 2 kits, Maya's code.", at:"2026-11-30T13:00:00-05:00"},
          {who:"supplier", text:"Here's your payment link. You can pay from this conversation.", at:"2026-11-30T13:40:00-05:00", by:"Sam"},
          {who:"customer", text:"Paid. Can this ship today?", at:"2026-12-01T11:04:00-05:00"},
          {who:"supplier", text:"Payment is in. I'll check stock with the warehouse.", at:"2026-12-01T11:10:00-05:00", by:"Sam"},
          {who:"internal", text:"Warehouse: this item is on backorder. We will update sales when stock is back.", at:"2026-12-01T11:18:00-05:00", by:"Riley"}
        ]
      },
      {
        id:"c14", channel:"website", firstName:"Bo", email:"bo@example.com",
        code:"APX-JOHN", distributor:"John",
        product:"GHK-Cu, 50 mg, 1 vial", order:"APX-1043",
        stage:"paid", assignee:"priya", unread:0,
        quoteTotal:"$54.00", notes:"Warehouse reported damage. Holding the shipment.",
        tracking:"", whId:"w8", whStage:"problem",
        history:[
          {stage:"new", at:"2026-11-29T15:00:00-05:00", by:"System"},
          {stage:"quoting", at:"2026-11-29T15:20:00-05:00", by:"Priya"},
          {stage:"link", at:"2026-11-29T15:40:00-05:00", by:"Priya"},
          {stage:"paid", at:"2026-11-30T10:30:00-05:00", by:"Priya"}
        ],
        messages:[
          {who:"customer", text:"GHK-Cu, 50 mg, 1 vial, APX-JOHN.", at:"2026-11-29T15:00:00-05:00"},
          {who:"supplier", text:"Here's your payment link. You can pay from this conversation.", at:"2026-11-29T15:40:00-05:00", by:"Priya"},
          {who:"customer", text:"Paid this morning.", at:"2026-11-30T10:22:00-05:00"},
          {who:"supplier", text:"We have the payment. I'll send this to the warehouse.", at:"2026-11-30T10:30:00-05:00", by:"Priya"},
          {who:"internal", text:"Warehouse: one vial was damaged in handling. This order is on a problem hold.", at:"2026-12-01T08:20:00-05:00", by:"Ken"}
        ]
      }
    ];
    var tagMap = {
      c1:["New"], c2:["Follow up"], c3:["Repeat","VIP"], c4:["New"],
      c5:["Follow up"], c6:["Repeat"], c7:["Wholesale"], c8:["Repeat"],
      c9:["Repeat"], c10:["New"], c11:["New"], c12:["Follow up"],
      c13:["Wholesale"], c14:["Follow up"]
    };
    list.forEach(function(c){ c.tags = (tagMap[c.id]||[]).slice(); });
    return list;
  }

  var demo = false;
  var previewNow = null;
  var mode = "inbox";
  var openIds = [];
  var focusId = null;
  var detailsOn = false;
  var mobileThread = false;
  var splitMode = false;
  var listTab = "all";
  var channelFilter = "all";
  var tagFilter = "";
  var PRESET_TAGS = ["VIP","Wholesale","Follow up","New","Repeat"];
  var waTint = "green";
  var gearOpen = false;
  var ticketMobileOpen = false;
  var deskTicketClosed = false;
  var colorsOpen = false;
  var filters = {q:"", stage:"", code:"", tag:""};
  var chats = [];
  var liveTimer = 0;
  var liveStep = 0;
  var liveQueue = [
    {id:"c2", text:"Just checking in on that quote when you have a moment."},
    {id:"c4", text:"I can wait until later today if that's easier."},
    {id:"c1", text:"Happy to send any extra details you need."}
  ];

  function now(){
    return previewNow ? previewNow : Date.now();
  }
  function lastAt(chat){
    var m = chat.messages[chat.messages.length-1];
    return m ? Date.parse(m.at) : 0;
  }
  function relTime(iso){
    var t = Date.parse(iso);
    if(!t) return "";
    var d = Math.max(0, now() - t);
    var m = Math.round(d/60000);
    if(m < 1) return "Just now";
    if(m < 60) return m + "m";
    var h = Math.round(m/60);
    if(h < 24) return h + "h";
    var days = Math.round(h/24);
    if(days < 7) return days + "d";
    return new Date(t).toLocaleDateString("en-US", {month:"short", day:"numeric", timeZone:"America/New_York"});
  }
  function clock(iso){
    var t = Date.parse(iso);
    if(!t) return "";
    return new Date(t).toLocaleString("en-US", {month:"short", day:"numeric", hour:"numeric", minute:"2-digit", timeZone:"America/New_York"});
  }
  function dayLabel(iso){
    var t = Date.parse(iso);
    if(!t) return "";
    var key = new Date(t).toLocaleDateString("en-US", {timeZone:"America/New_York"});
    var today = new Date(now()).toLocaleDateString("en-US", {timeZone:"America/New_York"});
    var yest = new Date(now() - 86400000).toLocaleDateString("en-US", {timeZone:"America/New_York"});
    if(key === today) return "Today";
    if(key === yest) return "Yesterday";
    return new Date(t).toLocaleDateString("en-US", {month:"short", day:"numeric", timeZone:"America/New_York"});
  }
  function avatar(id){
    var t = team(id);
    if(!t) return '<span class="chats-av t-none" title="Unassigned">?</span>';
    var title = t.you ? t.name + " (you)" : t.name;
    return '<span class="chats-av t-'+esc(t.id)+'" title="'+esc(title)+'">'+esc(t.initials)+'</span>';
  }
  function custInitials(name){
    var p = String(name||"").trim().split(/\s+/);
    if(p.length >= 2) return (p[0].charAt(0)+p[1].charAt(0)).toUpperCase();
    return String(name||"?").replace(/[^A-Za-z]/g,"").slice(0,2).toUpperCase() || "?";
  }
  function custAvatar(name){
    var n = 0;
    var s = String(name||"");
    for(var i=0;i<s.length;i++) n += s.charCodeAt(i);
    var pal = AVATAR_PALETTES[n % AVATAR_PALETTES.length];
    return '<span class="chats-cavat" style="background:'+pal[0]+';color:'+pal[1]+'">'+esc(custInitials(s))+'</span>';
  }

  function load(){
    chats = seedChats();
    if(demo) return;
    try{
      var raw = localStorage.getItem(STORE);
      if(!raw) return;
      var saved = JSON.parse(raw);
      if(!saved || !saved.chats) return;
      var bySaved = {};
      saved.chats.forEach(function(c){ bySaved[c.id] = c; });
      chats.forEach(function(c){
        var s = bySaved[c.id];
        if(!s) return;
        if(s.stage) c.stage = s.stage;
        if(typeof s.assignee === "string") c.assignee = s.assignee;
        if(typeof s.unread === "number") c.unread = s.unread;
        if(typeof s.notes === "string") c.notes = s.notes;
        if(typeof s.deskStep === "string" && DESK_IDS.indexOf(s.deskStep)!==-1) c.deskStep = s.deskStep;
        if(typeof s.deskLog === "string") c.deskLog = s.deskLog;
        if(typeof s.tracking === "string") c.tracking = s.tracking;
        if(typeof s.carrier === "string") c.carrier = s.carrier;
        if(typeof s.whId === "string") c.whId = s.whId;
        if(typeof s.whStage === "string") c.whStage = s.whStage;
        if(s.history && s.history.length) c.history = s.history;
        if(s.messages && s.messages.length) c.messages = s.messages;
        if(s.tags && s.tags.length) c.tags = s.tags.slice();
        if(!c.channel) c.channel = "website";
        if(!c.tags) c.tags = [];
      });
    }catch(e){}
  }
  function persist(){
    if(demo) return;
    try{
      localStorage.setItem(STORE, JSON.stringify({chats:chats}));
    }catch(e){}
  }

  function deskStep(c){
    if(!c) return "new";
    if(c.stage==="shipped" || c.stage==="closed") return "shipped";
    if(c.stage==="paid") return "paid";
    if(c.stage==="link") return "link";
    if(c.deskStep && (c.deskStep==="waiting" || c.deskStep==="approved")) return c.deskStep;
    if(c.stage==="quoting") return "approved";
    return "new";
  }
  function deskLabel(id){
    for(var i=0;i<DESK_STEPS.length;i++) if(DESK_STEPS[i].id===id) return DESK_STEPS[i].label;
    return id;
  }
  function ticketId(c){
    return String((c && c.order) || "").replace(/^APX-/, "RLY-");
  }
  function markupFor(code){
    try{
      var list = (window.apexAdmin && window.apexAdmin.getDistributors) ? window.apexAdmin.getDistributors() : [];
      for(var i=0;i<list.length;i++){
        if(String(list[i].code).toUpperCase() === String(code||"").toUpperCase()){
          return (typeof list[i].markup === "number") ? list[i].markup + "%" : null;
        }
      }
    }catch(e){}
    return null;
  }
  function deskAction(c){
    var step = deskStep(c);
    if(step==="new") return {id:"supplier", label:"Send to supplier"};
    if(step==="waiting") return {id:"approve", label:"Mark quote approved"};
    if(step==="approved") return {id:"quote", label:"Send approved quote"};
    if(step==="link") return {id:"paid", label:"Mark paid"};
    if(step==="paid") return {id:"track", label:"Share tracking"};
    return null;
  }
  function internalNote(chat, text){
    chat.messages.push({who:"internal", text:text, at:isoNow(), by:"Desk"});
  }
  function runDeskAction(chat, action){
    if(!chat || !action) return;
    if(window.apexTeam && !window.apexTeam.can("chat.send")) return;
    var tid = ticketId(chat);
    if(action==="supplier"){
      chat.deskStep = "waiting";
      if(chat.stage==="new"){ chat.stage = "quoting"; pushHistory(chat, "quoting"); }
      internalNote(chat, "Ticket " + tid + " sent to the vetted supplier for a quote. Preview only, nothing was sent.");
      chat.deskLog = "Sent to supplier";
    } else if(action==="approve"){
      chat.deskStep = "approved";
      internalNote(chat, "Supplier quote for " + tid + " approved by the desk. Preview only.");
      chat.deskLog = "Quote approved";
    } else if(action==="quote"){
      chat.deskStep = "";
      moveStage(chat, "link", {message:"Your approved quote for " + (chat.product || "your request") + " is ready in this chat, with the payment link. You can pay from this conversation."});
      chat.deskLog = "Approved quote sent";
      persist();
      render();
      return;
    } else if(action==="paid"){
      moveStage(chat, "paid", {message:"Payment is confirmed. I'll pass this order to the supplier to prepare."});
      chat.deskLog = "Marked paid";
      return;
    } else if(action==="track"){
      if(!chat.tracking) chat.tracking = "9400 1000 0000 0000 0000 22";
      moveStage(chat, "shipped", {message:"Your order shipped from the supplier. Tracking number " + chat.tracking + "."});
      chat.deskLog = "Tracking shared";
      return;
    }
    persist();
    render();
  }
  function renderTicket(){
    var root = document.getElementById("ticket-panel");
    var inbox = document.getElementById("chats-inbox");
    if(!root || !inbox) return;
    var id = (focusId && openIds.indexOf(focusId)!==-1) ? focusId : openIds[openIds.length-1];
    var c = id ? byId(id) : null;
    var quoteOpen = document.body.classList.contains("quote-drawer-open");
    var show = mode==="inbox" && !!c && !quoteOpen;
    root.hidden = !show;
    inbox.classList.toggle("has-ticket", show);
    inbox.classList.toggle("ticket-mobile-open", show && ticketMobileOpen);
    if(!show){ root.innerHTML = ""; return; }
    var step = deskStep(c);
    var idx = DESK_IDS.indexOf(step);
    var act = deskAction(c);
    var mk = markupFor(c.code);
    var steps = DESK_STEPS.map(function(s, i){
      var cls = i < idx ? " is-done" : (i===idx ? " is-now" : "");
      return '<li class="ticket-step'+cls+'"><span class="dot"></span><span>'+esc(s.label)+'</span></li>';
    }).join("");
    var parts = String(c.product||"").split(",").map(function(x){ return x.trim(); });
    var prod = parts[0] || "";
    var sizeQty = parts.slice(1).join(" · ");
    root.innerHTML =
      '<div class="ticket-head"><h2>Ticket &amp; quote</h2><span class="ticket-id">'+esc(ticketId(c))+'</span>'+
        '<button type="button" class="chat-iconbtn ticket-close" data-ticket-close aria-label="Close ticket panel">×</button></div>'+
      '<dl class="ticket-facts">'+
        '<div><dt>Product</dt><dd>'+esc(prod)+'</dd></div>'+
        '<div><dt>Size and qty</dt><dd>'+esc(sizeQty || "-")+'</dd></div>'+
        '<div><dt>Distributor</dt><dd>'+esc(c.code)+(c.distributor ? ' · '+esc(c.distributor) : '')+'</dd></div>'+
        '<div><dt>Markup</dt><dd>'+(mk ? esc(mk) : "Not set")+'</dd></div>'+
      '</dl>'+
      '<h3>Supplier status</h3>'+
      '<ol class="ticket-steps">'+steps+'</ol>'+
      (c.tracking ? '<p class="ticket-track">Tracking '+esc(c.tracking)+'</p>' : '')+
      (act ? '<button type="button" class="btn ticket-primary" data-desk-action="'+act.id+'" data-desk-chat="'+esc(c.id)+'">'+esc(act.label)+'</button>'
           : '<p class="ticket-done">Shipped. Nothing more to do on this ticket.</p>')+
      (c.deskLog ? '<p class="ticket-log">Last desk action: '+esc(c.deskLog)+'</p>' : '')+
      '<p class="chat-hint">Preview only. Nothing is sent or charged.</p>'+
      '<h3>Private desk notes</h3>'+
      '<p class="note ticket-note">Only the desk sees these. Never sent to the customer.</p>'+
      '<textarea data-desk-notes="'+esc(c.id)+'" placeholder="Notes only the desk can see">'+esc(c.notes)+'</textarea>'+
      '<button type="button" class="btn ghost sm" data-desk-save="'+esc(c.id)+'">Save note</button>'+
      '<button type="button" class="ticket-more" data-details="'+esc(c.id)+'" aria-expanded="'+(detailsOn && focusId===c.id ? "true" : "false")+'">'+(detailsOn && focusId===c.id ? "Hide" : "Show")+' customer details</button>';
  }

  function byId(id){
    for(var i=0;i<chats.length;i++) if(chats[i].id===id) return chats[i];
    return null;
  }
  function lastText(chat){
    var m = chat.messages[chat.messages.length-1];
    return m ? m.text : "";
  }
  function lastMsg(chat){
    return chat.messages[chat.messages.length-1];
  }
  function waitingOnUs(chat){
    var m = lastMsg(chat);
    return !!(m && m.who === "customer");
  }
  function trailingIncoming(chat){
    var n = 0;
    for(var i=chat.messages.length-1;i>=0;i--){
      if(chat.messages[i].who === "customer") n++;
      else break;
    }
    return n;
  }
  function allTags(){
    var seen = {};
    var out = PRESET_TAGS.slice();
    out.forEach(function(t){ seen[t]=true; });
    chats.forEach(function(c){
      (c.tags||[]).forEach(function(t){
        if(t && !seen[t]){ seen[t]=true; out.push(t); }
      });
    });
    return out;
  }
  function tagChips(tags, withRemove, chatId){
    return (tags||[]).map(function(t){
      var rm = withRemove ? '<button type="button" class="cust-tag-x" data-tag-remove="'+esc(chatId)+'" data-tag="'+esc(t)+'" aria-label="Remove '+esc(t)+'">×</button>' : "";
      return '<span class="cust-tag">'+esc(t)+rm+'</span>';
    }).join("");
  }
  function addTag(chat, tag){
    if(!chat || !tag) return;
    tag = String(tag).trim();
    if(!tag) return;
    chat.tags = chat.tags || [];
    if(chat.tags.indexOf(tag)!==-1) return;
    chat.tags.push(tag);
    persist();
  }
  function removeTag(chat, tag){
    if(!chat) return;
    chat.tags = (chat.tags||[]).filter(function(t){ return t!==tag; });
    persist();
  }
  function matches(chat, forBoard){
    if(forBoard){
      if(filters.stage && chat.stage !== filters.stage) return false;
      if(filters.code && chat.code !== filters.code) return false;
    } else {
      if(listTab === "unread" && !chat.unread) return false;
      if(listTab === "mine" && chat.assignee !== ME) return false;
      if(listTab === "needs" && !waitingOnUs(chat)) return false;
      if(listTab === "supplier" && deskStep(chat) !== "waiting") return false;
      if(channelFilter === "whatsapp" && channelOf(chat) !== "whatsapp") return false;
      if(channelFilter === "website" && channelOf(chat) !== "website") return false;
    }
    if(tagFilter && (chat.tags||[]).indexOf(tagFilter)===-1) return false;
    var q = (filters.q||"").trim().toLowerCase();
    if(!q) return true;
    var blob = [chat.firstName, chat.code, chat.distributor, chat.product, chat.order, lastText(chat), channelLabel(channelOf(chat)), (chat.tags||[]).join(" ")].join(" ").toLowerCase();
    return blob.indexOf(q) !== -1;
  }
  function visible(forBoard){
    return chats.filter(function(c){ return matches(c, forBoard); }).sort(function(a,b){ return lastAt(b) - lastAt(a); });
  }
  function unreadCount(){
    var n = 0;
    chats.forEach(function(c){ if(c.unread) n += 1; });
    return n;
  }
  function waitingCount(){
    var n = 0;
    chats.forEach(function(c){ if(waitingOnUs(c)) n += 1; });
    return n;
  }
  function avgFirstReply(){
    var times = [];
    chats.forEach(function(c){
      var firstIn = null, firstOut = null;
      c.messages.forEach(function(m){
        if(!firstIn && m.who === "customer") firstIn = Date.parse(m.at);
        if(firstIn && !firstOut && m.who === "supplier") firstOut = Date.parse(m.at);
      });
      if(firstIn && firstOut && firstOut >= firstIn) times.push(firstOut - firstIn);
    });
    if(!times.length) return "-";
    var avg = times.reduce(function(a,b){ return a+b; }, 0) / times.length;
    var mins = Math.round(avg / 60000);
    if(mins < 1) return "<1 min";
    return mins + " min";
  }

  function renderBadge(){
    var el = document.getElementById("chats-nav-badge");
    if(!el) return;
    var n = unreadCount();
    el.hidden = n < 1;
    el.textContent = String(n);
  }

  function renderStats(){
    var root = document.getElementById("chats-counts");
    if(!root) return;
    var u = unreadCount();
    var w = waitingCount();
    root.textContent = u + " unread · " + w + " waiting";
    root.hidden = mode === "connect";
  }

  function renderBoard(){
    var root = document.getElementById("chats-board");
    if(!root) return;
    var list = visible(true);
    root.innerHTML = STAGES.map(function(st){
      var items = list.filter(function(c){ return c.stage===st.id; });
      var cards = items.map(cardHtml).join("") || '<p class="chats-empty">No chats in this stage.</p>';
      return '<section class="chats-col" data-stage="'+st.id+'">'+
        '<header class="chats-col-head"><h2>'+esc(st.label)+'</h2><span class="n">'+items.length+'</span></header>'+
        '<div class="chats-col-body" data-drop="'+st.id+'">'+cards+'</div>'+
        '</section>';
    }).join("");
  }

  function cardHtml(c){
    var unread = c.unread ? '<span class="chats-unread" aria-label="'+c.unread+' unread">'+c.unread+'</span>' : "";
    var open = openIds.indexOf(c.id) !== -1 ? " is-open" : "";
    return '<button type="button" class="chats-card'+open+'" draggable="true" data-id="'+esc(c.id)+'">'+
      '<div class="chats-card-top"><strong>'+esc(c.firstName)+'</strong>'+unread+avatar(c.assignee)+'</div>'+
      '<div class="code">'+esc(c.code)+'</div>'+
      '<div class="prod">'+esc(c.product)+'</div>'+
      '<div class="meta">'+esc(c.order)+' · '+esc(relTime(c.messages[c.messages.length-1].at))+'</div>'+
      '<div class="tags">'+channelChip(channelOf(c))+'<span class="chats-tag">'+esc(displayStage(c))+'</span>'+tagChips(c.tags)+'</div>'+
      '<p class="snip">'+esc(lastText(c))+'</p>'+
      '</button>';
  }

  function renderList(){
    var root = document.getElementById("chats-list");
    if(!root) return;
    var nEl = document.getElementById("chats-unread-n");
    if(nEl) nEl.textContent = String(unreadCount());
    var list = visible(false);
    if(!list.length){
      root.innerHTML = '<p class="chats-empty">No conversations match these filters.</p>';
      return;
    }
    root.innerHTML = list.map(function(c){
      var unread = c.unread ? '<span class="chats-unread" aria-label="'+c.unread+' unread">'+c.unread+'</span>' : "";
      var ch = channelOf(c);
      var step = deskStep(c);
      var cls = "chats-row chats-row-calm" + (ch==="whatsapp" ? " is-wa" : " is-web") + (openIds.indexOf(c.id)!==-1 ? " is-open" : "") + (c.unread ? " is-unread" : "");
      return '<button type="button" class="'+cls+'" data-id="'+esc(c.id)+'">'+
        custAvatar(c.firstName)+
        '<div class="who">'+esc(c.firstName)+'<span class="ch-mini ch-mini-'+ch+'" title="'+esc(channelLabel(ch))+'"><span class="visually-hidden">'+esc(channelLabel(ch))+'</span>'+(ch==="whatsapp"?"WA":"Web")+'</span></div>'+
        '<span class="when">'+esc(relTime(c.messages[c.messages.length-1].at))+'</span>'+
        '<div class="preview">'+esc(lastText(c))+'</div>'+
        '<div class="badge-cell">'+unread+'</div>'+
        '<div class="tags"><span class="desk-pill desk-'+step+'">'+esc(deskLabel(step))+'</span></div>'+
        '</button>';
    }).join("");
  }

  function threadHtml(c){
    var parts = [];
    var lastDay = "";
    var trail = trailingIncoming(c);
    var unreadStart = trail > 0 ? c.messages.length - trail : -1;
    c.messages.forEach(function(m, i){
      var day = dayLabel(m.at);
      if(day !== lastDay){
        parts.push('<div class="chat-day"><span>'+esc(day)+'</span></div>');
        lastDay = day;
      }
      if(i === unreadStart){
        var label = trail === 1 ? "1 unread message" : trail + " unread messages";
        parts.push('<div class="chat-unread-rule"><span>'+esc(label)+'</span></div>');
      }
      if(m.who==="internal"){
        parts.push('<div class="chat-msg internal"><div class="by">Internal · '+esc(m.by||"Team")+' · '+esc(clock(m.at))+'</div>'+esc(m.text)+'<div class="chat-hint">Not sent to the customer.</div></div>');
        return;
      }
      if(m.who==="system"){
        parts.push('<div class="chat-msg internal"><div class="by">System · '+esc(clock(m.at))+'</div>'+esc(m.text)+'</div>');
        return;
      }
      if(m.kind==="quote"){
        var qhtml = (window.apexQuotes && window.apexQuotes.quoteCardHtml && window.apexQuotes.quoteById)
          ? window.apexQuotes.quoteCardHtml(window.apexQuotes.quoteById(m.quoteId))
          : "";
        if(qhtml){
          parts.push('<div class="chat-msg out is-quote"><div class="by">'+esc(m.by||"Alex")+' · '+esc(clock(m.at))+'</div>'+qhtml+'</div>');
          return;
        }
      }
      var who = m.who==="supplier" ? (m.by || "Relay") : c.firstName;
      var cls = "chat-msg" + (m.who==="supplier" ? " out" : "") + (m.fresh ? " is-new" : "") + (m.kind==="tracking" ? " is-track" : "");
      var body = esc(m.text);
      if(m.kind==="tracking"){
        body += ' <a href="#" class="chat-track-link" data-mock-track>Track this shipment</a>';
      }
      parts.push('<div class="'+cls+'"><div class="by">'+esc(who)+' · '+esc(clock(m.at))+'</div>'+body+'</div>');
    });
    return parts.join("");
  }

  function paneHtml(id){
    var c = byId(id);
    if(!c) return "";
    var ch = channelOf(c);
    var focus = id===focusId ? " is-focus" : "";
    var det = detailsOn && id===focusId ? " is-details" : "";
    var waCls = ch==="whatsapp" ? " is-wa" : "";
    var opts = STAGES.map(function(s){
      return '<option value="'+s.id+'"'+(s.id===c.stage?" selected":"")+'>'+esc(s.label)+'</option>';
    }).join("");
    var quick = QUICK.map(function(q){
      return '<button type="button" data-quick="'+q.id+'">'+esc(q.label)+'</button>';
    }).join("") + '<button type="button" class="is-replies" data-replies="'+esc(id)+'">Saved replies</button>';
    var canLink = c.stage==="new" || c.stage==="quoting";
    var canTrack = c.stage==="paid";
    var hist = c.history.map(function(h){
      return '<li><strong>'+esc(stageLabel(h.stage))+'</strong><br>'+esc(clock(h.at))+' · '+esc(h.by)+'</li>';
    }).join("");
    var assign = '<option value="">Unassigned</option>' + TEAM.map(function(t){
      var label = t.you ? t.name + " (you)" : t.name;
      return '<option value="'+t.id+'"'+(c.assignee===t.id?" selected":"")+'>'+esc(label)+'</option>';
    }).join("");
    var total = c.quoteTotal ? '<p>Quote total '+esc(c.quoteTotal)+' <span class="ex">Example data</span></p>' : "";
    var track = c.tracking ? '<p>Tracking '+esc(c.tracking)+'</p>' : "";
    return '<article class="chat-pane'+focus+det+waCls+'" data-pane="'+esc(id)+'">'+
      '<header class="chat-pane-head">'+
        '<button type="button" class="chat-iconbtn chat-back" data-back aria-label="Back to list">←</button>'+
        '<div class="id"><h2>'+esc(c.firstName)+'</h2><p>'+channelChip(ch)+(c.whStage?'<span class="chats-tag">'+esc(displayStage(c))+'</span>':'')+'<span>'+esc(c.code)+' · '+esc(c.order)+'</span>'+tagChips(c.tags)+'</p></div>'+
        '<label class="visually-hidden" for="stage-'+esc(id)+'">Stage</label>'+
        '<select id="stage-'+esc(id)+'" data-stage-for="'+esc(id)+'">'+opts+'</select>'+
        '<button type="button" class="chat-iconbtn chat-ticket-btn" data-ticket-toggle="'+esc(id)+'" aria-expanded="'+(ticketMobileOpen?"true":"false")+'" title="Ticket and quote">Ticket</button>'+
        '<button type="button" class="chat-iconbtn" data-details="'+esc(id)+'" aria-expanded="'+(det?"true":"false")+'" title="Details">i</button>'+
        '<button type="button" class="chat-iconbtn" data-close="'+esc(id)+'" title="Close">×</button>'+
      '</header>'+
      '<div class="chat-body">'+
        '<div class="chat-thread" data-thread="'+esc(id)+'">'+threadHtml(c)+'</div>'+
        '<aside class="chat-side">'+
          '<h3>Customer</h3><p>'+esc(c.firstName)+'<br>'+esc(c.email)+'</p>'+
          '<h3>Channel</h3><p>'+channelChip(ch)+'</p>'+
          '<h3>Distributor</h3><p>'+esc(c.code)+' · '+esc(c.distributor)+'</p>'+
          '<h3>Order</h3><p>'+esc(c.order)+'<br>'+esc(c.product)+'</p>'+total+track+
          '<h3>Assigned</h3><div class="field"><select data-assign="'+esc(id)+'">'+assign+'</select></div>'+
          '<h3>Stage history</h3><ul>'+hist+'</ul>'+
          '<h3>Internal notes</h3>'+
          '<p class="note" style="margin:0 0 6px">Internal only. Never shown to the customer.</p>'+
          '<textarea data-notes="'+esc(id)+'" placeholder="Notes only your team can see">'+esc(c.notes)+'</textarea>'+
          '<button type="button" class="btn ghost sm" data-save-notes="'+esc(id)+'" style="margin-top:8px">Save note</button>'+
          '<h3>Tags</h3>'+
          '<div class="cust-tag-edit">'+tagChips(c.tags, true, c.id)+'</div>'+
          '<div class="cust-tag-add">'+
            PRESET_TAGS.map(function(tg){
              var on = (c.tags||[]).indexOf(tg)!==-1;
              return '<button type="button" class="chip-btn'+(on?" is-on":"")+'" data-tag-toggle="'+esc(c.id)+'" data-tag="'+esc(tg)+'">'+esc(tg)+'</button>';
            }).join("")+
          '</div>'+
          '<div class="share" style="margin-top:8px">'+
            '<input data-tag-custom="'+esc(c.id)+'" placeholder="Custom tag" maxlength="24">'+
            '<button type="button" class="btn ghost sm" data-tag-add="'+esc(c.id)+'">Add tag</button>'+
          '</div>'+
          '<p class="note">Tags are internal. They never appear in the customer chat.</p>'+
          '<div class="chat-actions" style="margin-top:12px">'+
            '<button type="button" class="btn blue sm" data-pay="'+esc(id)+'" '+(canLink?"":"disabled")+'>Send payment link</button>'+
            '<button type="button" class="btn ghost sm" data-track="'+esc(id)+'" '+(canTrack?"":"disabled")+'>Add tracking</button>'+
          '</div>'+
          '<p class="chat-hint">Saved on this device only. Nothing is sent.</p>'+
        '</aside>'+
      '</div>'+
      '<div class="chat-compose">'+
        '<div class="chat-wh-bar">'+
          '<button type="button" class="btn sm" data-build-quote="'+esc(id)+'">Build quote</button>'+
          '<button type="button" class="btn sm" data-wh-send="'+esc(id)+'" '+(isPaidEnough(c)?"":"disabled")+'>'+(c.whId?"View warehouse order":"Send to warehouse")+'</button>'+
          '<button type="button" class="btn ghost sm" data-wh-stock="'+esc(id)+'" '+(isPaidEnough(c)?"":"disabled")+' >Check stock with warehouse</button>'+
          (isPaidEnough(c)?"":'<span class="chat-hint">Warehouse buttons are available after the order is marked Paid.</span>')+
        '</div>'+
        '<div class="chat-quick">'+quick+'</div>'+
        '<form class="chat-form" data-reply="'+esc(id)+'">'+
          '<textarea rows="1" placeholder="Write a reply"></textarea>'+
          '<button class="btn sm" type="submit">Send</button>'+
        '</form>'+
        '<p class="chat-hint">'+(ch==='whatsapp' ? 'Replies go out through WhatsApp Business. Preview only. Nothing is sent.' : 'Preview only. Nothing is sent.')+'</p>'+
      '</div>'+
    '</article>';
  }

  function renderPanes(){
    var root = document.getElementById("chats-panes");
    var inbox = document.getElementById("chats-inbox");
    if(!root || !inbox) return;
    var ids = openIds.filter(byId);
    openIds = ids;
    inbox.classList.toggle("is-thread", mobileThread && ids.length > 0);
    var view = document.getElementById("view-chats");
    if(view) view.classList.toggle("is-thread", mode==="inbox" && mobileThread && ids.length > 0);
    document.body.classList.toggle("chats-thread", mode==="inbox" && mobileThread && ids.length > 0);
    if(!ids.length){
      root.className = "chats-panes count-1";
      root.innerHTML = '<div class="chat-blank"><h2>Pick a conversation</h2><p>Select a chat from the list to read and reply. Nothing is sent from this preview.</p></div>';
      return;
    }
    root.className = "chats-panes count-"+Math.min(3, ids.length);
    root.innerHTML = ids.map(paneHtml).join("");
    ids.forEach(function(id){
      var thread = root.querySelector('[data-thread="'+id+'"]');
      if(thread) thread.scrollTop = thread.scrollHeight;
    });
  }

  function renderToolbar(){
    document.querySelectorAll(".chats-mode").forEach(function(btn){
      var on = btn.getAttribute("data-mode") === mode;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    var split = document.getElementById("chats-split");
    if(split){
      split.classList.toggle("is-on", splitMode);
      split.setAttribute("aria-pressed", splitMode ? "true" : "false");
      split.hidden = mode !== "inbox";
    }
    var board = document.getElementById("chats-board");
    var inbox = document.getElementById("chats-inbox");
    var tools = document.getElementById("chats-pipe-tools");
    var connect = document.getElementById("chats-connect");
    if(board) board.classList.toggle("hidden", mode!=="pipeline");
    if(tools) tools.classList.toggle("hidden", mode!=="pipeline");
    if(inbox) inbox.classList.toggle("hidden", mode!=="inbox");
    if(connect) connect.classList.toggle("hidden", mode!=="connect");
    var gearBtn = document.getElementById("chats-gear-btn");
    var gearMenu = document.getElementById("chats-gear-menu");
    if(gearBtn) gearBtn.setAttribute("aria-expanded", gearOpen ? "true" : "false");
    if(gearMenu) gearMenu.hidden = !gearOpen;
    if(split) split.classList.toggle("is-on", splitMode);
    if(split) split.hidden = mode !== "inbox";
    var colorsWrap = document.querySelector(".chats-colors");
    if(colorsWrap) colorsWrap.hidden = mode === "connect";
    var colorsBtn = document.getElementById("chats-colors-btn");
    var colorsMenu = document.getElementById("chats-colors-menu");
    if(colorsBtn) colorsBtn.setAttribute("aria-expanded", colorsOpen ? "true" : "false");
    if(colorsMenu) colorsMenu.hidden = !colorsOpen;
    document.querySelectorAll(".chats-ibtabs [data-tab]").forEach(function(btn){
      var on = btn.getAttribute("data-tab") === listTab;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    var chSel = document.getElementById("chats-channel");
    if(chSel){
      if(chSel.value !== channelFilter) chSel.value = channelFilter;
      chSel.classList.toggle("is-filtered", channelFilter !== "all");
    }
    applyTint();
    var stage = document.getElementById("chats-stage");
    var code = document.getElementById("chats-code");
    var search = document.getElementById("chats-search");
    var boardSearch = document.getElementById("chats-search-board");
    if(stage && stage.value !== filters.stage) stage.value = filters.stage;
    if(code && code.value !== filters.code) code.value = filters.code;
    if(search && mode==="inbox" && search.value !== filters.q) search.value = filters.q;
    if(boardSearch && mode==="pipeline" && boardSearch.value !== filters.q) boardSearch.value = filters.q;
    var tagSel = document.getElementById("chats-tag");
    if(tagSel){
      var cur = tagFilter;
      tagSel.innerHTML = '<option value="">All tags</option>'+allTags().map(function(tg){
        return '<option value="'+esc(tg)+'"'+(cur===tg?" selected":"")+'>'+esc(tg)+'</option>';
      }).join("");
    }
  }

  function render(){
    renderToolbar();
    renderStats();
    renderBoard();
    renderList();
    renderPanes();
    renderTicket();
    renderBadge();
    if(window.apexQuotes && window.apexQuotes.onChatsRender) window.apexQuotes.onChatsRender();
  }

  function isoNow(){
    return new Date(now()).toISOString();
  }
  function pushHistory(chat, stage){
    chat.history.push({stage:stage, at:isoNow(), by:"Alex"});
  }
  function moveStage(chat, stage, opts){
    opts = opts || {};
    if(!chat || !stage || chat.stage===stage) return;
    chat.stage = stage;
    pushHistory(chat, stage);
    if(opts.message){
      chat.messages.push({who:"supplier", text:opts.message, at:isoNow(), by:"Alex"});
    }
    persist();
    if(window.apexQuotes && window.apexQuotes.onStageChange) window.apexQuotes.onStageChange(chat, stage);
    render();
  }
  function deliverReply(chat, text){
    chat.messages.push({who:"supplier", text:text, at:isoNow(), by:"Alex"});
    chat.unread = 0;
    persist();
    render();
  }
  function sendReply(chat, text){
    text = (text||"").trim();
    if(!chat || !text) return;
    if(window.apexTeam && !window.apexTeam.can("chat.send")) return;
    if(window.apexCompliance && window.apexCompliance.confirmSend){
      window.apexCompliance.confirmSend(text, {label:"Chat reply to "+(chat.firstName||"the customer"), kind:"chat", chatId:chat.id}, function(next){
        var out = (next||"").trim();
        if(!out) return;
        deliverReply(chat, out);
      });
      return;
    }
    deliverReply(chat, text);
  }
  function sendPayment(chat){
    if(chat.stage!=="new" && chat.stage!=="quoting") return;
    moveStage(chat, "link", {message:"Here's your payment link. You can pay from this conversation."});
  }
  function addTracking(chat){
    if(!chat || chat.stage!=="paid") return;
    if(!chat.tracking) chat.tracking = "9400 1000 0000 0000 0000 22";
    moveStage(chat, "shipped", {message:"Your order shipped. Tracking number "+chat.tracking+"."});
  }
  function sendToWarehouse(chat, pane){
    if(!chat || !isPaidEnough(chat)) return;
    if(window.apexWarehouse && window.apexWarehouse.openFromChat){
      window.apexWarehouse.openFromChat(chat.id, pane === "chat" ? "chat" : "order");
      return;
    }
  }

  function openChat(id, add){
    var chat = byId(id);
    if(!chat) return;
    var shouldAdd = add || splitMode;
    if(shouldAdd){
      if(openIds.indexOf(id)===-1){
        if(openIds.length >= 3) openIds.shift();
        openIds.push(id);
      }
    } else {
      openIds = [id];
    }
    focusId = id;
    mobileThread = true;
    if(chat.unread){ chat.unread = 0; persist(); }
    if(mode!=="inbox") mode = "inbox";
    render();
  }
  function closeChat(id){
    openIds = openIds.filter(function(x){ return x!==id; });
    if(focusId===id) focusId = openIds[openIds.length-1] || null;
    if(!openIds.length) mobileThread = false;
    render();
  }

  function bind(){
    var root = document.getElementById("view-chats");
    if(!root || root.dataset.bound) return;
    root.dataset.bound = "1";

    document.querySelectorAll(".chats-mode").forEach(function(btn){
      btn.addEventListener("click", function(){
        mode = btn.getAttribute("data-mode");
        if(mode==="pipeline") mobileThread = false;
        render();
      });
    });
    var split = document.getElementById("chats-split");
    if(split){
      split.addEventListener("click", function(){
        splitMode = !splitMode;
        render();
      });
    }
    function onSearch(el){
      if(!el) return;
      el.addEventListener("input", function(){ filters.q = el.value; render(); });
    }
    onSearch(document.getElementById("chats-search"));
    onSearch(document.getElementById("chats-search-board"));

    var stage = document.getElementById("chats-stage");
    if(stage){
      stage.innerHTML = '<option value="">All stages</option>' + STAGES.map(function(s){
        return '<option value="'+s.id+'">'+esc(s.label)+'</option>';
      }).join("");
      stage.addEventListener("change", function(){ filters.stage = stage.value; render(); });
    }
    var code = document.getElementById("chats-code");
    if(code){
      var codes = [];
      chats.forEach(function(c){ if(codes.indexOf(c.code)===-1) codes.push(c.code); });
      code.innerHTML = '<option value="">All codes</option>' + codes.map(function(c){
        return '<option value="'+esc(c)+'">'+esc(c)+'</option>';
      }).join("");
      code.addEventListener("change", function(){ filters.code = code.value; render(); });
    }
    document.querySelectorAll(".chats-ibtabs [data-tab]").forEach(function(btn){
      btn.addEventListener("click", function(){
        listTab = btn.getAttribute("data-tab");
        render();
      });
    });
    var chSel = document.getElementById("chats-channel");
    if(chSel) chSel.addEventListener("change", function(){ channelFilter = chSel.value || "all"; render(); });
    var gearBtn = document.getElementById("chats-gear-btn");
    var gearMenu = document.getElementById("chats-gear-menu");
    if(gearBtn && gearMenu){
      gearBtn.addEventListener("click", function(e){
        e.stopPropagation();
        gearOpen = !gearOpen;
        if(!gearOpen) colorsOpen = false;
        render();
      });
      gearMenu.addEventListener("click", function(e){
        e.stopPropagation();
        var link = e.target.closest(".chats-connect-link");
        if(link){ gearOpen = false; colorsOpen = false; }
      });
      document.addEventListener("click", function(){
        if(!gearOpen) return;
        gearOpen = false;
        render();
      });
      document.addEventListener("keydown", function(e){
        if(e.key === "Escape" && gearOpen){ gearOpen = false; colorsOpen = false; render(); }
      });
    }
    var ticket = document.getElementById("ticket-panel");
    if(ticket){
      ticket.addEventListener("click", function(e){
        var close = e.target.closest("[data-ticket-close]");
        if(close){ ticketMobileOpen = false; render(); return; }
        var act = e.target.closest("[data-desk-action]");
        if(act){ runDeskAction(byId(act.getAttribute("data-desk-chat")), act.getAttribute("data-desk-action")); return; }
        var save = e.target.closest("[data-desk-save]");
        if(save){
          var sid = save.getAttribute("data-desk-save");
          var c = byId(sid);
          var area = ticket.querySelector('[data-desk-notes="'+sid+'"]');
          if(c && area){ c.notes = area.value; persist(); render(); }
          return;
        }
        var det = e.target.closest("[data-details]");
        if(det){
          var did = det.getAttribute("data-details");
          detailsOn = !(detailsOn && focusId===did);
          focusId = did;
          ticketMobileOpen = false;
          render();
        }
      });
    }
    var tagSel = document.getElementById("chats-tag");
    if(tagSel) tagSel.addEventListener("change", function(){ tagFilter = tagSel.value; render(); });
    var colorsBtn = document.getElementById("chats-colors-btn");
    var colorsMenu = document.getElementById("chats-colors-menu");
    if(colorsBtn && colorsMenu){
      colorsBtn.addEventListener("click", function(e){
        e.stopPropagation();
        colorsOpen = !colorsOpen;
        render();
      });
      colorsMenu.addEventListener("click", function(e){ e.stopPropagation(); });
      colorsMenu.addEventListener("change", function(e){
        if(e.target && e.target.name === "wa-tint"){
          waTint = e.target.value === "blue" ? "blue" : "green";
          saveTint();
          applyTint();
        }
      });
      document.addEventListener("click", function(){
        if(!colorsOpen) return;
        colorsOpen = false;
        render();
      });
    }
    var connectBtn = document.getElementById("chats-connect-btn");
    if(connectBtn){
      connectBtn.addEventListener("click", function(){
        var note = document.getElementById("chats-connect-note");
        if(!note) return;
        note.hidden = false;
        note.textContent = "Preview only. In the live version this starts a connection through the official WhatsApp Business Platform API. Nothing was sent, and no phone number was used.";
      });
    }
    document.querySelectorAll(".chats-connect-link").forEach(function(a){
      a.addEventListener("click", function(e){
        e.preventDefault();
        if(history.replaceState){
          var page = (location.pathname.split("/").pop() || "admin.html");
          history.replaceState(null, "", page + (location.search || "") + "#chats-connect");
        } else {
          location.hash = "chats-connect";
        }
        applyHash("chats-connect");
      });
    });

    var board = document.getElementById("chats-board");
    board.addEventListener("click", function(e){
      var card = e.target.closest(".chats-card");
      if(!card) return;
      splitMode = e.shiftKey || e.metaKey || splitMode;
      openChat(card.getAttribute("data-id"), e.shiftKey || e.metaKey);
    });
    board.addEventListener("dragstart", function(e){
      var card = e.target.closest(".chats-card");
      if(!card) return;
      card.classList.add("is-dragging");
      e.dataTransfer.setData("text/plain", card.getAttribute("data-id"));
      e.dataTransfer.effectAllowed = "move";
    });
    board.addEventListener("dragend", function(e){
      var card = e.target.closest(".chats-card");
      if(card) card.classList.remove("is-dragging");
      board.querySelectorAll(".chats-col.is-over").forEach(function(col){ col.classList.remove("is-over"); });
    });
    board.addEventListener("dragover", function(e){
      var col = e.target.closest(".chats-col");
      if(!col) return;
      e.preventDefault();
      board.querySelectorAll(".chats-col.is-over").forEach(function(c){ if(c!==col) c.classList.remove("is-over"); });
      col.classList.add("is-over");
      e.dataTransfer.dropEffect = "move";
    });
    board.addEventListener("drop", function(e){
      var col = e.target.closest(".chats-col");
      if(!col) return;
      e.preventDefault();
      var id = e.dataTransfer.getData("text/plain");
      var chat = byId(id);
      var st = col.getAttribute("data-stage");
      col.classList.remove("is-over");
      if(chat && st) moveStage(chat, st);
    });

    document.getElementById("chats-list").addEventListener("click", function(e){
      var row = e.target.closest(".chats-row");
      if(!row) return;
      openChat(row.getAttribute("data-id"), e.shiftKey || e.metaKey);
    });

    var panes = document.getElementById("chats-panes");
    panes.addEventListener("click", function(e){
      var pane = e.target.closest(".chat-pane");
      if(pane) focusId = pane.getAttribute("data-pane");
      var back = e.target.closest("[data-back]");
      if(back){ mobileThread = false; openIds = []; focusId = null; render(); return; }
      var close = e.target.closest("[data-close]");
      if(close){ closeChat(close.getAttribute("data-close")); return; }
      var tgl = e.target.closest("[data-ticket-toggle]");
      if(tgl){
        focusId = tgl.getAttribute("data-ticket-toggle");
        ticketMobileOpen = !ticketMobileOpen;
        render();
        return;
      }
      var details = e.target.closest("[data-details]");
      if(details){
        var id = details.getAttribute("data-details");
        detailsOn = !(detailsOn && focusId===id);
        focusId = id;
        render();
        return;
      }
      var mockTrack = e.target.closest("[data-mock-track]");
      if(mockTrack){
        e.preventDefault();
        var hint = pane && pane.querySelector(".chat-compose .chat-hint");
        if(hint) hint.textContent = "Preview only. This tracking link is a placeholder. Nothing was sent.";
        return;
      }
      var whSend = e.target.closest("[data-wh-send]");
      if(whSend && !whSend.disabled){
        sendToWarehouse(byId(whSend.getAttribute("data-wh-send")), "order");
        return;
      }
      var whStock = e.target.closest("[data-wh-stock]");
      if(whStock && !whStock.disabled){
        sendToWarehouse(byId(whStock.getAttribute("data-wh-stock")), "chat");
        return;
      }
      var buildQ = e.target.closest("[data-build-quote]");
      if(buildQ){
        var bid = buildQ.getAttribute("data-build-quote");
        if(window.apexQuotes && window.apexQuotes.openDrawer) window.apexQuotes.openDrawer(bid);
        return;
      }
      var accQ = e.target.closest("[data-accept-quote]");
      if(accQ){
        if(window.apexQuotes && window.apexQuotes.acceptQuote) window.apexQuotes.acceptQuote(accQ.getAttribute("data-accept-quote"));
        return;
      }
      var pay = e.target.closest("[data-pay]");
      if(pay && !pay.disabled){ sendPayment(byId(pay.getAttribute("data-pay"))); return; }
      var track = e.target.closest("[data-track]");
      if(track && !track.disabled){ addTracking(byId(track.getAttribute("data-track"))); return; }
      var quick = e.target.closest("[data-quick]");
      if(quick){
        var chat = byId(pane && pane.getAttribute("data-pane"));
        var q = QUICK.filter(function(x){ return x.id===quick.getAttribute("data-quick"); })[0];
        if(!chat || !q) return;
        var box = pane.querySelector(".chat-form textarea");
        if(box){
          box.value = q.text;
          box.focus();
          try{ box.setSelectionRange(box.value.length, box.value.length); }catch(err){}
        }
        return;
      }
      var save = e.target.closest("[data-save-notes]");
      if(save){
        var c = byId(save.getAttribute("data-save-notes"));
        var area = panes.querySelector('[data-notes="'+save.getAttribute("data-save-notes")+'"]');
        if(c && area){ c.notes = area.value; persist(); render(); }
        return;
      }
      var tog = e.target.closest("[data-tag-toggle]");
      if(tog){
        var c = byId(tog.getAttribute("data-tag-toggle"));
        var tag = tog.getAttribute("data-tag");
        if(!c) return;
        if((c.tags||[]).indexOf(tag)!==-1) removeTag(c, tag);
        else addTag(c, tag);
        render();
        return;
      }
      var rm = e.target.closest("[data-tag-remove]");
      if(rm){
        removeTag(byId(rm.getAttribute("data-tag-remove")), rm.getAttribute("data-tag"));
        render();
        return;
      }
      var addb = e.target.closest("[data-tag-add]");
      if(addb){
        var id = addb.getAttribute("data-tag-add");
        var inp = panes.querySelector('[data-tag-custom="'+id+'"]');
        addTag(byId(id), inp && inp.value);
        render();
      }
    });
    panes.addEventListener("change", function(e){
      var st = e.target.getAttribute("data-stage-for");
      if(st){ moveStage(byId(st), e.target.value); return; }
      var as = e.target.getAttribute("data-assign");
      if(as){
        var c = byId(as);
        if(c){ c.assignee = e.target.value; persist(); render(); }
      }
    });
    panes.addEventListener("submit", function(e){
      var form = e.target.closest("[data-reply]");
      if(!form) return;
      e.preventDefault();
      var area = form.querySelector("textarea");
      sendReply(byId(form.getAttribute("data-reply")), area && area.value);
    });
    panes.addEventListener("keydown", function(e){
      if(e.key!=="Enter" || e.shiftKey) return;
      var area = e.target.closest(".chat-form textarea");
      if(!area) return;
      e.preventDefault();
      var form = area.closest("[data-reply]");
      sendReply(byId(form.getAttribute("data-reply")), area.value);
    });
  }

  function startLive(){
    if(demo || liveTimer) return;
    if(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    liveTimer = setInterval(function(){
      var item = liveQueue[liveStep % liveQueue.length];
      liveStep += 1;
      var chat = byId(item.id);
      if(!chat) return;
      chat.messages.push({who:"customer", text:item.text, at:new Date().toISOString(), fresh:true});
      if(openIds.indexOf(chat.id)===-1) chat.unread = (chat.unread||0)+1;
      persist();
      render();
      setTimeout(function(){
        chat.messages.forEach(function(m){ m.fresh = false; });
        var el = document.querySelector(".chat-msg.is-new");
        if(el) el.classList.remove("is-new");
      }, 2500);
    }, 16000);
  }
  function stopLive(){
    if(liveTimer){ clearInterval(liveTimer); liveTimer = 0; }
  }

  function applyHash(hash){
    hash = (hash||"").replace(/^#/, "");
    splitMode = false;
    detailsOn = false;
    listTab = "all";
    channelFilter = "all";
    tagFilter = "";
    colorsOpen = false;
    filters.q = "";
    if(hash==="chats-connect"){
      mode = "connect";
      openIds = [];
      focusId = null;
      mobileThread = false;
    } else if(hash==="chats-colors"){
      mode = "inbox";
      waTint = "blue";
      colorsOpen = true;
      openIds = ["c1"];
      focusId = "c1";
      mobileThread = true;
      var col = byId("c1");
      if(col) col.unread = 0;
    } else if(hash==="chats-pipeline"){
      mode = "pipeline";
      openIds = [];
      focusId = null;
      mobileThread = false;
    } else if(hash==="chats-multi"){
      mode = "inbox";
      splitMode = true;
      openIds = ["c1","c3","c5"];
      focusId = "c3";
      mobileThread = true;
      openIds.forEach(function(id){ var ch = byId(id); if(ch) ch.unread = 0; });
    } else if(hash==="chats-quote"){
      mode = "inbox";
      openIds = ["c1"];
      focusId = "c1";
      mobileThread = true;
      detailsOn = false;
      var qch = byId("c1");
      if(qch) qch.unread = 0;
    } else if(hash==="chats-quoted"){
      mode = "inbox";
      openIds = ["c3"];
      focusId = "c3";
      mobileThread = true;
      detailsOn = false;
      var qc = byId("c3");
      if(qc) qc.unread = 0;
    } else if(hash==="chats-quote-wa"){
      mode = "inbox";
      openIds = ["c4"];
      focusId = "c4";
      mobileThread = true;
      detailsOn = false;
      var qwa = byId("c4");
      if(qwa) qwa.unread = 0;
    } else if(hash==="chats-quote-v2"){
      mode = "inbox";
      openIds = ["c2"];
      focusId = "c2";
      mobileThread = true;
      detailsOn = false;
      var qv = byId("c2");
      if(qv) qv.unread = 0;
    } else if(hash==="compliance-warn"){
      mode = "inbox";
      openIds = ["c1"];
      focusId = "c1";
      mobileThread = true;
      detailsOn = false;
      var cwarn = byId("c1");
      if(cwarn) cwarn.unread = 0;
    } else if(hash==="chats-replies"){
      mode = "inbox";
      openIds = ["c3"];
      focusId = "c3";
      mobileThread = true;
      detailsOn = false;
      var src = byId("c3");
      if(src) src.unread = 0;
    } else if(hash==="reminders-chat"){
      mode = "inbox";
      openIds = ["c8"];
      focusId = "c8";
      mobileThread = true;
      detailsOn = false;
      var remc = byId("c8");
      if(remc) remc.unread = 0;
    } else if(hash==="chats-track"){
      mode = "inbox";
      openIds = ["c8"];
      focusId = "c8";
      mobileThread = true;
      detailsOn = false;
      var tr = byId("c8");
      if(tr) tr.unread = 0;
    } else if(hash==="chats-open" || hash==="chats-wa" || hash==="chats-inbox" || hash==="chats-thread"){
      mode = "inbox";
      var openId = (hash==="chats-inbox") ? "c3" : "c1";
      openIds = [openId];
      focusId = openId;
      detailsOn = (hash==="chats-inbox");
      mobileThread = true;
      var c = byId(openId);
      if(c) c.unread = 0;
    } else {
      mode = "inbox";
      openIds = [];
      focusId = null;
      mobileThread = false;
    }
    render();
    window.scrollTo(0,0);
    if(hash==="reminders-chat"){
      requestAnimationFrame(function(){
        var thread = document.querySelector(".chat-thread");
        if(thread) thread.scrollTop = 0;
      });
    }
  }

  function init(){
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    var demoParam = params.get("demo") || params.get("chats");
    if(demoParam==="inbox" || demoParam==="open" || demoParam==="wa") hash = "chats-open";
    if(demoParam==="empty" || demoParam==="list") hash = "chats-empty";
    if(demoParam==="multi") hash = "chats-multi";
    if(demoParam==="pipeline") hash = "chats-pipeline";
    if(demoParam==="thread") hash = "chats-thread";
    if(demoParam==="connect") hash = "chats-connect";
    if(demoParam==="colors") hash = "chats-colors";
    if(demoParam==="track") hash = "chats-track";
    if(demoParam==="reminder-chat" || demoParam==="reminders-chat") hash = "reminders-chat";
    if(demoParam==="replies-picker" || demoParam==="replies-chat") hash = "chats-replies";
    if(demoParam==="compliance-warn" || demoParam==="compliance-flag") hash = "compliance-warn";
    if(demoParam==="quote") hash = "chats-quote";
    if(demoParam==="quoted" || demoParam==="quote-card" || demoParam==="quote-web") hash = "chats-quoted";
    if(demoParam==="quote-wa") hash = "chats-quote-wa";
    if(demoParam==="quote-v2") hash = "chats-quote-v2";
    if(demoParam==="master") hash = hash || "master";
    if(demoParam==="quotes") hash = "quotes";
    if(demoParam==="warehouse" || demoParam==="wh-board" || demoParam==="wh-list") hash = hash || "warehouse";
    if(demoParam==="wh-order") hash = "warehouse-order";
    if(demoParam==="wh-chat") hash = "warehouse-chat";
    demo = /^(chats-inbox|chats-multi|chats-pipeline|chats-empty|chats-open|chats-thread|chats-list|chats-connect|chats-colors|chats-wa|chats-track|chats-quote|chats-quoted|chats-quote-wa|chats-quote-v2|warehouse|warehouse-chat|warehouse-order|warehouse-list|master|quotes)$/.test(hash) || !!demoParam || params.get("freeze")==="1";
    if(demo) previewNow = Date.parse("2026-12-01T14:01:00-05:00");
    loadTint();
    load();
    bind();
    applyTint();
    if(document.body.classList.contains("is-chats")) applyHash(hash || "chats");
    else { renderBadge(); }
    if(!demo) startLive();
  }

  document.addEventListener("apex-view", function(e){
    if(!e.detail || e.detail.view!=="chats") { stopLive(); return; }
    if(!chats.length) load();
    bind();
    applyHash(e.detail.hash || "chats");
    if(!demo) startLive();
  });

  window.apexChats = {
    get: byId,
    all: function(){ return chats; },
    tagChips: function(tags){ return tagChips(tags); },
    allTags: allTags,
    addTag: addTag,
    removeTag: removeTag,
    presetTags: function(){ return PRESET_TAGS.slice(); },
    now: now,
    isoNow: isoNow,
    esc: esc,
    channelOf: channelOf,
    channelChip: channelChip,
    channelLabel: channelLabel,
    clock: clock,
    relTime: relTime,
    persist: persist,
    render: render,
    openChat: function(id){
      if(window.apexAdmin) window.apexAdmin.showView("chats", "chats");
      openChat(id);
    },
    isDemo: function(){ return demo; },
    addMessage: function(chatId, msg){
      var c = byId(chatId);
      if(!c || !msg) return;
      var copy = {};
      Object.keys(msg).forEach(function(k){ copy[k] = msg[k]; });
      copy.at = copy.at || isoNow();
      c.messages.push(copy);
      persist();
      render();
    },
    setWarehouse: function(chatId, info){
      var c = byId(chatId);
      if(!c || !info) return;
      if(info.whId) c.whId = info.whId;
      if(info.whStage) c.whStage = info.whStage;
      if(typeof info.tracking === "string") c.tracking = info.tracking;
      if(typeof info.carrier === "string") c.carrier = info.carrier;
      if(info.salesStage && c.stage !== info.salesStage){
        c.stage = info.salesStage;
        pushHistory(c, info.salesStage);
      }
      persist();
      render();
    },
    displayStage: displayStage
  };

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
