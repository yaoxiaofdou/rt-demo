/* All copy verbatim from https://www.lighttravelcycling.com/testing and its 11 detail pages */
window.LT_TESTS=[
 {slug:'wheelset-lateral-stiffness-test',chip:'Wheelset lateral stiffness test',title:'Wheelset lateral stiffness test',img:'t-wheelset-lateral.webp',
  desc:'Lateral stiffness refers to the side-to-side deflection of a rim or wheel. A wider wheel deflects less from side to side and therefore has higher lateral stiffness.'},
 {slug:'wheel-building-test',chip:'Wheel Building Test',title:'Wheel Building Test for Carbon Rims',img:'t-wheel-building.webp',
  desc:'A rim can pass isolated tests but still perform poorly if it does not build into a stable, true wheel. Final wheel quality depends on the rim, spoke tension, drilling angle, nipple bed, and build accuracy.',
  k:'0.2',u:'mm',cap:'Final radial runout: below 0.2 mm'},
 {slug:'rim-cutting-inspection',chip:'Rim Cutting Inspection',title:'Carbon Rim Cutting Inspection for Hidden Defects',img:'t-rim-cutting.webp',
  desc:'Some manufacturing defects are not visible from the outside. Internal burrs, inconsistent wall thickness, poor reinforcement placement, or laminate defects can affect strength and long-term durability.'},
 {slug:'greenhouse-test',chip:'Greenhouse Test',title:'Greenhouse Heat Test for Carbon Wheels',img:'t-greenhouse.webp',
  desc:'Heat can affect rim shape, tire pressure, and spoke tension. This matters during prolonged sun exposure, hot storage conditions, and sustained braking heat.',
  k:'80',u:'°C',cap:'The rim is placed in a curing oven at 80°C for 4 hours'},
 {slug:'impact-resistance-test',chip:'Impact Resistance Test',title:'Impact Resistance Test for Carbon Wheels',img:'t-impact.png',
  desc:'Wheels can take sharp impacts from potholes, rocks, trail obstacles, or bottom-outs. Impact testing checks whether the rim structure can tolerate category-appropriate strikes.',
  k:'200',u:'J',cap:'DH-30: 200J'},
 {slug:'spoke-hole-pull-out-test',chip:'Spoke Hole Pull-Out Test',title:'Spoke Hole Pull-Out Test for Carbon Rims',img:'t-spoke-hole.webp',
  desc:'The spoke hole area carries high tension once the wheel is built. Weak reinforcement around the nipple bed can lead to cracking, deformation, or long-term build issues.',
  k:'350',u:'kgf',cap:'Each spoke hole must withstand at least 350 kgf without cracking.'},
 {slug:'lateral-stiffness-test',chip:'Lateral Stiffness Test',title:'Lateral Stiffness Test for Carbon Rims',img:'t-lateral.webp',
  desc:'Lateral stiffness affects how much a rim flexes side to side under load. This can influence handling feel, out-of-saddle efforts, hard cornering, and acceleration. It should not be confused with strength.',
  k:'3.6',u:'mm',cap:'Maximum deflection at valve hole side: 3.6 mm'},
 {slug:'rim-air-leak-test',chip:'Rim Air Leak Test',title:'Rim Air Leak Test for Tubeless Carbon Rims',img:'t-air-leak.webp',
  desc:'Tubeless-ready rims need reliable airtightness. Small leaks can lead to pressure loss, setup frustration, sealant loss, or unreliable ride preparation.'},
 {slug:'vertical-stiffness-test',chip:'Vertical Stiffness Test',title:'Vertical Stiffness Test for Carbon Wheels',img:'t-vertical.webp',
  desc:'Vertical stiffness affects how much the rim deflects under load. Too little stiffness can make the wheel feel vague under force, while too much stiffness can reduce comfort depending on tire setup, terrain, and rider weight.',
  k:'1.40',u:'mm',cap:'Maximum deflection at valve hole: 1.40 mm'},
 {slug:'flatness-test-after-tire-installation',chip:'Flatness Test After Tire Installation',title:'Flatness Test After Tire Installation for Carbon Wheels',img:'t-flatness.webp',
  desc:'A rim that is not round or true can create uneven spoke tension, reduce structural consistency, and affect the final wheel’s stability.',
  k:'0.21–0.26',u:'mm',cap:'Lateral runout: 0.21–0.26 mm'},
 {slug:'inflation-pressure-test',chip:'Inflation Pressure Test',title:'Inflation Pressure Test for Carbon Rims',img:'t-inflation.webp',
  desc:'A rim must tolerate inflation pressure during setup and riding. This matters most for tubeless use, where the tire and rim interface must hold pressure reliably.',
  k:'120',u:'psi',cap:'Every Light Travel road and gravel rim is fitted with a 28c tire and inflated to 120 psi.'}
];
/* Products = the models named in the test reports (copy from the live category cards) */
window.LT_PRODUCTS=[
 {name:'LTC WR25-50 Disc 700C Aero Carbon Wheelset, 50mm Depth',price:'USD 939+',fly:'969+/-20g',std:'1093+/-20g',img:'p-wr25-50.webp',test:1},
 {name:'LTC WG32-45 Disc 700C Wide Gravel Carbon Wheelset, 32mm IW',price:'USD 859+',fly:'1273+/-20g',std:'1333+/-20g',img:'p-wg32-45.webp'},
 {name:'LTC WG32-45 Disc 700C Wide Gravel Carbon Rim, 32mm IW',price:'USD 249+',fly:'365+/-10g',std:'395+/-10g',img:'p-wg32-45-rim.webp',test:9}
];
window.renderProducts=function(el){
  el.innerHTML=LT_PRODUCTS.map(p=>{const t=p.test!=null?LT_TESTS[p.test]:null;return `<a class="p-card" href="#">
   <div class="im">${t?`<span class="p-test"><b>${String(p.test+1).padStart(2,'0')}</b>${t.chip}</span>`:''}<img src="assets/${p.img}" alt=""></div>
   <div class="bd"><h3>${p.name}</h3><div class="meta"><span class="price">${p.price}</span>
   <span class="spec"><span>Flyweight <b>${p.fly}</b></span><span>Standard <b>${p.std}</b></span></span></div></div></a>`}).join('');
};

/* lab record card */
window.recCard=function(t,i,cls){const n=String(i+1).padStart(2,'0'),N=LT_TESTS.length;
  const go='<span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span>';
  const rd=t.k?`<div class="v"><span class="num">${t.k}<small>${t.u}</small></span><span class="cap">${t.cap}</span></div>`:`<div class="v"><span class="lm">Learn more</span></div>`;
  const wide=(cls||'').includes('wide');
  return `<a class="rec ${cls||''}" href="testing-detail.html"><div class="ph"><img src="assets/${t.img}" alt="${t.title}"></div>
  <div class="bd"><span class="idx">${n} / ${N}</span><h3>${t.title}</h3><p>${t.desc}</p>${wide?'<div class="tk"></div>':''}<div class="rd">${rd}${go}</div></div></a>`;
};
