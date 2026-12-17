/* Product catalogue — names, prices, weights, badges verbatim from the live Road category
   (https://www.lighttravelcycling.com/carbon-wheels/discipline/road, pages 1–2).
   Filter attributes taken from the live filter URLs (road--19-23mm, road--quick-buy-wheelset, …). */
(function(){
const QB='Quick Buy Wheelset',SS='Same-Size Wheelset',RO='Rims Only';
const P=(id,name,price,fly,std,o)=>Object.assign({id,name,price,fly,std,img:'products/'+id+'.webp',size:'700C',iw:'25-28mm',type:'clincher',cat:[],climb:false,badge:null},o||{});
window.LT_ROAD=[
 P('r23-28','LTC R23-28 Disc 700C Climbing Carbon Rim, 28mm Ultralight','USD 249+','250+/-10g','265+/-10g',{iw:'19-23mm',cat:[RO],climb:true}),
 P('wr23-28','LTC WR23-28 Disc 700C Ultralight Carbon Wheelset, All-Road','USD 939+','797+/-20g','891+/-20g',{iw:'19-23mm',cat:[SS,QB],climb:true,badge:'RECOMMEND'}),
 P('r25-38','LTC R25-38 Disc 700C Road Carbon Rim, 38mm Ultralight','USD 249+','285+/-10g','310+/-10g',{cat:[RO],climb:true}),
 P('wr25-38','LTC WR25-38 Disc 700C Carbon Wheelset, 38mm Climbing','USD 939+','867+/-20g','981+/-20g',{cat:[SS,QB],climb:true,badge:'RECOMMEND'}),
 P('gr25-45','LTC GR25-45 Disc 700C Gravel Carbon Rim, 45mm Ultralight','USD 249+','320+/-15g','335+/-15g',{cat:[RO]}),
 P('wgr25-45','LTC WGR25-45 Disc 700C All-Road Carbon Wheelset, 45mm','USD 859+','980+/-20g','1010+/-20g',{cat:[SS]}),
 P('r25-50','LTC R25-50 Disc 700C Road Carbon Rim, 50mm Ultralight','USD 249+','335+/-10g','365+/-10g',{cat:[RO]}),
 P('wr25-50','LTC WR25-50 Disc 700C Aero Carbon Wheelset, 50mm Depth','USD 939+','969+/-20g','1093+/-20g',{cat:[SS,QB]}),
 P('gr25-55','LTC GR25-55 Disc 700C Gravel Carbon Rim, 55mm Ultralight','USD 249+','350+/-15g','365+/-15g',{cat:[RO]}),
 P('wgr25-55','LTC WGR25-55 Disc 700C Gravel Carbon Wheelset, 55mm','USD 859+','1040+/-20g','1070+/-20g',{cat:[SS]}),
 P('wr25-60','LTC WR25-60 Disc 700C Aero Carbon Wheelset, 60mm Deep','USD 939+','1049+/-15g','1163+/-15g',{cat:[SS,QB],badge:'NEW'}),
 P('r25-60','LTC R25-60 Disc 700C Road Carbon Rim, 60mm Deep Aero','USD 249+','375+/-15g','400g+/-15g',{cat:[RO],badge:'NEW'}),
 P('w28t','LTC W28T Disc 700C Tubular Carbon Wheelset, Racing','USD 939+',null,'699+/-10g',{iw:'19-23mm',type:'tubular',cat:[SS],climb:true,badge:'NEW'}),
 P('t28','LTC 28T Disc 700C Tubular Carbon Rim, 24mm IW','USD 255+',null,'195+/-10g',{iw:'19-23mm',type:'tubular',cat:[RO],climb:true,badge:'NEW'}),
 P('war25-50','LTC WAR25-50 Disc 700C All-Road Carbon Wheelset, 50mm','USD 849+','1036+/-20g','1096+/-20g',{cat:[SS,QB],badge:'NEW'}),
 P('war25-45','LTC WAR25-45 Disc 700C Aero Carbon Wheelset, 45mm','USD 849+','1006+/-20g','1056+/-20g',{cat:[SS],badge:'NEW'}),
 P('ar25-50','LTC AR25-50 Disc 700C All-Road Carbon Rim, 50mm','USD 189+','355+/-10g','385+/-10g',{cat:[RO],badge:'NEW'}),
 P('ar25-45','LTC AR25-45 Disc 700C Aero Carbon Rim, 45mm Mid-Depth','USD 189+','345+/-10g','370+/-10g',{cat:[RO],badge:'NEW'})
];
/* shared product card — used on every page that lists products */
window.pcCard=function(p,tag){
  const [cur,amt]=p.price.split(' ');
  const w=(l,v)=>v?`<span><i>${l}</i><b>${v}</b></span>`:'';
  return `<a class="pc" href="product.html">
  <div class="im">${p.badge?`<span class="pc-b ${p.badge==='NEW'?'new':''}">${p.badge}</span>`:''}${tag?`<span class="pc-t"><b>${tag[0]}</b>${tag[1]}</span>`:''}<img src="assets/${p.img}" alt="${p.name}"></div>
  <div class="bd"><h3>${p.name}</h3><div class="tk"></div>
   <div class="ft"><span class="pr"><small>${cur}</small>${amt}</span><span class="wt">${w('Flyweight',p.fly)}${w('Standard',p.std)}</span></div></div></a>`;
};
})();
