/* Products hero. Everything written comes from interfaces that already exist:
     discipline rows   GET /website/mall-product/categories  (parentid 23, sortno high to low; name, slug, seo_h1, seo_copy)
     ALL               GET /getSwiperByType?type=12          (seoH1, pageIntro)
   Lead = first sentence of seo_copy / pageIntro; empty copy = no lead.
   Only SCENE is front-end: ground photo and wheel per slug. A slug without a wheel shows its ground alone. */
(function(){
  const ROWS=[
    {"name":"ALL","slug":"","seo_h1":"Carbon Fiber Wheels, Hand-Built in 15 Days","seo_copy":"Browse the full range of Light Travel carbon fiber wheels — road, gravel, XC mountain and e-bike wheelsets in depths from 25mm to 65mm."},
    {"name": "Climbing", "slug": "climbing", "seo_h1": "Ultralight Carbon Climbing Wheels, Hand-Built to Your Spec", "seo_copy": "Climbing carbon wheels from Light Travel Cycling are shallow-to-mid depth, lightweight wheelsets built for mountain stages and hilly rides, hand-built to order with your choice of hubs and spokes."},
    {"name": "Road", "slug": "road", "seo_h1": "Carbon Road Bike Wheels for Racing & Training", "seo_copy": "Road carbon wheels from Light Travel Cycling are hand-built wheelsets for racing, training and fast group rides, with rim depths from 38mm to 85mm and your choice of DT Swiss or Bitex hubs."},
    {"name": "Gravel", "slug": "gravel", "seo_h1": "Carbon Gravel Wheelsets for Mixed Terrain", "seo_copy": "Gravel carbon wheels from Light Travel Cycling are built for mixed terrain: wider internal rims (up to 30mm) for volume and comfort, tubeless-ready setups, and hand-built wheels checked for spoke tension, roundness and runout before shipping."},
    {"name": "BMX", "slug": "bmx", "seo_h1": "BMX-P20 20 Inch Ultralight BMX Rim 185g | Rider Co-Developed", "seo_copy": "Light Travel Cycling debut BMX-P20 BMX rim, co-developed with professional BMX riders."},
    {"name": "Brompton", "slug": "brompton", "seo_h1": "Brompton", "seo_copy": ""},
    {"name": "XC", "slug": "xc-cross-country", "seo_h1": "Ultralight Carbon XC Wheelsets for 29er Racing", "seo_copy": "XC carbon wheels from Light Travel Cycling are lightweight cross-country wheelsets built for climbing and acceleration, hand-built to order with your choice of hubs, spokes and rim width."},
    {"name": "AM", "slug": "all-mountain", "seo_h1": "Carbon All-Mountain Wheelsets for Trail Riding", "seo_copy": "All-mountain carbon wheels from Light Travel Cycling balance climbing weight and descending strength, hand-built to order with your choice of rim depth, hub and spokes."},
    {"name": "DH", "slug": "dh-downhill", "seo_h1": "Carbon Downhill Wheels Built to Take Hits", "seo_copy": "Downhill carbon wheels from Light Travel Cycling are reinforced gravity wheelsets built for bike-park and race use, hand-laced to your hub and spoke spec."},
    {"name": "E-Bike-Compatible", "slug": "e-bike-compatible", "seo_h1": "Carbon E-Bike Wheels, Rated for Motor Torque", "seo_copy": "E-bike carbon wheels from Light Travel Cycling are reinforced for motor torque and extra system weight, hand-built to order with your choice of rim, hub and spokes."},
    {"name": "ENDURO-AM", "slug": "enduro", "seo_h1": "Carbon Enduro Wheelsets, Built to Take the Hits", "seo_copy": "Enduro carbon wheels from Light Travel Cycling are built to take hits: reinforced carbon rims, hand-built to your hub and spoke choice, and individually checked for spoke tension, roundness and runout before shipping."}
  ];
  const bump=(x,c,w)=>Math.exp(-(((x-c)/w)**2)),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  /* ground: photo, photo position, height over the width as a share of the hero height */
  const G={
    road:['ride-road',62,u=>.05*Math.sin(Math.PI*u)**2],
    climb:['ride-road',62,u=>.09*sm(0,.74,u)*(1-sm(.8,1,u))],
    gravel:['ride-gravel',88,u=>.015+.01*Math.sin(u*17)+.004*Math.sin(u*61)],
    xc:['ride-xc',96,u=>.025+.02*Math.sin(u*12+1)+.007*Math.sin(u*37)+.01*bump(u,.47,.016)],
    down:['ride-enduro',92,u=>.09*sm(0,.34,u)*(1-sm(.5,.92,u))],
    city:['range-city',74,()=>0]
  };
  const SCENE={'':['city','w-road','WR25-50'],climbing:['climb','w-city','WR25-38'],road:['road','w-road','WR25-50'],gravel:['gravel','w-gravel','WG32-45'],
    'xc-cross-country':['xc','w-xc','WXC-30'],'all-mountain':['xc','w-enduro','WAM-32'],'dh-downhill':['down','w-enduro','WAM-32'],
    'e-bike-compatible':['gravel','w-enduro','WAM-32'],enduro:['down','w-enduro','WAM-32'],bmx:['city'],brompton:['city']};
  const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches,q=new URLSearchParams(location.search);
  const rd=$('rd'),g=$('rG'),w=$('rW'),im=$('rI'),tabs=$('tabs');
  let W,H,D,base,wx,f,raf=0,on=Math.max(0,ROWS.findIndex(r=>r.slug===(q.get('d')??'road')));
  tabs.innerHTML=ROWS.map((r,i)=>`<a href="products.html?d=${r.slug}" data-i="${i}">${r.name}</a>`).join('');
  const hill=x=>base-f(Math.max(0,Math.min(1,x/W)))*H;
  function lay(){
    const s=SCENE[ROWS[on].slug]||['city'],[photo,y]=G[s[0]];f=G[s[0]][2];
    rd.classList.toggle('nw',!s[1]);W=rd.clientWidth;H=rd.clientHeight;const m=W<760,l=Math.max(36,(W+24-1368)/2);
    base=H-96;D=m?Math.min(W*.54,196):Math.min(H*.67,W*.36);wx=m?W-20-D/2:l+(W-2*l)*.79;
    w.hidden=!s[1];if(s[1]){const src=`assets/ride/${s[1]}.webp`;if(im.getAttribute('src')!==src)im.src=src;im.alt=s[2]+' carbon wheel'}
    w.style.width=w.style.height=D+'px';
    const n=Math.round(W/3),a=[];let top=H;for(let j=0;j<=n;j++){const x=j/n*W,h=hill(x);a.push(x.toFixed(1)+' '+h.toFixed(1));top=Math.min(top,h)}
    g.style.clipPath=`path('M${a.join('L')}L${W} ${H}L0 ${H}Z')`;
    g.innerHTML=`<img src="assets/ride/${photo}.webp" alt="" style="top:${top-1}px;height:${H-top+1}px;object-position:50% ${y}%">`;
    draw(wx);
  }
  /* the wheel's height is solved from the ground under it, its turn from the distance rolled */
  function draw(x){
    const r=D/2-1;let cy=1e9;for(let a=-r;a<=r;a+=2)cy=Math.min(cy,hill(x+a)-Math.sqrt(r*r-a*a));
    w.style.transform=`translate3d(${x-D/2}px,${cy-D/2}px,0)`;im.style.transform=`rotate(${(x-wx)/(D/2)}rad)`;
  }
  /* one short roll to a stop on entering a page; nothing moves after that */
  function settle(){
    cancelAnimationFrame(raf);if(still||q.has('now')||w.hidden)return;
    const d=D*.3;let t0;const s=t=>{t0??=t;const k=Math.min(1,(t-t0)/900);draw(wx+d*(1-k)**3);if(k<1)raf=requestAnimationFrame(s)};draw(wx+d);raf=requestAnimationFrame(s);
  }
  function show(i){
    on=i;const r=ROWS[i],p=$('rP');$('rC').textContent=r.name;$('rH').replaceChildren(...r.seo_h1.split(/(\S+-\S+)/).map(t=>{if(!/\S-\S/.test(t))return t;const s=document.createElement('span');s.style.whiteSpace='nowrap';s.textContent=t;return s}));p.textContent=r.seo_copy;p.hidden=!r.seo_copy;
    [...tabs.children].forEach((a,j)=>{a.classList.toggle('on',j===i);j===i?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
    const a=tabs.children[i];if(tabs.scrollWidth>tabs.clientWidth)tabs.scrollLeft=a.offsetLeft-20;
    $('depth').hidden=r.slug!=='road';     /* its copy is the second paragraph of Road's own seo_copy */
    lay();settle();
  }
  /* on the live site each tab is its own page; here the click stands in for that page load */
  tabs.onclick=e=>{const a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();if(+a.dataset.i!==on)show(+a.dataset.i)};
  addEventListener('resize',lay);show(on);
})();
