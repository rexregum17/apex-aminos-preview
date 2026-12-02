/* Preview mockup only. Activity log. Example data. Nothing is sent. */
(function(){
  var person = "";
  var type = "";
  var range = "week";

  var EVENTS = [
    {id:"a1", at:"2026-12-01T13:56:00-05:00", who:"Alex", type:"quote", title:"Quote v2 sent",
      detail:"Luis, quote APX-1063, website chat.", href:"#chats-quote-v2"},
    {id:"a2", at:"2026-12-01T13:58:40-05:00", who:"System", type:"chat", title:"New chat",
      detail:"Maya started a WhatsApp chat about BPC-157, 5 mg.", href:"#chats-open"},
    {id:"a3", at:"2026-12-01T12:46:00-05:00", who:"Alex", type:"quote", title:"Quote sent",
      detail:"Jordan, quote APX-1058, website chat.", href:"#chats-quoted"},
    {id:"a4", at:"2026-12-01T10:32:00-05:00", who:"Alex", type:"quote", title:"Quote sent",
      detail:"Nora, quote APX-1059, WhatsApp chat.", href:"#chats-quote-wa"},
    {id:"a5", at:"2026-12-01T09:30:00-05:00", who:"Alex", type:"warehouse", title:"Stock reserved",
      detail:"Kai, order APX-1050, MOTS-c, 10 mg.", href:"#warehouse"},
    {id:"a6", at:"2026-12-01T09:20:00-05:00", who:"Alex", type:"payment", title:"Payment recorded",
      detail:"Tess, order APX-1044.", href:"#chats-track"},
    {id:"a7", at:"2026-12-01T09:05:00-05:00", who:"Alex", type:"tracking", title:"Tracking added",
      detail:"Tess, order APX-1044, USPS tracking added in the website chat.", href:"#chats-track"},
    {id:"a8", at:"2026-12-01T08:50:00-05:00", who:"Sam", type:"payment", title:"Payment recorded",
      detail:"Omar, order APX-1049. Sent to the warehouse.", href:"#warehouse-chat"},
    {id:"a9", at:"2026-12-01T08:20:00-05:00", who:"Ken", type:"warehouse", title:"Order placed on a problem hold",
      detail:"Bo, order APX-1043, lot LOT-GHK-2439.", href:"#warehouse"},
    {id:"a10", at:"2026-12-01T09:15:00-05:00", who:"System", type:"warehouse", title:"Low stock flagged",
      detail:"Tirzepatide, 20 mg, 2 on hand.", href:"#warehouse"},
    {id:"a11", at:"2026-11-30T16:40:00-05:00", who:"Alex", type:"quote", title:"Payment link sent",
      detail:"Kai, order APX-1050.", href:"#warehouse"},
    {id:"a12", at:"2026-11-29T15:00:00-05:00", who:"Alex", type:"quote", title:"Quote sent",
      detail:"Tess, quote APX-1044.", href:"#chats-track"},
    {id:"a13", at:"2026-11-18T10:04:00-05:00", who:"Alex", type:"reminder", title:"Reminder approved",
      detail:"A time-to-reorder notice was added to Tess's website chat. Nothing was actually sent.", href:"#reminders-chat"},
    {id:"a14", at:"2026-11-20T11:00:00-05:00", who:"Alex", type:"recall", title:"Recall notice drafted",
      detail:"Lot LOT-IPA-2488, Ipamorelin, 5 mg. Asha and Ren were listed. Nothing was actually sent.", href:"#lots"},
    {id:"a15", at:"2026-11-15T10:00:00-05:00", who:"Alex", type:"payout", title:"Payout exported",
      detail:"October statements exported as example data. File labeled example data only.", href:"#payouts"},
    {id:"a16", at:"2026-11-15T10:20:00-05:00", who:"Alex", type:"payout", title:"Payout marked paid",
      detail:"October payouts for John, Maya and Rui marked paid in this preview. Nothing was sent to a bank.", href:"#payouts"},
    {id:"a17", at:"2026-11-10T14:00:00-05:00", who:"Alex", type:"role", title:"Role assigned",
      detail:"Riley Brooks was set to Warehouse. There is no real sign-in. This is a preview only.", href:"#team"},
    {id:"a18", at:"2026-11-28T16:40:00-05:00", who:"Priya", type:"tracking", title:"Order marked delivered",
      detail:"Wes, order APX-1038, BPC-157, 10 mg.", href:"#warehouse"},
    {id:"a19", at:"2026-11-27T09:10:00-05:00", who:"Priya", type:"payment", title:"Payment recorded",
      detail:"Wes, order APX-1038.", href:"#warehouse"}
  ];

  var TYPES = [
    ["", "All types"],
    ["quote","Quote"],
    ["payment","Payment"],
    ["warehouse","Warehouse"],
    ["tracking","Tracking"],
    ["reminder","Reminder"],
    ["payout","Payout"],
    ["role","Role"],
    ["recall","Recall"],
    ["chat","Chat"]
  ];
  var PEOPLE = ["","Alex","Priya","Sam","Riley","Ken","Morgan","System"];

  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function clock(iso){
    if(window.apexChats && window.apexChats.clock) return window.apexChats.clock(iso);
    var t = Date.parse(iso);
    if(!t) return "";
    return new Date(t).toLocaleString("en-US", {month:"short", day:"numeric", year:"numeric", hour:"numeric", minute:"2-digit", timeZone:"America/New_York"});
  }
  function inRange(iso){
    var t = Date.parse(iso);
    if(!t) return true;
    if(range==="today") return t >= Date.parse("2026-12-01T00:00:00-05:00");
    if(range==="week") return t >= Date.parse("2026-11-25T00:00:00-05:00");
    if(range==="month") return t >= Date.parse("2026-12-01T00:00:00-05:00");
    if(range==="days90") return t >= Date.parse("2026-09-02T00:00:00-05:00");
    return true;
  }
  function filtered(){
    return EVENTS.filter(function(e){
      if(person && e.who!==person) return false;
      if(type && e.type!==type) return false;
      if(!inRange(e.at)) return false;
      return true;
    }).sort(function(a,b){ return Date.parse(b.at)-Date.parse(a.at); });
  }
  function typeLabel(id){
    for(var i=0;i<TYPES.length;i++) if(TYPES[i][0]===id) return TYPES[i][1];
    return id;
  }
  function jump(href){
    href = (href||"").replace(/^#/, "");
    if(!href) return;
    if(window.apexAdmin && window.apexAdmin.showView){
      var aliases = { "chats-quote-v2":"chats","chats-quoted":"chats","chats-quote-wa":"chats","chats-open":"chats","chats-track":"chats","reminders-chat":"chats","warehouse-chat":"warehouse","warehouse-order":"warehouse" };
      var view = aliases[href] || href;
      window.apexAdmin.showView(view, href);
    } else location.hash = href;
  }

  function render(){
    var root = document.getElementById("activity-root");
    if(!root) return;
    var list = filtered();
    var peopleOpts = PEOPLE.map(function(p){
      return '<option value="'+esc(p)+'"'+(person===p?" selected":"")+'>'+(p||"All people")+'</option>';
    }).join("");
    var typeOpts = TYPES.map(function(t){
      return '<option value="'+esc(t[0])+'"'+(type===t[0]?" selected":"")+'>'+esc(t[1])+'</option>';
    }).join("");
    var ranges = [["today","Today"],["week","This week"],["month","This month"],["days90","Last 90 days"]].map(function(r){
      return '<button type="button" class="chip-btn'+(range===r[0]?" is-on":"")+'" data-act-range="'+r[0]+'">'+r[1]+'</button>';
    }).join("");
    var rows = list.map(function(e){
      return '<tr class="an-row" data-act-open="'+esc(e.href)+'">'+
        '<td>'+esc(clock(e.at))+'</td>'+
        '<td>'+esc(e.who)+'</td>'+
        '<td><span class="pill">'+esc(typeLabel(e.type))+'</span></td>'+
        '<td><strong>'+esc(e.title)+'</strong><div class="muted">'+esc(e.detail)+'</div></td>'+
      '</tr>';
    }).join("") || '<tr><td colspan="4">No activity matches these filters.</td></tr>';
    root.innerHTML = '<h1>Activity log</h1>'+
      '<p class="lead">Who changed what and when: quotes sent, payments recorded, stock reserved, tracking added, roles, payouts exported, reminders approved and more. Open a row to jump to the related chat, order or settings screen. <span class="ex">Example data</span></p>'+
      '<div class="sr-tools">'+
        ranges+
        '<label class="visually-hidden" for="act-person">Person</label>'+
        '<select id="act-person">'+peopleOpts+'</select>'+
        '<label class="visually-hidden" for="act-type">Type</label>'+
        '<select id="act-type">'+typeOpts+'</select>'+
      '</div>'+
      '<p class="muted" style="margin:-4px 0 12px">'+list.length+' event'+(list.length===1?"":"s")+' in this view. Times are in the America/New_York zone.</p>'+
      '<div class="card" style="overflow-x:auto">'+
        '<table class="rem-table"><thead><tr><th>When</th><th>Who</th><th>Type</th><th>Activity</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '</div>'+
      '<p class="legal">For research use only. Not for human consumption. This log is a design mockup. Nothing in it was emailed or sent through WhatsApp.</p>';
    var psel = document.getElementById("act-person");
    var tsel = document.getElementById("act-type");
    if(psel) psel.addEventListener("change", function(){ person = psel.value; render(); });
    if(tsel) tsel.addEventListener("change", function(){ type = tsel.value; render(); });
  }

  function applyHash(hash){
    hash = (hash||location.hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    if(params.get("demo")==="activity") hash = "activity";
    if(params.get("demo")==="activity-90") { hash = "activity"; range = "days90"; }
    if(hash==="activity"){ render(); window.scrollTo(0,0); }
  }

  function init(){
    var root = document.getElementById("activity-root");
    if(root && !root.dataset.bound){
      root.dataset.bound="1";
      root.addEventListener("click", function(e){
        var r = e.target.closest("[data-act-range]");
        if(r){ range = r.getAttribute("data-act-range"); render(); return; }
        var open = e.target.closest("[data-act-open]");
        if(open) jump(open.getAttribute("data-act-open"));
      });
    }
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    if(params.get("demo")==="activity" || params.get("demo")==="activity-90") hash = "activity";
    if(params.get("demo")==="activity-90") range = "days90";
    if(hash==="activity") applyHash(hash);
  }

  document.addEventListener("apex-view", function(e){
    if(e.detail && e.detail.view==="activity") applyHash("activity");
  });

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
