/* SERVICE hub + detail rendering. All copy comes from window.LT_SVC (verbatim from the live site). */
(function(){
  const C=window.LT_SVC, page=document.body.dataset.page;
  const arr='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
  const back='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M13 8H3M7 4 3 8l4 4"/></svg>';
  const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const qURL=s=>'service-detail.html?q='+s;
  const catOf=k=>C.find(c=>c.k===k);
  const catsBand=cur=>C.map(c=>`<a href="service.html#${c.k}" class="${c.k===cur?'on':''}">${c.name}${arr}</a>`).join('');
  const qRows=(c,cur)=>c.qs.map(q=>`<a href="${qURL(q.s)}" class="${q.s===cur?'cur':''}">${esc(q.q)}${arr}</a>`).join('');

  if(page==='hub'){
    document.getElementById('svnav').innerHTML=C.map(c=>`<a href="#${c.k}">${c.name}<i>${c.qs.length}</i></a>`).join('');
    document.getElementById('cats').innerHTML=C.map(c=>`
      <section class="sv-cat" id="${c.k}">
        <h2>${esc(c.title)}</h2>
        <p>${esc(c.intro)}</p>
        <div class="qs">${qRows(c)}</div>
      </section>`).join('');
    // scroll-spy
    const links=[...document.querySelectorAll('#svnav a')], secs=C.map(c=>document.getElementById(c.k));
    const spy=()=>{let i=0;secs.forEach((s,j)=>{if(s.getBoundingClientRect().top<window.innerHeight*.35)i=j});
      links.forEach((a,j)=>a.classList.toggle('on',j===i));
      const on=links[i],nav=on.parentElement; if(nav.scrollWidth>nav.clientWidth){nav.scrollTo({left:on.offsetLeft-20,behavior:'smooth'})}};
    let raf;addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(spy)},{passive:true});spy();
    return;
  }

  /* ----- detail ----- */
  const slug=new URLSearchParams(location.search).get('q')||'how-to-pay';
  let cat=C[0],q=C[0].qs[0];
  C.forEach(c=>c.qs.forEach(x=>{if(x.s===slug){cat=c;q=x}}));
  document.title=q.q+' | Light Travel';

  // inline formatting: links from the live page, emails, "Label:" lead-ins
  const LAB=/^([A-Z][^:：.?!]{1,60})[:：]\s*([\s\S]*)$/, NOT=/^(But|And|So|If|When|While|Unlike|With|For)\b/;
  const inl=(b,label)=>{
    let t=esc(b.x), lead='';
    if(label){const m=t.match(LAB);
      if(m&&!/https?$/.test(m[1])&&!NOT.test(m[1])){lead=`<b>${m[1]}:</b>`+(m[2]?' ':'');t=m[2]}}
    (b.l||[]).forEach(([lt,href])=>{const e=esc(lt);t=t.replace(e,`<a href="${href}" target="_blank" rel="noopener">${e}</a>`)});
    t=t.replace(/([\w.+-]+@[\w-]+\.[\w.]+[a-z])/g,(m,e,i,s)=>s.slice(Math.max(0,i-7),i).includes('href="')||s.slice(i-1,i)===':'?m:`<a href="mailto:${e}">${e}</a>`);
    return lead+t;
  };
  const B=q.b, toc=[]; let h='', i=0, n=0;
  while(i<B.length){
    const b=B[i];
    if(b.t==='h'){
      if(B[i+1]&&B[i+1].t==='h'){h+=`<span class="kick">${esc(b.x)}</span>`;i++;continue}
      const id='s'+(++n);toc.push([id,b.x]);h+=`<h2 id="${id}">${inl(b,false)}</h2>`;i++;continue;
    }
    if(b.t==='ol'){
      let out='<ul>',sub=false;
      while(i<B.length&&B[i].t==='ol'){
        const x=B[i],lab=LAB.test(x.x)&&!NOT.test(x.x);
        if(sub&&lab){out+='</ul></li>';sub=false}
        if(sub){out+=`<li>${inl(x,false)}</li>`}
        else if(/[:：]$/.test(x.x)){out+=`<li>${inl(x,true)}<ul>`;sub=true}
        else out+=`<li>${inl(x,true)}</li>`;
        i++;
      }
      h+=out+(sub?'</ul></li>':'')+'</ul>';continue;
    }
    const th=b.t==='p'&&b.x.match(/^(Tape Width) (1 Layer\(.*?\)) (2 Layers\(.*?\))$/);
    if(th){let rows='';i++;
      while(B[i]&&B[i].t==='p'&&/^\d+mm \S+ \S+$/.test(B[i].x)){rows+='<tr>'+B[i].x.split(' ').map(c=>`<td>${esc(c)}</td>`).join('')+'</tr>';i++}
      h+=`<table class="tbl"><thead><tr>${th.slice(1).map(c=>`<th>${esc(c).replace(/\((.*)\)$/,'<span>($1)</span>')}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;continue}
    h+=`<p>${inl(b,true)}</p>`;i++;
  }
  const short=!B.some(b=>b.t!=='p')&&B.length<=2;
  const longDoc=toc.length>=4;

  document.getElementById('crumbs').innerHTML=`<a href="service.html">SERVICE</a><span class="sep">/</span><a href="service.html#${cat.k}">${cat.name}</a><span class="sep">/</span><span class="cur">${esc(q.q)}</span>`;
  document.getElementById('eb').textContent=cat.title;
  document.getElementById('qt').textContent=q.q;
  const ans=document.getElementById('ans');ans.innerHTML=h;ans.classList.toggle('short',short);
  const backTxt=`${back}Back to ${esc(cat.title)}`;
  document.querySelectorAll('.back').forEach(a=>{a.href='service.html#'+cat.k;a.innerHTML=backTxt});
  const others=cat.qs.filter(x=>x!==q);
  const sd=document.getElementById('sd');
  // rail: section index for long guides, otherwise the category's questions
  const rail=document.getElementById('rail');
  if(longDoc){
    rail.innerHTML=toc.map(([id,t])=>`<a href="#${id}">${esc(t)}</a>`).join('');
    const links=[...rail.querySelectorAll('a')],hs=toc.map(([id])=>document.getElementById(id));
    const spy=()=>{let k=0;hs.forEach((e,j)=>{if(e.getBoundingClientRect().top<160)k=j});links.forEach((a,j)=>a.classList.toggle('on',j===k));
      const on=links[k],r=rail.parentElement;if(on.offsetTop<r.scrollTop||on.offsetTop>r.scrollTop+r.clientHeight-60)r.scrollTop=on.offsetTop-120};
    let raf;addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(spy)},{passive:true});spy();
  }else{
    document.getElementById('rlbl').textContent=cat.name;
    rail.innerHTML=cat.qs.map(x=>`<a href="${qURL(x.s)}" class="${x===q?'on':''}">${esc(x.q)}</a>`).join('');
    sd.classList.add('rail-q');
  }
  const more=document.getElementById('more');
  if(others.length) more.querySelector('.qs').innerHTML=others.map(x=>`<a href="${qURL(x.s)}">${esc(x.q)}${arr}</a>`).join('');
  else more.remove();
  document.getElementById('cats').innerHTML=catsBand(cat.k);
})();
