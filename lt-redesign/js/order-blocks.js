/* Order blocks — shared by payment result, order list and order detail.
   Field names follow the live /website/order/list and /website/order/detail responses:
   order { order_id, create_time, order_status, total_amount, discount_amount, shipping_fee, actual_amount,
           converted_total, currency, exchange_rate, payment_method, tracking_number, ship_time,
           delivery_info{shipping_option}, contact_info{type,name,company_name,email}, address_info{…}, order_notes }
   item  { product_name, headerImg, quantity, price, total_price, parsed_attrs[{attr_name,value}] }
   Labels are verbatim from pages/order/index.vue and pages/order/detail.vue. */
(function(){
const LT=window.LT=window.LT||{};
LT.money=(n,c)=>(c||'USD')+' '+Number(n||0).toFixed(2);
LT.ic=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`;

/* status labels and the tone of their dot */
LT.STATUS={pending_payment:'Pending Payment',paid:'Paid',pending_shipment:'Pending Shipment',shipped:'Shipped',in_transit:'In Transit',
 customs_clearance:'Customs Clearance',delivered:'Delivered',completed:'Completed',cancelled:'Cancelled',refunding:'Refunding',refunded:'Refunded'};
LT.tone=s=>s==='pending_payment'?'warn':['delivered','completed'].includes(s)?'ok':['cancelled'].includes(s)?'off':['refunding','refunded'].includes(s)?'ref':'go';
LT.chip=s=>`<span class="st ${LT.tone(s)}"><i></i>${LT.STATUS[s]||s}</span>`;

/* one sentence per status — verbatim from pages/order/payment-result/index.vue (statusMessage and its blocks) */
LT.MSG={paid:'Your order has been paid and is being processed.',pending_shipment:'Your order is being prepared for shipment.',
 shipped:'Your order has been shipped.',in_transit:'Your order is on its way to you.',customs_clearance:'Your order is going through customs clearance.',
 delivered:'Your order has been delivered.',completed:'Your order has been completed.',cancelled:'This order has been cancelled.',
 refunding:'Your refund request is being processed. Please allow 3\u20115 business days.',refunded:'Your order has been refunded successfully.'};

/* the rules of the live pages */
LT.can={
 pay:s=>s==='pending_payment',
 cancel:s=>s==='pending_payment',
 confirm:s=>['shipped','in_transit','customs_clearance'].includes(s),
 complete:s=>s==='delivered',
 /* the live pages also offer it while the parcel travels, but /website/after-sale/apply refuses those orders */
 afterSale:s=>['paid','pending_shipment','delivered','completed'].includes(s)
};

/* detail page date: toLocaleDateString en-US, long month + time */
LT.date=d=>d?new Date(d).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'}):'N/A';

/* Items Ordered rows */
LT.items=(items,cur)=>items.map(it=>`<li><span class="im"><img src="${it.headerImg}" alt=""></span>
 <div><h3>${it.product_name}</h3>${it.parsed_attrs&&it.parsed_attrs.length?`<p class="at">${it.parsed_attrs.map(a=>`<span>${a.attr_name}: <b>${a.value}</b></span>`).join('')}</p>`:''}
 <p class="mt"><span>Quantity: ${it.quantity}</span><span>Unit Price: ${LT.money(it.price)}</span></p></div>
 <p class="p">${LT.money(it.total_price,cur)}</p></li>`).join('');

/* Shipping Address */
LT.address=a=>`<b>${a.name}</b><p class="ln"><span>${LT.ic('phone')}${a.phone}</span>${a.email?`<span>${LT.ic('mail')}${a.email}</span>`:''}${a.company_name?`<span>${LT.ic('company')}${a.company_name}</span>`:''}</p>
 <p>${a.detail}</p><p>${a.city}, ${a.state} ${a.zip_code}</p><p>${a.country}</p>`;

/* Delivery map: a static country → capital table on the frontend, no map API.
   Same projection as assets/world-dots.svg (equirectangular, lat 78…-58, 1200 wide). */
const GEO={Australia:[149.13,-35.28],Austria:[16.37,48.21],Belgium:[4.35,50.85],Canada:[-75.7,45.42],Denmark:[12.57,55.68],France:[2.35,48.86],
 Germany:[13.4,52.52],Ireland:[-6.26,53.35],Italy:[12.5,41.9],Japan:[139.69,35.69],Netherlands:[4.9,52.37],'New Zealand':[174.78,-41.29],Norway:[10.75,59.91],
 Poland:[21.01,52.23],Singapore:[103.82,1.35],Spain:[-3.7,40.42],Sweden:[18.07,59.33],Switzerland:[7.45,46.95],'United Kingdom':[-0.13,51.51],'United States':[-77.04,38.9]};
const XIAMEN=[118.09,24.48],W=1200,N=78,S=-58,H=W*(N-S)/360;
const P=([lon,lat])=>[(lon+180)/360*W,(N-lat)/(N-S)*H];
LT.route=function(el,a,opt){
 opt=opt||{};const to=GEO[a.country];if(!to){el.hidden=true;return}
 el.hidden=false;
 const o=P(XIAMEN),d=P(to);
 const mx=(o[0]+d[0])/2,my=(o[1]+d[1])/2,dx=d[0]-o[0],dy=d[1]-o[1];
 const cx=mx-dy*.28*Math.sign(dx||1),cy=my-Math.abs(dx)*.28-20;
 /* opt.left (0…1): share of the box covered on the left by a panel — the route centres in what is left */
 const L=Math.min(Math.max(opt.left||0,0),.7);
 const air=opt.air||120; // world units of map kept above and below the route
 const cw=el.clientWidth||600,ch=el.clientHeight||320,asp=cw*(1-L)/ch;
 let vw=Math.max(Math.abs(dx)*1.7,300),vh=vw/asp;
 if(vh<Math.abs(dy)*1.8+air){vh=Math.abs(dy)*1.8+air;vw=vh*asp}
 const VW=vw/(1-L);
 /* opt.at (0…1): where the parcel is on the arc — the drawn part is behind it, the rest dashed ahead */
 const at=opt.at,lp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
 let q0,q1,bp;if(at!=null){const c=[cx,cy];q0=lp(o,c,at);q1=lp(c,d,at);bp=lp(q0,q1,at)}
 let vx=mx-VW*(1+L)/2,vy=(Math.min(o[1],d[1],cy)+Math.max(o[1],d[1]))/2-vh/2;
 if(vh<H)vy=Math.min(Math.max(vy,0),H-vh); // never show empty sky above the map
 el.innerHTML=`<svg viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${VW.toFixed(1)} ${vh.toFixed(1)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <image href="assets/world-dots.svg" x="0" y="0" width="${W}" height="${H.toFixed(1)}"/>
  <path class="arc-t" d="M${o} Q${cx},${cy} ${d}"/>${at==null?`<path class="arc" d="M${o} Q${cx},${cy} ${d}"/>`
   :`<path class="arc" d="M${o} Q${q0} ${bp}"/><path class="arc-r" d="M${bp} Q${q1} ${d}"/>`}
  <circle class="o" cx="${o[0]}" cy="${o[1]}" r="${VW/150}"/>
  ${opt.done?'':`<circle class="halo" cx="${d[0]}" cy="${d[1]}" r="${VW/90}"/>`}<circle class="d" cx="${d[0]}" cy="${d[1]}" r="${VW/150}"/></svg>`;
 const arc=el.querySelector('.arc');arc.style.setProperty('--l',arc.getTotalLength().toFixed(1));
 const sc=Math.max(cw/VW,ch/vh),ox=(cw-VW*sc)/2,oy=(ch-vh*sc)/2;
 const px=([x,y])=>[(x-vx)*sc+ox,(y-vy)*sc+oy];
 const [ax,ay]=px(o),[bx,by]=px(d);
 el.insertAdjacentHTML('beforeend',`<span class="pin o2${d[0]>o[0]?' lt':''}${at===0&&opt.img&&opt.mark!==false?' hi':''}" style="left:${ax}px;top:${ay}px">Xiamen</span><span class="pin${at===1&&opt.img?' hi':''}" style="left:${bx}px;top:${by}px">${a.city}</span>`);
 /* the marker: the wheels bought (opt.img, turning while they travel) or an icon */
 if(at!=null&&opt.mark!==false){const [kx,ky]=px(bp);el.insertAdjacentHTML('beforeend',opt.img
  ?`<span class="pos wh${at>0&&at<1?' go':''}" style="left:${kx}px;top:${ky}px"><img src="${opt.img}" alt=""></span>`
  :`<span class="pos" style="left:${kx}px;top:${ky}px">${LT.ic(opt.icon||'truck')}</span>`)}
 el.classList.remove('in');void el.offsetWidth;el.classList.add('in');
};

/* modal, toast */
LT.toast=m=>{const t=document.getElementById('toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),3000)};
LT.modal=function(id,onYes){
 const m=document.getElementById(id),y=m.querySelector('[data-yes]'),n=m.querySelector('[data-no]');
 const close=()=>{if(y.disabled)return;m.hidden=true};
 n.addEventListener('click',close);
 m.addEventListener('click',e=>{if(e.target===m)close()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden)close()});
 y.addEventListener('click',()=>{y.disabled=n.disabled=true;const t=y.textContent;y.innerHTML='<span class="spn"></span>';
  setTimeout(()=>{y.disabled=n.disabled=false;y.textContent=t;m.hidden=true;onYes()},900)});
 return{open(){m.hidden=false;n.focus()}};
};
})();
/* ---------- wheels ---------- */
(function(){
const LT=window.LT;
/* Pictures are the catalogue's own headerImg, untouched. Operations supply nothing extra: the browser finds the wheel in it.
   Live: src + '?x-oss-process=image/resize,m_lfit,w_N/format,webp/quality,q_80' (that is toWebP(src,N); about 10 KB at 320,
   50 KB at 1600). The image server answers those with Access-Control-Allow-Origin: *, so the pixels can be read.
   An empty headerImg (the order list may send one) is filled from GET /website/show-product/detail?id=show_product_id → list_image[0]. */
LT.img=(src,w)=>src;
/* what is in the picture? a rim or wheel seen straight on, on white → {k:'wheel',x,y,r,a}: centre and radius as shares of the width,
   a = height/width; anything else → {k:'photo',w:white background}; no picture → null. Measured once per picture. */
const seen={};
LT.look=src=>!src?Promise.resolve(null):seen[src]||(seen[src]=new Promise(done=>{
 const im=new Image();im.crossOrigin='anonymous';im.onerror=()=>done(null);
 im.onload=()=>{try{
  const w=400,h=Math.round(w*im.naturalHeight/im.naturalWidth),c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(im,0,0,w,h);
  const d=g.getImageData(0,0,w,h).data,L=(x,y)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=w||y>=h)return 255;const i=(y*w+x)*4;return d[i]*.3+d[i+1]*.59+d[i+2]*.11};
  if([[4,4],[w-5,4],[4,h-5],[w-5,h-5]].some(p=>L(...p)<244))return done({k:'photo',w:false});
  const cols=new Uint16Array(w),rows=new Uint16Array(h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(L(x,y)<200){cols[x]++;rows[y]++}
  const edge=(a,n)=>{const f=a.findIndex(v=>v>n);let l=a.length-1;while(l>=0&&a[l]<=n)l--;return[f,l]};
  const [x0,x1]=edge(cols,w*.01),[y0,y1]=edge(rows,w*.01),bw=x1-x0+1,bh=y1-y0+1,R=Math.max(bw,bh)/2,x=(x0+x1)/2,y=(y0+y1)/2;
  /* round, and dark all the way round just inside the edge */
  let hit=0;for(let i=0;i<180;i++){const t=i*Math.PI/90;if([.985,.97,.95,.93,.91].some(f=>L(x+R*f*Math.cos(t),y+R*f*Math.sin(t))<200))hit++}
  done(x0>=0&&Math.min(bw,bh)/(2*R)>.95&&hit>167?{k:'wheel',x:x/w,y:y/w,r:R/w,a:h/w}:{k:'photo',w:true});
 }catch(e){done({k:'photo',w:false})}};
 im.src=LT.img(src,400)}));
/* put a picture on the circle (cx,cy,R). A wheel: its own rim lies exactly on it. Any other product: the photo fills the part of the
   circle above "floor", so the page keeps its shape */
LT.seat=function(img,m,cx,cy,R,floor){
 img.hidden=!m;if(!m)return;
 const wh=m.k==='wheel';img.classList.toggle('pic',!wh);img.classList.toggle('wt',!wh&&m.w);
 if(wh){const S=R/m.r,ox=m.x*S,oy=m.y*S;
  img.style.cssText=`width:${S}px;height:${S*m.a}px;left:${cx-ox}px;top:${cy-oy}px;transform-origin:${ox}px ${oy}px;clip-path:circle(${R*1.006}px at ${ox}px ${oy}px)`}
 else img.style.cssText=`width:${2*R}px;height:${Math.min(2*R,floor-cy+R)}px;left:${cx-R}px;top:${cy-R}px;clip-path:circle(${R}px at 50% ${R}px)`;
};
/* one wheel per piece ordered; stand() shows three at most */
LT.pieces=items=>items.flatMap(i=>Array(Math.min(i.quantity||1,3)).fill(i.headerImg)).filter(Boolean);
/* wheels standing side by side on the lower edge of a box. o.roll: they roll in from the right edge —
   turn = distance / radius, so the rim never slips on the floor. No wheel in the order (hubs, spokes, cages): its first photo instead */
LT.stand=async function(el,srcs,o={}){
 const run=el._run=(el._run||0)+1,all=await Promise.all(srcs.map(async s=>({s,m:await LT.look(s)})));if(run!==el._run)return;
 const W=el.clientWidth,H=el.clientHeight,ws=all.filter(p=>p.m&&p.m.k==='wheel').slice(0,3),n=ws.length;
 if(!n){const p=all.find(p=>p.m);
  el.innerHTML=!p?'':`<img class="pho${p.m.w?' wt':''}" src="${LT.img(p.s,o.air>20?1600:600)}" alt=""${o.photo&&W>760?` style="left:auto;top:24px;right:24px;bottom:24px;width:${W*o.span-(24-(o.right||0))}px;height:auto"`:''}>`;return}
 const span=o.span||.9,D=Math.min(H-(o.air||0),W*span),R=D/2,step=n>1?Math.min(D*.5,(W*span-D)/(n-1)):0;
 const right=o.right!=null?o.right:(W-D-step*(n-1))/2,x0=W-right-D-step*(n-1);
 el.innerHTML=ws.map((p,i)=>`<span style="width:${D}px;height:${D}px;left:${x0+step*i}px;top:${H-D}px"><img src="${LT.img(p.s,D>300?1600:600)}" alt=""></span>`).join('');
 [...el.children].forEach((w,i)=>LT.seat(w.firstChild,ws[i].m,R,R,R));
 if(!o.roll||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 [...el.children].forEach((w,i)=>{const d=W-(x0+step*i),t={duration:1700,delay:i*140,easing:'cubic-bezier(.16,.7,.24,1)',fill:'backwards'};
  w.animate({transform:[`translateX(${d}px)`,'none']},t);w.firstChild.animate({transform:[`rotate(${d/R}rad)`,'rotate(0rad)']},t)});
};
LT.standAll=root=>root.querySelectorAll('[data-wl]').forEach(e=>LT.stand(e,e.dataset.wl.split('|').filter(Boolean),{air:16,span:.86}));
/* the line around the rim: a record's progress. stops = labels in <ol list>, at = 0…n-1 (halves = on the way to the next stop),
   end = no marker on the last stop, bad = the stop it ended on is red */
LT.arc=async function({box,head,sub,wheel,src,svg,list,n,at,end,bad}){
 const look=await LT.look(src);
 const W=box.clientWidth,H=box.clientHeight,m=W<700,odd=n%2;
 const g=m?18:26,top=head.offsetTop+head.offsetHeight+(at===undefined?40:odd?(m?114:104):m?92:72)+(sub.hidden&&!m?24:0);
 const R=m?W*.88:Math.min(W*.4,680),cx=W/2,cy=top+R;
 LT.seat(wheel,look,cx,cy,R,H);
 svg.innerHTML='';list.hidden=at===undefined;if(at===undefined)return;
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 /* the outer stops sit as far round the rim as the screen shows them with their labels */
 const far=m?22:Math.min(54,Math.acos(1-Math.max(60,H-top-56)/(R+g))*180/Math.PI,Math.asin(Math.min(1,(cx-148)/(R+g)))*180/Math.PI);
 const ang=Array.from({length:n},(_,i)=>-far+2*far*i/(n-1)),deg=t=>{const i=Math.min(Math.floor(t),n-2);return ang[i]+(ang[i+1]-ang[i])*(t-i)};
 const pt=(d,r)=>{const a=d*Math.PI/180;return [(cx+r*Math.sin(a)).toFixed(1),(cy-r*Math.cos(a)).toFixed(1)]};
 const Q=R+g,seg=(a,b)=>`M${pt(a,Q)} A${Q},${Q} 0 0 1 ${pt(b,Q)}`,c=(d,r,k)=>{const [x,y]=pt(d,Q);return `<circle class="${k}" cx="${x}" cy="${y}" r="${r}"/>`};
 svg.innerHTML=`<path class="t" d="${seg(ang[0],ang[n-1])}"/>${at>0?`<path class="p" pathLength="1" d="${seg(ang[0],deg(at))}"/>`:''}`
  +ang.map((d,i)=>c(d,m?4:5,'s'+(i<=at?' on':'')+(bad&&i===at?' bad':''))).join('')
  +(at>=0&&!end?c(deg(at),m?13:18,'h')+c(deg(at),m?6:8,'b'):'');
 [...list.children].forEach((li,i)=>{
  const [x,y]=pt(ang[i],Q+(m?16:20)),mid=odd&&i===(n-1)/2,lf=i<n/2,inn=i>0&&i<n-1;
  li.style.cssText=mid?`left:${x}px;top:${y}px;transform:translate(-50%,-100%);text-align:center`
   :`left:${+x+(m?(inn?0:lf?-10:10):inn?(lf?-8:10):0)}px;top:${y}px;transform:translate(${m?'-50%,-100%':(lf?'-100%':'0')+','+(inn?'calc(-100% + 12px)':'-50%')});text-align:${m?'center':lf?'right':'left'}`;
 });
};
})();
