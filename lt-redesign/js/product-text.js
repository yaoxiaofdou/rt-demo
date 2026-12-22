/* Product page text. Overview, Specs, Warranty and In the Box reach the page as the rich text operations typed in the back end.
   This turns that text into headings, lists and rows for the layout; every word stays, only its place on the page changes. */
(function(){
const LT=window.LT;
const BLOCK=/^(P|DIV|H[1-6]|LI|TR|TD|TH|BR|UL|OL|TABLE|TBODY|SECTION)$/;
/* rich text → lines {t text, h html (links and bold kept), b all bold, li in a list, img} */
LT.lines=function(html){
 const doc=new DOMParser().parseFromString('<div>'+(html||'')+'</div>','text/html'),out=[];let cur=[];
 const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 const flush=()=>{const t=cur.map(c=>c.t).join('').replace(/[\s\u200b]+/g,' ').trim();
  if(t)out.push({t,b:cur.every(c=>c.b||!c.t.trim()),li:cur.some(c=>c.li),h:esc(t).replace(/([\w.+-]+@[\w-]+\.[a-z]{2,}(?:\.[a-z]{2,})?)/gi,'<a href="mailto:$1">$1</a>')});cur=[]};
 (function walk(n,b,li){
  if(n.nodeType===3){cur.push({t:n.data.replace(/\u00a0/g,' '),b,li});return}
  if(n.nodeType!==1)return;
  if(n.tagName==='IMG'){flush();out.push({img:n.getAttribute('src')});return}
  const k=BLOCK.test(n.tagName);if(k)flush();
  n.childNodes.forEach(c=>walk(c,b||/^(B|STRONG)$/.test(n.tagName),li||n.tagName==='LI'));
  if(k)flush();
 })(doc.body.firstChild,false,false);
 return out.filter(l=>l.img||!/^[\s—–\-_=]{4,}$/.test(l.t));
};
const DOT=/^\s*[●•·▪◆✔✅*]\s*/,SUB=/^\s*[○◦]\s*/,NUM=/^\d{1,2}\s*[.、)]\s*(?=\D)/;
/* Overview → {title, intro[], groups[{h, body[{k:'p'|'li'|'sub'|'h'|'img', h}]}]} */
LT.overview=function(html){
 const L=LT.lines(html),o={title:'',intro:[],groups:[]};let g=null;
 const head=(l,i)=>{if(l.img||l.t.length>110||DOT.test(l.t)&&!/^\s*✅/.test(l.t)||SUB.test(l.t)||l.li)return false;
  const n=L[i+1],v=L[i-1];if(v&&v.t&&DOT.test(v.t)&&n&&n.t&&l.t.length<60&&!/[.:：!]$/.test(l.t)&&(n.b||head(n,i+1)))return true;return l.b||(NUM.test(l.t)&&l.t.length<90&&!/[.!]$/.test(l.t))||(n&&n.t&&DOT.test(n.t)&&!/[.!]$/.test(l.t)&&l.t.length<60)};
 L.forEach((l,i)=>{
  if(l.img){(g?g.body:o.intro).push({k:'img',h:l.img});return}
  if(head(l,i)){const h=l.h.replace(NUM,'').replace(/^\s*✅\s*/,'').replace(/[:：]$/,'');
   if(!o.title&&!g&&!o.intro.length){o.title=h;return}
   if(g&&!g.body.length){g.body.push({k:'h',h});return}
   if(g&&g.body.every(b=>b.k==='h')){g.body.push({k:'h',h});return}
   o.groups.push(g={h,body:[]});return}
  const k=SUB.test(l.t)?'sub':DOT.test(l.t)?'li':'p';
  (g?g.body:o.intro).push({k,h:l.h.replace(SUB,'').replace(DOT,'').replace(/^\s*[·]\s*/,'')});
 });
 return o;
};
LT.body=function(list){
 let out='',ul=false;
 list.forEach(b=>{const li=b.k==='li'||b.k==='sub';if(li&&!ul){out+='<ul>';ul=true}if(!li&&ul){out+='</ul>';ul=false}
  out+=li?`<li${b.k==='sub'?' class="s"':''}>${b.h}</li>`:b.k==='img'?`<img src="${b.h}" alt="" loading="lazy">`:b.k==='h'?`<h4>${b.h}</h4>`:`<p>${b.h}</p>`});
 return out+(ul?'</ul>':'');
};
/* Specs → groups {h, note[], rows[[label, [values]]], imgs[]}. "Label: value" is a row, "Label:" collects the lines below it,
   a short bold line on its own opens a group */
LT.specs=function(html){
 const L=LT.lines(html),G=[];let g=null,open=null;
 const grp=h=>{G.push(g={h:h||'',note:[],rows:[],imgs:[]});open=null;return g};
 L.forEach((l,i)=>{
  if(l.img){(g||grp()).imgs.push(l.img);return}
  const m=l.h.match(/^([^:：]{2,58}?)\s*[:：]\s*(.*)$/),n=L[i+1];
  if(m&&!/^https?$/i.test(m[1])){
   if(!g)grp();
   if(!g.h&&!g.rows.length&&/^(rim\s*)?model$/i.test(m[1])){g.h=m[2];g.lab=m[1];return}
   if(open&&/^weight$/i.test(open[0])&&/^(flyweight|standard|ultralight)$/i.test(m[1])){open[1].push(l.h);return}
   if(!m[2]&&n&&n.t&&/specifications? as/i.test(m[1]))return void g.note.push(m[1]);
   g.rows.push(open=[m[1],m[2]?[m[2]]:[]]);if(m[2])open=null;return}
  const next=n&&(n.img||n.b||/[:：]/.test(n.t));
  if(l.t.length<48&&(l.b||(open===null&&next&&!/[.,]$/.test(l.t)))&&!/^\(/.test(l.t)){grp(l.h);return}
  if(/(options|components|specifications?)( & \w+)?$/i.test(l.t)&&l.t.length<48&&n&&/[:：]/.test(n.t||'')){grp(l.h);return}
  if(open){if(/\b(available|contact)\b.*\.$/i.test(l.t)){g.note.push(l.h);return}open[1].push(l.h);return}
  if(/^\(/.test(l.t)&&g&&g.rows.length){g.rows[g.rows.length-1][1].push(l.h);return}
  (g||grp()).note.push(l.h);
 });
 /* a title with nothing under it belongs to the group that follows */
 for(let i=G.length-2;i>=0;i--)if(G[i].h&&!G[i].lab&&!G[i].note.length&&!G[i].rows.length&&!G[i].imgs.length){const n=G[i+1];n.up=[G[i].h,n.up].filter(Boolean).join(' / ');G.splice(i,1)}
 return G;
};
/* the three dimensions of the rim, read from Specs, then Overview, then the product name; null when it is not a rim we can draw */
LT.dims=function(p){
 if(/tubular|full disc|disc -wheel/i.test(p.title))return null;
 const N='\\s*[:：]?\\s*(?:of\\s*)?(\\d+(?:\\.\\d+)?)\\s*mm';let a,b,c,hook=true;
 const src=[p.specs,p.overview].map(h=>LT.lines(h).filter(l=>l.t).map(l=>l.t).join(' '));
 src.forEach(s=>{const f=r=>(s.match(new RegExp(r,'i'))||[])[1];
  const m=s.match(/inner\s*\/\s*outer\s*width\s*[:：]?\s*(\d+(?:\.\d+)?)\s*mm\s*\/\s*(\d+(?:\.\d+)?)\s*mm/i);if(m){a=a||m[1];b=b||m[2]}
  a=a||f('(?:inner|internal)\\s*width'+N)||f('(\\d+(?:\\.\\d+)?)\\s*mm\\s*(?:inner|internal)\\s*width');
  b=b||f('(?:outer|external)\\s*width'+N)||f('(\\d+(?:\\.\\d+)?)\\s*mm\\s*(?:outer|external)\\s*width');
  c=c||f('(?:depth|rim height)'+N)||f('(\\d+(?:\\.\\d+)?)\\s*mm\\s*(?:rim\\s*)?(?:depth|height|mid-deep)');
  if(/hookless/i.test(s))hook=false});
 c=c||(p.title.match(/(\d+)mm/i)||[])[1];
 if(!a||!c||!(c>=15&&c<=100)||!/rim|wheel/i.test(p.title))return null;
 if(b&&+b<=+a)b=undefined;
 return{a:+a,b:b&&+b,c:+c,hook};
};
})();
