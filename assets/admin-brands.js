/* Preview mockup only. Brand settings in the supplier admin. Nothing is purchased, uploaded or sent. */
(function(){
  var editId = "apex";
  var toast = "";

  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];
    });
  }
  function api(){ return window.APEX_BRAND; }
  function brand(){
    return api() && api().get(editId);
  }

  function renderList(){
    var root = document.getElementById("brands-list");
    if(!root || !api()) return;
    var state = api().state();
    var cards = ["apex","wagwell"].map(function(id){
      var b = state.brands[id];
      var st = b.status==="active" ? '<span class="pill on">Active</span>' : '<span class="pill">Concept</span>';
      var note = b.status==="concept" ? '<p class="note">'+esc(b.note||"Pending compliance review.")+'</p>' : "";
      var on = state.activeId===id ? " is-current" : "";
      return '<article class="brand-card'+on+'">'+
        '<img src="'+esc(b.logo)+'" alt="'+esc(b.name)+'">'+
        '<div><h2>'+esc(b.name)+' '+st+'</h2>'+
        '<p class="muted">Domain placeholder '+esc(b.domain)+'. Nothing is purchased.</p>'+
        note+
        '<div class="row-actions">'+
          '<button type="button" class="btn sm" data-edit-brand="'+esc(id)+'">Edit settings</button>'+
          (state.activeId===id?'<span class="muted">In use for this preview</span>':'<button type="button" class="btn ghost sm" data-use-brand="'+esc(id)+'">Use in this preview</button>')+
        '</div></div></article>';
    }).join("");
    root.innerHTML = '<h1>Brands</h1>'+
      '<p class="lead">The same supplier admin can run more than one storefront. Each brand has its own look. Referrals and payouts still live in one place. This is a preview. Nothing is purchased or hosted. <span class="ex">Example data</span></p>'+
      '<div class="brand-list">'+cards+'</div>'+
      (toast?'<p class="toast">'+esc(toast)+'</p>':'')+
      '<p class="legal">For research use only. Not for human consumption. Wagwell Bio is a concept and launches only after the supplier\'s compliance review. Do not treat any domain field as a live site.</p>';
    toast = "";
  }

  function previewHtml(b){
    return '<div class="brand-previews">'+
      '<div class="brand-prev">'+
        '<h3>Quote card</h3>'+
        '<div class="chat-quote is-preview brand-quote-prev">'+
          '<div class="q-brand"><img src="'+esc(b.logo)+'" alt="'+esc(b.name)+'"></div>'+
          '<div class="q-card-body">'+
            '<div class="q-card-kicker">Quote APX-1058</div>'+
            '<p class="q-card-valid">Valid until Dec 8, 2026</p>'+
            '<div class="q-card-line"><span>Retatrutide, 10 mg · 1 × 10 vials</span><span>$138.00</span></div>'+
            '<div class="q-card-line"><span>Shipping</span><span>$12.00</span></div>'+
            '<div class="q-card-total"><span>Total</span><span>$150.00</span></div>'+
            '<p class="q-lock">Quote locked</p>'+
            '<p class="q-ruo">'+esc(b.disclaimer)+'</p>'+
            '<p class="q-card-foot">Preview only. Nothing is charged or sent. <span class="ex">Example data</span></p>'+
          '</div>'+
        '</div>'+
      '</div>'+
      '<div class="brand-prev">'+
        '<h3>Customer portal header</h3>'+
        '<div class="brand-portal-prev">'+
          '<div class="brand-portal-bar">'+
            '<img src="'+esc(b.logo)+'" alt="'+esc(b.name)+'">'+
            '<span class="role">Your account</span>'+
            '<div class="right"><span class="ex">Example data</span><span class="muted">Jordan</span></div>'+
          '</div>'+
          '<p class="note">'+esc(b.disclaimer)+'</p>'+
        '</div>'+
        '<h3 style="margin-top:16px">Sign-in screen</h3>'+
        '<div class="brand-signin-prev">'+
          '<img src="'+esc(b.logo)+'" alt="'+esc(b.name)+'">'+
          '<p class="muted">Sign in</p>'+
          '<div class="field"><label>Email</label><input value="jordan@example.com" readonly></div>'+
          '<div class="brand-pin" aria-hidden="true"><span></span><span></span><span></span><span></span></div>'+
          '<button type="button" class="btn sm brand-signin-btn" disabled>Sign in</button>'+
        '</div>'+
      '</div>'+
    '</div>';
  }

  function renderEdit(){
    var root = document.getElementById("brands-edit");
    if(!root || !api()) return;
    var b = brand();
    if(!b) return;
    var st = b.status==="active" ? '<span class="pill on">Active</span>' : '<span class="pill">Concept</span>';
    var concept = b.status==="concept" ? '<p class="acct-note" style="margin:0 0 16px">'+esc(b.note||"Pending compliance review. Concept only in this preview.")+'</p>' : "";
    root.innerHTML = '<button type="button" class="acct-back brand-back" data-brands-list>Back to brands</button>'+
      '<h1>Brand settings · '+esc(b.name)+' '+st+'</h1>'+
      '<p class="lead">Changes apply to this preview on this device. Domain and email fields are placeholders. Nothing is purchased, uploaded or sent. <span class="ex">Example data</span></p>'+
      concept+
      '<div class="brand-edit-grid">'+
        '<form id="brand-form" class="card" data-brand-id="'+esc(b.id)+'">'+
          '<div class="field"><label for="b-name">Brand name</label><input id="b-name" name="name" value="'+esc(b.name)+'" required></div>'+
          '<div class="field"><label for="b-domain">Domain</label><input id="b-domain" name="domain" value="'+esc(b.domain)+'" placeholder="shop.example.com">'+
            '<p class="note">Mock only, for example shop.example.com. Nothing is purchased or pointed at a real domain.</p></div>'+
          '<div class="field"><label for="b-support">Support email</label><input id="b-support" name="support" value="'+esc(b.support)+'" placeholder="hello@example.com">'+
            '<p class="note">Placeholder only. Messages are not sent.</p></div>'+
          '<div class="q-box-row" style="margin-bottom:12px">'+
            '<div class="field" style="flex:1;margin:0"><label for="b-primary">Primary color</label><div class="brand-color"><input id="b-primary-color" type="color" value="'+esc(b.primary)+'" aria-label="Primary color picker"><input id="b-primary" value="'+esc(b.primary)+'"></div></div>'+
            '<div class="field" style="flex:1;margin:0"><label for="b-accent">Accent color</label><div class="brand-color"><input id="b-accent-color" type="color" value="'+esc(b.accent)+'" aria-label="Accent color picker"><input id="b-accent" value="'+esc(b.accent)+'"></div></div>'+
          '</div>'+
          '<div class="field"><label for="b-logo-file">Logo</label>'+
            '<div class="brand-logo-row"><img id="b-logo-preview" src="'+esc(b.logo)+'" alt="">'+
            '<input id="b-logo-file" type="file" accept="image/*"></div>'+
            '<p class="note">Logo upload placeholder. The image stays on this device for preview only. Nothing is uploaded or hosted.</p></div>'+
          '<div class="field"><label for="b-disclaimer">Disclaimer text</label><textarea id="b-disclaimer" rows="3">'+esc(b.disclaimer)+'</textarea></div>'+
          '<div class="row-actions">'+
            '<button type="submit" class="btn sm">Save settings</button>'+
            '<button type="button" class="btn ghost sm" data-use-brand="'+esc(b.id)+'">Use this brand in the preview</button>'+
          '</div>'+
          (toast?'<p class="toast">'+esc(toast)+'</p>':'')+
        '</form>'+
        '<div id="brand-preview-slot">'+previewHtml(b)+'</div>'+
      '</div>';
    toast = "";
    bindForm();
  }

  function readFields(){
    var b = brand();
    if(!b) return;
    var name = document.getElementById("b-name");
    var domain = document.getElementById("b-domain");
    var support = document.getElementById("b-support");
    var primary = document.getElementById("b-primary");
    var accent = document.getElementById("b-accent");
    var disclaimer = document.getElementById("b-disclaimer");
    var fields = {};
    if(name) fields.name = name.value.trim() || b.name;
    if(domain) fields.domain = domain.value.trim() || b.domain;
    if(support) fields.support = support.value.trim() || b.support;
    if(primary) fields.primary = primary.value.trim() || b.primary;
    if(accent) fields.accent = accent.value.trim() || b.accent;
    if(disclaimer) fields.disclaimer = disclaimer.value.trim() || b.disclaimer;
    return fields;
  }
  function livePreview(save){
    if(!api()) return;
    var fields = readFields();
    if(!fields) return;
    api().updateBrand(editId, fields, !!save);
    var slot = document.getElementById("brand-preview-slot");
    if(slot) slot.innerHTML = previewHtml(api().get(editId));
  }
  function bindForm(){
    var form = document.getElementById("brand-form");
    if(!form || form.dataset.bound) return;
    form.dataset.bound = "1";
    form.addEventListener("input", function(e){
      if(e.target && e.target.id==="b-primary-color"){
        document.getElementById("b-primary").value = e.target.value;
      }
      if(e.target && e.target.id==="b-accent-color"){
        document.getElementById("b-accent").value = e.target.value;
      }
      if(e.target && (e.target.id==="b-primary" || e.target.id==="b-accent")){
        var hex = e.target.value;
        if(/^#([0-9a-fA-F]{6})$/.test(hex)){
          var color = document.getElementById(e.target.id+"-color");
          if(color) color.value = hex;
        }
      }
      livePreview(false);
    });
    form.addEventListener("submit", function(e){
      e.preventDefault();
      livePreview(true);
      toast = "Settings saved on this device only. Nothing was sent, uploaded or purchased.";
      var t = document.querySelector("#brand-form .row-actions");
      if(t && !form.querySelector(".toast")){
        var p = document.createElement("p");
        p.className = "toast";
        p.textContent = toast;
        form.appendChild(p);
        toast = "";
      }
    });
    var file = document.getElementById("b-logo-file");
    if(file){
      file.addEventListener("change", function(){
        var f = file.files && file.files[0];
        if(!f) return;
        var reader = new FileReader();
        reader.onload = function(){
          var url = String(reader.result||"");
          if(!url) return;
          api().updateBrand(editId, {logo:url}, !api().isDemo());
          var img = document.getElementById("b-logo-preview");
          if(img) img.src = url;
          livePreview(false);
        };
        reader.readAsDataURL(f);
      });
    }
  }

  function openEdit(id){
    editId = id || "apex";
    if(window.apexAdmin && window.apexAdmin.showView) window.apexAdmin.showView("brands-edit", "brands-edit");
    else renderEdit();
  }

  function bind(){
    var root = document.getElementById("view-brands");
    var edit = document.getElementById("view-brands-edit");
    if(root && !root.dataset.bound){
      root.dataset.bound = "1";
      root.addEventListener("click", function(e){
        var ed = e.target.closest("[data-edit-brand]");
        if(ed){ openEdit(ed.getAttribute("data-edit-brand")); return; }
        var use = e.target.closest("[data-use-brand]");
        if(use && api()){
          api().setActive(use.getAttribute("data-use-brand"), true);
          toast = "This preview now uses that brand on this device.";
          renderList();
        }
      });
    }
    if(edit && !edit.dataset.bound){
      edit.dataset.bound = "1";
      edit.addEventListener("click", function(e){
        if(e.target.closest("[data-brands-list]")){
          if(window.apexAdmin && window.apexAdmin.showView) window.apexAdmin.showView("brands", "brands");
          return;
        }
        var use = e.target.closest("[data-use-brand]");
        if(use && api()){
          livePreview(true);
          api().setActive(use.getAttribute("data-use-brand"), true);
          toast = "This preview now uses that brand on this device.";
          renderEdit();
        }
      });
    }
  }

  function applyHash(hash){
    hash = (hash||"").replace(/^#/, "");
    var params = new URLSearchParams(location.search);
    var demoParam = params.get("demo");
    if(demoParam==="brands-edit-wagwell" || hash==="brands-edit-wagwell"){
      editId = "wagwell";
      hash = "brands-edit";
    }
    if(demoParam==="brands-edit" || hash.indexOf("brands-edit")===0){
      if(hash==="brands-edit-wagwell") editId = "wagwell";
      renderEdit();
    }else if(demoParam==="brands" || hash==="brands"){
      renderList();
    }
  }

  function init(){
    bind();
    var hash = (location.hash||"").replace(/^#/, "");
    var demoParam = new URLSearchParams(location.search).get("demo");
    if(demoParam==="brands-edit-wagwell" || hash==="brands-edit-wagwell"){
      editId = "wagwell";
      if(api()) api().setActive("wagwell", false);
    }
    applyHash(hash || demoParam || "");
  }

  document.addEventListener("apex-view", function(e){
    if(!e.detail) return;
    if(e.detail.view==="brands"){ renderList(); window.scrollTo(0,0); }
    if(e.detail.view==="brands-edit"){ renderEdit(); window.scrollTo(0,0); }
  });
  document.addEventListener("apex-brand", function(){
    var edit = document.getElementById("view-brands-edit");
    if(edit && !edit.classList.contains("hidden")){
      var slot = document.getElementById("brand-preview-slot");
      if(slot && api()) slot.innerHTML = previewHtml(api().get(editId)||api().active());
    }
  });

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
