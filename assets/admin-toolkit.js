/* Preview mockup only. Approved distributor toolkit. Example data. Nothing is sent.
   Demo and ?freeze=1 skip persist. Captions stay claim-free. */
(function(){
  var STORE = "apexAdminToolkit";
  var LIVE = "https://rexregum17.github.io/apex-aminos-preview/";
  var demo = false;
  var assets = [];
  var editId = "";
  var toast = "";
  var builder = {code:"APX-JOHN", dest:"join"};
  var isAdmin = false;
  var CLAIM = /\b(treat|treatment|heal|cure|dose|dosage|diagnos|weight[- ]loss|fat[- ]burn|anti-aging|therapy|patient|clinically|miracle)\b/i;

  function isDemoNow(){
    var params = new URLSearchParams(location.search);
    var hash = (location.hash||"").replace(/^#/, "");
    var demoParam = params.get("demo");
    if(demoParam==="toolkit" || demoParam==="toolkit-admin") hash = "toolkit";
    demo = !!demoParam || params.get("freeze")==="1";
    return {demo:demo, hash:hash};
  }
  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function seedAssets(){
    return [
      {
        id:"tk-join", title:"Join by request", kind:"graphic", status:"active", tone:"a",
        graphicLabel:"Square share graphic",
        caption:"I refer research peptides through Apex Aminos. Join by request with my code {{code}}:\n\n{{link}}\n\nFor research use only. Not for human consumption."
      },
      {
        id:"tk-quote", title:"Ask for a research quote", kind:"graphic", status:"active", tone:"b",
        graphicLabel:"Quote request graphic",
        caption:"Need a research quote? Start on the Apex Aminos site and use code {{code}} so your request is linked to me. Quotes, payment, shipping and support are handled by the supplier.\n\n{{link}}\n\nFor research use only. Not for human consumption."
      },
      {
        id:"tk-shipping", title:"Lab reports and shipping", kind:"caption", status:"active", tone:"c",
        graphicLabel:"",
        caption:"Published lab reports, U.S. warehouse shipping with tracking, and join by request. Use my distributor code {{code}} when you create your account.\n\n{{link}}\n\nFor research use only. Not for human consumption."
      },
      {
        id:"tk-holiday", title:"Seasonal share card", kind:"graphic", status:"paused", tone:"d",
        graphicLabel:"Seasonal graphic placeholder",
        caption:"Apex Aminos is open for research quote requests through the season. Join by request with my code {{code}}.\n\n{{link}}\n\nFor research use only. Not for human consumption."
      }
    ];
  }
  function persist(){
    if(demo) return;
    try{ localStorage.setItem(STORE, JSON.stringify({assets:assets})); }catch(e){}
  }
  function load(){
    assets = seedAssets();
    if(demo) return;
    try{
      var raw = localStorage.getItem(STORE);
      if(!raw) return;
      var saved = JSON.parse(raw);
      if(!saved || !saved.assets) return;
      var by = {};
      assets.forEach(function(a){ by[a.id]=a; });
      saved.assets.forEach(function(s){
        if(by[s.id]){
          ["title","kind","status","tone","graphicLabel","caption"].forEach(function(k){
            if(s[k]!=null && s[k]!=="") by[s.id][k]=s[k];
          });
        }else assets.push(s);
      });
    }catch(e){}
  }
  function byId(id){
    for(var i=0;i<assets.length;i++) if(assets[i].id===id) return assets[i];
    return null;
  }
  function nextId(){
    return "tk-n"+(assets.length+1)+"-"+Math.floor(Math.random()*1000);
  }
  function buildLink(){
    var page = builder.dest==="home" ? "index.html" : "signin.html";
    var code = (builder.code||"APX-JOHN").trim() || "APX-JOHN";
    return LIVE + page + "?ref=" + encodeURIComponent(code);
  }
  function fillCaption(text){
    var code = (builder.code||"APX-JOHN").trim() || "APX-JOHN";
    return String(text||"").replace(/\{\{code\}\}/g, code).replace(/\{\{link\}\}/g, buildLink());
  }
  function graphicHtml(a){
    if(a.kind!=="graphic") return "";
    return '<div class="tk-graphic tk-tone-'+(a.tone||"a")+'" aria-hidden="true">'+
      '<img src="assets/logo-dark.png" alt="">'+
      '<span>'+esc(a.graphicLabel||a.title)+'</span>'+
      '</div>'+
      '<p class="note">Approved graphic placeholder. Example only. Not a product photo.</p>';
  }
  function copyText(text, btn, label){
    function done(){
      if(btn){ var prev=btn.textContent; btn.textContent="Copied"; setTimeout(function(){ btn.textContent=label||prev; }, 1600); }
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, done);
    }else{ done(); }
  }
  function visibleAssets(){
    if(isAdmin) return assets.slice();
    return assets.filter(function(a){ return a.status!=="paused"; });
  }

  function renderBuilder(){
    return '<div class="tk-builder card">'+
      '<h2>Link builder</h2>'+
      '<p class="muted">The builder appends your distributor code to an approved page link. Use this with a caption from the list below. <span class="ex">Example data</span></p>'+
      '<div class="tk-builder-row">'+
        '<div class="field"><label for="tk-code">Distributor code</label>'+
          '<input id="tk-code" '+(isAdmin?"":"readonly ")+'value="'+esc(builder.code)+'"></div>'+
        '<div class="field"><label for="tk-dest">Page</label>'+
          '<select id="tk-dest">'+
            '<option value="join"'+(builder.dest==="join"?" selected":"")+'>Join / sign in</option>'+
            '<option value="home"'+(builder.dest==="home"?" selected":"")+'>Home</option>'+
          '</select></div>'+
      '</div>'+
      '<div class="field"><label for="tk-link">Built link</label>'+
        '<div class="share"><input id="tk-link" readonly value="'+esc(buildLink())+'">'+
        '<button class="btn sm" type="button" data-tk-copy-link>Copy link</button></div></div>'+
      '</div>';
  }

  function renderAssets(){
    return visibleAssets().map(function(a){
      var paused = a.status==="paused";
      var actions = '<button class="btn sm" type="button" data-tk-copy="'+esc(a.id)+'">Copy caption + link</button>';
      if(isAdmin){
        actions += '<button class="btn ghost sm" type="button" data-tk-edit="'+esc(a.id)+'">Edit</button>'+
          '<button class="btn ghost sm" type="button" data-tk-toggle="'+esc(a.id)+'">'+(paused?"Resume":"Pause")+'</button>';
      }
      return '<article class="tk-asset'+(paused?" is-paused":"")+'">'+
        '<div class="tk-asset-head"><h3>'+esc(a.title)+'</h3>'+
          '<span class="pill '+(paused?"off":"on")+'">'+(paused?"Paused":"Active")+'</span></div>'+
        (a.kind==="graphic"?graphicHtml(a):'<p class="note">Caption template. No graphic for this item.</p>')+
        '<pre class="tk-caption">'+esc(fillCaption(a.caption))+'</pre>'+
        '<div class="row-actions">'+actions+'</div>'+
      '</article>';
    }).join("");
  }

  function renderEditor(){
    if(!isAdmin) return "";
    var a = editId==="new" ? {id:"", title:"", kind:"graphic", status:"active", tone:"a", graphicLabel:"", caption:"\n\nFor research use only. Not for human consumption."} : byId(editId);
    if(!a && editId) return "";
    if(!editId){
      return '<p><button class="btn sm" type="button" data-tk-new>Add asset</button></p>';
    }
    var draft = a;
    return '<form class="tk-edit card" data-tk-save>'+
      '<h2>'+(editId==="new"?"Add approved asset":"Edit asset")+'</h2>'+
      '<p class="note">Captions must stay claim-free and must include the research-use reminder. Do not add health, treatment or dosage language.</p>'+
      '<div class="field"><label for="tk-title">Title</label><input id="tk-title" name="title" required value="'+esc(draft.title)+'"></div>'+
      '<div class="tk-builder-row">'+
        '<div class="field"><label for="tk-kind">Type</label><select id="tk-kind" name="kind">'+
          '<option value="graphic"'+(draft.kind==="graphic"?" selected":"")+'>Graphic + caption</option>'+
          '<option value="caption"'+(draft.kind==="caption"?" selected":"")+'>Caption only</option>'+
        '</select></div>'+
        '<div class="field"><label for="tk-status">Status</label><select id="tk-status" name="status">'+
          '<option value="active"'+(draft.status==="active"?" selected":"")+'>Active</option>'+
          '<option value="paused"'+(draft.status==="paused"?" selected":"")+'>Paused</option>'+
        '</select></div>'+
      '</div>'+
      '<div class="field"><label for="tk-glabel">Graphic label</label><input id="tk-glabel" name="graphicLabel" value="'+esc(draft.graphicLabel||"")+'"></div>'+
      '<div class="field"><label for="tk-caption">Caption template</label>'+
        '<textarea id="tk-caption" name="caption" rows="8">'+esc(draft.caption||"")+'</textarea>'+
        '<p class="note">Use {{code}} and {{link}}. The builder fills those when someone copies the caption.</p></div>'+
      '<div class="row-actions">'+
        '<button class="btn sm" type="submit">Save asset</button>'+
        '<button class="btn ghost sm" type="button" data-tk-cancel>Cancel</button>'+
      '</div></form>';
  }

  function lead(){
    if(isAdmin){
      return "These are the only approved marketing materials for the distributor affiliate program. Add, edit or pause an asset here. Paused items are hidden from the distributor toolkit. Captions must stay claim-free and include the research-use reminder. Nothing is published or sent from this preview. <span class=\"ex\">Example data</span>";
    }
    return "These are the only approved materials you may use when you share the program. Do not write your own captions or claims. Keep the research-use reminder. The link builder appends your distributor code. Nothing is posted or sent from this preview. <span class=\"ex\">Example data</span>";
  }

  function render(){
    var root = document.getElementById(isAdmin ? "toolkit-root" : "toolkit-dist");
    if(!root) return;
    root.innerHTML = '<h1>'+(isAdmin?"Approved toolkit":"Distributor toolkit")+'</h1>'+
      '<p class="lead">'+lead()+'</p>'+
      (toast?'<p class="toast">'+esc(toast)+'</p>':'')+
      renderBuilder()+
      renderEditor()+
      '<h2 class="tk-list-head">Approved assets</h2>'+
      '<div class="tk-grid">'+renderAssets()+'</div>'+
      '<p class="legal">For research use only. Not for human consumption. Toolkit copy does not make health, treatment, dosage or product claims. This is a design mockup. Nothing is emailed, posted or sent.</p>';
    toast = "";
    bindInner();
  }

  function bindInner(){
    var code = document.getElementById("tk-code");
    var dest = document.getElementById("tk-dest");
    if(code){
      code.addEventListener("input", function(){ builder.code = code.value; var l=document.getElementById("tk-link"); if(l) l.value=buildLink(); });
      code.addEventListener("change", function(){ builder.code = code.value; render(); });
    }
    if(dest) dest.addEventListener("change", function(){ builder.dest = dest.value; render(); });
    var form = document.querySelector("[data-tk-save]");
    if(form) form.addEventListener("submit", function(e){
      e.preventDefault();
      var title = document.getElementById("tk-title").value.trim();
      var caption = document.getElementById("tk-caption").value;
      if(!title){ toast="Add a title."; render(); return; }
      if(!/for research use only/i.test(caption) || !/not for human consumption/i.test(caption)){
        toast="Every caption must include: For research use only. Not for human consumption.";
        render(); return;
      }
      if(CLAIM.test(caption)){
        toast="That caption looks like it includes a claim. Keep the copy to program facts only, with no health, treatment or dosage language.";
        render(); return;
      }
      var row = editId==="new" ? {id:nextId(), tone:"a"} : byId(editId);
      if(!row) return;
      row.title = title;
      row.kind = document.getElementById("tk-kind").value;
      row.status = document.getElementById("tk-status").value;
      row.graphicLabel = document.getElementById("tk-glabel").value.trim();
      row.caption = caption;
      if(editId==="new") assets.push(row);
      editId = "";
      persist();
      toast = "Asset saved on this device. Preview only. Nothing was published.";
      render();
    });
  }

  function onClick(e){
    var copyLink = e.target.closest("[data-tk-copy-link]");
    if(copyLink){ copyText(buildLink(), copyLink, "Copy link"); return; }
    var copyCap = e.target.closest("[data-tk-copy]");
    if(copyCap){
      var a = byId(copyCap.getAttribute("data-tk-copy"));
      if(!a) return;
      var filled = fillCaption(a.caption);
      if(window.apexCompliance && window.apexCompliance.confirmSend){
        window.apexCompliance.confirmSend(filled, {label:"Toolkit caption, "+a.title, kind:"toolkit", id:a.id}, function(next){
          copyText(next, copyCap, "Copy caption + link");
        });
        return;
      }
      copyText(filled, copyCap, "Copy caption + link");
      return;
    }
    var neu = e.target.closest("[data-tk-new]");
    if(neu){ editId="new"; render(); return; }
    var ed = e.target.closest("[data-tk-edit]");
    if(ed){ editId=ed.getAttribute("data-tk-edit"); render(); return; }
    var cancel = e.target.closest("[data-tk-cancel]");
    if(cancel){ editId=""; render(); return; }
    var tog = e.target.closest("[data-tk-toggle]");
    if(tog){
      var row = byId(tog.getAttribute("data-tk-toggle"));
      if(!row) return;
      row.status = row.status==="paused" ? "active" : "paused";
      persist();
      toast = row.status==="paused" ? "Asset paused. Distributors will not see it." : "Asset is active again.";
      render();
    }
  }

  function applyHash(){
    var hash = (location.hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    if(params.get("demo")==="toolkit" || params.get("demo")==="toolkit-admin") hash = "toolkit";
    if(hash==="toolkit" || hash==="promo"){
      window.scrollTo(0,0);
      render();
    }
  }

  function init(){
    isAdmin = !!document.getElementById("toolkit-root");
    var info = isDemoNow();
    load();
    var root = document.getElementById(isAdmin ? "toolkit-root" : "toolkit-dist");
    if(!root) return;
    if(!root.dataset.bound){
      root.dataset.bound="1";
      root.addEventListener("click", onClick);
    }
    if(document.body.classList.contains("is-distributor")){
      render();
      if(info.hash==="toolkit" || info.hash==="promo"){
        var el = document.getElementById("toolkit");
        if(el){
          var top = el.getBoundingClientRect().top + window.scrollY - 72;
          window.scrollTo(0, Math.max(0, top));
        }
      }
    } else if(info.hash==="toolkit" || info.hash==="promo") applyHash();
  }

  document.addEventListener("apex-view", function(e){
    if(e.detail && e.detail.view==="toolkit"){ isAdmin=true; applyHash(); }
  });

  window.apexToolkit = { list: function(){ return assets.slice(); } };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
