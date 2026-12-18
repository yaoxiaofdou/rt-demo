/* Production line: list + process detail, rendered from LT_LINE (verbatim live copy). */
(function(){
  const D=window.LT_LINE,page=document.body.dataset.page;
  const A='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
  const PM='<span class="pm"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 3v10M3 8h10"/></svg></span>';
  const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const n2=i=>String(i+1).padStart(2,'0');
  const url=s=>`production-step.html?s=${s.s}`;
  const $=id=>document.getElementById(id);

  // wheels made here (shared)
  const made=$('made');
  if(made){
    const P=[{name:'700c-Full Disc -WHEEL 22.5mm Inner Width',price:'USD 999+',std:'930±40g',img:'oem/img-e6060ea7.webp'},
      {name:'700c-Full Disc -WHEEL 18mm Inner Width',price:'USD 999+',std:'900±40g',img:'oem/img-779b5b06.webp'},
      {name:'LTC MTB/Road Berd spoke Wheelset',price:'USD 1599+',img:'oem/img-1d581042.webp'}];
    made.innerHTML=`<div class="wrap"><div class="prov-h rv"><div><span class="eyebrow">From this line to your bike</span><h2 class="h2">Wheels Made Here</h2></div>
      <a class="link" href="products.html">Explore All Carbon Wheels ${A}</a></div>
      <div class="prov rv">${P.map(p=>pcCard(p)).join('')}</div></div>`;
  }

  if(page==='list'){
    // intro: first sentence as statement, rest as lead (same words, split for typography)
    const q=D.intro.indexOf('?')+1;
    $('intro').innerHTML=`<p class="stmt">${esc(D.intro.slice(0,q))}</p><p class="pl-p">${esc(D.intro.slice(q).trim())}</p>`;
    $('rail5').innerHTML=D.steps.map((s,i)=>`<a href="#p-${s.s}"><i>${n2(i)}</i><span>${esc(s.title)}</span></a>`).join('');
    // drilling numbers, straight from the list copy
    const spec={'drilling-of-spoke-holes-drainage-holes':[['1.5–11','mm','drilling diameters'],['-11° to +11°','','spindle angle'],['20–32','-inch','wheels'],['±0.05','mm','repeat positioning accuracy']]};
    $('procs').innerHTML=D.steps.map((s,i)=>`
      <section class="proc${i%2?' flip':''}" id="p-${s.s}">
        <div class="wrap proc-g">
          <a class="proc-im ph rv" href="${url(s)}"><img src="assets/line/${s.img}.webp" alt="${esc(s.title)}"></a>
          <div class="proc-t rv">
            <span class="proc-n">${n2(i)}<em>/ 05</em></span>
            <h2><a href="${url(s)}">${esc(s.title)}</a></h2>
            ${s.sum.startsWith('Technical Description ')?`<span class="lab">Technical Description</span><p>${esc(s.sum.slice(22))}</p>`:`<p>${esc(s.sum)}</p>`}
            ${spec[s.s]?`<div class="pspec">${spec[s.s].map(([v,u,l])=>`<div><b>${v}<small>${u}</small></b><span>${l}</span></div>`).join('')}</div>`:''}
            <a class="go" href="${url(s)}" aria-label="${esc(s.title)}">${A}</a>
          </div>
        </div>
      </section>`).join('');
    $('faq').innerHTML=D.faq.map((f,i)=>`<div class="acc-item${i?'':' open'}"><button class="acc-q">${esc(f.q)}${PM}</button><div class="acc-a"><div><p>${esc(f.a)}</p><a class="link" href="service-detail.html?q=${f.s}">Read more ${A}</a></div></div></div>`).join('');
    // rail scroll-spy
    const links=[...document.querySelectorAll('#rail5 a')];
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}}),{rootMargin:'-45% 0px -50% 0px'});
    document.querySelectorAll('.proc').forEach(s=>io.observe(s));
  }

  if(page==='step'){
    const k=new URLSearchParams(location.search).get('s')||D.steps[0].s;
    const i=Math.max(0,D.steps.findIndex(s=>s.s===k)),s=D.steps[i];
    document.title=document.title.replace('Our Production Line',s.title);
    $('crumbs').innerHTML=`<a href="production-line.html">Our Production Line</a><span class="sep">/</span><span class="cur">${esc(s.title)}</span>`;
    $('st').textContent=s.title;
    $('hero').innerHTML=`<img src="assets/line/${s.img}.webp" alt="${esc(s.title)}">`;
    $('meta').innerHTML=`<span class="ps-n">${n2(i)}<em>/ 05</em></span>
      <dl><div><dt>${s.date}</dt></div><div><dt>Updated ${s.upd}</dt></div><div><dt>${s.read}</dt></div></dl>`;
    // body
    let h='',inKV=false,inLI=false,figDone=false;
    const close=()=>{if(inKV){h+='</dl>';inKV=false}if(inLI){h+='</ul>';inLI=false}};
    s.b.forEach((b,j)=>{
      if(b.t==='kv'&&s.s.startsWith('drilling')){if(!inKV){close();h+='<dl class="kv">';inKV=true}h+=`<div><dt>${esc(b.k)}</dt><dd>${esc(b.x)}</dd></div>`;return}
      if(b.t==='kv'){if(!inLI){close();h+='<ul>';inLI=true}h+=`<li><b>${esc(b.k)}:</b> ${esc(b.x)}</li>`;return}
      close();
      if(b.t==='h2')h+=`<h2>${esc(b.x)}</h2>`;
      else if(b.t==='h3'){const m=b.x.match(/^(\d)\. (.*)$/);h+=m?`<h3 class="h3n"><i>${m[1]}</i>${esc(m[2])}</h3>`:`<h3>${esc(b.x)}</h3>`}
      else h+=`<p>${esc(b.x)}</p>`;
      // one supporting photo early in the story
      const after=s.s.startsWith('drilling')?-1:(s.s.startsWith('cross')?1:0);
      if(!figDone&&j===after){h+=`<figure class="ps-fig ph"><img src="assets/oem/${s.fig}.webp" alt=""></figure>`;figDone=true}
    });
    close();
    if(!figDone)h=h.replace('<h3 class="h3n"><i>2</i>',`<figure class="ps-fig ph"><img src="assets/oem/${s.fig}.webp" alt=""></figure><h3 class="h3n"><i>2</i>`);
    $('ans').innerHTML=h;
    $('author').innerHTML=`<span class="av">L</span><div><b>Light Travel Team</b><span>Light Travel Cycling Team · ${s.adate}</span><p>The Light Travel Cycling team tests and reviews carbon wheelsets and shares product news, riding tips, and tech insights from the workshop and the road.</p></div>`;
    document.querySelectorAll('a.back').forEach(a=>a.textContent='← Back to Production Line');
    $('others').innerHTML=D.steps.map((o,j)=>j===i?'':`<a href="${url(o)}"><div class="ph"><img src="assets/line/${o.img}.webp" alt="${esc(o.title)}"></div><span class="proc-n">${n2(j)}</span><h3>${esc(o.title)}</h3></a>`).join('');
  }
})();
