/* Order confirmation — labels, hints, validation messages and progress text are verbatim from the live
   /order-confirmation page. Prices, carriers and the saved address are sample data for the prototype. */
(function(){
const $=id=>document.getElementById(id);
const usd=n=>'USD '+n.toFixed(2);
const items=[
 {name:'LTC WR25-50 Disc 700C Aero Carbon Wheelset, 50mm Depth',img:'products/wr25-50.webp',price:409,qty:1,
  det:['Version: Flyweight','Access Holes: Access Holes','Weave: 3K','Drain Hole: No Drain Holes','Finish: matte','Hole count: 20H',
   'Road Hub Front: DT SWISS 240, 12*100, Center lock, 36T','Road Rear Hub 20H: 12*142, Shimano HG, Black, straight pull',
   'Rim Warranty service: Lifetime (+$80.00)']},
 {name:'LTC R23-28 Disc 700C Climbing Carbon Rim, 28mm Ultralight',img:'products/r23-28.webp',price:249,qty:2,
  det:['Version: Flyweight','Access Holes: without Access Holes','Weave: UD','Finish: glossy','Hole count: 20H']}
];
const countries=['Australia','Austria','Belgium','Canada','Denmark','France','Germany','Ireland','Italy','Japan','Netherlands','New Zealand','Norway','Poland','Singapore','Spain','Sweden','Switzerland','United Kingdom','United States'];
// sample quotes, cheapest first (the live API sorts by fee and pre-selects the first)
const quotes=[
 {id:'ems',icon:'box',name:'EMS',days:15,fee:86,detail:'Volumetric: USD 80.00 flat rate + USD 6.00 surcharge'},
 {id:'dhl',icon:'plane',name:'DHL Express',days:6,fee:128,detail:'Chargeable weight: 6.4kg × USD 20.00/kg = USD 128.00'}
];
const currencies=[['USD',1],['CNY',6.71]];
const st={ship:null,cur:'USD',disc:0};

/* order list */
$('ol').innerHTML=items.map((it,i)=>`<li>
 <span class="ix">${String(i+1).padStart(2,'0')}</span><span class="im"><img src="assets/${it.img}" alt=""></span>
 <div><h3>${it.name}</h3><p class="q">Quantity: ${it.qty}</p>
  <button class="tg" type="button" aria-expanded="false" aria-controls="det${i}" aria-label="Show item options"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m3 4.5 3 3 3-3"/></svg>${it.det.length}</button></div>
 <p class="pr2">${usd(it.price*it.qty)}<small>${usd(it.price)} / each</small></p>
 <p class="det" id="det${i}" hidden>${it.det.join(' · ')}</p></li>`).join('');
$('ol').addEventListener('click',e=>{const b=e.target.closest('.tg');if(!b)return;const d=$(b.getAttribute('aria-controls'));const o=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!o);d.hidden=o;fitSticky()});

$('dCountry').insertAdjacentHTML('beforeend',countries.map(c=>`<option>${c}</option>`).join(''));
$('seg').innerHTML=currencies.map(([c])=>`<label><input type="radio" name="cur" value="${c}" ${c===st.cur?'checked':''}><span>${c}</span></label>`).join('');

function totals(){
 const sub=items.reduce((a,i)=>a+i.price*i.qty,0);
 const ship=st.ship?quotes.find(q=>q.id===st.ship).fee:0;
 const tot=sub-st.disc+ship;
 const rate=currencies.find(c=>c[0]===st.cur)[1];
 $('vSub').textContent=usd(sub);$('vDis').textContent='- '+usd(st.disc);$('vShip').textContent=usd(ship);
 $('vTot').textContent=usd(tot);$('smT').textContent=usd(tot);$('mTot').textContent=usd(tot);
 $('vRate').textContent='1 USD = '+rate.toFixed(4)+' '+st.cur;
 $('vConv').textContent=st.cur+' '+(tot*rate).toFixed(2);
}

/* shipping options: load after a country is chosen, like the live page */
function shipEmpty(){
 $('shipOpts').innerHTML=`<div class="ship-e"><svg class="ic"><use href="#i-pin"/></svg>Country *</div>`;
 $('transit').hidden=true;st.ship=null;totals();
}
let shipT;
function loadShip(){
 if(!$('dCountry').value){shipEmpty();return}
 $('shipSpin').hidden=false;$('shipOpts').innerHTML='<div class="li sk"></div><div class="li sk"></div>';
 clearTimeout(shipT);shipT=setTimeout(()=>{
  $('shipSpin').hidden=true;
  $('shipOpts').innerHTML=quotes.map((q,i)=>`<label class="li"><input type="radio" name="ship" value="${q.id}" ${i===0?'checked':''}><i class="rd"></i><span class="pm-ic"><svg class="ic"><use href="#i-${q.icon}"/></svg></span>
   <span class="li-b"><b>${q.name}</b><span>~${q.days} days</span></span><span class="li-p">${usd(q.fee)}</span></label>`).join('');
  pickShip(quotes[0].id);stops();
 },650);
}
function pickShip(id){
 st.ship=id;const q=quotes.find(x=>x.id===id);
 $('trTime').innerHTML='<svg class="ic"><use href="#i-truck"/></svg>'+'Estimated delivery: ~'+q.days+' days';
 $('trPrice').textContent=q.detail+' → '+usd(q.fee);
 $('transit').hidden=false;$('shipEr').textContent='';$('s-ship').classList.remove('bad');totals();
}

/* validation — messages from the live form rules */
const req=[['cName','Name is required',()=>ctype()==='individual'],['cCompany','Company Name is required',()=>ctype()==='company'],['cEmail','Please enter a valid email address'],
 ['dCountry','Country is required'],['dCity','City is required'],['dState','State/Province/Region is required'],['dZip','Zip/Postal Code is required'],['dStreet','Street Address is required'],['dPhone','Mobile Phone is required']];
const ctype=()=>document.querySelector('[name=ctype]:checked').value;
function check(id,msg,when){
 const el=$(id),fd=el.closest('.fd');let m='';
 if(!when||when()){
  const v=el.value.trim();
  if(id==='cEmail')m=!v?'E-mail is required':(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'':msg);
  else if(id==='dPhone')m=!v?msg:(/^[\d\s\+\-\(\)]+$/.test(v)?'':'Please enter a valid phone number');
  else m=v?'':msg;
 }
 fd.classList.toggle('bad',!!m);fd.querySelector('.er').textContent=m;return !m;
}
function validate(){
 let first=null;
 req.forEach(([id,m,w])=>{if(!check(id,m,w)&&!first)first=$(id)});
 if(!st.ship){$('shipEr').textContent='Shipping Option is required';if(!first)first=$('s-ship')}
 document.querySelectorAll('.cs').forEach(s=>s.classList.toggle('bad',!!s.querySelector('.fd.bad')||(s.id==='s-ship'&&!st.ship)));
 if(first){first.scrollIntoView({behavior:'smooth',block:'center'});if(first.focus)setTimeout(()=>first.focus({preventScroll:true}),350)}
 return !first;
}
function syncType(){
 const c=ctype()==='company';
 $('lName').textContent=c?'Name':'Name *';$('lCompany').textContent=c?'Company Name *':'Company Name';
 ['cName','cCompany'].forEach(id=>{const fd=$(id).closest('.fd');fd.classList.remove('bad');fd.querySelector('.er').textContent=''});
}

/* route stops: a section's icon turns blue once everything it asks for is filled */
const filled=id=>!!$(id).value.trim();
function stops(){
 const em=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('cEmail').value.trim());
 const ok={'s-contact':em&&(ctype()==='company'?filled('cCompany'):filled('cName')),
  's-delivery':['dCountry','dCity','dState','dZip','dStreet','dPhone'].every(filled),
  's-ship':!!st.ship,'s-pay':!!document.querySelector('[name=pay]:checked'),'s-notes':filled('oNotes')};
 Object.entries(ok).forEach(([id,v])=>{const c=$(id);c.classList.toggle('ok',v&&!c.classList.contains('bad'))});
}
document.addEventListener('input',stops);document.addEventListener('change',stops);
/* events */
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.name==='ctype')syncType();
 if(t.name==='ship')pickShip(t.value);
 if(t.name==='cur'){st.cur=t.value;totals()}
 if(t.id==='dCountry'){loadShip();check('dCountry','Country is required')}
});
document.addEventListener('input',e=>{
 if(e.target.id==='oNotes')$('nCnt').textContent=e.target.value.length;
 if(e.target.id==='dCity'&&$('dCountry').value){clearTimeout(e.target._t);e.target._t=setTimeout(loadShip,600)}
 const fd=e.target.closest('.fd.bad');if(fd){const r=req.find(x=>x[0]===e.target.id);if(r)check(...r)}
});
$('smTg').addEventListener('click',()=>{const o=$('coSum').classList.toggle('open');$('smTg').setAttribute('aria-expanded',o)});

