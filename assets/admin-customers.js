/* Preview mockup only. Internal customer notes and tags. Never shown to the customer.
   Notes and tags persist through the chats store. Demo and ?freeze=1 skip persist. */
(function(){
  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  var filter = {q:"", tag:""};

  function chatsApi(){ return window.apexChats || null; }

  function render(){
    var root = document.getElementById("customers-root");
    if(!root) return;
    var api = chatsApi();
    var list = api && api.all ? api.all().slice() : [];
    var q = (filter.q||"").toLowerCase().trim();
    list = list.filter(function(c){
      if(filter.tag && (c.tags||[]).indexOf(filter.tag)===-1) return false;
      if(!q) return true;
      var blob = [c.firstName, c.email, c.code, c.order, c.notes, (c.tags||[]).join(" ")].join(" ").toLowerCase();
      return blob.indexOf(q)!==-1;
    }).sort(function(a,b){ return String(a.firstName).localeCompare(String(b.firstName)); });
    var tags = (api && api.allTags) ? api.allTags() : ["VIP","Wholesale","Follow up","New","Repeat"];
    var chips = (api && api.tagChips) ? api.tagChips : function(t){ return (t||[]).map(function(x){ return '<span class="cust-tag">'+esc(x)+'</span>'; }).join(""); };
    var opts = '<option value="">All tags</option>'+tags.map(function(tg){
      return '<option value="'+esc(tg)+'"'+(filter.tag===tg?" selected":"")+'>'+esc(tg)+'</option>';
    }).join("");
    var rows = list.map(function(c){
      var note = (c.notes||"").trim();
      var preview = note ? (note.length>80 ? note.slice(0,80)+"..." : note) : "No internal note yet.";
      return '<tr>'+
        '<td><button type="button" class="linkish" data-cust-open="'+esc(c.id)+'">'+esc(c.firstName)+'</button></td>'+
        '<td>'+esc(c.email||"")+'</td>'+
        '<td>'+chips(c.tags)+'</td>'+
        '<td class="muted">'+esc(preview)+'</td>'+
        '<td>'+esc(c.order||"")+'</td>'+
        '<td><button type="button" class="btn ghost sm" data-cust-open="'+esc(c.id)+'">Open chat</button></td>'+
      '</tr>';
    }).join("") || '<tr><td colspan="6">No customers match these filters.</td></tr>';
    root.innerHTML = '<h1>Customers</h1>'+
      '<p class="lead">Internal notes and tags for every conversation. Notes are never shown to the customer. Tags also appear on the chat list, thread header, quote inbox and warehouse order cards. <span class="ex">Example data</span></p>'+
      '<div class="sr-tools">'+
        '<label class="chats-search"><span class="visually-hidden">Search customers</span>'+
          '<input id="cust-search" type="search" placeholder="Search name, tag or note" value="'+esc(filter.q)+'"></label>'+
        '<label class="visually-hidden" for="cust-tag">Filter by tag</label>'+
        '<select id="cust-tag">'+opts+'</select>'+
      '</div>'+
      '<div class="card" style="overflow-x:auto">'+
        '<table class="rem-table"><thead><tr>'+
        '<th>Customer</th><th>Email</th><th>Tags</th><th>Internal note</th><th>Order</th><th></th>'+
        '</tr></thead><tbody>'+rows+'</tbody></table>'+
        '<p class="note">Internal only. This list is a design mockup. Nothing is sent to the customer.</p>'+
      '</div>'+
      '<p class="legal">For research use only. Not for human consumption. Customer notes and tags stay on the supplier side.</p>';
    var search = document.getElementById("cust-search");
    if(search) search.addEventListener("input", function(){ filter.q=search.value; render(); var n=document.getElementById("cust-search"); if(n){ n.focus(); n.setSelectionRange(n.value.length,n.value.length);} });
    var sel = document.getElementById("cust-tag");
    if(sel) sel.addEventListener("change", function(){ filter.tag=sel.value; render(); });
  }

  function applyHash(hash){
    hash = (hash||location.hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    if(params.get("demo")==="customers") hash = "customers";
    if(params.get("demo")==="customers-vip") { hash="customers"; filter.tag="VIP"; }
    if(hash==="customers"){ window.scrollTo(0,0); render(); }
  }

  function init(){
    var root = document.getElementById("customers-root");
    if(root && !root.dataset.bound){
      root.dataset.bound="1";
      root.addEventListener("click", function(e){
        var btn = e.target.closest("[data-cust-open]");
        if(!btn) return;
        var id = btn.getAttribute("data-cust-open");
        if(window.apexChats && window.apexChats.openChat) window.apexChats.openChat(id);
      });
    }
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    if(params.get("demo")==="customers" || params.get("demo")==="customers-vip" || hash==="customers") applyHash(hash||"customers");
  }

  document.addEventListener("apex-view", function(e){
    if(e.detail && e.detail.view==="customers") applyHash("customers");
  });

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
