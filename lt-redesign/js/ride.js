/* Products hero. Everything written comes from interfaces that already exist:
     discipline rows   GET /website/mall-product/categories  (parentid 23, sortno high to low; name, slug, seo_h1, seo_copy)
     ALL               GET /getSwiperByType?type=12          (seoH1, pageIntro)
   Lead = first sentence of seo_copy / pageIntro; empty copy = no lead.
   Only SCENE is front-end: ground photo and wheel per slug. A slug without a wheel shows its ground alone.
   Switching rides the wheel from the last discipline's ground onto the new one. Live, every tab is its own page
   (pages keyed by route.path): keep the last slug in useState and call ride(from) when the new page's hero mounts. */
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
    road:['ride-road',62,u=>.06*Math.sin(Math.PI*u)**2],
    climb:['ride-road',62,u=>.09*sm(0,.74,u)*(1-sm(.8,1,u))],
    gravel:['ride-gravel',88,u=>sm(0,.06,u)*sm(1,.94,u)*(.02+.012*Math.sin(u*17)+.005*Math.sin(u*61))],
    xc:['ride-xc',96,u=>sm(0,.08,u)*sm(1,.92,u)*(.035+.025*Math.sin(u*12+1)+.008*Math.sin(u*37)+.012*bump(u,.47,.016))],
    down:['ride-enduro',92,u=>.09*sm(0,.34,u)*(1-sm(.5,.92,u))],
    city:['range-city',74,()=>0]
  };
  const SCENE={'':['city','w-road','WR25-50'],climbing:['climb','w-city','WR25-38'],road:['road','w-road','WR25-50'],gravel:['gravel','w-gravel','WG32-45'],
    'xc-cross-country':['xc','w-xc','WXC-30'],'all-mountain':['xc','w-enduro','WAM-32'],'dh-downhill':['down','w-enduro','WAM-32'],
    'e-bike-compatible':['gravel','w-enduro','WAM-32'],enduro:['down','w-enduro','WAM-32'],bmx:['city','w-bmx','BMX-P20',.72],brompton:['city']};
  const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches,q=new URLSearchParams(location.search);
  const rd=$('rd'),g=$('rG'),w=$('rW'),im=$('rI'),tabs=$('tabs');
  let W,H,D,base,wx,raf=0,on=Math.max(0,ROWS.findIndex(r=>r.slug===(q.get('d')??'road')));
  let seg=[],cam=0,turn=0;                          /* grounds laid side by side, and how far the view has travelled */
  tabs.innerHTML=ROWS.map((r,i)=>`<a href="products.html?d=${r.slug}" data-i="${i}">${r.name}</a>`).join('');
  const scene=i=>SCENE[ROWS[i].slug]||['city'];
  const hill=X=>{const i=Math.max(0,Math.min(seg.length-1,Math.floor(X/W)));return base-G[scene(seg[i])[0]][2](Math.max(0,Math.min(1,X/W-i)))*H};
  let size=1;
  function lay(){
    W=rd.clientWidth;H=rd.clientHeight;const m=W<760,l=Math.max(36,(W+24-1368)/2);
    base=H-96;D=m?W*.66:Math.min(H*1.12,W*.42);wx=m?W*.6:l+(W-2*l)*.77;
    w.style.width=w.style.height=D+'px';
    g.innerHTML=seg.map((s,i)=>{const [photo,y,f]=G[scene(s)[0]],n=Math.round(W/3),a=[];let top=H;
      for(let j=0;j<=n;j++){const h=base-f(j/n)*H;a.push((j===n?W+1:j/n*W).toFixed(1)+' '+h.toFixed(1));top=Math.min(top,h)}
      return `<div style="left:${i*W}px;width:${W+1}px;clip-path:path('M${a.join('L')}L${W+1} ${H}L0 ${H}Z')"><img src="assets/ride/${photo}.webp" alt="" style="top:${top-1}px;height:${H-top+1}px;object-position:50% ${y}%"></div>`}).join('');
    draw(wx);
  }
  /* the wheel's height is solved from the ground under it, its turn from the distance rolled */
  function draw(px){
    const X=cam*W+px,r=D*size/2-1;let cy=1e9;for(let a=-r;a<=r;a+=2)cy=Math.min(cy,hill(X+a)-Math.sqrt(r*r-a*a));
    g.style.transform=`translate3d(${-cam*W}px,0,0)`;
    w.style.transform=`translate3d(${px-D/2}px,${cy-D/2}px,0) scale(${size})`;im.style.transform=`rotate(${turn+(X-wx)/(D/2)}rad)`;
  }
  const wheel=i=>{const s=scene(i);w.hidden=!s[1];if(!s[1])return;const src=`assets/ride/${s[1]}.webp`;if(im.getAttribute('src')!==src)im.src=src;im.alt=s[2]+' carbon wheel';size=s[3]||1};
  const run=(ms,ease,step,end)=>{cancelAnimationFrame(raf);let t0;const s=t=>{t0??=t;const k=Math.min(1,(t-t0)/ms);step(ease(k));k<1?raf=requestAnimationFrame(s):end&&end()};raf=requestAnimationFrame(s)};
  const inOut=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,out=x=>1-(1-x)**3;
  const quiet=()=>still||q.has('now');
  function rest(){cancelAnimationFrame(raf);seg=[on];cam=0;wheel(on);lay()}
  /* first visit: a short roll to a stop */
  function settle(){rest();if(quiet()||w.hidden)return;const d=D*.3;draw(wx+d);run(900,out,k=>draw(wx+d*(1-k)))}
  /* from the last discipline to this one, in the direction of the tabs */
  async function ride(from){
    const to=on,a=scene(from)[1],b=scene(to)[1];if(quiet()||from===to)return rest();
    const pre=[b&&`assets/ride/${b}.webp`,`assets/ride/${G[scene(to)[0]][0]}.webp`].filter(Boolean).map(s=>{const i=new Image();i.src=s;return i.decode().catch(()=>{})});
    await Promise.race([Promise.all(pre),new Promise(r=>setTimeout(r,400))]);if(on!==to)return;
    const fwd=to>from,off=W+D;seg=fwd?[from,to]:[to,from];cam=fwd?0:1;turn=fwd?0:-W/(D/2);wheel(a?from:to);lay();
    const s0=scene(from)[3]||1,s1=scene(to)[3]||1;let sw=!a;
    run(1500,inOut,k=>{
      cam=fwd?k:1-k;
      if(!sw&&b&&k>.5){sw=true;wheel(to)}
      if(a&&b)size=s0+(s1-s0)*k;
      /* no photo on one side: the wheel leaves or arrives on the right, clear of the headline */
      draw(!b?wx+k*off:!a?wx+(1-k)*off:wx);
    },rest);
  }
  function show(i,from){
    on=i;const r=ROWS[i],p=$('rP');$('rC').textContent=r.name;$('rH').replaceChildren(...r.seo_h1.split(/(\S+-\S+)/).map(t=>{if(!/\S-\S/.test(t))return t;const s=document.createElement('span');s.style.whiteSpace='nowrap';s.textContent=t;return s}));p.textContent=r.seo_copy;p.hidden=!r.seo_copy;
    [...tabs.children].forEach((a,j)=>{a.classList.toggle('on',j===i);j===i?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
    const a=tabs.children[i];if(tabs.scrollWidth>tabs.clientWidth)tabs.scrollTo({left:a.offsetLeft-20,behavior:quiet()?'auto':'smooth'});
    $('depth').hidden=r.slug!=='road';     /* its copy is the second paragraph of Road's own seo_copy */
    if(from==null)return settle();
    if(!quiet())$('rT').animate([{opacity:0},{opacity:0,offset:.35},{opacity:1}],{duration:900,easing:'ease-out'});
    ride(from);
  }
  /* on the live site each tab is its own page; here the click stands in for that page load */
  tabs.onclick=e=>{const a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();if(+a.dataset.i!==on)show(+a.dataset.i,on)};
  addEventListener('resize',rest);show(on);
})();
