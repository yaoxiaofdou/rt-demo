/* After-sale — labels and rules verbatim from pages/after-sale/index.vue, pages/after-sale/detail/index.vue and
   pages/order/after-sale-apply/index.vue; fields as /website/after-sale/list and /detail return them (qqty-service
   app/model/after-sale.js). Sample records are made up, on the sample orders of js/order-data.js. */
(function(){
const LT=window.LT=window.LT||{};
LT.SERVICE={refund_only:'Refund Only',return_refund:'Return & Refund',exchange:'Exchange',resend:'Resend',repair:'Repair'};
LT.SERVICE_IC={refund_only:'refund',return_refund:'box',exchange:'swap',resend:'truck',repair:'tool'};
LT.REVIEW={pending:'Pending Review',approved:'Approved',rejected:'Rejected'};
/* handle_status: the live label map has pending/processing/completed/closed only. The back office also sets
   pending_refund and refund_processing (approved refunds, handed to finance), which the live page prints raw;
   here they read "Refunding", the live order label for the same moment. */
LT.HANDLE={pending:'Pending',processing:'Processing',pending_refund:'Refunding',refund_processing:'Refunding',completed:'Completed',closed:'Closed'};
LT.LOG={approve:'Approved',reject:'Rejected',complete:'Completed',close:'Closed',start_processing:'Processing',cancelled:'Cancelled'};
const rt={pending:'warn',approved:'go',rejected:'bad'},ht={pending:'off',processing:'go',pending_refund:'ref',refund_processing:'ref',completed:'ok',closed:'off'};
LT.rChip=s=>`<span class="st ${rt[s]}"><i></i>${LT.REVIEW[s]}</span>`;
LT.hChip=s=>`<span class="st ${ht[s]}"><i></i>${LT.HANDLE[s]}</span>`;
LT.asCancelled=a=>(a.review_logs||[]).some(l=>l.action==='cancelled');
/* the stored refund_amount is also filled for exchanges; only refunds show it */
LT.asRefund=a=>['refund_only','return_refund'].includes(a.service_type)?a.refund_amount:0;
LT.canCancelAS=a=>a.review_status==='pending';
/* one status for the customer: the review until it is decided, then the handling. Labels are the live ones. */
LT.asState=a=>{const r=a.review_status,h=a.handle_status;
 if(r==='pending')return['Pending Review','warn'];
 /* the customer's own Cancel Request is stored as rejected + closed with a 'cancelled' log line */
 if(LT.asCancelled(a))return['Cancelled','off'];
 if(r==='rejected')return['Rejected','bad'];
 /* approved returns wait on the customer's parcel first: still "Approved" until a tracking number is in */
 if(h==='pending'||(LT.needsReturn(a)&&!a.return_tracking_number))return['Approved','go'];
 return[LT.HANDLE[h],{processing:'go',pending_refund:'ref',refund_processing:'ref',completed:'ok',closed:'off'}[h]]};
/* the live endpoint update-return-logistics accepts a tracking number only here */
LT.needsReturn=a=>a.service_type==='return_refund'&&a.review_status==='approved'&&a.handle_status==='pending_refund';
/* the wheels a request is about: its return_items matched to the order's rows by name, else the whole order */
LT.asItems=a=>{const o=(window.LT_ORDERS||[]).find(x=>x.order_id===a.order_id),ri=a.return_items||[];if(!o)return[];
 return ri.length?ri.map(r=>({...(o.orderItems.find(i=>i.product_name===r.product_name)||{}),product_name:r.product_name,quantity:r.return_quantity})):o.orderItems};

const T=(d,h)=>d+'T'+h;
window.LT_AFTER_SALES=[
 {after_sale_id:'AS202612150921000057',order_id:'ORD20261203091522000088',service_type:'exchange',review_status:'pending',handle_status:'pending',
  reason:'Wrong hole count on the front wheel. I need 24H to match my hub.',description:'',evidence_images:[],
  return_items:[{item_id:1,product_name:'LTC WR23-28 Disc 700C Ultralight Carbon Wheelset, All-Road',return_quantity:1,unit_price:939}],
  review_logs:[],create_time:T('2026-12-15','09:21:00')},
 {after_sale_id:'AS202612101532000041',order_id:'ORD20261118163044000052',service_type:'return_refund',review_status:'approved',handle_status:'pending_refund',
  refund_amount:249,reason:'The rim arrived with a crack next to the valve hole.',
  description:'Noticed it when mounting the tyre. The wheel has not been ridden.',
  evidence_images:['assets/tests/spoke-hole.webp','assets/tests/rim-cutting.webp'],
  return_items:[{item_id:2,product_name:'LTC GR25-45 Disc 700C Gravel Carbon Rim, 45mm Ultralight',return_quantity:1,unit_price:249}],
  review_remark:'Approved. Please send the rim back to our Xiamen workshop and add the tracking number here.',
  review_time:T('2026-12-11','10:05:00'),
  review_logs:[{action:'approve',reviewer:'Daisy',remark:'Approved. Please send the rim back to our Xiamen workshop and add the tracking number here.',action_time:T('2026-12-11','10:05:00')}],
  create_time:T('2026-12-10','15:32:00')},
 {after_sale_id:'AS202611250840000033',order_id:'ORD20261118163044000052',service_type:'repair',review_status:'rejected',handle_status:'closed',
  reason:'Rear wheel is out of true after a crash.',description:'',evidence_images:['assets/tests/lateral.webp'],return_items:[],
  review_remark:'Crash damage is covered by our Crash Replacement Program. Please contact us to start a replacement.',
  review_time:T('2026-11-26','09:40:00'),close_time:T('2026-11-26','09:40:00'),
  review_logs:[{action:'reject',reviewer:'Daisy',remark:'Crash damage is covered by our Crash Replacement Program. Please contact us to start a replacement.',action_time:T('2026-11-26','09:40:00')}],
  create_time:T('2026-11-25','08:40:00')},
 {after_sale_id:'AS202610281105000019',order_id:'ORD20261026112907000031',service_type:'refund_only',review_status:'approved',handle_status:'completed',
  refund_amount:464,reason:'Ordered the wrong rim depth.',description:'',evidence_images:[],return_items:[],
  review_time:T('2026-10-28','16:20:00'),complete_time:T('2026-10-30','09:00:00'),
  review_logs:[{action:'approve',reviewer:'Luna',remark:'',action_time:T('2026-10-28','16:20:00')},{action:'complete',reviewer:'Luna',remark:'Refunded to your PayPal account.',action_time:T('2026-10-30','09:00:00')}],
  create_time:T('2026-10-28','11:05:00')}
];
})();
