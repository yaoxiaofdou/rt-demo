/* Light Travel icon set + wheel emblem, shared by the transaction pages (cart → confirmation →
   payment result → orders → after-sale).
   Icons: 24px grid, 1.6 stroke, round ends, ink line with one blue accent. Wheels, hubs and
   rims show up as a double ring with a hub dot, the site's own mark.
   Use: <svg class="ic"><use href="#i-truck"/></svg>. Accent colour: --ia (defaults to brand blue).
   Emblem: LT.wheel(el,{state}) draws a 24-spoke, two-cross laced wheel for status moments. */
(function(){
const A='style="stroke:var(--ia,#2f6db5)"', AF='style="fill:var(--ia,#2f6db5);stroke:none"';
const rim=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" ${A}/><circle cx="${x}" cy="${y}" r="${(r*.36).toFixed(2)}" ${AF}/>`;
const I={
 cart:`<path d="M2.8 4h2.3l2.2 10h10.2l2-7H6.2"/>${rim(9.2,18.6,1.9)}${rim(16.4,18.6,1.9)}`,
 clip:`<rect x="5" y="4.5" width="14" height="16" rx="2.2"/><path d="M9 4.5V3.2h6v1.3"/><path d="M8.5 9.5h7M8.5 13h4.5"/><path d="m12.6 16.8 1.6 1.6 3.2-3.3" ${A}/>`,
 rimok:`<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="6.2" ${A}/><path d="m9.4 12.2 1.8 1.8 3.5-3.7" ${A}/>`,
 wheel:`<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="6.8" ${A}/><path d="M12 9.6V5.2M12 14.4v4.4M9.9 10.8 6.1 8.6M14.1 13.2l3.8 2.2M14.1 10.8l3.8-2.2M9.9 13.2l-3.8 2.2"/><circle cx="12" cy="12" r="1.4" ${AF}/>`,
 user:`<circle cx="12" cy="8.3" r="3.5" ${A}/><path d="M5 19.6c.9-3.7 3.7-5.6 7-5.6s6.1 1.9 7 5.6"/>`,
 company:`<path d="M4.5 20V6.2l7-2.6V20M11.5 9.4h8V20M3 20h18"/><path d="M7.4 8.6h1.6M7.4 12h1.6M7.4 15.4h1.6M14.4 12.8h2.2M14.4 16.2h2.2" ${A}/>`,
 mail:`<rect x="3.5" y="5.8" width="17" height="12.4" rx="2.2"/><path d="m4.6 7.4 7.4 5.8 7.4-5.8" ${A}/>`,
 phone:`<path d="M6.6 3.6h2.8l1.5 3.9-2 1.3a10.2 10.2 0 0 0 5.3 5.3l1.3-2 3.9 1.5v2.8a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.8a2 2 0 0 1 2-2.2z"/>`,
 pin:`<path d="M12 21s6.6-5.6 6.6-11.1a6.6 6.6 0 1 0-13.2 0C5.4 15.4 12 21 12 21z"/>${rim(12,9.9,3)}`,
 truck:`<path d="M2.6 15.6V6.4h11v9.2M13.6 9.4h3.9l3 3.6v2.6h-1.2M9 15.6h5.6"/>${rim(6.6,16.6,2.1)}${rim(16.8,16.6,2.1)}`,
 plane:`<path d="M20.8 3.2 3.4 10.4l6.7 2.6 2.6 6.8z"/><path d="m10.1 13 5.2-5.2" ${A}/><path d="M3.6 17.2l2.6-2.6M5.8 20.4l2.2-2.2" ${A}/>`,
 box:`<path d="M12 3.2 19.8 7.6v8.8L12 20.8l-7.8-4.4V7.6z"/><path d="M4.2 7.6 12 12l7.8-4.4M12 12v8.8"/><path d="m8.1 5.4 7.8 4.4v3.4" ${A}/>`,
 customs:`<path d="M12 3.2 5 5.7v5.4c0 4.4 3 7.9 7 9.3 4-1.4 7-4.9 7-9.3V5.7z"/><path d="M9 9.6h6M9 12.6h6M9 15.6h3.6" ${A}/>`,
 home:`<path d="M3.8 10.6 12 4l8.2 6.6M5.8 9v11h12.4V9"/><path d="M10 20v-5.2h4V20" ${A}/>`,
 card:`<rect x="3" y="5.4" width="18" height="13.2" rx="2.2"/><path d="M3 9.8h18"/><path d="M6.4 15h4" ${A}/>`,
 cardok:`<rect x="3" y="5.4" width="18" height="13.2" rx="2.2"/><path d="M3 9.8h18M6.4 15h3"/><path d="m13.4 14.6 1.7 1.7 3.3-3.4" ${A}/>`,
 shield:`<path d="M12 3.2 5 5.7v5.4c0 4.4 3 7.9 7 9.3 4-1.4 7-4.9 7-9.3V5.7z"/><path d="m9 11.8 2.1 2.1 4-4.1" ${A}/>`,
 pen:`<path d="M4.2 19.8 5.2 15.6 15.8 5a2.1 2.1 0 0 1 3 3L8.2 18.6z"/><path d="m14 6.8 3 3M13 19.8h7" ${A}/>`,
 doc:`<path d="M14 3.4H7.2A1.8 1.8 0 0 0 5.4 5.2v13.6a1.8 1.8 0 0 0 1.8 1.8h9.6a1.8 1.8 0 0 0 1.8-1.8V7.8z"/><path d="M14 3.4v4.4h4.6"/><path d="M8.8 12.4h6.4M8.8 15.8h4.4" ${A}/>`,
 list:`<path d="M9 7h11M9 12h11M9 17h11"/><path d="M4.6 7h.01M4.6 12h.01M4.6 17h.01" ${A} stroke-width="2.6"/>`,
 swap:`<path d="M4.5 8.5h13.5M14.5 5l3.5 3.5-3.5 3.5"/><path d="M19.5 15.5H6M9.5 12 6 15.5 9.5 19" ${A}/>`,
 tool:`<path d="M14.2 5.2a4.4 4.4 0 0 0 4.9 6l-8.4 8.4a2.1 2.1 0 0 1-3-3l8.4-8.4"/><path d="M14.2 5.2 16.8 7.8l2.3-.4" ${A}/><circle cx="8.9" cy="17.9" r=".9" ${AF}/>`,
 image:`<rect x="3.5" y="4.5" width="17" height="15" rx="2.2"/><path d="m3.8 16.4 4.6-4.6 3.8 3.8 2.6-2.6 5.6 5.6"/><circle cx="15.6" cy="9" r="1.7" ${A}/>`,
 plus:`<path d="M12 5v14M5 12h14"/>`,
 note:`<path d="M5 4.5h14v11l-4.5 4H5z"/><path d="M14.5 19.5v-4H19"/><path d="M8.5 9h7M8.5 12.5h4.5" ${A}/>`,
 refund:`<path d="M4.6 12a7.4 7.4 0 1 0 2.2-5.3M4.6 4.4v3.9h3.9"/><circle cx="12" cy="12" r="2.6" ${A}/>`,
 receipt:`<path d="M6 3.4h12v17.2l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z"/><path d="M9 8.4h6M9 11.8h6M9 15.2h3.4" ${A}/>`,
 check:`<path d="m5.6 12.4 4.2 4.2 8.6-8.8"/>`,
 x:`<path d="M6.8 6.8l10.4 10.4M17.2 6.8 6.8 17.2"/>`,
 alert:`<path d="M12 6.2v7.4M12 17.6v.01"/>`,
 info:`<path d="M12 10.6V17M12 6.9v.01"/>`
};
const sprite=document.createElement('div');sprite.hidden=true;
sprite.innerHTML='<svg xmlns="http://www.w3.org/2000/svg">'+Object.entries(I).map(([k,v])=>
 `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`).join('')+'</svg>';
document.body.prepend(sprite);

/* wheel emblem: tyre, rim band, 24 two-cross spokes, hub */
const N=24,TAU=Math.PI*2;
function wheel(el,o={}){
 const st=o.state||'wait';
 let sp='';
 for(let i=0;i<N;i++){
  const a=i/N*TAU-Math.PI/2, side=i%2?1:-1, b=a+side*TAU/N*2.2;
  const hx=Math.cos(a)*11,hy=Math.sin(a)*11,rx=Math.cos(b)*61,ry=Math.sin(b)*61;
  sp+=`<line class="sp" style="--i:${i}" x1="${hx.toFixed(2)}" y1="${hy.toFixed(2)}" x2="${rx.toFixed(2)}" y2="${ry.toFixed(2)}"/>`;
 }
 const C=TAU*68;
 el.innerHTML=`<svg class="wh-s" viewBox="-80 -80 160 160" aria-hidden="true">
  <circle class="ty" r="75"/><circle class="rb" r="68"/><circle class="rp" r="68" style="--c:${C.toFixed(1)}"/>
  <g class="spk">${sp}</g><circle class="fl" r="13"/></svg>
  <span class="hub">${o.icon?`<svg><use href="#i-${o.icon}"/></svg>`:''}</span>`;
 el.className='wh '+st+(o.cls?' '+o.cls:'');
 void el.offsetWidth;el.classList.add('go');
}
window.LT={wheel};
})();
