/* Testing hero: the vertical stiffness test, replayed at the speed the report states.
   Report (GET /website/review/detail?slug=vertical-stiffness-test): load up to 50 kgf at 0.4 mm/s,
   maximum deflection at valve hole 1.40 mm. The head travels at a constant 0.4 mm/s, so the reading is 0.4 × seconds: 3.5 s.
   The rim gives way by the same 1.40 mm at the scale of the photo. The load is shown as the report's figure only, never counted.
   head.webp and rim.webp are cut from that test's own photo (previewimg); all positions are in its 1600 × 1200 space. */
(function(){
  const st=document.getElementById('press'),head=document.getElementById('phHead'),rim=document.getElementById('phRim'),rd=document.getElementById('phRead'),num=document.getElementById('phNum'),btn=document.getElementById('phGo');
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches||new URLSearchParams(location.search).has('now');
  const SPEED=.4,MAX=1.4,UNIT=1130/632;            /* photo units per mm: rim across the photo / its outer diameter */
  const LIFT=95;let s=1,raf=0;
  function lay(){
    const W=st.clientWidth,H=st.clientHeight,m=W<760,l=Math.max(36,(W+24-1368)/2);
    if(m)st.style.height=Math.round(W*.96/1130*1186)+'px';else st.style.height='';
    s=m?W*.96/1130:Math.min(H*1.24/1200,W*.5/1130);const cx=m?W/2:Math.min(l+(W-2*l)*.725,W-565*s-24);
    st.style.setProperty('--s',s);st.style.setProperty('--x',cx-778*s+'px');
  }
  function put(lift,mm){head.style.transform=`translateY(${(-lift+mm*UNIT)*s}px)`;rim.style.transform=`scaleY(${1-mm*UNIT/764})`;num.textContent=mm.toFixed(2)}
  const run=(ms,f,end)=>{let t0;const k=t=>{t0??=t;const x=Math.min(1,(t-t0)/ms);f(x);x<1?raf=requestAnimationFrame(k):end&&end()};raf=requestAnimationFrame(k)};
  function test(from){
    cancelAnimationFrame(raf);if(still)return put(0,MAX);
    const press=()=>run(750,x=>put(LIFT*(1-x*x*(3-2*x)),0),()=>run(MAX/SPEED*1000,x=>put(0,MAX*x)));
    from==null?(put(LIFT,0),raf=setTimeout(press,350)):run(420,x=>put(LIFT*x*(2-x),from*(1-x)),press);
  }
  let busy=0;st.onclick=e=>{if(e.target.closest('a'))return;if(performance.now()<busy)return;busy=performance.now()+4700;test(+num.textContent)};
  addEventListener('resize',lay);lay();busy=performance.now()+4700;test();
})();