const steps=['Creating your order...','Connecting to payment gateway...','Redirecting to payment...'];
function proceed(){
 if(!validate())return;
 $('ovl').hidden=false;LT.wheel($('ovlW'),{state:'wait',cls:'sm'});let i=0;$('ovlT').textContent=steps[0];
 const tk=setInterval(()=>{i++;if(i<steps.length){$('ovlT').textContent=steps[i];return}
  clearInterval(tk);setTimeout(()=>{location.href='payment-result.html'},700)},1100); // live: goes to PayPal, which returns to /order/payment-result
}
$('go').addEventListener('click',proceed);$('go2').addEventListener('click',proceed);

function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2400)}

/* default address prompt, shown on load when the account has one (as the live page does) */
const addr={country:'Germany',city:'Berlin',state:'Berlin',zip:'10117',street:'Friedrichstraße 68',phone:'+49 30 1234567'};
function closeAddr(){$('addrMdl').hidden=true}
$('addrYes').addEventListener('click',()=>{
 $('dCountry').value=addr.country;$('dCity').value=addr.city;$('dState').value=addr.state;$('dZip').value=addr.zip;$('dStreet').value=addr.street;$('dPhone').value=addr.phone;
 closeAddr();loadShip();stops();
});
$('addrNo').addEventListener('click',closeAddr);
$('addrMdl').addEventListener('click',e=>{if(e.target.id==='addrMdl')closeAddr()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeAddr()});
if(!/[?&]noaddr/.test(location.search))setTimeout(()=>{$('addrMdl').hidden=false;$('addrYes').focus()},500);

/* keep a tall summary fully reachable while sticky */
function fitSticky(){const s=$('coSum');if(getComputedStyle(s).position!=='sticky')return;s.style.top=Math.min(112,innerHeight-s.offsetHeight-24)+'px'}
addEventListener('resize',fitSticky);
LT.wheel($('wm'),{state:'idle',cls:'wm'});
shipEmpty();totals();stops();requestAnimationFrame(fitSticky);
})();
