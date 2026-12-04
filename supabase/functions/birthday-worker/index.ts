import {store} from '../_shared/coupons.ts';
import {brevo,allowance} from '../_shared/email-allowance.ts';
import {brandEmail,emailEscape} from '../_shared/email-layout.ts';
import {greetingName} from '../_shared/client-name.ts';

async function expireLinks(){
 const links=await store('discount_links?expires_at=lte.'+encodeURIComponent(new Date().toISOString())+'&order=expires_at&limit=100');
 const base=Deno.env.get('SQUARE_ENVIRONMENT')==='sandbox'?'https://connect.squareupsandbox.com':'https://connect.squareup.com';
 for(const link of links){
  const r=await fetch(base+'/v2/online-checkout/payment-links/'+encodeURIComponent(link.link_id),{method:'DELETE',headers:{Authorization:'Bearer '+Deno.env.get('SQUARE_ACCESS_TOKEN'),'Square-Version':'2025-08-20'}});
  if(!r.ok&&r.status!==404)continue;
  await store('discount_links?link_id=eq.'+encodeURIComponent(link.link_id),'DELETE');
 }
}
async function sendBirthday(){
 const [gift]=await store('rpc/claim_birthday_email','POST',{});
 if(!gift)return;
 const update=(delivery:string)=>store('store_coupons?id=eq.'+gift.id,'PATCH',{delivery});
 let submitted=false;
 try{
  const [customer]=await store('portal_customers?id=eq.'+gift.customer_id+'&select=name,email,marketing_consent');
  if(!customer?.marketing_consent){await update('skipped');return}
  if((await allowance(1)).remaining<0){await update('pending');return}
  const first=greetingName(customer.name);
  const folders=await brevo('/contacts/folders?limit=1');
  const list=await brevo('/contacts/lists','POST',{name:'Birthday '+gift.id,folderId:folders.folders[0].id});
  await brevo('/contacts','POST',{email:customer.email,attributes:{FIRSTNAME:first},listIds:[list.id],updateEnabled:true});
  const date=new Date(gift.ends_on+'T12:00:00Z').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'America/New_York'});
  const htmlContent=brandEmail({eyebrow:'A little care, just for you',title:'Happy birthday, '+first+'!',preheader:'Enjoy 10% off your online consultation or skincare order.',marketing:true,body:'<p>Celebrate with 10% off an online consultation or skincare order. Enter your private code and this email address at checkout through '+date+' (Eastern time).</p><p><strong>'+emailEscape(gift.code)+'</strong></p><p><a href="https://techniqskinandbeauty.com/consultation.html">Book a consultation</a></p>',button:{label:'Shop skincare',url:'https://techniqskinandbeauty.com/products.html'}});
  const campaign=await brevo('/emailCampaigns','POST',{name:'Birthday '+gift.id,subject:'A birthday gift from Techniq Skin & Beauty',sender:{name:'Techniq Skin & Beauty',email:'no-reply@techniqskinandbeauty.com'},htmlContent,recipients:{listIds:[list.id]}});
  submitted=true;
  await brevo('/emailCampaigns/'+campaign.id+'/sendNow','POST');
  await update('submitted');
 }catch{await update(submitted?'review':'pending');throw Error('Birthday campaign requires attention')}
}
Deno.serve(async req=>{
 if(req.method!=='POST'||!Deno.env.get('NOTIFICATION_WORKER_SECRET')||req.headers.get('x-worker-secret')!==Deno.env.get('NOTIFICATION_WORKER_SECRET'))return new Response(null,{status:403});
 try{
  if(new URL(req.url).searchParams.has('check')){
   try{
     const balance=await allowance();
     const campaignProbe=await fetch('https://api.brevo.com/v3/contacts/folders?limit=1',{headers:{'api-key':Deno.env.get('BREVO_API_KEY')!}});
     return Response.json({...balance,campaignAccess:campaignProbe.status});
   }catch(e){
    return Response.json({error:String(e)},{status:503});
   }
  }
  await expireLinks();
  const hour=Number(new Intl.DateTimeFormat('en-US',{hour:'numeric',hourCycle:'h23',timeZone:'America/New_York'}).format(new Date()));
  if(hour>=9)await sendBirthday();
  return Response.json({ok:true});
 }catch{return Response.json({error:'Worker operation unavailable'},{status:503})}
});
