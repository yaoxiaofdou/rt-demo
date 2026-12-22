/* The cut: the wheel in the product's own list picture comes closer until its rim is at drawing scale, is cut through,
   and the cut face turns towards the reader. Side view and section share one scale and one height, as on an engineering drawing.
   Needs nothing extra from operations: the picture is list_image, the dimensions are read from the Specs text (LT.dims). */
(function(){
const LT=window.LT;
/* height of the rim band at 12 o'clock as a share of the wheel's radius, measured in the picture */
LT.band=(src,m)=>new Promise(done=>{
 const im=new Image();im.crossOrigin='anonymous';im.onerror=()=>done(null);
 im.onload=()=>{try{
  const W=im.naturalWidth,R=m.r*W,x=Math.round(m.x*W-40),y=Math.max(0,Math.round(m.y*W-R-6)),h=Math.round(R*.34),c=document.createElement('canvas');c.width=81;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,81,h);g.drawImage(im,x,y,81,h,0,0,81,h);
  const d=g.getImageData(0,0,81,h).data,L=(i,j)=>{const k=(j*81+i)*4;return d[k]*.3+d[k+1]*.59+d[k+2]*.11},v=[];let top=[];
  for(let i=0;i<81;i+=8){let s=0;while(s<h&&L(i,s)>=200)s++;let e=s;for(;e<h-6;e++){let br=true;for(let q=0;q<6;q++)if(L(i,e+q)<=215){br=false;break}if(br)break}
   v.push(e-s);top.push(s)}
  const md=a=>a.sort((p,q)=>p-q)[a.length>>1];
  done({t:md(v)/R,top:(m.y*W-(y+md(top)))/R});
 }catch(e){done(null)}};
 im.src=LT.img(src,2400)});
/* section of a carbon rim from inner width, external width and depth (mm), tyre side up. Proportions follow the drawings on the product pictures */
LT.section=function({a,b,c,hook}){
 const f=n=>n.toFixed(2),o=b/2,i=a/2,y0=Math.min(7.5,c*.26),wall=1.25,nose=Math.min(5,c*.12);
 const deep=Math.min(1,Math.max(0,(c-20)/30)),p=2.1,q=2.1-.25*deep;
 const side=(w,top,bot,n=40)=>Array.from({length:n+1},(_,k)=>{const t=Math.sin(k/n*Math.PI/2);return[w*Math.pow(1-Math.pow(t,p),1/q),top+(bot-top)*t]});
 const R=side(o,y0,c),out=[[o-.7,0],[o-.2,.2],[o,.7],...R],mir=l=>l.slice().reverse().map(([x,y])=>[-x,y]);
 /* tyre channel: bead wall, seat, centre well */
 const lip=hook?[[i,0],[i,1.5],[i+.75,2.3],[i+.75,5.2]]:[[i,0],[i,5.2]];
 const x1=i+(hook?.75:0),well=Math.min(9.4,c*.44),bed=[];for(let k=0;k<=24;k++){const x=x1*(1-k/24),u=Math.min(1,Math.max(0,(x1-2.2-x)/(x1-2.2)));bed.push([x,5.6+(well-5.6)*(1-Math.cos(Math.PI*Math.min(1,u*1.12)))/2])}
 const ch=[...lip,...bed];
 const outer=[...out,...mir(out).slice(1),...ch.map(([x,y])=>[-x,y]),...ch.slice().reverse().slice(1)];
 /* cavity: the shell less its even wall, closed by a solid nose, under the bed */
 const end=c-nose,hw=y=>{const t=Math.min(1,Math.max(0,(y-y0)/(c-y0)));return o*Math.pow(1-Math.pow(t,p),1/q)-wall*(1+.5*t)},s0=[];
 for(let k=0;k<=36;k++){const y=7.6+(end-7.6)*k/36,w=hw(y),e=Math.min(1,(end-y)/1.1);s0.push([Math.max(0,w-.9*(1-Math.sqrt(1-(1-e)*(1-e)))),y])}
 const bu=bed.filter(([x])=>x<=o-wall-1.4).map(([x,y])=>[x,Math.max(y+1.35,7)]);
 const cav=[...s0,...mir(s0),...bu.map(([x,y])=>[-x,y]),...bu.slice().reverse().slice(1)];
 const path=l=>'M'+l.map(([x,y])=>f(x)+','+f(y)).join('L')+'Z';
 return `<path fill-rule="evenodd" d="${path(outer)}${path(cav)}"/>`;
};
LT.cut=async function(el,{src,dims,name,lab,weight}){
 const m=await LT.look(src);if(!dims||!m||m.k!=='wheel'){el.hidden=true;return false}
 const bd=await LT.band(src,m);if(!bd){el.hidden=true;return false}
 el.hidden=false;
 const {a,c}=dims,b=dims.b||a+6;
 el.innerHTML=`<div class="ct-h"><h2>${name}</h2>${weight||''}</div>
  <div class="ct-v"><img src="${LT.img(src,2690)}" alt=""></div>
  <div class="ct-s"><svg viewBox="${-b/2} 0 ${b} ${c}" aria-hidden="true">${LT.section({a,b,c,hook:dims.hook})}</svg></div>
  <svg class="ct-l" aria-hidden="true"></svg>
  <p class="ct-d">${c}mm<span>Depth</span></p>
  <p class="ct-a">${a}mm<span>Internal width</span></p>
  ${dims.b?`<p class="ct-b">${dims.b}mm<span>External width</span></p>`:''}`;
 const q=s=>el.querySelector(s),view=q('.ct-v'),img=q('img'),sec=q('.ct-s');let S;
 const lay=()=>{
  const W=el.clientWidth,H=el.clientHeight,s=W<700,k=s?Math.min(3,W*.25/b):Math.min(4.8,H*.0078,W/240),h=c*k,w=b*k;
  /* the band measured in the picture becomes exactly the depth; a doubtful measure falls back to a 640 mm wheel */
  let R=h/bd.t;if(2*R/k<380||2*R/k>740)R=320*k;
  const cut=s?W*.3:W*.54,top=s?H*.49:(H-h)/2+(s?0:28),cy=top+R*bd.top,sx=cut+(s?22:72),I=R/m.r;
  img.style.cssText=`width:${I}px;height:${I*m.a}px;left:${cut-m.x*I}px;top:${cy-m.y*I}px;transform-origin:${m.x*I}px ${m.y*I}px;clip-path:circle(${R*1.004}px at ${m.x*I}px ${m.y*I}px)`;
  view.style.clipPath=`inset(0 ${W-cut}px 0 0)`;
  sec.style.cssText=`left:${sx}px;top:${top}px;width:${w}px;height:${h}px`;
  const mid=sx+w/2,dx=sx+w+(s?18:48),i0=mid-a*k/2,i1=mid+a*k/2,y1=top-(s?20:30),y2=top-(s?66:92),L=(x,y,X,Y)=>`M${x},${y}L${X},${Y}`,t=5;
  const l=q('.ct-l');l.setAttribute('viewBox',`0 0 ${W} ${H}`);
  l.innerHTML=`<path class="gd" d="${L(cut,top,dx+t+4,top)}${L(cut,top+h,dx+t+4,top+h)}${L(i0,y1-t,i0,top)}${L(i1,y1-t,i1,top)}${dims.b?L(sx,y2-t,sx,top)+L(sx+w,y2-t,sx+w,top):''}"/>
   <path class="dm" d="${L(dx,top,dx,top+h)}${L(dx-t,top,dx+t,top)}${L(dx-t,top+h,dx+t,top+h)}${L(i0,y1,i1,y1)}${dims.b?L(sx,y2,sx+w,y2):''}"/>
   <path class="ax" d="${L(cut,top-(s?14:36),cut,top+h+(s?14:36))}"/>`;
  q('.ct-d').style.cssText=`left:${dx+(s?12:28)}px;top:${top+h/2}px`;
  q('.ct-a').style.cssText=`left:${mid}px;top:${y1-8}px`;if(dims.b)q('.ct-b').style.cssText=`left:${mid}px;top:${y2-8}px`;
  S={W,H,R,cut,cy};
 };
 lay();addEventListener('resize',lay);
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return true;
 el.classList.add('wait');
 const D=S.W<700?S.W*.8:Math.min(S.H-96,S.W*.5),z=D/(2*S.R),far=`translate(${S.W/2-S.cut}px,${S.H/2-S.cy}px) scale(${z}) rotate(-70deg)`;
 img.style.transform=far;view.style.clipPath='inset(0 0 0 0)';
 const play=()=>{
  const e='cubic-bezier(.65,0,.15,1)';
  img.style.transform='';img.animate({transform:[far,'none']},{duration:1700,easing:e});
  const cutTo=`inset(0 ${S.W-S.cut}px 0 0)`;view.style.clipPath=cutTo;
  view.animate({clipPath:['inset(0 0 0 0)',cutTo]},{duration:650,delay:1650,easing:'cubic-bezier(.6,0,.2,1)',fill:'backwards'});
  sec.animate({transform:['scaleX(0)','none']},{duration:700,delay:2150,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
  el.classList.remove('wait');el.classList.add('play');
 };
 const io=new IntersectionObserver(r=>{if(r[0].isIntersecting){io.disconnect();play()}},{threshold:.55});io.observe(el);
 return true;
};
})();
