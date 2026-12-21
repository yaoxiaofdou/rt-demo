/* Shared header / footer (copy taken verbatim from the live homepage) + small interactions */
(function(){
  const I={
    chev:'<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 4.5 6 7.5 9 4.5"/></svg>',
    cart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 4h2l2.2 11h10.6L20 7H6.2"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/></svg>',
    box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg>',
    menu:'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    head:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>',
    chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4A8 8 0 1 1 20 12z"/></svg>',
    phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    fb:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8z"/></svg>',
    ig:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></svg>',
    yt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor"/></svg>',
    li:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h4v11H4zM6 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h4v1.6A4 4 0 0 1 21 13v7h-4v-6a2 2 0 0 0-4 0v6h-4z"/></svg>'
  };
  window.LT_ICONS=I;
  const active=document.body.dataset.nav||'';
  const nav=[['PRODUCTS',1,'products'],['EXPLORE',1,'explore'],['SERVICE',0,'service'],['OEM/ODM',0,'oem'],['ABOUT US',1,'about'],['CONTACT US',0,'contact']];
  const header=`
  <div class="announce"><span class="dot"></span><span>HAND-BUILT · 15-DAY BUILD · TESTED TO ISO 4210 · 5-YEAR WARRANTY</span><a class="hide-m" href="oem.html">Brands &amp; shops: OEM / ODM</a><span class="x">✕</span></div>
  <header class="header"><div class="wrap">
    <a class="logo" href="index.html"><img src="assets/logo.png" alt="LIGHT TRAVEL"></a>
    <nav class="nav">${nav.map(([t,d,k])=>`<a href="${({products:'products.html',explore:'testing.html',service:'service.html',oem:'oem.html',contact:'contact.html',about:'about.html'})[k]||'#'}" class="${k===active?'active':''}">${t}${d?I.chev:''}</a>`).join('')}</nav>
    <div class="hd-icons"><a href="cart.html" aria-label="Shopping cart">${I.cart}</a>${I.box}</div>
    <button class="burger" aria-label="Menu">${I.menu}</button>
  </div></header>`;
  const col=(h,items)=>`<div><h4>${h}</h4><ul>${items.map(x=>`<li><a href="${({Road:'products.html',Climbing:'products.html',Gravel:'products.html',XC:'products.html','All-mountain':'products.html',Enduro:'products.html',Downhill:'products.html','E-bike':'products.html','Rims only':'products.html','How custom works':'service-detail.html?q=how-to-make-a-customization','OEM and ODM':'oem.html',Contact:'contact.html','Production line':'production-line.html','Our culture':'culture.html','Rider stories':'gallery.html','Valve length chart':'article.html?a=presta-valve-length-chart-by-rim-depth-light-travel-cycling','Spoke length guide':'article.html?a=wheel-building-spoke-length-calculation-tools-tips','Lab testing':'testing.html','5-year warranty':'service-detail.html?q=what-is-your-warranty','Crash replacement':'service-detail.html?q=how-to-use-our-crash-replacement-policy','Technical support':'service-detail.html?q=how-to-get-technical-support',Payment:'service.html#payment',Shipping:'service.html#shipping','Become a dealer':'service-detail.html?q=how-to-be-a-dealer','Choosing a rim':'service-detail.html?q=how-to-choose-the-rim','Choosing a hub':'service-detail.html?q=how-to-choose-the-hub','Choosing spokes':'service-detail.html?q=how-to-choose-spokes'})[x]||'#'}">${x}</a></li>`).join('')}</ul></div>`;
  const footer=`
  <footer class="footer"><div class="wrap">
    <div class="ft-top"><div class="ft-big">Where cycling<em>meets freedom.</em></div>
      <div class="ft-follow"><span class="eyebrow">Follow the ride</span><div class="socials"><a href="https://api.whatsapp.com/send?phone=8618020752032" target="_blank" rel="noopener" aria-label="WhatsApp">${I.chat}</a><a href="https://www.facebook.com/profile.php?id=61583384315226" target="_blank" rel="noopener" aria-label="Facebook">${I.fb}</a><a href="https://www.instagram.com/light.travel.cycling" target="_blank" rel="noopener" aria-label="Instagram">${I.ig}</a><a href="https://www.youtube.com/@LightTravelCycling" target="_blank" rel="noopener" aria-label="YouTube">${I.yt}</a><a href="https://www.linkedin.com/in/wenfeng-wu-2333b3393/" target="_blank" rel="noopener" aria-label="LinkedIn">${I.li}</a></div></div></div>
    <div class="ruler"></div>
    <div class="ft-cols">
      <div><h4>TALK TO US</h4>
        <div class="ct"><i>${I.mail}</i><div><small>Sales</small>sales@lighttravelcycling.com</div></div>
        <div class="ct"><i>${I.head}</i><div><small>After-sales</small>support@lighttravelcycling.com</div></div>
        <div class="ct"><i>${I.chat}</i><div><small>WhatsApp</small>+86 180 2075 2032</div></div>
        <div class="ct"><i>${I.phone}</i><div><small>Phone</small>+86 180 2075 2032</div></div>
        <div class="ct"><i>${I.pin}</i><div><small>Address</small>Room 409, No. 1-3 Dongrenxi 2nd Road, Jimei District,<br>Xiamen, Fujian 361026, China</div></div>
      </div>
      ${col('WHEELSETS',['Road','Climbing','Gravel','XC','All-mountain','Enduro','Downhill','E-bike','Rims only'])}
      ${col('CHOOSE YOUR WHEELS',['Choosing a rim','Choosing a hub','Choosing spokes','How custom works','Tire pressure chart','Valve length chart','Spoke length guide'])}
      ${col('SERVICE',['5-year warranty','Crash replacement','Technical support','Payment','Shipping','Become a dealer'])}
      ${col('ABOUT',['Our culture','Production line','Lab testing','Rider stories','OEM and ODM','Contact'])}
    </div>
    <div class="ft-bottom"><a class="logo" href="index.html"><img src="assets/logo.png" alt="LIGHT TRAVEL"></a><span>© 2026 Light Travel. All rights reserved.</span>
      <nav><a href="legal.html?d=privacy">Privacy</a><a href="legal.html?d=cookies">Cookies</a><a href="legal.html?d=security">Security</a><a href="legal.html?d=terms">Terms</a></nav>
      <div class="pay"><span>PayPal</span><span>VISA</span><span>MC</span><span>AMEX</span><span>DISCOVER</span></div></div>
  </div></footer>
  <a class="fab" href="contact.html" aria-label="Contact us">${I.chat}</a>`;
  /* enclosed checkout (order confirmation, payment result): logo + steps, one-line footer, no site nav */
  const step=+document.body.dataset.step||0;
  const steps=[['cart.html','SHOPPING CART'],['','ORDER CONFIRMATION'],['','PAYMENT RESULT']];
  const ckHeader=`<header class="ck-hd"><div class="wrap">
    <a class="logo" href="index.html"><img src="assets/logo.png" alt="LIGHT TRAVEL"></a>
    <ol class="stp" aria-label="Checkout steps">${steps.map(([h,t],i)=>{const n=i+1,c=n<step?'done':n===step?'now':'';const inner=`<span>0${n}</span>${t}`;
      return `<li class="${c}"${n===step?' aria-current="step"':''}>${c==='done'&&h&&step<3?`<a href="${h}">${inner}</a>`:inner}</li>`}).join('')}</ol>
  </div></header>`;
  const ckFooter=`<footer class="ck-ft"><div class="wrap"><span>© 2026 Light Travel. All rights reserved.</span>
    <nav><a href="legal.html?d=privacy">Privacy</a><a href="legal.html?d=cookies">Cookies</a><a href="legal.html?d=security">Security</a><a href="legal.html?d=terms">Terms</a></nav>
    <div class="pay"><span>PayPal</span><span>VISA</span><span>MC</span><span>AMEX</span><span>DISCOVER</span></div></div></footer>
  <a class="fab" href="contact.html" aria-label="Contact us">${I.chat}</a>`;
  const ck=document.body.dataset.chrome==='checkout';
  document.getElementById('site-header').outerHTML=ck?ckHeader:header;
  document.getElementById('site-footer').outerHTML=ck?ckFooter:footer;

  // accordion
  document.querySelectorAll('.acc-q').forEach(q=>q.addEventListener('click',()=>q.parentElement.classList.toggle('open')));
  // reveal on scroll
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('.rv').forEach(el=>io.observe(el));
  if(location.search.includes('static')) document.querySelectorAll('.rv').forEach(el=>el.classList.add('in'));
})();
