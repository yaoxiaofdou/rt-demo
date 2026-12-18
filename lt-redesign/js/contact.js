/* Rim clock: a 24-hole rim doubles as a 24-hour dial. Blue "decal" arcs = support windows (Beijing Time). */
(function(){
  const S=document.getElementById('rim');if(!S)return;
  const C=280,NS='http://www.w3.org/2000/svg';
  const pt=(r,h)=>{const a=(h/24)*2*Math.PI-Math.PI/2;return [C+r*Math.cos(a),C+r*Math.sin(a)]};
  const arc=(r,h1,h2)=>{const [x1,y1]=pt(r,h1),[x2,y2]=pt(r,h2);return `M${x1} ${y1}A${r} ${r} 0 ${(h2-h1)>12?1:0} 1 ${x2} ${y2}`};
  let g='';
  g+=`<circle cx="${C}" cy="${C}" r="250" class="r-rim"/>`;              // carbon rim
  g+=`<circle cx="${C}" cy="${C}" r="272" class="r-out"/><circle cx="${C}" cy="${C}" r="228" class="r-in"/>`;
  g+=`<path d="${arc(250,8,22)}" class="r-arc a1"/>`;                        // Mon-Fri 8am-10pm on the rim
  g+=`<path d="${arc(204,8,20)}" class="r-arc a2"/>`;                        // Sat-Sun 8am-8pm, inner track
  for(let h=0;h<24;h++){const [x,y]=pt(236,h);g+=`<circle cx="${x}" cy="${y}" r="3.6" class="r-hole"/>`;
    const [a,b]=pt(h%6?186:180,h),[c,d]=pt(194,h);g+=`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="r-tk${h%6?'':' big'}"/>`;}
  for(let h=0;h<24;h+=6){const [x,y]=pt(162,h);g+=`<text x="${x}" y="${y}" class="r-num">${String(h).padStart(2,'0')}</text>`}
  // spokes: thin lines from hub to every other hole
  for(let h=0;h<24;h+=2){const [a,b]=pt(96,h+1.2),[c,d]=pt(228,h);g+=`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="r-spk"/>`}
  g+=`<circle cx="${C}" cy="${C}" r="96" class="r-hub"/>`;
  g+=`<g id="hand"><line x1="${C}" y1="${C-206}" x2="${C}" y2="${C-286}" class="r-hand"/><circle cx="${C}" cy="${C-250}" r="8" class="r-dot"/></g>`;
  S.innerHTML=g;
  const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',weekday:'short',hour12:false});
  function tick(){
    const p=Object.fromEntries(f.formatToParts(new Date()).map(x=>[x.type,x.value]));
    const h=+p.hour%24,m=+p.minute,we=p.weekday==='Sat'||p.weekday==='Sun',t=h+m/60;
    document.getElementById('bjt').textContent=p.hour+':'+p.minute;
    document.getElementById('hand').setAttribute('transform',`rotate(${t/24*360} ${C} ${C})`);
    document.querySelector('.a1').classList.toggle('dim-a',we);document.querySelector('.a2').classList.toggle('dim-a',!we);
    document.querySelectorAll('.hrs>div').forEach(d=>d.classList.toggle('now',(d.dataset.g==='we')===we));
    document.getElementById('bjd').className=(t>=8&&t<(we?20:22))?'on':'';
  }
  tick();setInterval(tick,20000);
})();
