/* Preview mockup only. White-label brand theme for this device. Nothing is purchased or hosted. Demo and ?freeze=1 skip persist. Do not add outside brand names. */
(function(){
  var KEY = "apexBrandPreview";
  var DEFAULT_DISCLAIMERS = {
    apex: "For research use only. Not for human consumption.",
    wagwell: "Wagwell Bio is a concept in this preview. It launches only after the supplier's compliance review. This is not a live shop."
  };
  function defaults(){
    return {
      activeId: "apex",
      brands: {
        apex: {
          id:"apex",
          name:"Relay",
          status:"active",
          note:"",
          logo:"assets/logo-dark.png",
          primary:"#00A7D3",
          accent:"#101112",
          domain:"shop.example.com",
          support:"hello@example.com",
          disclaimer: DEFAULT_DISCLAIMERS.apex
        },
        wagwell: {
          id:"wagwell",
          name:"Wagwell Bio",
          status:"concept",
          note:"Pending compliance review. Concept only in this preview.",
          logo:"assets/wagwell-lockup.png",
          primary:"#2F6B4F",
          accent:"#C46A3A",
          domain:"wagwell.example.com",
          support:"support@example.com",
          disclaimer: DEFAULT_DISCLAIMERS.wagwell
        }
      }
    };
  }
  function isDemo(){
    var params = new URLSearchParams(location.search);
    return !!params.get("demo") || params.get("freeze")==="1";
  }
  function load(){
    var state = defaults();
    if(isDemo()) return state;
    try{
      var raw = localStorage.getItem(KEY);
      if(!raw) return state;
      var saved = JSON.parse(raw);
      if(!saved || !saved.brands) return state;
      ["apex","wagwell"].forEach(function(id){
        if(saved.brands[id]){
          Object.keys(state.brands[id]).forEach(function(k){
            var v = saved.brands[id][k];
            if(id==="apex" && k==="name" && v==="Apex Aminos") return;
            if(id==="apex" && k==="logo" && /apex/i.test(String(v)) && !/^data:/.test(String(v))) return;
            if(v!=null && v!=="") state.brands[id][k]=v;
          });
        }
      });
      if(saved.activeId && state.brands[saved.activeId]) state.activeId = saved.activeId;
    }catch(e){}
    return state;
  }
  var state = load();
  function persist(){
    if(isDemo()) return;
    try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){}
  }
  function active(){
    return state.brands[state.activeId] || state.brands.apex;
  }
  function apply(brand){
    brand = brand || active();
    var root = document.documentElement;
    root.style.setProperty("--blue", brand.primary || "#00A7D3");
    root.style.setProperty("--brand-primary", brand.primary || "#00A7D3");
    root.style.setProperty("--brand-accent", brand.accent || "#101112");
    document.body && document.body.setAttribute("data-brand", brand.id);
    document.querySelectorAll(".logo img, #brand-logo").forEach(function(img){
      if(img.getAttribute("data-lock-logo")==="1") return;
      img.src = brand.logo;
      img.alt = brand.name;
    });
    document.querySelectorAll("[data-brand-name]").forEach(function(el){
      el.textContent = brand.name;
    });
    var sw = document.getElementById("brand-switch");
    if(sw && sw.value!==brand.id) sw.value = brand.id;
    var tag = document.getElementById("brand-switch-note");
    if(tag){
      if(brand.status==="concept"){
        tag.hidden = false;
        tag.textContent = "Concept preview. Pending compliance review.";
      }else{
        tag.hidden = true;
        tag.textContent = "";
      }
    }
  }
  function setActive(id, save){
    if(!state.brands[id]) return;
    state.activeId = id;
    if(save!==false) persist();
    apply();
    document.dispatchEvent(new CustomEvent("apex-brand", {detail:{id:id, brand:active()}}));
  }
  function updateBrand(id, fields, save){
    if(!state.brands[id]) return;
    Object.keys(fields||{}).forEach(function(k){ state.brands[id][k]=fields[k]; });
    if(save!==false) persist();
    if(state.activeId===id) apply();
    document.dispatchEvent(new CustomEvent("apex-brand", {detail:{id:state.activeId, brand:active()}}));
  }
  function bindSwitcher(){
    var sw = document.getElementById("brand-switch");
    if(!sw || sw.dataset.bound) return;
    sw.dataset.bound = "1";
    sw.value = state.activeId;
    sw.addEventListener("change", function(){ setActive(sw.value, true); });
  }

  window.APEX_BRAND = {
    key: KEY,
    defaults: defaults,
    state: function(){ return state; },
    get: function(id){ return state.brands[id]; },
    active: active,
    apply: apply,
    setActive: setActive,
    updateBrand: updateBrand,
    persist: persist,
    isDemo: isDemo,
    bindSwitcher: bindSwitcher
  };
  function start(){
    apply();
    bindSwitcher();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
