/* Products hero: the wheel rides from the current discipline to the one picked.
   The scene photos are cut along a ground profile; the wheel's height is solved from the profile under it. */
(function(){
  const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches,q=new URLSearchParams(location.search);
  const bump=(x,c,w)=>Math.exp(-(((x-c)/w)**2)),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  /* ground: photo, photo position, height profile over the width (share of the hero height) */
  const G={
    road:['ride-road',62,u=>.09*Math.sin(Math.PI*u)**2],
    climb:['ride-road',62,u=>.15*sm(0,.74,u)*(1-sm(.8,1,u))],
    gravel:['ride-gravel',88,u=>sm(0,.12,u)*sm(1,.88,u)*(.03+.02*Math.sin(u*17)+.007*Math.sin(u*61)+.0035*Math.sin(u*143))],
    xc:['ride-xc',96,u=>sm(0,.1,u)*sm(1,.9,u)*(.04+.035*Math.sin(u*12+1)+.013*Math.sin(u*37)+.018*bump(u,.47,.016))],
    down:['ride-enduro',92,u=>.17*sm(0,.34,u)*(1-sm(.5,.92,u))],
    city:['range-city',74,()=>0]
  };
  const L='Light Travel Cycling';
  /* [tab, ground, wheel, wheel alt, h1, lead] — h1 and first sentence of the intro from each live category page */
  const T=[
    ['ALL','city','w-road','WR25-50 carbon road wheel','Carbon Fiber Wheels, Hand-Built in 15 Days','Browse the full range of Light Travel carbon fiber wheels — road, gravel, XC mountain and e-bike wheelsets in depths from 25mm to 65mm.'],
    ['Climbing','climb','w-city','WR25-38 carbon road wheel','Ultralight Carbon Climbing Wheels, Hand-Built to Your Spec',`Climbing carbon wheels from ${L} are shallow-to-mid depth, lightweight wheelsets built for mountain stages and hilly rides, hand-built to order with your choice of hubs and spokes.`],
    ['Road','road','w-road','WR25-50 carbon road wheel','Carbon Road Bike Wheels for Racing & Training',`Road carbon wheels from ${L} are hand-built wheelsets for racing, training and fast group rides, with rim depths from 38mm to 85mm and your choice of DT Swiss or Bitex hubs.`],
    ['Gravel','gravel','w-gravel','WG32-45 carbon gravel wheel','Carbon Gravel Wheelsets for Mixed Terrain',`Gravel carbon wheels from ${L} are built for mixed terrain: wider internal rims (up to 30mm) for volume and comfort, tubeless-ready setups, and hand-built wheels checked for spoke tension, roundness and runout before shipping.`],
    ['BMX'],['Brompton'],
    ['XC','xc','w-xc','WXC-30 carbon cross-country wheel','Ultralight Carbon XC Wheelsets for 29er Racing',`XC carbon wheels from ${L} are lightweight cross-country wheelsets built for climbing and acceleration, hand-built to order with your choice of hubs, spokes and rim width.`],
    ['AM','xc','w-enduro','WAM-32 carbon all-mountain wheel','Carbon All-Mountain Wheelsets for Trail Riding',`All-mountain carbon wheels from ${L} balance climbing weight and descending strength, hand-built to order with your choice of rim depth, hub and spokes.`],
    ['DH','down','w-enduro','WAM-32 carbon all-mountain wheel','Carbon Downhill Wheels Built to Take Hits',`Downhill carbon wheels from ${L} are reinforced gravity wheelsets built for bike-park and race use, hand-laced to your hub and spoke spec.`],
    ['E-Bike-Compatible','gravel','w-enduro','WAM-32 carbon all-mountain wheel','Carbon E-Bike Wheels, Rated for Motor Torque',`E-bike carbon wheels from ${L} are reinforced for motor torque and extra system weight, hand-built to order with your choice of rim, hub and spokes.`],
    ['ENDURO-AM','down','w-enduro','WAM-32 carbon all-mountain wheel','Carbon Enduro Wheelsets, Built to Take the Hits',`Enduro carbon wheels from ${L} are built to take hits: reinforced carbon rims, hand-built to your hub and spoke choice, and individually checked for spoke tension, roundness and runout before shipping.`]
  ];
  const rd=$('rd'),g=$('rG'),w=$('rW'),im=$('rI'),tabs=$('tabs'),tx=$('rT');
  let W,H,D,base,wx,amp,on=Math.max(0,T.findIndex(t=>t[0]===(q.get('d')||'Road'))),seg=[on],cam=0,turn=0,raf=0;
  tabs.innerHTML=T.map((t,i)=>`<a href="products.html" data-i="${i}">${t[0]}</a>`).join('');
  const hill=X=>{const i=Math.max(0,Math.min(seg.length-1,Math.floor(X/W)));return base-G[T[seg[i]][1]][2](Math.max(0,Math.min(1,X/W-i)))*H*amp};
  function lay(){
    W=rd.clientWidth;H=rd.clientHeight;const m=W<760,l=Math.max(36,(W+24-1368)/2);
    D=m?Math.min(W*.74,280):Math.min(H*1.2,W*.52);base=H*.8;amp=m?.6:1;wx=m?W*.6:l+(W-2*l)*.77;
    w.style.width=w.style.height=D+'px';
    g.innerHTML=seg.map((s,i)=>{const [p,y,f]=G[T[s][1]],n=Math.round(W/3),a=[];let hi=0;
      for(let j=0;j<=n;j++){a.push((j===n?W+1:j/n*W).toFixed(1)+' '+(base-f(j/n)*H*amp).toFixed(1));hi=Math.max(hi,f(j/n))}
      const t=base-hi*H*amp-1;return `<div style="left:${i*W}px;width:${W+1}px;clip-path:path('M${a.join('L')}L${W+1} ${H}L0 ${H}Z')"><img src="assets/ride/${p}.webp" alt="" style="top:${t}px;height:${H-t}px;object-position:50% ${y}%"></div>`}).join('');
    draw();
  }
  function draw(px=wx){
    const X=cam*W+px,r=D/2-1;let cy=1e9;
    for(let a=-r;a<=r;a+=2)cy=Math.min(cy,hill(X+a)-Math.sqrt(r*r-a*a));
    g.style.transform=`translate3d(${-cam*W}px,0,0)`;w.style.transform=`translate3d(${px-D/2}px,${cy-D/2}px,0)`;im.style.transform=`rotate(${turn+(X-wx)/(D/2)}rad)`;
  }
  const ease=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2;
  const run=(ms,f,end)=>{cancelAnimationFrame(raf);let t0;const s=t=>{t0??=t;const x=Math.min(1,(t-t0)/ms);f(ease(x));x<1?raf=requestAnimationFrame(s):end()};raf=requestAnimationFrame(s)};
  const wheel=t=>{const s=`assets/ride/${t[2]}.webp`;if(im.getAttribute('src')!==s){im.src=s;im.alt=t[3]}};
  function say(){const t=T[on];$('rC').textContent=t[0];$('rH').textContent=t[4];$('rP').textContent=t[5];tx.classList.remove('out');
    [...tabs.children].forEach((a,i)=>{a.classList.toggle('on',i===on);i===on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
    const a=tabs.children[on];if(tabs.scrollWidth>tabs.clientWidth)tabs.scrollLeft=a.offsetLeft-20}
  function go(i){
    if(i===on||seg.length>1)return;const fwd=i>on,old=on;on=i;new Image().src=`assets/ride/${T[i][2]}.webp`;
    if(still){seg=[i];cam=0;wheel(T[i]);say();return lay()}
    seg=fwd?[old,i]:[i,old];cam=fwd?0:1;turn+=fwd?0:-W/(D/2);lay();tx.classList.add('out');let sw=false;
    [...tabs.children].forEach((a,j)=>a.classList.toggle('on',j===i));
    run(1700,x=>{cam=fwd?x:1-x;if(!sw&&x>.5){sw=true;wheel(T[i])}draw()},()=>{turn+=fwd?W/(D/2):0;seg=[i];cam=0;lay();say()});
    setTimeout(say,1000);
  }
  tabs.onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();if(T[+a.dataset.i][1])go(+a.dataset.i)};
  wheel(T[on]);say();lay();addEventListener('resize',()=>{if(seg.length===1)lay()});
  if(!still&&!q.has('now'))run(1500,x=>draw(W+D/2+(wx-W-D/2)*x),()=>draw());     /* rolls in from the right, clear of the headline */
})();
