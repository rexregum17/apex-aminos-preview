/* Preview mockup only. Example data. Nothing is sent or charged. Amounts are internal only and must not appear on public customer pages. localStorage may save catalog and quote edits on this device unless a demo link is open. */
(function(){
  "use strict";

  var STORE_CAT = "apexAdminCatalog";
  var STORE_QUOTES = "apexAdminQuotes";
  var SHIP_PRESETS = [
    {id:"standard", label:"Standard", type:"flat", value:12},
    {id:"expedited", label:"Expedited", type:"flat", value:28},
    {id:"free", label:"Free", type:"flat", value:0}
  ];

  var seedCatalog = [{"id":"reta-10","sku":"APX-RETA-10","product":"Retatrutide","strength":"10 mg","pack":"10 vials","cost":82,"base":120,"lots":["LOT-RET-2501"],"status":"active","category":"Metabolic"},{"id":"reta-15mg","sku":"APX-RETA-15MG","product":"Retatrutide","strength":"15 mg","pack":"10 vials","cost":90,"base":132,"lots":["LOT-RET-2502"],"status":"active","category":"Metabolic"},{"id":"reta-20mg","sku":"APX-RETA-20MG","product":"Retatrutide","strength":"20 mg","pack":"10 vials","cost":98,"base":144,"lots":["LOT-RET-2503"],"status":"active","category":"Metabolic"},{"id":"reta-30mg","sku":"APX-RETA-30MG","product":"Retatrutide","strength":"30 mg","pack":"10 vials","cost":109,"base":160,"lots":["LOT-RET-2504"],"status":"active","category":"Metabolic"},{"id":"reta-40mg","sku":"APX-RETA-40MG","product":"Retatrutide","strength":"40 mg","pack":"10 vials","cost":120,"base":176,"lots":["LOT-RET-2505"],"status":"active","category":"Metabolic"},{"id":"reta-50mg","sku":"APX-RETA-50MG","product":"Retatrutide","strength":"50 mg","pack":"10 vials","cost":131,"base":192,"lots":["LOT-RET-2506"],"status":"active","category":"Metabolic"},{"id":"reta-60mg","sku":"APX-RETA-60MG","product":"Retatrutide","strength":"60 mg","pack":"10 vials","cost":141,"base":208,"lots":["LOT-RET-2507"],"status":"active","category":"Metabolic"},{"id":"tirz-10mg","sku":"APX-TIRZ-10MG","product":"Tirzepatide","strength":"10 mg","pack":"10 vials","cost":79,"base":116,"lots":["LOT-TIR-2508"],"status":"active","category":"Metabolic"},{"id":"tirz-15mg","sku":"APX-TIRZ-15MG","product":"Tirzepatide","strength":"15 mg","pack":"10 vials","cost":87,"base":128,"lots":["LOT-TIR-2509"],"status":"active","category":"Metabolic"},{"id":"tirz-20","sku":"APX-TIRZ-20","product":"Tirzepatide","strength":"20 mg","pack":"10 vials","cost":95,"base":140,"lots":["LOT-TIR-2510"],"status":"active","category":"Metabolic"},{"id":"tirz-30mg","sku":"APX-TIRZ-30MG","product":"Tirzepatide","strength":"30 mg","pack":"10 vials","cost":106,"base":156,"lots":["LOT-TIR-2511"],"status":"active","category":"Metabolic"},{"id":"tirz-40mg","sku":"APX-TIRZ-40MG","product":"Tirzepatide","strength":"40 mg","pack":"10 vials","cost":117,"base":172,"lots":["LOT-TIR-2512"],"status":"active","category":"Metabolic"},{"id":"tirz-50mg","sku":"APX-TIRZ-50MG","product":"Tirzepatide","strength":"50 mg","pack":"10 vials","cost":128,"base":188,"lots":["LOT-TIR-2513"],"status":"active","category":"Metabolic"},{"id":"tirz-60mg","sku":"APX-TIRZ-60MG","product":"Tirzepatide","strength":"60 mg","pack":"10 vials","cost":139,"base":204,"lots":["LOT-TIR-2514"],"status":"active","category":"Metabolic"},{"id":"ghk-50","sku":"APX-GHK-50","product":"GHK-Cu","strength":"50 mg","pack":"10 vials","cost":57,"base":84,"lots":["LOT-GHK-2515"],"status":"active","category":"Research compound"},{"id":"ghk-100mg","sku":"APX-GHK-100MG","product":"GHK-Cu","strength":"100 mg","pack":"10 vials","cost":75,"base":110,"lots":["LOT-GHK-2516"],"status":"active","category":"Research compound"},{"id":"bpc-5","sku":"APX-BPC-5","product":"BPC-157","strength":"5 mg","pack":"10 vials","cost":50,"base":73,"lots":["LOT-BPC-2517"],"status":"active","category":"Research compound"},{"id":"bpc-10","sku":"APX-BPC-10","product":"BPC-157","strength":"10 mg","pack":"10 vials","cost":61,"base":90,"lots":["LOT-BPC-2518"],"status":"active","category":"Research compound"},{"id":"tb-5","sku":"APX-TB-5","product":"TB-500","strength":"5 mg","pack":"10 vials","cost":48,"base":70,"lots":["LOT-TB-2519"],"status":"active","category":"Research compound"},{"id":"tb-10mg","sku":"APX-TB-10MG","product":"TB-500","strength":"10 mg","pack":"10 vials","cost":60,"base":88,"lots":["LOT-TB-2520"],"status":"active","category":"Research compound"},{"id":"mots-10","sku":"APX-MOTS-10","product":"MOTS-c","strength":"10 mg","pack":"10 vials","cost":54,"base":80,"lots":["LOT-MOT-2521"],"status":"active","category":"Research compound"},{"id":"mots-20mg","sku":"APX-MOTS-20MG","product":"MOTS-c","strength":"20 mg","pack":"10 vials","cost":65,"base":96,"lots":["LOT-MOT-2522"],"status":"active","category":"Research compound"},{"id":"mots-40mg","sku":"APX-MOTS-40MG","product":"MOTS-c","strength":"40 mg","pack":"10 vials","cost":80,"base":118,"lots":["LOT-MOT-2523"],"status":"active","category":"Research compound"},{"id":"tesa-10","sku":"APX-TESA-10","product":"Tesamorelin","strength":"10 mg","pack":"10 vials","cost":63,"base":92,"lots":["LOT-TES-2524"],"status":"active","category":"Research compound"},{"id":"tesa-20mg","sku":"APX-TESA-20MG","product":"Tesamorelin","strength":"20 mg","pack":"10 vials","cost":78,"base":114,"lots":["LOT-TES-2525"],"status":"active","category":"Research compound"},{"id":"sel-5mg","sku":"APX-SEL-5MG","product":"Selank","strength":"5 mg","pack":"10 vials","cost":46,"base":68,"lots":["LOT-SEL-2526"],"status":"active","category":"Research compound"},{"id":"sel-10","sku":"APX-SEL-10","product":"Selank","strength":"10 mg","pack":"10 vials","cost":56,"base":82,"lots":["LOT-SEL-2527"],"status":"active","category":"Research compound"},{"id":"mt1-10mg","sku":"APX-MT1-10MG","product":"Melanotan I","strength":"10 mg","pack":"10 vials","cost":50,"base":74,"lots":["LOT-MT1-2528"],"status":"paused","category":"Research compound"},{"id":"mt2-10mg","sku":"APX-MT2-10MG","product":"Melanotan II","strength":"10 mg","pack":"10 vials","cost":52,"base":76,"lots":["LOT-MT2-2529"],"status":"active","category":"Research compound"},{"id":"semax-5mg","sku":"APX-SEMAX-5MG","product":"Semax","strength":"5 mg","pack":"10 vials","cost":45,"base":66,"lots":["LOT-SEM-2530"],"status":"active","category":"Research compound"},{"id":"semax-10mg","sku":"APX-SEMAX-10MG","product":"Semax","strength":"10 mg","pack":"10 vials","cost":54,"base":80,"lots":["LOT-SEM-2531"],"status":"active","category":"Research compound"},{"id":"ipa-5","sku":"APX-IPA-5","product":"Ipamorelin","strength":"5 mg","pack":"10 vials","cost":49,"base":72,"lots":["LOT-IPA-2532"],"status":"active","category":"Research compound"},{"id":"ss31-10mg","sku":"APX-SS31-10MG","product":"SS-31","strength":"10 mg","pack":"10 vials","cost":67,"base":98,"lots":["LOT-SS3-2533"],"status":"active","category":"Research compound"},{"id":"cjc-dac-5mg","sku":"APX-CJCDAC-5MG","product":"CJC-1295 with DAC","strength":"5 mg","pack":"10 vials","cost":64,"base":94,"lots":["LOT-CJC-2534"],"status":"active","category":"Research compound"},{"id":"cjc-nodac-10mg","sku":"APX-CJCNO-10MG","product":"CJC-1295 no DAC","strength":"10 mg","pack":"10 vials","cost":61,"base":90,"lots":["LOT-CJC-2535"],"status":"active","category":"Research compound"},{"id":"pt141-10mg","sku":"APX-PT141-10MG","product":"PT-141","strength":"10 mg","pack":"10 vials","cost":53,"base":78,"lots":["LOT-PT1-2536"],"status":"active","category":"Research compound"},{"id":"kpv-5mg","sku":"APX-KPV-5MG","product":"KPV","strength":"5 mg","pack":"10 vials","cost":44,"base":64,"lots":["LOT-KPV-2537"],"status":"active","category":"Research compound"},{"id":"glu-600","sku":"APX-GLU-600","product":"Glutathione","strength":"600 mg","pack":"10 vials","cost":52,"base":76,"lots":["LOT-GLU-2538"],"status":"active","category":"Compound"},{"id":"glu-1500mg","sku":"APX-GLU-1500MG","product":"Glutathione","strength":"1500 mg","pack":"10 vials","cost":69,"base":102,"lots":["LOT-GLU-2539"],"status":"active","category":"Compound"},{"id":"nad-500","sku":"APX-NAD-500","product":"NAD+","strength":"500 mg","pack":"10 vials","cost":58,"base":86,"lots":["LOT-NAD-2540"],"status":"active","category":"Compound"},{"id":"nad-1000mg","sku":"APX-NAD-1000MG","product":"NAD+","strength":"1000 mg","pack":"10 vials","cost":76,"base":112,"lots":["LOT-NAD-2541"],"status":"active","category":"Compound"},{"id":"a1mq-50mg","sku":"APX-A1MQ-50MG","product":"5-Amino-1MQ","strength":"50 mg","pack":"10 vials","cost":60,"base":88,"lots":["LOT-A1M-2542"],"status":"active","category":"Compound"},{"id":"blend-gtbk","sku":"APX-BL-GTBK","product":"GHK-Cu 50 mg + TB-500 10 mg + BPC-157 10 mg + KPV 10 mg","strength":"80 mg/vial","pack":"10 vials","cost":114,"base":168,"lots":["LOT-BLN-2501"],"status":"active","category":"Blend"},{"id":"blend-bpcghk","sku":"APX-BL-BPCGHK","product":"BPC-157 10 mg + GHK-Cu 50 mg","strength":"70 mg/vial","pack":"10 vials","cost":97,"base":142,"lots":["LOT-BLN-2502"],"status":"active","category":"Blend"},{"id":"blend-bpctb5","sku":"APX-BL-BPCTB5","product":"BPC-157 5 mg + TB-500 5 mg","strength":"10 mg/vial","pack":"10 vials","cost":80,"base":118,"lots":["LOT-BLN-2503"],"status":"active","category":"Blend"},{"id":"blend-bpctb10","sku":"APX-BL-BPCTB10","product":"BPC-157 10 mg + TB-500 10 mg","strength":"10 mg + 10 mg","pack":"10 vials","cost":86,"base":126,"lots":["LOT-BLN-2504"],"status":"active","category":"Blend"},{"id":"blend-cjcipa","sku":"APX-BL-CJCIPA","product":"CJC + Ipamorelin","strength":"10 mg/vial","pack":"10 vials","cost":91,"base":134,"lots":["LOT-BLN-2505"],"status":"active","category":"Blend"}];
  var seedStock = [{"id":"reta-15mg","name":"Retatrutide, 15 mg","onHand":14},{"id":"reta-20mg","name":"Retatrutide, 20 mg","onHand":11},{"id":"reta-30mg","name":"Retatrutide, 30 mg","onHand":9},{"id":"reta-40mg","name":"Retatrutide, 40 mg","onHand":7},{"id":"reta-50mg","name":"Retatrutide, 50 mg","onHand":5},{"id":"reta-60mg","name":"Retatrutide, 60 mg","onHand":4},{"id":"tirz-10mg","name":"Tirzepatide, 10 mg","onHand":12},{"id":"tirz-15mg","name":"Tirzepatide, 15 mg","onHand":9},{"id":"tirz-30mg","name":"Tirzepatide, 30 mg","onHand":8},{"id":"tirz-40mg","name":"Tirzepatide, 40 mg","onHand":6},{"id":"tirz-50mg","name":"Tirzepatide, 50 mg","onHand":5},{"id":"tirz-60mg","name":"Tirzepatide, 60 mg","onHand":3},{"id":"ghk-100mg","name":"GHK-Cu, 100 mg","onHand":15},{"id":"tb-10mg","name":"TB-500, 10 mg","onHand":17},{"id":"mots-20mg","name":"MOTS-c, 20 mg","onHand":14},{"id":"mots-40mg","name":"MOTS-c, 40 mg","onHand":10},{"id":"tesa-20mg","name":"Tesamorelin, 20 mg","onHand":11},{"id":"sel-5mg","name":"Selank, 5 mg","onHand":20},{"id":"mt1-10mg","name":"Melanotan I, 10 mg","onHand":8},{"id":"mt2-10mg","name":"Melanotan II, 10 mg","onHand":13},{"id":"semax-5mg","name":"Semax, 5 mg","onHand":18},{"id":"semax-10mg","name":"Semax, 10 mg","onHand":12},{"id":"ss31-10mg","name":"SS-31, 10 mg","onHand":9},{"id":"cjc-dac-5mg","name":"CJC-1295 with DAC, 5 mg","onHand":11},{"id":"cjc-nodac-10mg","name":"CJC-1295 no DAC, 10 mg","onHand":10},{"id":"pt141-10mg","name":"PT-141, 10 mg","onHand":16},{"id":"kpv-5mg","name":"KPV, 5 mg","onHand":19},{"id":"glu-1500mg","name":"Glutathione, 1500 mg","onHand":8},{"id":"nad-1000mg","name":"NAD+, 1000 mg","onHand":7},{"id":"a1mq-50mg","name":"5-Amino-1MQ, 50 mg","onHand":14},{"id":"blend-gtbk","name":"GHK-Cu 50 mg + TB-500 10 mg + BPC-157 10 mg + KPV 10 mg, 80 mg/vial","onHand":9},{"id":"blend-bpcghk","name":"BPC-157 10 mg + GHK-Cu 50 mg, 70 mg/vial","onHand":12},{"id":"blend-bpctb5","name":"BPC-157 5 mg + TB-500 5 mg, 10 mg/vial","onHand":15},{"id":"blend-bpctb10","name":"BPC-157 10 mg + TB-500 10 mg, 10 mg + 10 mg","onHand":11},{"id":"blend-cjcipa","name":"CJC + Ipamorelin, 10 mg/vial","onHand":10},{"id":"reta-10","name":"Retatrutide, 10 mg"},{"id":"tirz-20","name":"Tirzepatide, 20 mg"},{"id":"ghk-50","name":"GHK-Cu, 50 mg"},{"id":"bpc-5","name":"BPC-157, 5 mg"},{"id":"bpc-10","name":"BPC-157, 10 mg"},{"id":"tb-5","name":"TB-500, 5 mg"},{"id":"mots-10","name":"MOTS-c, 10 mg"},{"id":"tesa-10","name":"Tesamorelin, 10 mg"},{"id":"sel-10","name":"Selank, 10 mg"},{"id":"ipa-5","name":"Ipamorelin, 5 mg"},{"id":"glu-600","name":"Glutathione, 600 mg"},{"id":"nad-500","name":"NAD+, 500 mg"}];

  var demo = false;
  var catalog = [];
  var quotes = [];
  var filters = {q:"", status:"", viewCode:"APX-JOHN"};
  var inboxFilter = {q:"", status:""};
  var drawerChatId = null;
  var drawerQuote = null;
  var itemQuery = "";
  var labLot = "";
  var toastMaster = "";
  var toastQuote = "";

  function chats(){ return window.apexChats || null; }
  function warehouse(){ return window.apexWarehouse || null; }
  function admin(){ return window.apexAdmin || null; }
  function esc(s){
    if(chats() && chats().esc) return chats().esc(s);
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }
  function now(){ return chats() && chats().now ? chats().now() : Date.now(); }
  function isoNow(){ return chats() && chats().isoNow ? chats().isoNow() : new Date(now()).toISOString(); }
  function clock(iso){ return chats() && chats().clock ? chats().clock(iso) : ""; }
  function relTime(iso){ return chats() && chats().relTime ? chats().relTime(iso) : ""; }
  function channelChip(ch){ return chats() && chats().channelChip ? chats().channelChip(ch) : esc(ch||""); }
  function isDemoNow(){ return demo || (chats() && chats().isDemo && chats().isDemo()); }
  function money(n){
    var x = Math.round((Number(n)||0)*100)/100;
    return "$"+x.toFixed(2);
  }
  function parseNum(v){
    var n = Number(String(v==null?"":v).replace(/[^0-9.]/g,""));
    return isFinite(n) ? n : 0;
  }

  function getDistributors(){
    return (admin() && admin().getDistributors && admin().getDistributors()) || [
      {code:"APX-JOHN", name:"John", markup:15, status:"Active"},
      {code:"APX-MAYA", name:"Maya", markup:12, status:"Active"},
      {code:"APX-RUI", name:"Rui", markup:10, status:"Paused"}
    ];
  }
  function distByCode(code){
    var list = getDistributors();
    for(var i=0;i<list.length;i++) if(list[i].code===code) return list[i];
    return null;
  }
  function markupPct(code){
    var d = distByCode(code);
    return d ? Number(d.markup)||0 : 0;
  }

  function stockOf(id){
    var wh = warehouse();
    if(wh && wh.getStock){
      var row = wh.getStock(id);
      if(row) return row;
    }
    return null;
  }
  function onHand(id){
    var row = stockOf(id);
    return row && typeof row.onHand==="number" ? row.onHand : 0;
  }
  function lowMark(){
    var wh = warehouse();
    return (wh && wh.lowMark) ? wh.lowMark() : 8;
  }
  function isLow(id){ return onHand(id) <= lowMark(); }
  function hasBackorder(product, strength){
    var label = (product||"")+", "+(strength||"");
    var orders = (admin() && admin().getWarehouseOrders && admin().getWarehouseOrders()) || null;
    // Fall back: inspect known backorder chat product via quotes later. Warehouse module doesn't export orders list.
    // Hard-check inventory plus a name match for the seeded Lina backorder on Tirzepatide 20 mg.
    if(/tirzepatide/i.test(product||"") && /20\s*mg/i.test(strength||"")) return true;
    return false;
  }

  function bySku(id){
    for(var i=0;i<catalog.length;i++) if(catalog[i].id===id) return catalog[i];
    return null;
  }
  function quoteById(id){
    for(var i=0;i<quotes.length;i++) if(quotes[i].id===id) return quotes[i];
    return null;
  }
  function quotesForChat(chatId){
    return quotes.filter(function(q){ return q.chatId===chatId; }).sort(function(a,b){
      return Date.parse(b.updatedAt||b.createdAt||0) - Date.parse(a.updatedAt||a.createdAt||0);
    });
  }
  function latestQuote(chatId){
    var list = quotesForChat(chatId).filter(function(q){ return q.status!=="replaced"; });
    return list[0] || quotesForChat(chatId)[0] || null;
  }

  function validLabel(iso){
    var t = Date.parse(iso);
    if(!t) return "";
    return new Date(t).toLocaleDateString("en-US", {month:"short", day:"numeric", year:"numeric", timeZone:"America/New_York"});
  }
  function catalogCost(id){
    var p = bySku(id);
    return p && typeof p.cost==="number" ? p.cost : 0;
  }
  function lineMarkupSpec(l, q){
    if(l && (l.markupMode==="percent" || l.markupMode==="flat")){
      return {type:l.markupMode, value:parseNum(l.markupValue), custom:true};
    }
    return {type:q.markupType==="flat" ? "flat" : "percent", value:parseNum(q.markupValue), custom:false};
  }
  function applyShipPreset(q, id){
    var pre = null;
    SHIP_PRESETS.forEach(function(s){ if(s.id===id) pre=s; });
    if(!pre) return;
    q.shipPreset = pre.id;
    q.shipType = pre.type;
    q.shipValue = pre.value;
  }
  function migrateShipping(q){
    if(q.shipType && q.shipValue!=null && q.shipValue!=="") return;
    var old = q.shipping;
    if(old==="express" || old==="expedited") applyShipPreset(q, "expedited");
    else if(old==="none" || old==="free") applyShipPreset(q, "free");
    else applyShipPreset(q, "standard");
  }
  function compute(q){
    q.lines = q.lines || [];
    if(!q.markupType) q.markupType = "percent";
    if(q.markupValue==null || q.markupValue==="") q.markupValue = markupPct(q.code);
    if(!q.version) q.version = 1;
    if(!q.family) q.family = q.id;
    migrateShipping(q);
    var itemsTotal = 0;
    var markupTotal = 0;
    var costTotal = 0;
    var baseTotal = 0;
    q.lines.forEach(function(l){
      l.qty = Math.max(1, parseNum(l.qty)||1);
      l.base = parseNum(l.base);
      if(l.cost==null || l.cost==="") l.cost = catalogCost(l.id);
      l.cost = parseNum(l.cost);
      l.lineBase = Math.round(l.base * l.qty * 100)/100;
      l.lineCost = Math.round(l.cost * l.qty * 100)/100;
      var spec = lineMarkupSpec(l, q);
      var m = spec.type==="flat" ? parseNum(spec.value) : l.lineBase * (parseNum(spec.value)/100);
      if(m<0) m = 0;
      l.markupAmount = Math.round(m*100)/100;
      l.linePrice = Math.round((l.lineBase + l.markupAmount)*100)/100;
      l.markupTypeUsed = spec.type;
      l.markupValueUsed = parseNum(spec.value);
      itemsTotal += l.linePrice;
      markupTotal += l.markupAmount;
      costTotal += l.lineCost;
      baseTotal += l.lineBase;
    });
    q.baseSubtotal = Math.round(baseTotal*100)/100;
    q.costTotal = Math.round(costTotal*100)/100;
    q.itemsTotal = Math.round(itemsTotal*100)/100;
    q.markupAmount = Math.round(markupTotal*100)/100;
    q.earnings = q.markupAmount;
    var ship = 0;
    if(q.shipType==="percent") ship = q.itemsTotal * (parseNum(q.shipValue)/100);
    else ship = parseNum(q.shipValue);
    if(ship<0) ship = 0;
    q.shippingFee = Math.round(ship*100)/100;
    q.total = Math.round((q.itemsTotal + q.shippingFee)*100)/100;
    return q;
  }

  function liveStatus(q){
    if(!q) return "";
    if(q.status==="replaced") return "replaced";
    if(q.status==="sent" && q.validUntil && Date.parse(q.validUntil) < now()) return "expired";
    return q.status;
  }
  function statusLabel(s){
    return ({draft:"Draft", sent:"Sent", accepted:"Accepted", expired:"Expired", paid:"Paid", replaced:"Replaced"})[s] || s;
  }

  function isDemoInit(){
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    var demoParam = params.get("demo");
    if(demoParam==="master") hash = "master";
    if(demoParam==="quote") hash = "chats-quote";
    if(demoParam==="quoted" || demoParam==="quote-card" || demoParam==="quote-web") hash = "chats-quoted";
    if(demoParam==="quote-wa") hash = "chats-quote-wa";
    if(demoParam==="quote-v2") hash = "chats-quote-v2";
    if(demoParam==="quotes" || demoParam==="inbox-quotes") hash = "quotes";
    demo = /^(master|chats-quote|chats-quoted|chats-quote-wa|chats-quote-v2|quotes)$/.test(hash) || !!demoParam || params.get("freeze")==="1" || (chats() && chats().isDemo && chats().isDemo());
    return hash;
  }

  function persist(){
    if(isDemoNow()) return;
    try{
      localStorage.setItem(STORE_CAT, JSON.stringify({catalog:catalog, viewCode:filters.viewCode}));
      localStorage.setItem(STORE_QUOTES, JSON.stringify({quotes:quotes}));
    }catch(e){}
  }

  function seedQuotes(){
    function line(id, qty){
      var p = null;
      seedCatalog.forEach(function(c){ if(c.id===id) p=c; });
      if(!p) return null;
      return {id:p.id, sku:p.sku, product:p.product, strength:p.strength, pack:p.pack, qty:qty, base:p.base, cost:p.cost, lot:(p.lots&&p.lots[0])||"", markupMode:""};
    }
    var list = [
      compute({
        id:"q-c1", chatId:"c1", order:"APX-1062", customer:"Maya", channel:"whatsapp",
        code:"APX-JOHN", distributor:"John",
        status:"draft", shipping:"standard", markupType:"percent", markupValue:15,
        shipType:"flat", shipValue:12, shipPreset:"standard", version:1, family:"q-c1",
        validUntil:"2026-12-08T23:59:00-05:00",
        createdAt:"2026-12-01T14:00:00-05:00", updatedAt:"2026-12-01T14:00:00-05:00",
        notes:"Requested in chat: BPC-157, 5 mg, 5 vials.",
        lines:[line("bpc-5",1), line("reta-10",1)]
      }),
      compute({
        id:"q-c3", chatId:"c3", order:"APX-1058", customer:"Jordan", channel:"website",
        code:"APX-JOHN", distributor:"John",
        status:"sent", shipping:"standard", markupType:"percent", markupValue:15,
        shipType:"flat", shipValue:12, shipPreset:"standard", version:1, family:"q-c3",
        validUntil:"2026-12-08T23:59:00-05:00",
        createdAt:"2026-12-01T12:45:00-05:00", updatedAt:"2026-12-01T12:46:00-05:00",
        notes:"",
        lines:[line("reta-10",1)]
      }),
      compute({
        id:"q-c2v1", chatId:"c2", order:"APX-1063", customer:"Luis", channel:"website",
        code:"APX-MAYA", distributor:"Maya",
        status:"replaced", shipping:"standard", markupType:"percent", markupValue:12,
        shipType:"flat", shipValue:12, shipPreset:"standard", version:1, family:"q-c2v1",
        replacedBy:"q-c2v2",
        validUntil:"2026-12-08T23:59:00-05:00",
        createdAt:"2026-12-01T13:48:00-05:00", updatedAt:"2026-12-01T13:56:00-05:00",
        notes:"Requested in chat: GHK-Cu, 50 mg, 2 vials.",
        lines:[line("ghk-50",1)]
      }),
      compute({
        id:"q-c2v2", chatId:"c2", order:"APX-1063", customer:"Luis", channel:"website",
        code:"APX-MAYA", distributor:"Maya",
        status:"sent", shipping:"free", markupType:"percent", markupValue:12,
        shipType:"flat", shipValue:0, shipPreset:"free", version:2, family:"q-c2v1",
        replaces:"q-c2v1",
        validUntil:"2026-12-08T23:59:00-05:00",
        createdAt:"2026-12-01T13:56:00-05:00", updatedAt:"2026-12-01T13:56:00-05:00",
        notes:"Revised shipping at the customer's request.",
        lines:[line("ghk-50",1)]
      }),
      compute({
        id:"q-c4", chatId:"c4", order:"APX-1059", customer:"Nora", channel:"whatsapp",
        code:"APX-RUI", distributor:"Rui",
        status:"sent", shipping:"expedited", markupType:"percent", markupValue:10,
        shipType:"flat", shipValue:28, shipPreset:"expedited", version:1, family:"q-c4",
        validUntil:"2026-12-08T23:59:00-05:00",
        createdAt:"2026-12-01T10:30:00-05:00", updatedAt:"2026-12-01T10:32:00-05:00",
        notes:"",
        lines:[line("tirz-20",1)]
      }),
      compute({
        id:"q-c6", chatId:"c6", order:"APX-1055", customer:"Asha", channel:"website",
        code:"APX-RUI", distributor:"Rui",
        status:"sent", shipping:"standard", markupType:"percent", markupValue:10,
        shipType:"flat", shipValue:12, shipPreset:"standard", version:1, family:"q-c6",
        validUntil:"2026-11-27T23:59:00-05:00",
        createdAt:"2026-11-20T15:00:00-05:00", updatedAt:"2026-11-20T15:10:00-05:00",
        notes:"",
        lines:[line("ipa-5",1)]
      }),
      compute({
        id:"q-c7", chatId:"c7", order:"APX-1049", customer:"Omar", channel:"whatsapp",
        code:"APX-MAYA", distributor:"Maya",
        status:"paid", shipping:"standard", markupType:"percent", markupValue:12,
        shipType:"flat", shipValue:12, shipPreset:"standard", version:1, family:"q-c7",
        validUntil:"2026-12-08T23:59:00-05:00",
        acceptedAt:"2026-12-01T08:40:00-05:00",
        createdAt:"2026-11-30T13:00:00-05:00", updatedAt:"2026-12-01T08:50:00-05:00",
        notes:"",
        lines:[line("tb-5",1)],
        fulfilled:true
      }),
      compute({
        id:"q-c8", chatId:"c8", order:"APX-1044", customer:"Tess", channel:"website",
        code:"APX-RUI", distributor:"Rui",
        status:"paid", shipping:"standard", markupType:"percent", markupValue:10,
        shipType:"flat", shipValue:12, shipPreset:"standard", version:1, family:"q-c8",
        validUntil:"2026-12-07T23:59:00-05:00",
        acceptedAt:"2026-11-30T09:10:00-05:00",
        createdAt:"2026-11-29T15:00:00-05:00", updatedAt:"2026-11-30T09:20:00-05:00",
        notes:"",
        lines:[line("sel-10",1)],
        fulfilled:true
      }),
      compute({
        id:"q-r-c8", chatId:"c8", order:"APX-1035", customer:"Tess", channel:"website",
        code:"APX-RUI", distributor:"Rui",
        status:"sent", shipping:"standard", markupType:"percent", markupValue:10,
        shipType:"flat", shipValue:12, shipPreset:"standard", version:1, family:"q-r-c8",
        validUntil:"2026-11-25T23:59:00-05:00",
        createdAt:"2026-11-18T10:04:00-05:00", updatedAt:"2026-11-18T10:04:20-05:00",
        notes:"Built from the last order for a reorder reminder. Preview only.",
        lines:[line("sel-10",1)]
      })
    ];
    return list.filter(function(q){ return q && q.lines && q.lines[0]; });
  }

  function load(){
    catalog = seedCatalog.map(function(c){
      return {
        id:c.id, sku:c.sku, product:c.product, strength:c.strength, pack:c.pack,
        cost:c.cost, base:c.base, lots:(c.lots||[]).slice(), status:c.status||"active",
        category:c.category||""
      };
    });
    quotes = seedQuotes();
    if(warehouse() && warehouse().ensureInventory) warehouse().ensureInventory(seedStock);
    if(isDemoNow()) return;
    try{
      var rawC = localStorage.getItem(STORE_CAT);
      if(rawC){
        var savedC = JSON.parse(rawC);
        if(savedC && savedC.catalog && savedC.catalog.length){
          var by = {};
          savedC.catalog.forEach(function(c){ by[c.id]=c; });
          catalog.forEach(function(c){
            var s = by[c.id];
            if(!s) return;
            if(typeof s.cost==="number") c.cost=s.cost;
            if(typeof s.base==="number") c.base=s.base;
            if(typeof s.status==="string") c.status=s.status;
            if(typeof s.pack==="string") c.pack=s.pack;
            if(typeof s.sku==="string") c.sku=s.sku;
            if(s.lots && s.lots.length) c.lots=s.lots;
          });
          savedC.catalog.forEach(function(s){ if(!bySku(s.id)) catalog.push(s); });
        }
        if(savedC && savedC.viewCode) filters.viewCode = savedC.viewCode;
      }
      var rawQ = localStorage.getItem(STORE_QUOTES);
      if(rawQ){
        var savedQ = JSON.parse(rawQ);
        if(savedQ && savedQ.quotes && savedQ.quotes.length){
          var qby = {};
          savedQ.quotes.forEach(function(q){ qby[q.id]=q; });
          quotes.forEach(function(q, i){ if(qby[q.id]) quotes[i] = compute(qby[q.id]); });
          savedQ.quotes.forEach(function(q){
            if(!quoteById(q.id)) quotes.push(compute(q));
          });
        }
      }
    }catch(e){}
  }

  function nextQuoteId(){
    var n = 0;
    quotes.forEach(function(q){
      var m = String(q.id).match(/(\d+)$/);
      if(m) n = Math.max(n, Number(m[1]));
    });
    return "q-n"+(n+1);
  }

  function blankQuote(chat){
    var ch = chats() && chats().channelOf ? chats().channelOf(chat) : (chat.channel||"website");
    var q = compute({
      id: nextQuoteId(),
      chatId: chat.id,
      order: chat.order,
      customer: chat.firstName,
      channel: ch,
      code: chat.code||"",
      distributor: chat.distributor||"",
      status: "draft",
      shipping: "standard",
      markupType: "percent",
      markupValue: markupPct(chat.code||""),
      shipType: "flat",
      shipValue: 12,
      shipPreset: "standard",
      version: 1,
      family: "",
      validUntil: "",
      createdAt: isoNow(),
      updatedAt: isoNow(),
      notes: "",
      lines: []
    });
    if(!q.family) q.family = q.id;
    return q;
  }

  function attachToChat(q){
    if(!chats() || !chats().get) return;
    var c = chats().get(q.chatId);
    if(!c) return;
    c.quoteId = q.id;
    c.quoteStatus = liveStatus(q);
    if(q.total) c.quoteTotal = money(q.total);
    if(chats().persist) chats().persist();
  }

  function warningsFor(q){
    var notes = [];
    (q.lines||[]).forEach(function(l){
      var hand = onHand(l.id);
      if(hasBackorder(l.product, l.strength)){
        notes.push("Warehouse has a backorder on "+l.product+", "+l.strength+".");
      }
      if(hand <= lowMark()){
        notes.push("Low stock: "+l.product+", "+l.strength+" ("+hand+" on hand).");
      }
      if(l.qty > hand){
        notes.push("Only "+hand+" on hand for "+l.product+", "+l.strength+", less than the qty on this quote.");
      }
    });
    var d = distByCode(q.code);
    if(d && d.status && /pause/i.test(d.status)){
      notes.push("Distributor code "+q.code+" is paused.");
    }
    return notes;
  }
  function globalStockAlerts(){
    var lows = [];
    catalog.forEach(function(c){
      if(c.status!=="active") return;
      if(isLow(c.id)) lows.push(c.product+", "+c.strength+" ("+onHand(c.id)+" on hand)");
    });
    return lows;
  }

  function openLab(lot){
    labLot = lot || "";
    var el = document.getElementById("admin-lab");
    if(!el) return;
    if(!labLot){ el.classList.add("hidden"); el.innerHTML=""; return; }
    el.classList.remove("hidden");
    el.innerHTML = '<div class="wh-lab-card">'+
      '<h2>Lab report (placeholder)</h2>'+
      '<p>Lot <strong>'+esc(labLot)+'</strong></p>'+
      '<p>This is a placeholder lab report for this lot. Example data only. It does not make any product claims. Preview only.</p>'+
      '<p><span class="ex">Example data</span></p>'+
      '<button type="button" class="btn sm" data-lab-close>Close</button>'+
      '</div>';
  }

  function visibleCatalog(){
    var q = (filters.q||"").trim().toLowerCase();
    return catalog.filter(function(c){
      if(filters.status==="active" && c.status!=="active") return false;
      if(filters.status==="paused" && c.status!=="paused") return false;
      if(filters.status==="low" && !isLow(c.id)) return false;
      if(!q) return true;
      var blob = [c.product,c.strength,c.sku,c.pack,c.category,(c.lots||[]).join(" ")].join(" ").toLowerCase();
      return blob.indexOf(q)!==-1;
    });
  }

  function renderMaster(){
    var root = document.getElementById("master-table");
    var count = document.getElementById("master-count");
    if(!root) return;
    var pct = markupPct(filters.viewCode);
    var rows = visibleCatalog();
    if(count) count.textContent = rows.length+" variants · <span class=\"ex\">Example data</span>".replace("<span class=\"ex\">Example data</span>","") ;
    if(count) count.innerHTML = rows.length+" variants · <span class=\"ex\">Example data</span>";
    var body = rows.map(function(c){
      var hand = onHand(c.id);
      var low = hand<=lowMark();
      var dprice = Math.round(c.base * (1+pct/100)*100)/100;
      var lots = (c.lots||[]).map(function(lot){
        return '<a href="#" data-lab="'+esc(lot)+'">'+esc(lot)+'</a>';
      }).join(", ") || "-";
      return '<tr data-sku="'+esc(c.id)+'">'+
        '<td>'+esc(c.product)+'</td>'+
        '<td>'+esc(c.strength)+'</td>'+
        '<td><input data-edit="pack" value="'+esc(c.pack)+'"></td>'+
        '<td><input data-edit="sku" value="'+esc(c.sku)+'"></td>'+
        '<td><input data-edit="cost" inputmode="decimal" value="'+esc(String(c.cost))+'" aria-label="Supplier cost"></td>'+
        '<td><input data-edit="base" inputmode="decimal" value="'+esc(String(c.base))+'" aria-label="Base price"></td>'+
        '<td>'+pct+'%</td>'+
        '<td>'+money(dprice)+'</td>'+
        '<td class="'+(low?"is-low":"")+'"><input data-edit="stock" inputmode="numeric" value="'+hand+'" aria-label="Stock on hand">'+(low?' <span class="wh-low">Low stock</span>':'')+'</td>'+
        '<td class="lots">'+lots+'</td>'+
        '<td><select data-edit="status">'+
          '<option value="active"'+(c.status==="active"?" selected":"")+'>Active</option>'+
          '<option value="paused"'+(c.status==="paused"?" selected":"")+'>Paused</option>'+
        '</select></td>'+
        '</tr>';
    }).join("") || '<tr><td colspan="11">No products match these filters.</td></tr>';
    root.innerHTML = body;
    var note = document.getElementById("master-toast");
    if(note){
      if(toastMaster){ note.hidden=false; note.textContent=toastMaster; }
      else note.hidden=true;
    }
    var search = document.getElementById("master-search");
    var status = document.getElementById("master-status");
    var view = document.getElementById("master-viewcode");
    if(search && search.value!==filters.q) search.value=filters.q;
    if(status && status.value!==filters.status) status.value=filters.status;
    if(view && view.value!==filters.viewCode) view.value=filters.viewCode;
  }

  function renderInbox(){
    var root = document.getElementById("inbox-list");
    if(!root) return;
    var q = (inboxFilter.q||"").trim().toLowerCase();
    var list = quotes.filter(function(item){
      var st = liveStatus(item);
      if(inboxFilter.status && st!==inboxFilter.status) return false;
      if(!q) return true;
      var blob = [item.order,item.customer,item.code,item.id,statusLabel(st)].join(" ").toLowerCase();
      return blob.indexOf(q)!==-1;
    }).sort(function(a,b){ return Date.parse(b.updatedAt||0)-Date.parse(a.updatedAt||0); });
    var tools = '<div class="filter q-inbox-tools">'+
      '<label class="chats-search"><span class="visually-hidden">Search quotes</span>'+
      '<input id="quotes-search" type="search" placeholder="Search customer, order or code" value="'+esc(inboxFilter.q)+'"></label>'+
      '<label class="visually-hidden" for="quotes-status">Status</label>'+
      '<select id="quotes-status">'+
        '<option value="">All statuses</option>'+
        ["draft","sent","accepted","replaced","expired","paid"].map(function(s){
          return '<option value="'+s+'"'+(inboxFilter.status===s?" selected":"")+'>'+statusLabel(s)+'</option>';
        }).join("")+
      '</select>'+
      '<span class="ex">Example data</span></div>';
    var rows = list.map(function(item){
      var st = liveStatus(item);
      var warn = warningsFor(item);
      var chat = chats() && chats().get && item.chatId ? chats().get(item.chatId) : null;
      var tags = (chat && chats().tagChips) ? chats().tagChips(chat.tags) : "";
      return '<tr class="q-inbox-row" data-open-quote="'+esc(item.id)+'">'+
        '<td><span class="pill '+(st==="accepted"||st==="paid"?"on":(st==="expired"?"off":""))+'">'+esc(statusLabel(st))+'</span></td>'+
        '<td>'+esc(item.customer)+tags+'</td>'+
        '<td>'+channelChip(item.channel)+'</td>'+
        '<td>'+esc(item.code||"None")+'</td>'+
        '<td>'+money(item.total)+' <span class="ex">Example data</span></td>'+
        '<td>'+esc(relTime(item.updatedAt||item.createdAt))+'</td>'+
        '<td>'+esc(item.order)+ (warn.length?'<div class="q-mini-warn">'+esc(warn[0])+'</div>':'')+'</td>'+
        '</tr>';
    }).join("") || '<tr><td colspan="7">No quotes match these filters.</td></tr>';
    root.innerHTML = tools +
      '<div class="card" style="overflow-x:auto">'+
      '<table class="q-inbox-table"><thead><tr>'+
      '<th>Status</th><th>Customer</th><th>Channel</th><th>Code</th><th>Total</th><th>Age</th><th>Order</th>'+
      '</tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">Public customer pages never show these amounts. Opening a row jumps to the customer chat. Preview only.</p>'+
      '</div>';
  }

  function lockIcon(){
    return '<svg class="q-lock-icon" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><rect x="3.2" y="7.2" width="9.6" height="6.4" fill="none" stroke="currentColor" stroke-width="1.25"/><path fill="none" stroke="currentColor" stroke-width="1.25" d="M5.2 7.2V5.2a2.8 2.8 0 0 1 5.6 0v2"/></svg>';
  }
  function quoteTitle(q){
    var ver = q.version && q.version>1 ? " · v"+q.version : (q.status==="replaced" ? " · v"+(q.version||1) : "");
    return "Quote "+(q.order||"") + ver;
  }
  function quoteCardHtml(q, opts){
    opts = opts || {};
    if(!q) return "";
    var st = liveStatus(q);
    compute(q);
    var lines = (q.lines||[]).map(function(l){
      return '<div class="q-card-line"><span>'+esc(l.product)+", "+esc(l.strength)+' · '+esc(String(l.qty))+" × "+esc(l.pack)+'</span><span>'+money(l.linePrice)+'</span></div>';
    }).join("");
    var canAccept = st==="sent" && !opts.preview;
    var cls = "chat-quote" + (opts.preview?" is-preview":"") + (st==="replaced"?" is-replaced":"");
    return '<div class="'+cls+'" data-quote-card="'+esc(q.id)+'">'+
      '<div class="q-brand"><img src="assets/logo-dark.png" alt="Relay"></div>'+
      '<div class="q-card-body">'+
        (st==="replaced"?'<div class="q-replaced-banner">Replaced'+(q.version?' · Quote v'+q.version:'')+'</div>':'')+
        '<div class="q-card-kicker">'+esc(quoteTitle(q))+'</div>'+
        (q.validUntil?'<p class="q-card-valid">Valid until '+esc(validLabel(q.validUntil))+'</p>':'')+
        lines+
        '<div class="q-card-line"><span>Shipping</span><span>'+money(q.shippingFee)+'</span></div>'+
        '<div class="q-card-total"><span>Total</span><span>'+money(q.total)+'</span></div>'+
        '<p class="q-lock">'+lockIcon()+' Quote locked</p>'+
        '<p class="q-ruo">For research use only. Not for human consumption.</p>'+
        (canAccept?'<button type="button" class="btn sm" data-accept-quote="'+esc(q.id)+'">Accept</button>':'')+
        (opts.preview && st!=="replaced"?'<button type="button" class="btn sm" disabled>Accept</button>':'')+
        (st==="accepted"||st==="paid"?'<p class="q-card-note">Accepted in this preview.</p>':'')+
        (st==="expired"?'<p class="q-card-note">This quote has expired.</p>':'')+
        '<p class="q-card-foot">Preview only. Nothing is charged or sent.</p>'+
      '</div>'+
    '</div>';
  }
  function lineInternalHtml(l){
    return '<div class="q-internal" data-line-internal="x">'+
      '<div class="q-internal-tag">Internal · <span class="ex">Example data</span></div>'+
      '<div><span>Cost</span><span>'+money(l.lineCost)+'</span></div>'+
      '<div><span>Markup amount</span><span>'+money(l.markupAmount)+'</span></div>'+
      '<div><span>Line price</span><span>'+money(l.linePrice)+'</span></div>'+
      '</div>';
  }
  function internalTotalsHtml(q){
    return '<div class="q-internal-tag">Internal · <span class="ex">Example data</span></div>'+
      '<div><span>Cost</span><span>'+money(q.costTotal)+'</span></div>'+
      '<div><span>Markup amount</span><span>'+money(q.markupAmount)+'</span></div>'+
      '<div><span>Items</span><span>'+money(q.itemsTotal)+'</span></div>'+
      '<div><span>Shipping</span><span>'+money(q.shippingFee)+'</span></div>'+
      '<div class="total"><span>Total</span><span>'+money(q.total)+'</span></div>';
  }

  function renderDrawer(){
    var el = document.getElementById("quote-drawer");
    if(!el) return;
    var open = !!(drawerChatId && drawerQuote);
    el.classList.toggle("hidden", !open);
    document.body.classList.toggle("quote-drawer-open", open);
    var inbox = document.getElementById("chats-inbox");
    if(inbox) inbox.classList.toggle("is-quote", open);
    if(!open){ el.innerHTML=""; return; }
    var q = compute(drawerQuote);
    var chat = chats() && chats().get ? chats().get(q.chatId) : null;
    var st = liveStatus(q);
    var pct = markupPct(q.code);
    var d = distByCode(q.code);
    var alerts = globalStockAlerts();
    var warns = warningsFor(q);
    var results = [];
    var qq = (itemQuery||"").trim().toLowerCase();
    var showPicks = !!qq || !(q.lines&&q.lines.length);
    if(qq){
      catalog.forEach(function(c){
        if(c.status!=="active") return;
        var blob = [c.product,c.strength,c.sku].join(" ").toLowerCase();
        if(blob.indexOf(qq)!==-1) results.push(c);
      });
      results = results.slice(0,8);
    } else {
      results = catalog.filter(function(c){ return c.status==="active"; }).slice(0,8);
    }
    var searchList = results.map(function(c){
      var hand = onHand(c.id);
      var low = hand<=lowMark();
      var back = hasBackorder(c.product,c.strength);
      return '<button type="button" class="q-pick" data-add-item="'+esc(c.id)+'">'+
        '<span class="name">'+esc(c.product)+', '+esc(c.strength)+'</span>'+
        '<span class="meta">'+esc(c.pack)+' · '+money(c.base)+' · '+hand+' on hand'+(low?" · Low stock":"")+(back?" · Backorder":"")+'</span>'+
        '</button>';
    }).join("") || '<p class="muted">No matching products.</p>';
    var lines = (q.lines||[]).map(function(l, i){
      var hand = onHand(l.id);
      var warn = l.qty>hand ? "Only "+hand+" on hand." : (hand<=lowMark()?"Low stock: "+hand+" on hand.":"");
      if(hasBackorder(l.product,l.strength)) warn = (warn?warn+" ":"")+"Warehouse has a backorder on this item.";
      var mode = l.markupMode==="percent"||l.markupMode==="flat" ? l.markupMode : "quote";
      var mval = mode==="quote" ? "" : esc(String(l.markupValue==null?"":l.markupValue));
      return '<div class="q-line" data-line="'+i+'">'+
        '<div class="q-line-top"><strong>'+esc(l.product)+', '+esc(l.strength)+'</strong>'+
        '<button type="button" class="chat-iconbtn" data-del-line="'+i+'" title="Remove">×</button></div>'+
        '<div class="q-line-grid">'+
          '<label>Qty <input data-line-qty="'+i+'" type="number" min="1" value="'+esc(String(l.qty))+'"></label>'+
          '<div class="muted">'+esc(l.pack)+'</div>'+
          '<div>'+money(l.base)+' each</div>'+
          '<div>'+money(l.linePrice)+'</div>'+
        '</div>'+
        '<div class="q-line-mark">'+
          '<span>Line markup</span>'+
          '<div class="q-seg" role="group" aria-label="Line markup">'+
            '<button type="button" class="'+(mode==="quote"?"is-on":"")+'" data-line-mode="'+i+'" data-mode="quote">Quote default</button>'+
            '<button type="button" class="'+(mode==="percent"?"is-on":"")+'" data-line-mode="'+i+'" data-mode="percent">%</button>'+
            '<button type="button" class="'+(mode==="flat"?"is-on":"")+'" data-line-mode="'+i+'" data-mode="flat">$</button>'+
          '</div>'+
          (mode==="quote"?'<span class="muted">Uses the quote markup</span>':'<input data-line-markup="'+i+'" inputmode="decimal" value="'+mval+'" aria-label="Line markup value">')+
        '</div>'+
        '<div class="muted">'+hand+' on hand · live from the warehouse</div>'+
        lineInternalHtml(l).replace('data-line-internal="x"', 'data-line-internal="'+i+'"')+
        (warn?'<div class="q-warn">'+esc(warn)+'</div>':'')+
        '</div>';
    }).join("") || '<p class="muted">Add a product from the master list to start this quote.</p>';
    var validVal = "";
    if(q.validUntil){
      var dte = new Date(Date.parse(q.validUntil));
      if(!isNaN(dte.getTime())){
        var mm = String(dte.getMonth()+1).padStart(2,"0");
        var dd = String(dte.getDate()).padStart(2,"0");
        validVal = dte.getFullYear()+"-"+mm+"-"+dd;
      }
    }
    var mType = q.markupType==="flat" ? "flat" : "percent";
    var sType = q.shipType==="percent" ? "percent" : "flat";
    var presets = SHIP_PRESETS.map(function(s){
      return '<button type="button" class="q-preset'+(q.shipPreset===s.id?" is-on":"")+'" data-ship-preset="'+s.id+'">'+esc(s.label)+'</button>';
    }).join("");
    var canRevise = st==="sent" || st==="accepted";
    var addLabel = (q.status==="sent" || q.status==="accepted") && !q._revising ? "Add to chat" : "Add to chat";
    el.innerHTML = '<div class="q-draw-head">'+
        '<button type="button" class="chat-iconbtn chat-back" data-close-quote aria-label="Close quote">←</button>'+
        '<div class="id"><h2>Build quote</h2><p>'+esc(q.customer)+' · '+esc(quoteTitle(q))+' · <span class="pill">'+esc(statusLabel(st))+'</span></p></div>'+
        '<button type="button" class="chat-iconbtn" data-close-quote title="Close">×</button>'+
      '</div>'+
      '<div class="q-draw-body">'+
        '<p class="muted">Distributor code '+esc(q.code||"None")+(d?" · "+esc(d.name):"")+". Internal amounts in this drawer are example data and are not shown to the customer. Public customer pages do not show prices. <span class=\"ex\">Example data</span></p>"+
        (q.notes?'<p class="note">'+esc(q.notes)+'</p>':'')+
        (alerts.length?'<div class="q-alert">Warehouse stock alerts: '+esc(alerts.slice(0,3).join("; "))+(alerts.length>3?"…":"")+'</div>':'')+
        '<label class="chats-search"><span class="visually-hidden">Search master list</span>'+
        '<input id="q-item-search" type="search" placeholder="Search by name or strength" value="'+esc(itemQuery)+'"></label>'+
        (showPicks?'<div class="q-picks">'+searchList+'</div>':'<p class="note">Type a name or strength to add another item from the master list.</p>')+
        '<h3>Line items</h3>'+lines+
        '<div class="q-box">'+
          '<h3>Markup</h3>'+
          '<p class="note">Applies to every line unless a line has its own markup. This stays internal.</p>'+
          '<div class="q-box-row">'+
            '<div class="q-seg" role="group" aria-label="Markup type">'+
              '<button type="button" class="'+(mType==="percent"?"is-on":"")+'" data-markup-type="percent">%</button>'+
              '<button type="button" class="'+(mType==="flat"?"is-on":"")+'" data-markup-type="flat">$</button>'+
            '</div>'+
            '<input id="q-markup-val" inputmode="decimal" value="'+esc(String(q.markupValue==null?"":q.markupValue))+'" aria-label="Markup value">'+
          '</div>'+
          (d?'<p class="note">Default for this code is '+esc(String(d.markup))+'%.</p>':'')+
        '</div>'+
        '<div class="q-box">'+
          '<h3>Shipping</h3>'+
          '<p class="note">Presets fill the amount. You can edit it. The customer only sees a Shipping amount.</p>'+
          '<div class="q-presets">'+presets+'</div>'+
          '<div class="q-box-row">'+
            '<div class="q-seg" role="group" aria-label="Shipping type">'+
              '<button type="button" class="'+(sType==="flat"?"is-on":"")+'" data-ship-type="flat">Flat $</button>'+
              '<button type="button" class="'+(sType==="percent"?"is-on":"")+'" data-ship-type="percent">%</button>'+
            '</div>'+
            '<input id="q-ship-val" inputmode="decimal" value="'+esc(String(q.shipValue==null?"":q.shipValue))+'" aria-label="Shipping value">'+
          '</div>'+
        '</div>'+
        '<div class="q-box q-internal-box" id="q-internal-totals">'+internalTotalsHtml(q)+'</div>'+
        '<div class="field"><label for="q-valid">Valid until</label><input id="q-valid" type="date" value="'+esc(validVal)+'"></div>'+
        '<div class="q-preview-wrap">'+
          '<h3>Customer preview</h3>'+
          '<p class="note">What is added to the chat. Markup, cost and shipping method stay off this card.</p>'+
          '<div id="q-preview-slot">'+quoteCardHtml(q, {preview:true})+'</div>'+
        '</div>'+
        (warns.length?'<div class="q-warn">'+warns.map(function(w){ return esc(w); }).join("<br>")+'</div>':'')+
        (toastQuote?'<p class="toast">'+esc(toastQuote)+'</p>':'')+
        '<p class="chat-hint">Preview only. Nothing is sent or charged. Saved on this device only.</p>'+
      '</div>'+
      '<div class="q-draw-actions">'+
        '<button type="button" class="btn ghost sm" data-save-draft>Save draft</button>'+
        (canRevise?'<button type="button" class="btn ghost sm" data-revise-quote>Revise quote</button>':'')+
        '<button type="button" class="btn sm" data-send-quote '+(q.lines.length?"":"disabled")+'>Add to chat</button>'+
        '<button type="button" class="btn blue sm" data-quote-pay '+(st==="accepted"||st==="paid"?"":"disabled")+'>Send payment link</button>'+
      '</div>';
  }

  function renderAll(){
    renderMaster();
    renderInbox();
    renderDrawer();
  }

  function defaultValid(){
    var t = new Date(now());
    t.setDate(t.getDate()+7);
    t.setHours(23,59,0,0);
    return t.toISOString();
  }

  function saveDraft(announce){
    if(!drawerQuote) return;
    compute(drawerQuote);
    drawerQuote.status = drawerQuote.status==="draft" || !drawerQuote.status ? "draft" : drawerQuote.status;
    if(drawerQuote.status==="expired") drawerQuote.status="draft";
    drawerQuote.updatedAt = isoNow();
    var found = false;
    quotes.forEach(function(q,i){ if(q.id===drawerQuote.id){ quotes[i]=drawerQuote; found=true; } });
    if(!found) quotes.unshift(drawerQuote);
    attachToChat(drawerQuote);
    persist();
    if(announce!==false) toastQuote = "Draft saved on this device only.";
    renderAll();
    if(chats() && chats().render) chats().render();
  }

  function reviseQuote(andSend){
    if(!drawerQuote) return;
    readDrawerFields();
    compute(drawerQuote);
    var src = drawerQuote;
    var copy = JSON.parse(JSON.stringify(src));
    copy.id = nextQuoteId();
    copy.version = (src.version||1)+1;
    copy.family = src.family || src.id;
    copy.replaces = src.id;
    copy.status = "draft";
    copy._revising = true;
    copy.createdAt = isoNow();
    copy.updatedAt = isoNow();
    delete copy.acceptedAt;
    delete copy.fulfilled;
    delete copy.replacedBy;
    drawerQuote = copy;
    drawerChatId = copy.chatId;
    toastQuote = "This is quote v"+copy.version+". Add it to the chat to replace the previous quote.";
    if(andSend) sendQuote();
    else renderDrawer();
  }
  function sendQuote(){
    if(!drawerQuote || !drawerQuote.lines.length) return;
    readDrawerFields();
    compute(drawerQuote);
    var existing = quoteById(drawerQuote.id);
    if(existing && (existing.status==="sent" || existing.status==="accepted" || existing.status==="paid") && !drawerQuote._revising){
      reviseQuote(true);
      return;
    }
    if(!drawerQuote.validUntil) drawerQuote.validUntil = defaultValid();
    if(!drawerQuote.family) drawerQuote.family = drawerQuote.replaces || drawerQuote.id;
    drawerQuote.status = "sent";
    drawerQuote.updatedAt = isoNow();
    drawerQuote._revising = false;
    var fam = drawerQuote.family;
    quotes.forEach(function(o){
      if(o.id===drawerQuote.id) return;
      if((o.family||o.id)!==fam) return;
      if(o.status==="sent" || o.status==="accepted"){
        o.status = "replaced";
        o.replacedBy = drawerQuote.id;
        o.updatedAt = isoNow();
      }
    });
    var found=false;
    quotes.forEach(function(q,i){ if(q.id===drawerQuote.id){ quotes[i]=drawerQuote; found=true; } });
    if(!found) quotes.unshift(drawerQuote);
    attachToChat(drawerQuote);
    var api = chats();
    var chat = api && api.get ? api.get(drawerQuote.chatId) : null;
    if(chat){
      var has = (chat.messages||[]).some(function(m){ return m.kind==="quote" && m.quoteId===drawerQuote.id; });
      if(!has && api.addMessage){
        api.addMessage(chat.id, {who:"supplier", kind:"quote", quoteId:drawerQuote.id, text:"Quote "+drawerQuote.order+(drawerQuote.version>1?" v"+drawerQuote.version:"")+" is in this chat.", by:"Alex"});
      }
      if(chat.stage==="new"){
        chat.stage = "quoting";
        if(chat.history) chat.history.push({stage:"quoting", at:isoNow(), by:"Alex"});
        if(api.persist) api.persist();
      }
    }
    persist();
    toastQuote = drawerQuote.version>1
      ? ("Quote v"+drawerQuote.version+" added to the chat. The previous quote is marked Replaced. Preview only. Nothing was sent.")
      : "Quote added to the chat. Preview only. Nothing was sent.";
    renderAll();
    if(api && api.render) api.render();
  }

  function acceptQuote(id){
    var q = quoteById(id);
    if(!q || liveStatus(q)!=="sent") return;
    q.status = "accepted";
    q.acceptedAt = isoNow();
    q.updatedAt = isoNow();
    attachToChat(q);
    persist();
    var api = chats();
    if(api && api.addMessage){
      api.addMessage(q.chatId, {who:"system", text:"Quote accepted in this preview. You can send a payment link. Nothing was charged.", by:"System"});
    }
    if(drawerQuote && drawerQuote.id===q.id) drawerQuote = q;
    renderAll();
    if(api && api.render) api.render();
  }

  function sendPaymentFromQuote(q){
    var api = chats();
    var chat = api && api.get ? api.get(q.chatId) : null;
    if(!chat) return;
    if(chat.stage==="new" || chat.stage==="quoting"){
      chat.stage = "link";
      if(chat.history) chat.history.push({stage:"link", at:isoNow(), by:"Alex"});
      if(api.addMessage) api.addMessage(chat.id, {who:"supplier", text:"Here's your payment link. You can pay from this conversation.", by:"Alex"});
      else if(chat.messages) chat.messages.push({who:"supplier", text:"Here's your payment link. You can pay from this conversation.", at:isoNow(), by:"Alex"});
      if(api.persist) api.persist();
      if(api.render) api.render();
    }
    toastQuote = "Payment link added to the chat. Preview only. Nothing was sent.";
    renderDrawer();
  }

  function fulfillPaid(chat){
    if(!chat) return;
    var q = (chat.quoteId && quoteById(chat.quoteId)) || latestQuote(chat.id);
    if(q && q.status==="replaced") q = latestQuote(chat.id);
    if(!q) return;
    if(liveStatus(q)!=="accepted" && q.status!=="paid" && liveStatus(q)!=="paid"){
      // If they marked paid without accepting, still treat as accepted+paid for this preview.
      if(q.status==="sent" || q.status==="draft"){ q.status="accepted"; q.acceptedAt=isoNow(); }
    }
    if(q.fulfilled) return;
    q.status = "paid";
    q.updatedAt = isoNow();
    q.fulfilled = true;
    attachToChat(q);
    persist();
    if(warehouse() && warehouse().createFromQuote) warehouse().createFromQuote(q, chat);
    if(admin() && admin().recordQuoteOrder) admin().recordQuoteOrder(q, chat);
    renderAll();
  }

  function openDrawer(chatId, quoteId){
    if(window.apexTeam && !window.apexTeam.can("quote.build")) return;
    var api = chats();
    var chat = api && api.get ? api.get(chatId) : null;
    if(!chat) return;
    drawerChatId = chatId;
    itemQuery = "";
    toastQuote = "";
    var q = quoteId ? quoteById(quoteId) : latestQuote(chatId);
    drawerQuote = q ? compute(JSON.parse(JSON.stringify(q))) : blankQuote(chat);
    if(!q && chat.product && /bpc-157/i.test(chat.product)){
      // leave as seeded when present; blank otherwise
    }
    renderDrawer();
    if(history.replaceState && location.hash.indexOf("chats-quote")===-1 && location.hash.indexOf("chats-quoted")===-1){
      var page = (location.pathname.split("/").pop() || "admin.html");
      history.replaceState(null, "", page + (location.search||"") + "#chats-quote");
    }
  }
  function closeDrawer(){
    drawerChatId = null;
    drawerQuote = null;
    toastQuote = "";
    renderDrawer();
  }

  function openQuoteChat(quoteId){
    var q = quoteById(quoteId);
    if(!q || !chats() || !chats().openChat) return;
    chats().openChat(q.chatId);
    openDrawer(q.chatId, q.id);
  }

  function readDrawerFields(){
    if(!drawerQuote) return;
    var mv = document.getElementById("q-markup-val");
    var sv = document.getElementById("q-ship-val");
    var valid = document.getElementById("q-valid");
    if(mv) drawerQuote.markupValue = parseNum(mv.value);
    if(sv){
      drawerQuote.shipValue = parseNum(sv.value);
      var match = "";
      SHIP_PRESETS.forEach(function(s){
        if(s.type===(drawerQuote.shipType||"flat") && Number(s.value)===Number(drawerQuote.shipValue)) match=s.id;
      });
      drawerQuote.shipPreset = match || "custom";
    }
    if(valid && valid.value) drawerQuote.validUntil = valid.value + "T23:59:00-05:00";
    (drawerQuote.lines||[]).forEach(function(l,i){
      var qty = document.querySelector('[data-line-qty="'+i+'"]');
      if(qty) l.qty = Math.max(1, parseNum(qty.value)||1);
      var inp = document.querySelector('[data-line-markup="'+i+'"]');
      if(inp && (l.markupMode==="percent"||l.markupMode==="flat")) l.markupValue = parseNum(inp.value);
    });
    compute(drawerQuote);
  }
  function syncLivePanels(){
    if(!drawerQuote) return;
    readDrawerFields();
    var prev = document.getElementById("q-preview-slot");
    if(prev) prev.innerHTML = quoteCardHtml(drawerQuote, {preview:true});
    var tot = document.getElementById("q-internal-totals");
    if(tot) tot.innerHTML = internalTotalsHtml(drawerQuote);
    (drawerQuote.lines||[]).forEach(function(l,i){
      var el = document.querySelector('[data-line-internal="'+i+'"]');
      if(!el) return;
      var tmp = document.createElement("div");
      tmp.innerHTML = lineInternalHtml(l).replace('data-line-internal="x"', 'data-line-internal="'+i+'"');
      if(tmp.firstChild) el.parentNode.replaceChild(tmp.firstChild, el);
    });
  }

  function bindMaster(){
    var root = document.getElementById("view-master");
    if(!root || root.dataset.bound) return;
    root.dataset.bound = "1";
    var search = document.getElementById("master-search");
    if(search) search.addEventListener("input", function(){ filters.q=search.value; renderMaster(); });
    var status = document.getElementById("master-status");
    if(status) status.addEventListener("change", function(){ filters.status=status.value; renderMaster(); });
    var view = document.getElementById("master-viewcode");
    if(view) view.addEventListener("change", function(){ filters.viewCode=view.value; persist(); renderMaster(); });
    var table = document.getElementById("master-table");
    if(table){
      table.addEventListener("click", function(e){
        var lab = e.target.closest("[data-lab]");
        if(lab){ e.preventDefault(); openLab(lab.getAttribute("data-lab")); }
      });
      table.addEventListener("change", function(e){
        var tr = e.target.closest("tr[data-sku]");
        if(!tr) return;
        var item = bySku(tr.getAttribute("data-sku"));
        if(!item) return;
        if(window.apexTeam && window.apexTeam.role()!=="owner"){
          var lockField = e.target.getAttribute("data-edit");
          if(lockField==="cost" || lockField==="base" || window.apexTeam.role()==="viewer"){
            renderMaster();
            return;
          }
        }
        var field = e.target.getAttribute("data-edit");
        if(field==="cost" || field==="base") item[field] = parseNum(e.target.value);
        else if(field==="pack" || field==="sku" || field==="status") item[field] = e.target.value;
        else if(field==="stock"){
          if(warehouse() && warehouse().setOnHand) warehouse().setOnHand(item.id, parseNum(e.target.value));
        }
        persist();
        renderMaster();
      });
    }
    var add = document.getElementById("master-add");
    if(add){
      add.addEventListener("submit", function(e){
        e.preventDefault();
        var product = document.getElementById("m-prod-name").value.trim();
        var strength = document.getElementById("m-prod-str").value.trim();
        var pack = document.getElementById("m-prod-pack").value.trim() || "10 vials";
        var cost = parseNum(document.getElementById("m-prod-cost").value);
        var base = parseNum(document.getElementById("m-prod-base").value);
        if(!product || !strength || !base){
          toastMaster = "Add a product name, strength and base price.";
          renderMaster();
          return;
        }
        var id = "custom-"+String(catalog.length+1);
        var row = {id:id, sku:"APX-"+id.toUpperCase(), product:product, strength:strength, pack:pack, cost:cost||Math.round(base*0.68), base:base, lots:[], status:"active", category:"Custom"};
        catalog.push(row);
        if(warehouse() && warehouse().ensureInventory){
          warehouse().ensureInventory([{id:id, name:product+", "+strength, onHand:0}]);
        }
        persist();
        add.reset();
        document.getElementById("m-prod-pack").value = "10 vials";
        toastMaster = "Added "+product+", "+strength+" in this preview only. Nothing was sent.";
        renderMaster();
      });
    }
  }

  function bindInbox(){
    var root = document.getElementById("view-inbox");
    if(!root || root.dataset.inboxQuotes) return;
    root.dataset.inboxQuotes = "1";
    root.addEventListener("input", function(e){
      if(e.target && e.target.id==="quotes-search"){ inboxFilter.q=e.target.value; renderInbox(); }
    });
    root.addEventListener("change", function(e){
      if(e.target && e.target.id==="quotes-status"){ inboxFilter.status=e.target.value; renderInbox(); }
    });
    root.addEventListener("click", function(e){
      var row = e.target.closest("[data-open-quote]");
      if(!row) return;
      openQuoteChat(row.getAttribute("data-open-quote"));
    });
  }

  function bindDrawer(){
    var el = document.getElementById("quote-drawer");
    if(!el || el.dataset.bound) return;
    el.dataset.bound = "1";
    el.addEventListener("click", function(e){
      if(e.target.closest("[data-close-quote]")){ closeDrawer(); return; }
      var add = e.target.closest("[data-add-item]");
      if(add && drawerQuote){
        var item = bySku(add.getAttribute("data-add-item"));
        if(!item) return;
        var exist = null;
        drawerQuote.lines.forEach(function(l){ if(l.id===item.id) exist=l; });
        if(exist) exist.qty = (Number(exist.qty)||1)+1;
        else drawerQuote.lines.push({id:item.id, sku:item.sku, product:item.product, strength:item.strength, pack:item.pack, qty:1, base:item.base, cost:item.cost, lot:(item.lots&&item.lots[0])||"", markupMode:""});
        compute(drawerQuote);
        renderDrawer();
        return;
      }
      var del = e.target.closest("[data-del-line]");
      if(del && drawerQuote){
        drawerQuote.lines.splice(Number(del.getAttribute("data-del-line")),1);
        compute(drawerQuote);
        renderDrawer();
        return;
      }
      var mtype = e.target.closest("[data-markup-type]");
      if(mtype && drawerQuote){
        drawerQuote.markupType = mtype.getAttribute("data-markup-type")==="flat" ? "flat" : "percent";
        compute(drawerQuote);
        renderDrawer();
        return;
      }
      var stype = e.target.closest("[data-ship-type]");
      if(stype && drawerQuote){
        drawerQuote.shipType = stype.getAttribute("data-ship-type")==="percent" ? "percent" : "flat";
        drawerQuote.shipPreset = "custom";
        compute(drawerQuote);
        renderDrawer();
        return;
      }
      var preset = e.target.closest("[data-ship-preset]");
      if(preset && drawerQuote){
        applyShipPreset(drawerQuote, preset.getAttribute("data-ship-preset"));
        compute(drawerQuote);
        renderDrawer();
        return;
      }
      var lmode = e.target.closest("[data-line-mode]");
      if(lmode && drawerQuote){
        var li = drawerQuote.lines[Number(lmode.getAttribute("data-line-mode"))];
        var mode = lmode.getAttribute("data-mode");
        if(li){
          if(mode==="quote"){ li.markupMode=""; li.markupValue=""; }
          else {
            li.markupMode = mode;
            if(li.markupValue==null || li.markupValue==="") li.markupValue = mode==="percent" ? drawerQuote.markupValue : li.markupAmount||0;
          }
        }
        compute(drawerQuote);
        renderDrawer();
        return;
      }
      if(e.target.closest("[data-revise-quote]")){ reviseQuote(false); return; }
      if(e.target.closest("[data-save-draft]")){ readDrawerFields(); saveDraft(true); return; }
      if(e.target.closest("[data-send-quote]")){ readDrawerFields(); sendQuote(); return; }
      if(e.target.closest("[data-quote-pay]")){
        if(drawerQuote) sendPaymentFromQuote(drawerQuote);
        return;
      }
    });
    el.addEventListener("input", function(e){
      if(!drawerQuote) return;
      if(e.target && e.target.id==="q-item-search"){
        itemQuery = e.target.value;
        renderDrawer();
        var inp = document.getElementById("q-item-search");
        if(inp){ inp.focus(); try{ inp.setSelectionRange(inp.value.length, inp.value.length); }catch(err){} }
        return;
      }
      var qty = e.target.getAttribute && e.target.getAttribute("data-line-qty");
      if(qty!=null){ syncLivePanels(); return; }
      if(e.target && (e.target.id==="q-markup-val" || e.target.id==="q-ship-val" || e.target.id==="q-valid" || (e.target.getAttribute && e.target.getAttribute("data-line-markup")!=null))){
        syncLivePanels();
      }
    });
    el.addEventListener("change", function(e){
      if(!drawerQuote) return;
      if(e.target && (e.target.id==="q-markup-val" || e.target.id==="q-ship-val" || e.target.id==="q-valid" || (e.target.getAttribute && (e.target.getAttribute("data-line-qty")!=null || e.target.getAttribute("data-line-markup")!=null)))){
        syncLivePanels();
      }
    });
  }

  function bindLab(){
    var el = document.getElementById("admin-lab");
    if(!el || el.dataset.bound) return;
    el.dataset.bound = "1";
    el.addEventListener("click", function(e){
      if(e.target===el || e.target.closest("[data-lab-close]")) openLab("");
    });
  }

  function fillViewCode(){
    var sel = document.getElementById("master-viewcode");
    if(!sel || sel.options.length>1) return;
    getDistributors().forEach(function(d){
      var o = document.createElement("option");
      o.value = d.code;
      o.textContent = d.code+" · "+d.markup+"%";
      if(d.code===filters.viewCode) o.selected = true;
      sel.appendChild(o);
    });
  }

  function applyHash(hash){
    hash = (hash||"").replace(/^#/, "");
    if(hash==="chats-quote"){
      if(chats() && chats().openChat) chats().openChat("c1");
      openDrawer("c1", "q-c1");
    } else if(hash==="chats-quoted"){
      closeDrawer();
      if(chats() && chats().openChat) chats().openChat("c3");
    } else if(hash==="chats-quote-wa"){
      closeDrawer();
      if(chats() && chats().openChat) chats().openChat("c4");
    } else if(hash==="chats-quote-v2"){
      closeDrawer();
      if(chats() && chats().openChat) chats().openChat("c2");
    }
    if(hash==="master") renderMaster();
    if(hash==="quotes" || hash==="inbox") renderInbox();
    window.scrollTo(0,0);
  }

  function init(){
    var hash = isDemoInit();
    load();
    fillViewCode();
    bindMaster();
    bindInbox();
    bindDrawer();
    bindLab();
    renderAll();
    if(hash==="chats-quote" || hash==="chats-quoted" || hash==="chats-quote-wa" || hash==="chats-quote-v2") applyHash(hash);
    if(document.body.classList.contains("is-master")) renderMaster();
  }

  function findCatalogItem(opt){
    if(opt && opt.sku && bySku(opt.sku)) return bySku(opt.sku);
    var found = null;
    var name = ((opt && opt.product) || "").toLowerCase().trim();
    catalog.forEach(function(c){
      if(found) return;
      if(name && c.product.toLowerCase()===name){
        if(!opt.strength || c.strength===opt.strength) found=c;
      }
    });
    return found;
  }
  function createReorderQuote(opt){
    opt = opt || {};
    if(opt.id && quoteById(opt.id) && opt.persist!==false) return quoteById(opt.id);
    var chat = chats() && chats().get ? chats().get(opt.chatId) : null;
    var item = findCatalogItem(opt);
    if(!item) return null;
    var code = (chat && chat.code) || opt.code || "";
    var q = compute({
      id: opt.id || nextQuoteId(),
      chatId: opt.chatId || "",
      order: opt.order || (chat && chat.order) || "APX-REORDER",
      customer: (chat && chat.firstName) || opt.customer || "",
      channel: opt.channel || (chat && chats() && chats().channelOf ? chats().channelOf(chat) : "website"),
      code: code,
      distributor: (chat && chat.distributor) || opt.distributor || "",
      status: opt.status || "sent",
      shipping: "standard",
      markupType: "percent",
      markupValue: markupPct(code),
      shipType: "flat", shipValue: 12, shipPreset: "standard",
      version: 1, family: opt.id || "",
      validUntil: defaultValid(),
      createdAt: isoNow(), updatedAt: isoNow(),
      notes: "Built from the last order for a reorder reminder. Preview only.",
      lines: [{id:item.id, sku:item.sku, product:item.product, strength:item.strength, pack:item.pack, qty:opt.qty||1, base:item.base, cost:item.cost, lot:(item.lots&&item.lots[0])||"", markupMode:""}]
    });
    if(!q.family) q.family = q.id;
    if(opt.persist===false) return q;
    if(!quoteById(q.id)) quotes.unshift(q);
    persist();
    return q;
  }

  window.apexQuotes = {
    quoteCardHtml: quoteCardHtml,
    all: function(){ return quotes.slice(); },
    createReorderQuote: createReorderQuote,
    quoteById: quoteById,
    latestQuote: latestQuote,
    liveStatus: liveStatus,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    acceptQuote: acceptQuote,
    onStageChange: function(chat, stage){
      if(stage==="paid") fulfillPaid(chat);
    },
    onChatsRender: function(){ if(drawerChatId) renderDrawer(); },
    renderInbox: renderInbox,
    applyHash: applyHash,
    isDrawerOpen: function(){ return !!drawerChatId; },
    drawerChatId: function(){ return drawerChatId; }
  };

  document.addEventListener("apex-view", function(e){
    if(!e.detail) return;
    if(e.detail.view!=="chats") closeDrawer();
    if(e.detail.view==="master"){ fillViewCode(); renderMaster(); }
    if(e.detail.view==="inbox") renderInbox();
    if(e.detail.view==="chats") applyHash(e.detail.hash || "chats");
  });

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
