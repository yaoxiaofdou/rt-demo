/* OEM / ODM section: sub-nav, "proven" product row and CTA band shared by all five pages.
   Labels are the live sub-nav and block copy from lighttravelcycling.com/odm-oem. */
(function(){
  const arr='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
  window.OEM_ARR=arr;
  const cur=document.body.dataset.oem;
  const tabs=[['overview','01','Overview','oem.html'],['capabilities','02','Capabilities','oem-capabilities.html'],['engineering','03','Engineering','oem-engineering.html'],['manufacturing','04','Manufacturing','oem-manufacturing.html'],['quote','05','FAQ + Contact','oem-quote.html']];
  const nav=document.getElementById('onav');
  if(nav) nav.innerHTML=`<div class="wrap"><nav aria-label="OEM / ODM">${tabs.map(([k,n,t,h])=>`<a href="${h}" class="${k===cur?'on':''}"><i>${n}</i>${t}</a>`).join('')}</nav>${cur==='quote'?'':`<a class="btn btn-primary" href="oem-quote.html">Start your OEM/ODM project ${arr}</a>`}</div>`;

  const prov=document.getElementById('prov');
  if(prov){
    const P=[
      {name:'700c-Full Disc -WHEEL 22.5mm Inner Width',price:'USD 999+',std:'930±40g',img:'oem/img-e6060ea7.webp'},
      {name:'700c-Full Disc -WHEEL 18mm Inner Width',price:'USD 999+',std:'900±40g',img:'oem/img-779b5b06.webp'},
      {name:'LTC MTB/Road Berd spoke Wheelset',price:'USD 1599+',img:'oem/img-1d581042.webp'}];
    prov.innerHTML=`<div class="wrap">
      <div class="prov-h rv"><div><span class="eyebrow">Proven in mass production</span><h2 class="h2">Wheelsets Built on <em>These Lines</em></h2></div>
        <a class="link" href="products.html">Explore All Carbon Wheels ${arr}</a></div>
      <div class="prov rv">${P.map(p=>pcCard(p)).join('')}</div></div>`;
  }
  const cta=document.getElementById('octa');
  if(cta){const [a,b,btn]=JSON.parse(cta.dataset.c);
    cta.innerHTML=`<div class="tk"></div><div class="wrap"><h3>${a}<em>${b}</em></h3><a class="btn btn-primary" href="oem-quote.html">${btn} ${arr}</a></div>`;}
})();
