/* Preview mockup only. Example analytics figures, not live results.
   Date ranges are a mock. Nothing is billed or sent. */
(function(){
  var range = "week";
  var DATA = {
    week: {
      label:"This week",
      window:"Nov 25 to Dec 1, 2026",
      kpis:[
        {l:"Quote-to-paid rate", v:"55%", s:"6 paid of 11 quotes"},
        {l:"Avg first reply", v:"8 min", s:"Across website and WhatsApp chats"},
        {l:"Repeat rate", v:"40%", s:"4 of 10 customers had a prior order"},
        {l:"Paid orders", v:"6", s:"Example data for this week"}
      ],
      dists:[
        {code:"APX-JOHN", name:"John", orders:3, sales:"$180", href:"#distributors"},
        {code:"APX-MAYA", name:"Maya", orders:2, sales:"$96", href:"#distributors"},
        {code:"APX-RUI", name:"Rui", orders:1, sales:"$76", href:"#distributors"}
      ],
      products:[
        {name:"Retatrutide, 10 mg", orders:3, href:"#master"},
        {name:"BPC-157, 5 mg", orders:2, href:"#master"},
        {name:"Tirzepatide, 20 mg", orders:1, href:"#master"}
      ],
      chart:[
        {l:"Wed", v:1, n:"1"},
        {l:"Thu", v:0, n:"0"},
        {l:"Fri", v:2, n:"2"},
        {l:"Sat", v:1, n:"1"},
        {l:"Sun", v:0, n:"0"},
        {l:"Mon", v:1, n:"1"},
        {l:"Tue", v:1, n:"1", now:true}
      ]
    },
    month: {
      label:"This month",
      window:"Dec 1, 2026 so far. December has just started.",
      kpis:[
        {l:"Quote-to-paid rate", v:"50%", s:"2 paid of 4 quotes today"},
        {l:"Avg first reply", v:"8 min", s:"Across website and WhatsApp chats"},
        {l:"Repeat rate", v:"50%", s:"1 of 2 paid customers had a prior order"},
        {l:"Paid orders", v:"2", s:"December 2026 so far"}
      ],
      dists:[
        {code:"APX-JOHN", name:"John", orders:1, sales:"$48", href:"#distributors"},
        {code:"APX-MAYA", name:"Maya", orders:1, sales:"$36", href:"#distributors"},
        {code:"APX-RUI", name:"Rui", orders:0, sales:"$0", href:"#distributors"}
      ],
      products:[
        {name:"Retatrutide, 10 mg", orders:1, href:"#master"},
        {name:"TB-500, 5 mg", orders:1, href:"#master"}
      ],
      chart:[
        {l:"Week 1", v:2, n:"2", now:true},
        {l:"Week 2", v:0, n:"0"},
        {l:"Week 3", v:0, n:"0"},
        {l:"Week 4", v:0, n:"0"}
      ]
    },
    days90: {
      label:"Last 90 days",
      window:"Sep 2 to Dec 1, 2026",
      kpis:[
        {l:"Quote-to-paid rate", v:"68%", s:"32 paid of 47 quotes"},
        {l:"Avg first reply", v:"11 min", s:"Across website and WhatsApp chats"},
        {l:"Repeat rate", v:"52%", s:"13 of 25 customers had a prior order"},
        {l:"Paid orders", v:"32", s:"Example data for 90 days"}
      ],
      dists:[
        {code:"APX-JOHN", name:"John", orders:16, sales:"$1,080", href:"#distributors"},
        {code:"APX-MAYA", name:"Maya", orders:11, sales:"$620", href:"#distributors"},
        {code:"APX-RUI", name:"Rui", orders:5, sales:"$210", href:"#distributors"}
      ],
      products:[
        {name:"Retatrutide, 10 mg", orders:9, href:"#master"},
        {name:"BPC-157, 10 mg", orders:6, href:"#master"},
        {name:"Tirzepatide, 20 mg", orders:5, href:"#master"},
        {name:"GHK-Cu, 50 mg", orders:4, href:"#master"},
        {name:"Selank, 10 mg", orders:3, href:"#master"}
      ],
      chart:[
        {l:"Sep", v:8, n:"8"},
        {l:"Oct", v:10, n:"10"},
        {l:"Nov", v:12, n:"12"},
        {l:"Dec", v:2, n:"2", now:true}
      ]
    }
  };

  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function maxBar(rows){
    var m = 1;
    rows.forEach(function(r){ if(r.v>m) m=r.v; });
    return m;
  }
  function render(){
    var root = document.getElementById("analytics-root");
    if(!root) return;
    var d = DATA[range] || DATA.week;
    var max = maxBar(d.chart);
    var ranges = [["week","This week"],["month","This month"],["days90","Last 90 days"]].map(function(r){
      return '<button type="button" class="chip-btn'+(range===r[0]?" is-on":"")+'" data-an-range="'+r[0]+'">'+r[1]+'</button>';
    }).join("");
    var kpis = d.kpis.map(function(k){
      return '<div class="kpi"><div class="l">'+esc(k.l)+'</div><div class="v">'+esc(k.v)+'</div><div class="s">'+esc(k.s)+' · <span class="ex">Example data</span></div></div>';
    }).join("");
    var dists = d.dists.map(function(x){
      return '<tr class="an-row" data-an-jump="'+esc(x.href)+'">'+
        '<td>'+esc(x.name)+'</td><td>'+esc(x.code)+'</td><td>'+x.orders+'</td>'+
        '<td>'+esc(x.sales)+' <span class="ex">Example</span></td></tr>';
    }).join("");
    var prods = d.products.map(function(x){
      return '<tr class="an-row" data-an-jump="'+esc(x.href)+'"><td>'+esc(x.name)+'</td><td>'+x.orders+'</td></tr>';
    }).join("");
    var bars = d.chart.map(function(c){
      var h = Math.max(6, Math.round((c.v/max)*160));
      return '<div class="dist-col"><div class="dist-bar'+(c.now?" is-now":"")+'" style="height:'+h+'px"></div><span>'+esc(c.l)+'</span><span>'+esc(c.n)+'</span></div>';
    }).join("");
    root.innerHTML = '<h1>Analytics</h1>'+
      '<p class="lead">A snapshot of sales by distributor, top products, quote-to-paid rate, first reply time, repeat rate and paid orders over time. Every figure is labeled example data and is not a live result. <span class="ex">Example data</span></p>'+
      '<div class="sr-tools">'+ranges+'</div>'+
      '<p class="muted" style="margin:-4px 0 16px">Showing '+esc(d.label)+': '+esc(d.window)+'</p>'+
      '<div class="kpis">'+kpis+'</div>'+
      '<div class="card" style="margin-bottom:16px">'+
        '<h2>Paid orders over time</h2>'+
        '<div class="dist-chart"><div class="dist-bars">'+bars+'</div></div>'+
        '<p class="note">Simple preview chart. Example data only.</p>'+
      '</div>'+
      '<div class="an-split">'+
        '<div class="card" style="overflow-x:auto">'+
          '<h2>Sales by distributor</h2>'+
          '<p class="muted">Single-tier only. Each row is that distributor\'s own customers. It is not an MLM. Click a row to open the distributor list.</p>'+
          '<table class="rem-table"><thead><tr><th>Distributor</th><th>Code</th><th>Paid orders</th><th>Sales</th></tr></thead><tbody>'+dists+'</tbody></table>'+
        '</div>'+
        '<div class="card" style="overflow-x:auto">'+
          '<h2>Top products</h2>'+
          '<p class="muted">Paid orders in this range. Click a row to open the master list.</p>'+
          '<table class="rem-table"><thead><tr><th>Product</th><th>Paid orders</th></tr></thead><tbody>'+prods+'</tbody></table>'+
        '</div>'+
      '</div>'+
      '<p class="legal">For research use only. Not for human consumption. Public customer pages do not show prices. Figures on this screen are example data. This is a design mockup.</p>';
  }

  function applyHash(hash){
    hash = (hash||location.hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    var demoParam = params.get("demo");
    if(demoParam==="analytics") hash = "analytics";
    if(demoParam==="analytics-90") hash = "analytics-90";
    if(hash==="analytics-90") range = "days90";
    else if(hash==="analytics-month") range = "month";
    else if(hash==="analytics" || hash==="analytics-week") range = range || "week";
    if(hash==="analytics" || hash==="analytics-90" || hash==="analytics-month" || hash==="analytics-week"){
      render();
      window.scrollTo(0,0);
    }
  }

  function init(){
    var root = document.getElementById("analytics-root");
    if(root && !root.dataset.bound){
      root.dataset.bound="1";
      root.addEventListener("click", function(e){
        var r = e.target.closest("[data-an-range]");
        if(r){ range = r.getAttribute("data-an-range"); render(); return; }
        var jump = e.target.closest("[data-an-jump]");
        if(jump && window.apexAdmin){
          var href = jump.getAttribute("data-an-jump").replace(/^#/, "");
          window.apexAdmin.showView(href==="master"?"master":(href==="distributors"?"distributors":href), href);
        }
      });
    }
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    if(params.get("demo")==="analytics-90") hash="analytics-90";
    if(params.get("demo")==="analytics") hash = hash || "analytics";
    if(/^analytics/.test(hash)) applyHash(hash);
  }

  document.addEventListener("apex-view", function(e){
    if(e.detail && (e.detail.view==="analytics" || /^analytics/.test(e.detail.hash||""))) applyHash(e.detail.hash||"analytics");
  });

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
