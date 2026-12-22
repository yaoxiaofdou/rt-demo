/* Sample orders for the prototype — shaped like the live /website/order/list and /website/order/detail
   responses (order + orderItems). Times: create_time, pay_time, ship_time, deliver_time — all on the live order document. Product names are the live catalogue's and the pictures its list images exactly as uploaded (only resized, assets/live); the customer is made up. */
(function(){
const A={name:'Lukas Weber',phone:'+49 30 1234567',email:'lukas@example.com',detail:'Friedrichstraße 68',city:'Berlin',state:'Berlin',zip_code:'10117',country:'Germany'};
const C={type:'individual',name:'Lukas Weber',email:'lukas@example.com'};
const I=(id,name,qty,price,attrs)=>({product_name:name,headerImg:'assets/live/'+id+'.webp',quantity:qty,price,total_price:price*qty,
 parsed_attrs:(attrs||[]).map(([attr_name,value])=>({attr_name,value}))});
const O=(o,items)=>{const sub=items.reduce((s,i)=>s+i.total_price,0);
 return Object.assign({currency:'USD',exchange_rate:1,payment_method:'paypal',discount_amount:0,address_info:A,contact_info:C,
  total_amount:sub,actual_amount:sub+o.shipping_fee,converted_total:sub+o.shipping_fee},o,{orderItems:items})};
window.LT_ORDERS=[
 O({order_id:'ORD20261221104238000127',create_time:'2026-12-21T10:42:38',order_status:'pending_payment',shipping_fee:86,delivery_info:{shipping_option:'EMS'}},[
  I('wr25-50','LTC WR25-50 Disc 700C Aero Carbon Wheelset, 50mm Depth',1,409,[['Version','Flyweight'],['Weave','3K'],['Finish','matte'],['Hole count','20H'],['Road Hub Front','DT SWISS 240'],['Rim Warranty service','Lifetime (+$80.00)']]),
  I('r23-28','LTC R23-28 Disc 700C Climbing Carbon Rim, 28mm Ultralight',2,249,[['Version','Flyweight'],['Weave','UD'],['Finish','glossy'],['Hole count','20H']])]),
 O({order_id:'ORD20261203091522000088',create_time:'2026-12-03T09:15:22',order_status:'in_transit',shipping_fee:128,delivery_info:{shipping_option:'DHL Express'},
   pay_time:'2026-12-03T09:21:40',tracking_number:'4927345810',ship_time:'2026-12-07T15:20:00',order_notes:'Please ship with the valve extenders.'},[
  I('wr23-28','LTC WR23-28 Disc 700C Ultralight Carbon Wheelset, All-Road',1,939,[['Version','Flyweight'],['Weave','UD'],['Finish','matte'],['Hole count','24H']])]),
 O({order_id:'ORD20261118163044000052',create_time:'2026-11-18T16:30:44',order_status:'completed',shipping_fee:86,delivery_info:{shipping_option:'EMS'},
   pay_time:'2026-11-18T16:36:02',tracking_number:'EE123456785CN',ship_time:'2026-11-21T11:05:00',deliver_time:'2026-12-02T14:12:00'},[
  I('war25-50','LTC WAR25-50 Disc 700C All-Road Carbon Wheelset, 50mm',1,849,[['Version','Standard'],['Weave','3K'],['Finish','glossy']]),
  I('gr25-45','LTC GR25-45 Disc 700C Gravel Carbon Rim, 45mm Ultralight',1,249,[['Version','Flyweight'],['Hole count','24H']])]),
 O({order_id:'ORD20261026112907000031',create_time:'2026-10-26T11:29:07',order_status:'refunded',shipping_fee:86,delivery_info:{shipping_option:'EMS'},pay_time:'2026-10-26T11:33:15',
   refunds:[{refunded_at:'2026-10-30T09:00:00',source:'after_sale',service_type:'refund_only',currency:'USD',amount:464,status:'completed'}]},[
  I('ar25-45','LTC AR25-45 Disc 700C Aero Carbon Rim, 45mm Mid-Depth',2,189,[['Finish','matte'],['Hole count','24H']])]),
 O({order_id:'ORD20261002084512000012',create_time:'2026-10-02T08:45:12',order_status:'cancelled',shipping_fee:86,delivery_info:{shipping_option:'EMS'}},[
  I('wr25-60','LTC WR25-60 Disc 700C Aero Carbon Wheelset, 60mm Deep',1,939,[['Version','Standard'],['Weave','3K']])]),
 /* parts only: no wheel in any picture */
 O({order_id:'ORD20260914101530000008',create_time:'2026-09-14T10:15:30',order_status:'completed',shipping_fee:26,delivery_info:{shipping_option:'EMS'},
   pay_time:'2026-09-14T10:18:11',tracking_number:'EE123450011CN',ship_time:'2026-09-16T10:00:00',deliver_time:'2026-09-27T12:00:00'},[
  I('hub-215','LTC 215 Road Hubs 12x100/12x142mm, 215g Ultralight',1,195),
  I('valve','LTC Tubeless Valve Stem, Lightweight Presta',2,9)])
];
})();
