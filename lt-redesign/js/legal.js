/* Legal pages: legal.html?d=privacy|cookies|security|terms */
(function(){
const D=window.LT_LEGAL,k=(location.search.match(/[?&]d=([a-z]+)/)||[])[1];
const P=D.find(p=>p.k===k)||D[0];
const n=i=>String(i+1).padStart(2,'0');
const R='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
const em=t=>t.replace(/ (\S+)$/,' <em>$1</em>');
document.title=P.title+' - Light Travel Cycling';
document.getElementById('crumbs').innerHTML=`<a href="index.html">HOME</a><span class="sep">/</span><span class="cur">${P.title.toUpperCase()}</span>`;
document.getElementById('lt').innerHTML=em(P.title);
document.getElementById('upd').textContent=P.upd;
document.getElementById('tabs').innerHTML=D.map(p=>`<a href="legal.html?d=${p.k}" class="${p===P?'on':''}">${p.label}</a>`).join('');
document.getElementById('toc').innerHTML=P.secs.map((s,i)=>`<a href="#s${i+1}"><span>${n(i)}</span>${s.h}</a>`).join('');
document.getElementById('body').innerHTML=P.secs.map((s,i)=>`<section class="ls" id="s${i+1}"><span class="no">${n(i)}</span><h2>${s.h}</h2>
 ${s.b.map(([t,x])=>t==='p'?`<p>${x}</p>`:`<ul class="${x.every(v=>v.startsWith('<a '))?'lk-row':''}">${x.map(v=>`<li>${v.startsWith('<a ')?v.replace('</a>',R+'</a>'):v}</li>`).join('')}</ul>`).join('')}
 ${s.c?`<div class="lc"><div><span>Email</span><a href="mailto:${s.c.email}">${s.c.email}</a></div><div><span>Address</span><p>${s.c.addr}</p></div></div>`:''}</section>`).join('');
if(P.author)document.getElementById('auth').innerHTML=`<div class="la"><span class="av">L</span><div><a href="culture.html"><b>Light Travel Team</b></a><small>Light Travel Cycling Team · June 15, 2026</small>
 <p>The Light Travel Cycling team tests and reviews carbon wheelsets and shares product news, riding tips, and tech insights from the workshop and the road.</p><small>Last updated: June 15, 2026</small></div></div>`;
document.getElementById('more').innerHTML=D.filter(p=>p!==P).map(p=>`<a href="legal.html?d=${p.k}"><span>${p.label}</span><b>${em(p.title)}</b>${R}</a>`).join('');
/* scroll-spy */
const as=[...document.querySelectorAll('#toc a')],ss=as.map(a=>document.querySelector(a.getAttribute('href')));
const spy=()=>{let c=0;ss.forEach((s,i)=>{if(s.getBoundingClientRect().top<200)c=i});as.forEach((a,i)=>a.classList.toggle('on',i===c))};
addEventListener('scroll',spy,{passive:true});spy();
})();
