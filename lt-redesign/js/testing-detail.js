/* Test report page. Works on the article exactly as the back office stores it (pasted from Word):
     a paragraph starting with ●            → a row; "name: value" puts the value on the right
     a paragraph that is bold from end to end → a heading
     anything else                          → a paragraph, only its bold kept
   Text that follows none of these still shows as normal paragraphs, so nothing an editor writes can be lost. */
(function(){
  const q=new URLSearchParams(location.search).get('t'),i=Math.max(0,LT_TESTS.findIndex(t=>t.slug===(q||'greenhouse-test'))),t=LT_TESTS[i],r=LT_REVIEW[t.slug],$=x=>document.getElementById(x);
  const photo=t=>`assets/tests/${t.img.replace(/^t-|\.\w+$/g,'')}.webp`,esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const tidy=s=>s.replace(/[\s\u00a0]+/g,' ');
  const day=s=>new Date(s).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
  function rich(n){return [...n.childNodes].map(c=>c.nodeType===3?esc(c.data.replace(/[\s\u00a0]+/g,' ')):c.nodeType!==1?'':/^(B|STRONG)$/.test(c.tagName)&&c.textContent.trim()?`<b>${esc(tidy(c.textContent))}</b>`:/^(IMG|VIDEO|TABLE|UL|OL|A)$/.test(c.tagName)?c.outerHTML:rich(c)).join('')}
  function body(html){
    const d=new DOMParser().parseFromString(html,'text/html').body,out=[];let rows=null;
    for(const p of d.children){
      const s=tidy(p.textContent).trim();
      if(!s){if(p.querySelector('img,video'))out.push(p.outerHTML);continue}
      if(/^[●•]/.test(s)){
        const m=s.replace(/^[●•]\s*/,'').match(/^([^:]{2,60}):\s*(.+)$/);if(!rows){rows=[];out.push(rows)}
        rows.push(m?`<div><dt>${esc(m[1])}</dt><dd${m[2].length>22?' class="l"':''}>${esc(m[2])}</dd></div>`:`<div><dt>${esc(s.slice(1).trim())}</dt></div>`);continue}
      rows=null;
      const b=tidy([...p.querySelectorAll('b,strong')].filter(x=>!x.parentElement.closest('b,strong')).map(x=>x.textContent).join('')).trim();
      out.push(b===s&&s.length<80?`<h2>${esc(s)}</h2>`:`<p>${rich(p).trim()}</p>`);
    }
    return out.map(x=>Array.isArray(x)?`<dl>${x.join('')}</dl>`:x).join('');
  }
  document.title=r.title+' | Light Travel Cycling';
  $('dC').textContent=t.chip;$('dH').textContent=r.title;$('dM').innerHTML=`<span>${day(r.create_time)}</span><span>Updated ${day(r.update_time)}</span>`;
  $('dI').src=photo(t);$('dI').alt=r.title;$('dB').innerHTML=body(r.content);
  if($('dB').firstElementChild.textContent.length>400)$('dB').classList.add('long');
  $('toc').innerHTML=LT_TESTS.map((x,j)=>`<li><a href="testing-detail.html?t=${x.slug}"${j===i?' class="cur" aria-current="page"':''}>${x.chip}</a></li>`).join('');
  const N=LT_TESTS.length;$('more').innerHTML=[1,2].map(k=>testCard(LT_TESTS[(i+k)%N])).join('');
  renderProducts($('products'));
})();
