import {store} from './coupons.ts';
export async function brevo(path:string,method='GET',data?:unknown){
 const r=await fetch('https://api.brevo.com/v3'+path,{method,headers:{'api-key':Deno.env.get('BREVO_API_KEY')!,'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});
 if(!r.ok)throw Error('Brevo request failed ('+r.status+')');
 const text=await r.text();
 return text?JSON.parse(text):{};
}
export async function allowance(count=0,id=crypto.randomUUID()){
 let credits=300, source='portal';
 try{
  const account=await brevo('/account');
  const plan=account.plan?.find((p:{type:string,creditsType:string})=>p.type==='free'&&p.creditsType==='sendLimit');
  if(Number.isInteger(plan?.credits)&&plan.credits>=0){credits=Math.min(300,plan.credits);source='brevo'}
 }catch{ /* Restricted Brevo keys can still submit campaigns. Use the portal ledger. */ }
 const remaining=await store('rpc/reserve_email_allowance','POST',{p_id:id,p_count:count,p_credits:credits});
 return {remaining,source};
}
