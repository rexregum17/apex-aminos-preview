/* Preview mockup only. Supplier payouts, holds and statements. Example data.
   Single-tier only, not an MLM. Nothing is transferred. Demo and ?freeze=1 skip persist. */
(function(){
  var STORE = "apexAdminPayouts2";
  var demo = false;
  var toast = "";
  var tab = "upcoming";
  var statement = "APX-JOHN";
  var payouts = [];
  var holds = [];

  function isDemoNow(){
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    var demoParam = params.get("demo");
    if(demoParam==="payouts") hash = "payouts";
    if(demoParam==="payouts-statement") hash = "payouts-statement";
    demo = !!demoParam || params.get("freeze")==="1";
    return {demo:demo, hash:hash};
  }
  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function money(n){ return "$"+Number(n).toFixed(2).replace(/\.00$/,""); }
  function seed(){
    payouts = [
      {id:"p-john-nov", name:"John Ellis", code:"APX-JOHN", period:"Nov 1 to Nov 30, 2026", due:"Dec 15, 2026", gross:310, hold:40, net:270, status:"Due"},
      {id:"p-maya-nov", name:"Maya Chen", code:"APX-MAYA", period:"Nov 1 to Nov 30, 2026", due:"Dec 15, 2026", gross:180, hold:0, net:180, status:"Due"},
      {id:"p-john-oct", name:"John Ellis", code:"APX-JOHN", period:"Oct 1 to Oct 31, 2026", due:"Nov 15, 2026", gross:420, hold:0, net:420, status:"Paid", paidAt:"Nov 15, 2026"},
      {id:"p-maya-oct", name:"Maya Chen", code:"APX-MAYA", period:"Oct 1 to Oct 31, 2026", due:"Nov 15, 2026", gross:240, hold:0, net:240, status:"Paid", paidAt:"Nov 15, 2026"},
      {id:"p-rui-oct", name:"Rui Patel", code:"APX-RUI", period:"Oct 1 to Oct 31, 2026", due:"Nov 15, 2026", gross:80, hold:0, net:80, status:"Paid", paidAt:"Nov 15, 2026"}
    ];
    holds = [
      {id:"h1", code:"APX-JOHN", name:"John Ellis", order:"APX-1043", customer:"Bo", reason:"Reship after a warehouse problem hold", amount:40, period:"Nov 1 to Nov 30, 2026", payoutId:"p-john-nov"}
    ];
  }
  function persist(){
    if(demo) return;
    try{ localStorage.setItem(STORE, JSON.stringify({payouts:payouts})); }catch(e){}
  }
  function load(){
    seed();
    if(demo) return;
    try{
      var raw = localStorage.getItem(STORE);
      if(!raw) return;
      var saved = JSON.parse(raw);
      if(saved && saved.payouts){
        var by = {};
        payouts.forEach(function(p){ by[p.id]=p; });
        saved.payouts.forEach(function(s){ if(by[s.id] && s.status) by[s.id].status = s.status; });
      }
    }catch(e){}
  }
  function byId(id){
    for(var i=0;i<payouts.length;i++) if(payouts[i].id===id) return payouts[i];
    return null;
  }
  function pill(status){
    var cls = "pill";
    if(status==="Paid") cls += " on";
    if(status==="Due") cls += " off";
    return '<span class="'+cls+'">'+esc(status)+'</span>';
  }
  function statements(){
    return {
      "APX-JOHN": {
        name:"John Ellis", code:"APX-JOHN", period:"Nov 1 to Nov 30, 2026",
        lines:[
          {order:"APX-1042", details:"Retatrutide, 10 mg", share:48, status:"Paid"},
          {order:"APX-1040", details:"Tirzepatide, 15 mg", share:52, status:"Paid"},
          {order:"APX-1039", details:"GHK-Cu, 100 mg", share:36, status:"Shipped"},
          {order:"APX-1033", details:"MOTS-c, 20 mg", share:30, status:"Shipped"},
          {order:"APX-1028", details:"BPC-157, 5 mg", share:44, status:"Delivered"},
          {order:"APX-1024", details:"Retatrutide, 10 mg", share:100, status:"Delivered"}
        ],
        holds:[{order:"APX-1043", details:"Reship hold, GHK-Cu, 50 mg (Bo)", share:-40}]
      },
      "APX-MAYA": {
        name:"Maya Chen", code:"APX-MAYA", period:"Nov 1 to Nov 30, 2026",
        lines:[
          {order:"APX-1047", details:"Selank, 10 mg", share:42, status:"Paid"},
          {order:"APX-1037", details:"TB-500, 10 mg", share:58, status:"Shipped"},
          {order:"APX-1030", details:"BPC-157, 10 mg", share:80, status:"Delivered"}
        ],
        holds:[]
      },
      "APX-RUI": {
        name:"Rui Patel", code:"APX-RUI", period:"Nov 1 to Nov 30, 2026",
        lines:[],
        holds:[],
        note:"No paid orders in this period, so there is no upcoming payout."
      }
    };
  }

  function downloadCsv(name, lines){
    var blob = new Blob([lines.join("\n")], {type:"text/csv"});
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(function(){ try{ URL.revokeObjectURL(a.href); }catch(e){} }, 500);
  }

  function exportQueue(){
    if(window.apexTeam && window.apexTeam.role()==="viewer") return;
    var lines = ["example_data,yes","name,code,period,due,gross,hold,net,status"];
    payouts.forEach(function(p){
      lines.push([p.name,p.code,p.period,p.due,p.gross,p.hold,p.net,p.status].join(","));
    });
    downloadCsv("apex-payouts-example.csv", lines);
    toast = "Downloaded apex-payouts-example.csv. The file is example data only. Nothing was sent to a bank.";
    render();
  }
  function exportStatement(code){
    if(window.apexTeam && window.apexTeam.role()==="viewer") return;
    var st = statements()[code];
    if(!st) return;
    var lines = ["example_data,yes","distributor,code,period,order,details,share"];
    st.lines.forEach(function(l){
      lines.push([st.name,st.code,st.period,l.order,l.details,l.share].join(","));
    });
    st.holds.forEach(function(l){
      lines.push([st.name,st.code,st.period,l.order,l.details,l.share].join(","));
    });
    var net = st.lines.reduce(function(n,l){ return n+l.share; },0) + st.holds.reduce(function(n,l){ return n+l.share; },0);
    lines.push([st.name,st.code,st.period,"","","NET_"+net].join(","));
    downloadCsv("apex-statement-"+code+"-example.csv", lines);
    toast = "Downloaded apex-statement-"+code+"-example.csv. The file is example data only.";
    render();
  }

  function render(){
    var root = document.getElementById("payouts-root");
    if(!root) return;
    var due = payouts.filter(function(p){ return p.status==="Due"; });
    var paid = payouts.filter(function(p){ return p.status==="Paid"; });
    var grossDue = due.reduce(function(n,p){ return n+p.gross; },0);
    var holdDue = due.reduce(function(n,p){ return n+p.hold; },0);
    var netDue = due.reduce(function(n,p){ return n+p.net; },0);
    var upcomingRows = due.map(function(p){
      var action = (window.apexTeam && window.apexTeam.role()==="viewer") ? "" :
        '<button class="btn sm" type="button" data-pay-mark="'+esc(p.id)+'">Mark paid</button>';
      return '<tr><td>'+esc(p.name)+'</td><td>'+esc(p.code)+'</td><td>'+esc(p.period)+'</td>'+
        '<td>'+money(p.gross)+'</td><td>'+(p.hold?("−"+money(p.hold)):"$0")+'</td>'+
        '<td>'+money(p.net)+' <span class="ex">Example</span></td>'+
        '<td>'+esc(p.due)+'</td><td>'+pill(p.status)+'</td><td>'+action+'</td></tr>';
    }).join("");
    var pastRows = paid.map(function(p){
      return '<tr><td>'+esc(p.name)+'</td><td>'+esc(p.code)+'</td><td>'+esc(p.period)+'</td>'+
        '<td>'+money(p.net)+' <span class="ex">Example</span></td><td>'+esc(p.paidAt||p.due)+'</td><td>'+pill(p.status)+'</td></tr>';
    }).join("");
    var holdRows = holds.map(function(h){
      return '<tr><td>'+esc(h.name)+'</td><td>'+esc(h.order)+'</td><td>'+esc(h.customer)+'</td>'+
        '<td>'+esc(h.reason)+'</td><td>−'+money(h.amount)+' <span class="ex">Example</span></td><td>'+esc(h.period)+'</td></tr>';
    }).join("") || '<tr><td colspan="6">No holds in this preview.</td></tr>';
    var stMap = statements();
    var st = stMap[statement] || stMap["APX-JOHN"];
    var stLines = st.lines.map(function(l){
      return '<tr><td>'+esc(l.order)+'</td><td>'+esc(l.details)+'</td><td>'+esc(l.status||"")+'</td><td>'+money(l.share)+' <span class="ex">Example</span></td></tr>';
    }).join("") || '<tr><td colspan="4">No paid orders in this period.</td></tr>';
    var stHolds = st.holds.map(function(l){
      return '<tr><td>'+esc(l.order)+'</td><td>'+esc(l.details)+'</td><td>Hold</td><td>'+money(l.share)+' <span class="ex">Example</span></td></tr>';
    }).join("");
    var stGross = st.lines.reduce(function(n,l){ return n+l.share; },0);
    var stHold = st.holds.reduce(function(n,l){ return n+l.share; },0);
    var opts = Object.keys(stMap).map(function(code){
      return '<option value="'+esc(code)+'"'+(statement===code?" selected":"")+'>'+esc(stMap[code].name)+' · '+esc(code)+'</option>';
    }).join("");

    root.innerHTML = '<h1>Payouts</h1>'+
      '<p class="lead">The payout schedule, upcoming and past payouts, holds for returns or reships, and per-distributor statements. A hold comes off the next payout. This program is single-tier: distributors earn only on their own customers\' orders. It is not an MLM. <span class="ex">Example data</span></p>'+
      (toast?'<p class="toast">'+esc(toast)+'</p>':'')+
      '<div class="kpis">'+
        '<div class="kpi"><div class="l">Next payout date</div><div class="v">Dec 15, 2026</div><div class="s">Monthly on the 15th · <span class="ex">Example data</span></div></div>'+
        '<div class="kpi"><div class="l">Gross due</div><div class="v">'+money(grossDue)+'</div><div class="s">Before holds · <span class="ex">Example data</span></div></div>'+
        '<div class="kpi"><div class="l">Holds</div><div class="v">−'+money(holdDue)+'</div><div class="s">Returns and reships · <span class="ex">Example data</span></div></div>'+
        '<div class="kpi"><div class="l">Net going out</div><div class="v">'+money(netDue)+'</div><div class="s">Gross minus holds · <span class="ex">Example data</span></div></div>'+
      '</div>'+
      '<div class="card" style="margin-bottom:16px">'+
        '<h2>Payout schedule</h2>'+
        '<p>Payouts go out on the 15th of each month for paid orders in the prior calendar month. John\'s November gross is $310.00. A $40.00 reship hold on APX-1043 reduces the Dec 15 payout to $270.00. Maya has no holds, so her $180.00 is unchanged. <span class="ex">Example data</span></p>'+
      '</div>'+
      '<div class="sr-tools">'+
        '<button type="button" class="chip-btn'+(tab==="upcoming"?" is-on":"")+'" data-po-tab="upcoming">Upcoming</button>'+
        '<button type="button" class="chip-btn'+(tab==="past"?" is-on":"")+'" data-po-tab="past">Past payouts</button>'+
        '<button type="button" class="chip-btn'+(tab==="holds"?" is-on":"")+'" data-po-tab="holds">Holds</button>'+
        '<button type="button" class="chip-btn'+(tab==="statement"?" is-on":"")+'" data-po-tab="statement">Statements</button>'+
        '<button type="button" class="btn ghost sm" id="export-csv" data-po-export>Export payouts CSV</button>'+
      '</div>'+
      (tab==="upcoming"?'<div class="card" style="overflow-x:auto"><table class="rem-table"><thead><tr><th>Distributor</th><th>Code</th><th>Period</th><th>Gross</th><th>Hold</th><th>Net</th><th>Pay date</th><th>Status</th><th></th></tr></thead><tbody>'+upcomingRows+'</tbody></table><p class="note">The hold column is the amount taken off this payout. Public customer pages do not show these amounts.</p></div>':'')+
      (tab==="past"?'<div class="card" style="overflow-x:auto"><table class="rem-table"><thead><tr><th>Distributor</th><th>Code</th><th>Period</th><th>Amount paid</th><th>Paid on</th><th>Status</th></tr></thead><tbody>'+pastRows+'</tbody></table></div>':'')+
      (tab==="holds"?'<div class="card" style="overflow-x:auto"><h2>Holds for returns and reships</h2><p class="muted">A hold reduces the next payout for that distributor only. There is no downline to adjust. <span class="ex">Example data</span></p><table class="rem-table"><thead><tr><th>Distributor</th><th>Order</th><th>Customer</th><th>Reason</th><th>Amount</th><th>Applied to</th></tr></thead><tbody>'+holdRows+'</tbody></table></div>':'')+
      (tab==="statement"?'<div class="card" style="overflow-x:auto">'+
        '<div class="sr-tools"><label>Statement <select id="po-statement">'+opts+'</select></label>'+
        '<button type="button" class="btn sm" data-po-statement>'+"Export statement (example data)</button></div>"+
        '<h2>'+esc(st.name)+' · '+esc(st.code)+'</h2>'+
        '<p class="muted">Period '+esc(st.period)+'. Single-tier only, on this distributor\'s own customers. <span class="ex">Example data</span></p>'+
        (st.note?'<p>'+esc(st.note)+'</p>':'')+
        '<table class="rem-table"><thead><tr><th>Order</th><th>Details</th><th>Status</th><th>Share</th></tr></thead><tbody>'+stLines+stHolds+
        '<tr><td colspan="3"><strong>Gross</strong></td><td><strong>'+money(stGross)+'</strong></td></tr>'+
        '<tr><td colspan="3"><strong>Holds</strong></td><td><strong>'+money(stHold)+'</strong></td></tr>'+
        '<tr><td colspan="3"><strong>Net payout</strong></td><td><strong>'+money(stGross+stHold)+' <span class="ex">Example data</span></strong></td></tr>'+
        '</tbody></table></div>':'')+
      '<p class="legal">For research use only. Not for human consumption. Exported files are labeled example data. Nothing is transferred or charged. This distributor affiliate program is single-tier, not an MLM.</p>';
    toast = "";
    var sel = document.getElementById("po-statement");
    if(sel) sel.addEventListener("change", function(){ statement = sel.value; render(); });
  }

  function bind(){
    var root = document.getElementById("payouts-root") || document.getElementById("view-payouts");
    if(!root || root.dataset.poBound) return;
    root.dataset.poBound = "1";
    root.addEventListener("click", function(e){
      var tabBtn = e.target.closest("[data-po-tab]");
      if(tabBtn){ tab = tabBtn.getAttribute("data-po-tab"); render(); return; }
      var exp = e.target.closest("[data-po-export]");
      if(exp){ exportQueue(); return; }
      var st = e.target.closest("[data-po-statement]");
      if(st){ exportStatement(statement); return; }
      var mark = e.target.closest("[data-pay-mark]");
      if(mark){
        if(window.apexTeam && !window.apexTeam.can("payouts.manage") && window.apexTeam.role()!=="owner") return;
        var p = byId(mark.getAttribute("data-pay-mark"));
        if(!p || p.status==="Paid") return;
        p.status = "Paid";
        p.paidAt = "Dec 1, 2026";
        persist();
        toast = "Marked paid on this preview only. Nothing was sent to a bank.";
        render();
      }
    });
  }

  function applyHash(hash){
    hash = (hash||location.hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    if(params.get("demo")==="payouts") hash = "payouts";
    if(params.get("demo")==="payouts-statement") hash = "payouts-statement";
    if(hash==="payouts-statement"){ tab = "statement"; statement = "APX-JOHN"; }
    if(hash==="payouts" || hash==="payouts-statement"){ render(); window.scrollTo(0,0); }
  }

  function init(){
    var info = isDemoNow();
    load();
    bind();
    if(info.hash==="payouts" || info.hash==="payouts-statement") applyHash(info.hash);
  }

  document.addEventListener("apex-view", function(e){
    if(e.detail && (e.detail.view==="payouts" || e.detail.hash==="payouts-statement")) applyHash(e.detail.hash || "payouts");
  });

  window.apexPayouts = {render:render, exportStatement:exportStatement};

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
