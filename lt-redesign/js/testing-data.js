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
window.LT_PRODUCTS=[
 {name:'700c-Full Disc -WHEEL 22.5mm Inner Width',price:'USD 999+',w:'930±40g',img:'p-disc-225.webp'},
 {name:'700c-Full Disc -WHEEL 18mm Inner Width',price:'USD 999+',w:'900±40g',img:'p-disc-18.webp'},
 {name:'LTC MTB/Road Berd spoke Wheelset',price:'USD 1599+',w:'',img:'p-berd.webp'}
];
window.renderProducts=function(el){
  el.innerHTML=LT_PRODUCTS.map(p=>`<a class="p-card" href="#"><div class="im"><img src="assets/${p.img}" alt=""></div>
   <div class="bd"><h3>${p.name}</h3><div class="meta"><span class="price">${p.price}</span>${p.w?`<span class="spec">Standard<b>${p.w}</b></span>`:''}</div></div></a>`).join('');
};
