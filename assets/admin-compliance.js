/* Preview mockup only. Writing check for risky copy. Not legal advice.
   Demo and ?freeze=1 skip persist. Nothing is sent. */
(function(){
  var STORE = "apexAdminCompliance";
  var demo = false;
  var flags = [];
  var toast = "";
  var pending = null;

  var RULES = [
    {id:"dose", re:/\b(dosages?|dosing|dose)\b/i,
      suggest:"Drop any amount or use language. Stay with order, shipping or research-use facts only. For research use only. Not for human consumption."},
    {id:"treat", re:/\b(treatments?|\btreat\b|therapy|therapeutic)\b/i,
      suggest:"Do not describe a treatment or therapy. Keep the copy to the order or to research-use language. For research use only. Not for human consumption."},
    {id:"cure", re:/\b(cures?|heals?|healing|miracle)\b/i,
      suggest:"Remove cure or heal language. These products are for research use only. Not for human consumption."},
    {id:"weight", re:/\b(weight[\s-]?loss|fat[\s-]?burn|slim down|anti-?aging)\b/i,
      suggest:"Remove outcome claims such as weight loss. Stay with a research quote, a join link or a time-to-reorder note. For research use only. Not for human consumption."},
    {id:"human", re:/\b((?:safe|approved) for human consumption|for human use|for human consumption)\b/i,
      suggest:"Do not claim human use. Use: For research use only. Not for human consumption."},
    {id:"use", re:/\b(inject(?:ion|ed|ing)?s?|take daily|mcg per|units per day)\b/i,
      suggest:"Remove use or amount language. This is a writing check only. For research use only. Not for human consumption."},
    {id:"claim", re:/\b(clinically proven|works for you|patient|diagnos(?:e|is|ed))\b/i,
      suggest:"Remove health or clinical claims. Keep program facts only. For research use only. Not for human consumption."}
  ];

  function isDemoNow(){
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    var demoParam = params.get("demo");
    if(demoParam==="compliance") hash = "compliance";
    if(demoParam==="compliance-warn" || demoParam==="compliance-flag") hash = "compliance-warn";
    demo = !!demoParam || params.get("freeze")==="1";
    return {demo:demo, hash:hash};
  }
  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function stripped(text){
    return String(text||"")
      .replace(/for research use only\.?/gi, " ")
      .replace(/not for human consumption\.?/gi, " ");
  }
  function scan(text){
    var body = stripped(text);
    var hits = [];
    RULES.forEach(function(rule){
      var m = body.match(rule.re);
      if(!m) return;
      hits.push({rule:rule.id, phrase:m[0], suggest:rule.suggest});
    });
    return hits;
  }
  function excerpt(text, phrase){
    var raw = String(text||"");
    var i = raw.toLowerCase().indexOf(String(phrase||"").toLowerCase());
    if(i<0) return raw.slice(0,140);
    var a = Math.max(0, i-42);
    var b = Math.min(raw.length, i+String(phrase).length+42);
    return (a>0?"...":"")+raw.slice(a,b)+(b<raw.length?"...":"");
  }

  function seedFlags(){
    return [
      {
        id:"cf-reply", source:"saved reply", title:"Draft reply (not published)",
        href:"#replies", text:"Hi {{firstName}}. Start this treatment at a low dose this week.",
        status:"open"
      },
      {
        id:"cf-caption", source:"toolkit caption", title:"Held caption, seasonal share card",
        href:"#toolkit", text:"These research compounds are safe for human consumption and support weight loss. Join with my code {{code}}.",
        status:"held"
      },
      {
        id:"cf-note", source:"quote note", title:"Draft quote note for Maya, APX-1062",
        href:"#chats-quote", text:"Customer asked about the best dosage for treatment. Follow up once we know more.",
        status:"open"
      },
      {
        id:"cf-rem", source:"reminder copy", title:"Draft reminder copy, not approved",
        href:"#reminders", text:"Hi Jordan. Time to reorder. Don't miss your dose this week.",
        status:"open"
      }
    ].map(function(row){
      var hits = scan(row.text);
      row.phrase = hits.map(function(h){ return h.phrase; }).join(", ");
      row.suggest = (hits[0] && hits[0].suggest) || "Rewrite in research-use-only language. Not for human consumption.";
      row.excerpt = excerpt(row.text, hits[0] && hits[0].phrase);
      return row;
    });
  }

  function persist(){
    if(demo) return;
    try{
      localStorage.setItem(STORE, JSON.stringify({
        flags: flags.map(function(f){ return {id:f.id, status:f.status}; })
      }));
    }catch(e){}
  }
  function collectLive(){
    var extra = [];
    if(window.apexReplies && window.apexReplies.list){
      window.apexReplies.list().forEach(function(r){
        if(!scan(r.body).length) return;
        extra.push({id:"live-sr-"+r.id, source:"saved reply", title:r.title, href:"#replies", text:r.body, status:"open"});
      });
    }
    if(window.apexToolkit && window.apexToolkit.list){
      window.apexToolkit.list().forEach(function(a){
        if(!scan(a.caption).length) return;
        extra.push({id:"live-tk-"+a.id, source:"toolkit caption", title:a.title, href:"#toolkit", text:a.caption, status:"open"});
      });
    }
    if(window.apexReminders && window.apexReminders.list){
      window.apexReminders.list().forEach(function(r){
        if(!scan(r.text).length) return;
        extra.push({id:"live-rem-"+r.id, source:"reminder copy", title:"Reminder for "+r.customer, href:"#reminders", text:r.text, status:"open"});
      });
    }
    if(window.apexQuotes && window.apexQuotes.all){
      window.apexQuotes.all().forEach(function(q){
        if(!scan(q.notes).length) return;
        extra.push({id:"live-q-"+q.id, source:"quote note", title:"Quote "+(q.order||q.id), href:"#inbox", text:q.notes, status:"open"});
      });
    }
    return extra.map(function(row){
      var hits = scan(row.text);
      row.phrase = hits.map(function(h){ return h.phrase; }).join(", ");
      row.suggest = (hits[0] && hits[0].suggest) || "";
      row.excerpt = excerpt(row.text, hits[0] && hits[0].phrase);
      return row;
    });
  }
  function load(){
    flags = seedFlags().concat(collectLive());
    if(demo) return;
    try{
      var raw = localStorage.getItem(STORE);
      if(!raw) return;
      var saved = JSON.parse(raw);
      if(!saved || !saved.flags) return;
      var by = {};
      saved.flags.forEach(function(s){ by[s.id]=s; });
      flags.forEach(function(f){ if(by[f.id] && by[f.id].status) f.status = by[f.id].status; });
    }catch(e){}
  }
  function byId(id){
    for(var i=0;i<flags.length;i++) if(flags[i].id===id) return flags[i];
    return null;
  }
  function setStatus(id, status){
    var f = byId(id);
    if(!f) return;
    f.status = status;
    persist();
    toast = status==="cleared" ? "Flag cleared on this device. This is a writing check only." : "Flag held for review on this device.";
  }

  function renderQueue(){
    var root = document.getElementById("compliance-root");
    if(!root) return;
    var open = flags.filter(function(f){ return f.status==="open"; }).length;
    var rows = flags.map(function(f){
      var st = f.status==="held" ? "off" : (f.status==="cleared" ? "on" : "");
      var label = f.status==="held" ? "Held" : (f.status==="cleared" ? "Cleared" : "Open");
      return '<tr>'+
        '<td>'+esc(f.source)+'<div class="muted">'+esc(f.title)+'</div></td>'+
        '<td><strong>'+esc(f.phrase)+'</strong></td>'+
        '<td class="comp-excerpt">'+esc(f.excerpt)+'</td>'+
        '<td class="comp-suggest">'+esc(f.suggest)+'</td>'+
        '<td><span class="pill '+st+'">'+label+'</span></td>'+
        '<td class="row-actions">'+
          (f.status!=="held"?'<button type="button" class="btn ghost sm" data-comp-hold="'+esc(f.id)+'">Hold</button>':'')+
          (f.status!=="cleared"?'<button type="button" class="btn ghost sm" data-comp-clear="'+esc(f.id)+'">Clear</button>':'')+
          (f.href?'<a class="btn ghost sm" href="'+esc(f.href)+'">Open</a>':'')+
        '</td></tr>';
    }).join("");
    root.innerHTML = '<h1>Compliance check</h1>'+
      '<p class="lead">A writing check that scans chat drafts, saved replies, quote notes, reminder copy and distributor toolkit captions for risky words such as dosing, treatment, cure, weight loss or human-use claims. Flagged items show the phrase, where it appeared, and a suggested research-use-only rewrite. This is a writing check, not legal advice, and it does not replace a real review. <span class="ex">Example data</span></p>'+
      (toast?'<p class="toast">'+esc(toast)+'</p>':'')+
      '<p class="muted" style="margin-bottom:12px">'+open+' open flag'+(open===1?"":"s")+' in the queue. Sales and distributors also see a warning before a mock send. Nothing is sent.</p>'+
      '<div class="card" style="overflow-x:auto">'+
        '<table class="rem-table comp-table"><thead><tr>'+
        '<th>Where</th><th>Phrase</th><th>Excerpt</th><th>Suggested rewrite</th><th>Status</th><th></th>'+
        '</tr></thead><tbody>'+rows+'</tbody></table>'+
      '</div>'+
      '<div class="card" style="margin-top:16px">'+
        '<h2>Program notes</h2>'+
        '<div class="flag">Published toolkit captions must keep the research-use reminder and must not make health, treatment or dosage claims. <span class="ex">Example</span></div>'+
        '<div class="flag">The standard line "For research use only. Not for human consumption." is required language and is not flagged. <span class="ex">Example</span></div>'+
        '<div class="flag">Public customer pages do not show prices. Amounts in this admin are marked as example data. <span class="ex">Example</span></div>'+
        '<div class="flag">Single-tier only. Distributors earn only on their own customers\' orders. It is not an MLM. <span class="ex">Example</span></div>'+
      '</div>'+
      '<p class="legal">For research use only. Not for human consumption. This tool is a writing check, not legal advice, and it does not replace a real compliance review. This admin is a design mockup. Nothing is sent.</p>';
    toast = "";
  }

  function ensureModal(){
    var el = document.getElementById("comp-modal");
    if(el) return el;
    el = document.createElement("div");
    el.id = "comp-modal";
    el.className = "comp-modal hidden";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Writing check warning");
    document.body.appendChild(el);
    el.addEventListener("click", function(e){
      if(e.target===el) closeModal(false);
      var use = e.target.closest("[data-comp-use]");
      if(use){ closeModal("suggest"); return; }
      var send = e.target.closest("[data-comp-send]");
      if(send){ closeModal("send"); return; }
      var edit = e.target.closest("[data-comp-edit]");
      if(edit){ closeModal(false); }
    });
    return el;
  }
  function closeModal(action){
    var el = document.getElementById("comp-modal");
    if(el) el.classList.add("hidden");
    var job = pending;
    pending = null;
    if(!job) return;
    if(action==="suggest") job.onProceed(job.suggestText || job.text);
    else if(action==="send") job.onProceed(job.text);
  }
  function showModal(text, hits, meta, onProceed){
    var el = ensureModal();
    var suggest = hits[0] ? rewrite(text, hits) : text;
    pending = {text:text, suggestText:suggest, hits:hits, meta:meta||{}, onProceed:onProceed};
    var where = (meta && meta.label) || "This draft";
    var list = hits.map(function(h){
      return '<li><strong>'+esc(h.phrase)+'</strong> in '+esc(where)+'</li>';
    }).join("");
    el.innerHTML = '<div class="comp-dialog">'+
      '<h2>Writing check</h2>'+
      '<p>This copy has language that may need a review before a mock send. This is a writing check, not legal advice, and it does not replace a real review. Nothing is sent from this preview.</p>'+
      '<p class="muted">Flagged phrases</p>'+
      '<ul class="comp-phrases">'+list+'</ul>'+
      '<p class="muted">Suggested research-use-only rewrite</p>'+
      '<pre class="comp-suggest-box">'+esc(suggest)+'</pre>'+
      '<div class="row-actions">'+
        '<button type="button" class="btn sm" data-comp-use>Use suggested rewrite</button>'+
        '<button type="button" class="btn ghost sm" data-comp-edit>Edit and stay</button>'+
        '<button type="button" class="btn ghost sm" data-comp-send>Send anyway (preview only)</button>'+
      '</div>'+
      '<p class="note">For research use only. Not for human consumption. <span class="ex">Example data</span></p>'+
    '</div>';
    el.classList.remove("hidden");
  }
  function rewrite(text, hits){
    var out = String(text||"");
    // Prefer a short, safe rewrite when the draft is clearly a claim-heavy line.
    if(/weight[\s-]?loss|safe for human consumption|treatments? at a low dose|best dosage/i.test(out)){
      if(/hi\s+\{\{firstName\}\}/i.test(out) || /hi\s+[A-Z]/i.test(out)){
        var name = (out.match(/Hi\s+([A-Za-z\{\}]+)/)||[])[1] || "{{firstName}}";
        return "Hi "+name+". I can help with your order in this chat. For research use only. Not for human consumption.";
      }
      return "I can help with a research quote or your order in this chat. For research use only. Not for human consumption.";
    }
    hits.forEach(function(h){
      try{
        out = out.replace(new RegExp(h.phrase.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"), "ig"), "");
      }catch(e){}
    });
    out = out.replace(/\s{2,}/g," ").replace(/\s+\./g,".").trim();
    if(!/for research use only/i.test(out)) out = (out?out+" ":"")+"For research use only. Not for human consumption.";
    return out;
  }

  function confirmSend(text, meta, onProceed){
    text = String(text||"");
    var hits = scan(text);
    if(!hits.length){ onProceed(text); return; }
    showModal(text, hits, meta||{}, onProceed);
  }

  function bindQueue(){
    var root = document.getElementById("compliance-root") || document.getElementById("view-compliance");
    if(!root || root.dataset.compBound) return;
    root.dataset.compBound = "1";
    root.addEventListener("click", function(e){
      var hold = e.target.closest("[data-comp-hold]");
      if(hold){ setStatus(hold.getAttribute("data-comp-hold"), "held"); renderQueue(); return; }
      var clear = e.target.closest("[data-comp-clear]");
      if(clear){ setStatus(clear.getAttribute("data-comp-clear"), "cleared"); renderQueue(); }
    });
  }

  function applyHash(hash){
    hash = (hash||location.hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    var demoParam = params.get("demo");
    if(demoParam==="compliance") hash = "compliance";
    if(demoParam==="compliance-warn" || demoParam==="compliance-flag") hash = "compliance-warn";
    if(hash==="compliance"){
      load();
      renderQueue();
      window.scrollTo(0,0);
    }
    if(hash==="compliance-warn"){
      if(window.apexChats && window.apexChats.openChat) window.apexChats.openChat("c1");
      setTimeout(function(){
        var area = document.querySelector('.chat-pane[data-pane="c1"] [data-reply] textarea') || document.querySelector("[data-reply] textarea");
        var sample = "Hi Maya. This treatment at a low dose can help with weight loss.";
        if(area) area.value = sample;
        confirmSend(sample, {label:"Chat reply to Maya", kind:"chat", chatId:"c1"}, function(next){
          if(area) area.value = next;
        });
      }, 120);
    }
  }

  function init(){
    var info = isDemoNow();
    load();
    bindQueue();
    if(info.hash==="compliance" || info.hash==="compliance-warn") applyHash(info.hash);
  }

  document.addEventListener("apex-view", function(e){
    if(!e.detail) return;
    if(e.detail.view==="compliance" || e.detail.hash==="compliance-warn") applyHash(e.detail.hash || e.detail.view);
  });

  window.apexCompliance = {
    scan: scan,
    confirmSend: confirmSend,
    openWarn: function(){ applyHash("compliance-warn"); }
  };

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
