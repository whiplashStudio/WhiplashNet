(function(){
  const money = value => new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(value);
  let bronzeActive = false;
  let silverActive = false;
  let currentUserId = null;

  function calculate(basePrice){
    const base = Math.max(0, Number(basePrice) || 0);
    const discount = bronzeActive && base > 0 ? Math.round(base * 0.10 * 100) / 100 : 0;
    return {basePrice:base, discountPercent:bronzeActive && base > 0 ? 10 : 0, discountAmount:discount, finalPrice:Math.max(0,Math.round((base-discount)*100)/100), applied:discount>0};
  }

  function paint(){
    document.querySelectorAll('[data-whiplash-price]').forEach(el=>{
      const base = Number(el.dataset.whiplashPrice || 0);
      const result = calculate(base);
      el.dataset.whiplashFinalPrice = result.finalPrice.toFixed(2);
      if(base <= 0){
        const planned = Number(el.dataset.whiplashPlannedPrice || 0);
        const plannedResult = calculate(planned);
        if(planned > 0){
          el.innerHTML = silverActive
            ? '<strong>SILVER MEMBER BENEFIT · INCLUDED FREE</strong><br>This game remains free to claim while your Silver membership is active.'
            : bronzeActive
              ? '<strong>BRONZE DISCOUNT READY · 10%</strong><br>Current price: '+money(base)+' — this game is free, so no discount is charged. Planned price preview: '+money(planned)+'.'
              : 'This title is currently free ('+money(base)+'). Active Silver members will continue to get it at no extra cost after the launch offer ends. Planned standard price: '+money(planned)+'.';
        }else{
          el.textContent='This item is free. No discount needed.';
        }
      }else if(silverActive){
        el.innerHTML='<strong>SILVER MEMBER BENEFIT · INCLUDED FREE</strong><br>Standard price '+money(base)+' → Silver price '+money(0)+'.';
      }else if(result.applied){
        el.innerHTML='<strong>BRONZE DISCOUNT APPLIED · 10% OFF</strong><br>Standard price '+money(base)+' → Bronze price '+money(result.finalPrice)+'.';
      }else{
        el.textContent='FREE TIER · Standard price '+money(base)+'. Redeem a Bronze code for 10% off eligible Whiplash purchases.';
      }
    });
    window.whiplashPlan={tier:silverActive?'silver':bronzeActive?'bronze':'free',discountPercent:bronzeActive?10:0,calculatePrice:calculate};
    window.dispatchEvent(new CustomEvent('whiplash:plan-ready',{detail:window.whiplashPlan}));
  }

  async function refresh(){
    const sb=window.whiplashSupabase;
    if(!sb){paint();return;}
    try{
      const {data:{user}}=await sb.auth.getUser();
      currentUserId=user?.id||null;
      bronzeActive=false; silverActive=false;
      if(user){
        const {data,error}=await sb.from('profiles').select('plan_tier,plan_expires_at,plan_cancelled_at').eq('id',user.id).maybeSingle();
        if(!error && data && data.plan_expires_at && new Date(data.plan_expires_at).getTime()>Date.now() && !data.plan_cancelled_at){
          if(data.plan_tier==='silver') silverActive=true;
          if(data.plan_tier==='bronze') bronzeActive=true;
        }
      }
    }catch(e){console.warn('Whiplash plan price lookup failed',e);bronzeActive=false;silverActive=false;}
    paint();
  }

  window.whiplashCalculatePrice=calculate;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh();
  if(window.whiplashSupabase)window.whiplashSupabase.auth.onAuthStateChange(()=>setTimeout(refresh,0));
})();