/* Preview mockup only. Team-shared saved replies. localStorage only. Nothing is sent.
   Demo and ?freeze=1 skip persist. */
(function(){
  var STORE = "apexAdminReplies";
  var demo = false;
  var replies = [];
  var editId = "";
  var filter = {q:"", cat:"all"};
  var toast = "";
  var pickerOpen = false;
  var pickerChatId = "";
  var CATS = [
    {id:"status", label:"Order status"},
    {id:"shipping", label:"Shipping times"},
    {id:"lab", label:"Lab report"},
    {id:"payment", label:"Payment link"},
    {id:"compliance", label:"Research-use reminder"}
  ];

  function isDemoNow(){
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    var demoParam = params.get("demo");
    if(demoParam==="replies") hash = "replies";
    if(demoParam==="replies-picker" || demoParam==="replies-chat") hash = "chats-replies";
    demo = !!demoParam || params.get("freeze")==="1";
    return {demo:demo, hash:hash};
  }
  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function catLabel(id){
    for(var i=0;i<CATS.length;i++) if(CATS[i].id===id) return CATS[i].label;
    return id;
  }
  function seedReplies(){
    return [
      {id:"sr-status", title:"Order in progress", cat:"status",
        body:"Hi {{firstName}}. Your order {{order}} is in progress. I'll update you here when the status changes."},
      {id:"sr-paid", title:"Payment received", cat:"status",
        body:"Hi {{firstName}}. We have the payment for {{order}}. We'll pack this and add tracking when it ships."},
      {id:"sr-ship", title:"Usual shipping times", cat:"shipping",
        body:"Hi {{firstName}}. We usually ship within two business days of payment. Tracking is added in this chat once it goes out."},
      {id:"sr-track", title:"Tracking is coming", cat:"shipping",
        body:"Hi {{firstName}}. Your order {{order}} is on its way. I'll put the tracking number in this chat when it is available."},
      {id:"sr-lab", title:"Lab report on request", cat:"lab",
        body:"Hi {{firstName}}. If a report is on file for this lot, I can send it in this chat."},
      {id:"sr-pay", title:"Payment link", cat:"payment",
        body:"Hi {{firstName}}. Here's your payment link for {{order}}. You can pay from this conversation."},
      {id:"sr-ruo", title:"Research-use-only reminder", cat:"compliance",
        body:"Hi {{firstName}}. A reminder that these products are for research use only. Not for human consumption."}
    ];
  }
  function persist(){
    if(demo) return;
    try{ localStorage.setItem(STORE, JSON.stringify({replies:replies})); }catch(e){}
  }
  function load(){
    replies = seedReplies();
    if(demo) return;
    try{
      var raw = localStorage.getItem(STORE);
      if(!raw) return;
      var saved = JSON.parse(raw);
      if(!saved || !saved.replies) return;
      var by = {};
      replies.forEach(function(r){ by[r.id]=r; });
      saved.replies.forEach(function(s){
        if(by[s.id]){
          ["title","cat","body"].forEach(function(k){ if(s[k]!=null && s[k]!=="") by[s.id][k]=s[k]; });
        }else replies.push(s);
      });
    }catch(e){}
  }
  function byId(id){
    for(var i=0;i<replies.length;i++) if(replies[i].id===id) return replies[i];
    return null;
  }
  function fill(text, chat){
    var name = (chat && chat.firstName) || "";
    var order = (chat && chat.order) || "";
    return String(text||"").replace(/\{\{firstName\}\}/g, name).replace(/\{\{order\}\}/g, order);
  }
  function filtered(q, cat){
    q = (q||"").toLowerCase().trim();
    return replies.filter(function(r){
      if(cat && cat!=="all" && r.cat!==cat) return false;
      if(!q) return true;
      return (r.title+" "+r.body+" "+catLabel(r.cat)).toLowerCase().indexOf(q)!==-1;
    });
  }

  function renderAdmin(){
    var root = document.getElementById("replies-root");
    if(!root) return;
    var list = filtered(filter.q, filter.cat);
    var cats = '<button type="button" class="chip-btn'+(filter.cat==="all"?" is-on":"")+'" data-sr-cat="all">All</button>'+
      CATS.map(function(c){
        return '<button type="button" class="chip-btn'+(filter.cat===c.id?" is-on":"")+'" data-sr-cat="'+c.id+'">'+esc(c.label)+'</button>';
      }).join("");
    var rows = list.map(function(r){
      return '<article class="sr-card">'+
        '<div class="sr-card-head"><h3>'+esc(r.title)+'</h3><span class="pill">'+esc(catLabel(r.cat))+'</span></div>'+
        '<pre class="sr-body">'+esc(r.body)+'</pre>'+
        '<div class="row-actions">'+
          '<button type="button" class="btn ghost sm" data-sr-edit="'+esc(r.id)+'">Edit</button>'+
          '<button type="button" class="btn ghost sm" data-sr-del="'+esc(r.id)+'">Remove</button>'+
        '</div></article>';
    }).join("") || '<p class="muted">No saved replies match that search.</p>';
    var editor = "";
    if(editId){
      var r = editId==="new" ? {title:"", cat:"status", body:"Hi {{firstName}}. \n\n"} : byId(editId);
      if(r){
        var opts = CATS.map(function(c){
          return '<option value="'+c.id+'"'+(r.cat===c.id?" selected":"")+'>'+esc(c.label)+'</option>';
        }).join("");
        editor = '<form class="card sr-edit" data-sr-save>'+
          '<h2>'+(editId==="new"?"Add a saved reply":"Edit saved reply")+'</h2>'+
          '<p class="note">Team-shared on this device. Use {{firstName}} and {{order}} and they will fill in when someone inserts the reply in chat. Keep copy claim-free. Nothing is sent.</p>'+
          '<div class="field"><label for="sr-title">Title</label><input id="sr-title" required value="'+esc(r.title)+'"></div>'+
          '<div class="field"><label for="sr-cat">Category</label><select id="sr-cat">'+opts+'</select></div>'+
          '<div class="field"><label for="sr-body">Reply</label><textarea id="sr-body" rows="6">'+esc(r.body)+'</textarea></div>'+
          '<div class="row-actions"><button class="btn sm" type="submit">Save reply</button>'+
            '<button class="btn ghost sm" type="button" data-sr-cancel>Cancel</button></div>'+
        '</form>';
      }
    }
    root.innerHTML = '<h1>Saved replies</h1>'+
      '<p class="lead">Team-shared templates for common questions. Search, edit, and insert them into the chat composer. Variables like {{firstName}} and {{order}} fill in from the open conversation. Saved on this device only. Nothing is sent. <span class="ex">Example data</span></p>'+
      (toast?'<p class="toast">'+esc(toast)+'</p>':'')+
      '<div class="sr-tools">'+
        '<label class="chats-search"><span class="visually-hidden">Search replies</span>'+
          '<input id="sr-search" type="search" placeholder="Search title or text" value="'+esc(filter.q)+'"></label>'+
        '<div class="sr-cats">'+cats+'</div>'+
        '<button type="button" class="btn sm" data-sr-new>Add reply</button>'+
      '</div>'+
      editor+
      '<div class="sr-grid">'+rows+'</div>'+
      '<p class="legal">For research use only. Not for human consumption. Saved replies are a design mockup. Nothing is emailed or sent through chat or WhatsApp.</p>';
    toast = "";
    var search = document.getElementById("sr-search");
    if(search){
      search.addEventListener("input", function(){ filter.q = search.value; renderAdmin(); var again=document.getElementById("sr-search"); if(again){ again.focus(); again.setSelectionRange(again.value.length, again.value.length); } });
    }
    var form = root.querySelector("[data-sr-save]");
    if(form) form.addEventListener("submit", function(e){
      e.preventDefault();
      var title = document.getElementById("sr-title").value.trim();
      var body = document.getElementById("sr-body").value;
      var cat = document.getElementById("sr-cat").value;
      if(!title || !body.trim()){ toast="Add a title and reply text."; renderAdmin(); return; }
      var row = editId==="new" ? {id:"sr-n"+Date.now()} : byId(editId);
      if(!row) return;
      row.title=title; row.body=body; row.cat=cat;
      if(editId==="new") replies.push(row);
      editId="";
      persist();
      toast="Reply saved on this device. Team-shared here only.";
      renderAdmin();
    });
  }

  function pickerHtml(chat){
    var q = filter.pickerQ || "";
    var cat = filter.pickerCat || "all";
    var list = filtered(q, cat);
    var cats = '<button type="button" class="chip-btn'+(cat==="all"?" is-on":"")+'" data-srp-cat="all">All</button>'+
      CATS.map(function(c){
        return '<button type="button" class="chip-btn'+(cat===c.id?" is-on":"")+'" data-srp-cat="'+c.id+'">'+esc(c.label)+'</button>';
      }).join("");
    var items = list.map(function(r){
      return '<button type="button" class="sr-pick" data-sr-insert="'+esc(r.id)+'">'+
        '<strong>'+esc(r.title)+'</strong>'+
        '<span class="muted">'+esc(catLabel(r.cat))+'</span>'+
        '<span>'+esc(fill(r.body, chat))+'</span>'+
      '</button>';
    }).join("") || '<p class="muted">No replies match.</p>';
    return '<div class="sr-picker" role="dialog" aria-label="Saved replies">'+
      '<div class="sr-picker-head"><strong>Saved replies</strong>'+
        '<button type="button" class="chat-iconbtn" data-sr-close aria-label="Close">×</button></div>'+
      '<input type="search" class="sr-picker-q" placeholder="Search replies" value="'+esc(q)+'">'+
      '<div class="sr-cats">'+cats+'</div>'+
      '<div class="sr-picker-list">'+items+'</div>'+
      '<p class="note">Inserts into the composer. Review before you send. Nothing is sent yet. <span class="ex">Example data</span></p>'+
    '</div>';
  }

  function placePicker(){
    var existing = document.getElementById("sr-picker-root");
    if(!pickerOpen){
      if(existing) existing.remove();
      return;
    }
    var chat = window.apexChats && window.apexChats.get ? window.apexChats.get(pickerChatId) : null;
    var compose = document.querySelector('.chat-pane[data-pane="'+pickerChatId+'"] .chat-compose') ||
                  document.querySelector(".chat-compose");
    if(!compose) return;
    if(!existing){
      existing = document.createElement("div");
      existing.id = "sr-picker-root";
      compose.insertBefore(existing, compose.querySelector(".chat-form") || compose.firstChild);
    }
    existing.innerHTML = pickerHtml(chat);
    var q = existing.querySelector(".sr-picker-q");
    if(q){
      q.addEventListener("input", function(){ filter.pickerQ = q.value; placePicker(); var n=document.querySelector(".sr-picker-q"); if(n){ n.focus(); n.setSelectionRange(n.value.length, n.value.length); } });
    }
  }

  function insertReply(id){
    var r = byId(id);
    if(!r) return;
    var chat = window.apexChats && window.apexChats.get ? window.apexChats.get(pickerChatId) : null;
    var form = document.querySelector('.chat-pane[data-pane="'+pickerChatId+'"] [data-reply]') || document.querySelector("[data-reply]");
    var area = form && form.querySelector("textarea");
    if(!area) return;
    var text = fill(r.body, chat);
    area.value = area.value && area.value.trim() ? (area.value.replace(/\s+$/, "")+"\n\n"+text) : text;
    area.focus();
    pickerOpen = false;
    placePicker();
  }

  function onAdminClick(e){
    var cat = e.target.closest("[data-sr-cat]");
    if(cat){ filter.cat = cat.getAttribute("data-sr-cat"); renderAdmin(); return; }
    var neu = e.target.closest("[data-sr-new]");
    if(neu){ editId="new"; renderAdmin(); return; }
    var ed = e.target.closest("[data-sr-edit]");
    if(ed){ editId=ed.getAttribute("data-sr-edit"); renderAdmin(); return; }
    var cancel = e.target.closest("[data-sr-cancel]");
    if(cancel){ editId=""; renderAdmin(); return; }
    var del = e.target.closest("[data-sr-del]");
    if(del){
      var id = del.getAttribute("data-sr-del");
      replies = replies.filter(function(r){ return r.id!==id; });
      persist();
      toast="Reply removed from this device.";
      renderAdmin();
    }
  }

  function onDocClick(e){
    var open = e.target.closest("[data-replies]");
    if(open){
      var id = open.getAttribute("data-replies");
      if(pickerOpen && pickerChatId===id){ pickerOpen=false; pickerChatId=""; }
      else { pickerOpen=true; pickerChatId=id; filter.pickerQ=""; filter.pickerCat="all"; }
      placePicker();
      return;
    }
    var close = e.target.closest("[data-sr-close]");
    if(close){ pickerOpen=false; placePicker(); return; }
    var pcat = e.target.closest("[data-srp-cat]");
    if(pcat){ filter.pickerCat = pcat.getAttribute("data-srp-cat"); placePicker(); return; }
    var ins = e.target.closest("[data-sr-insert]");
    if(ins){ insertReply(ins.getAttribute("data-sr-insert")); return; }
  }

  function applyHash(hash){
    hash = (hash||location.hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    if(params.get("demo")==="replies") hash = "replies";
    if(params.get("demo")==="replies-picker" || params.get("demo")==="replies-chat") hash = "chats-replies";
    if(hash==="replies"){
      window.scrollTo(0,0);
      renderAdmin();
    }
    if(hash==="chats-replies"){
      pickerOpen = true;
      pickerChatId = "c3";
      if(window.apexChats && window.apexChats.openChat) window.apexChats.openChat("c3");
      setTimeout(placePicker, 80);
    }
  }

  function init(){
    var info = isDemoNow();
    load();
    var root = document.getElementById("replies-root");
    if(root && !root.dataset.bound){
      root.dataset.bound="1";
      root.addEventListener("click", onAdminClick);
    }
    document.addEventListener("click", onDocClick);
    if(info.hash==="replies" || info.hash==="chats-replies") applyHash(info.hash);
    if(info.hash==="chats-replies" || info.demo){
      /* picker opens after chats render */
    }
  }

  document.addEventListener("apex-view", function(e){
    if(!e.detail) return;
    if(e.detail.view==="replies") applyHash("replies");
    if(e.detail.hash==="chats-replies") applyHash("chats-replies");
  });

  window.apexReplies = {
    fill: fill,
    list: function(){ return replies.slice(); },
    openPicker: function(chatId){
      pickerOpen = true;
      pickerChatId = chatId;
      placePicker();
    }
  };

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
