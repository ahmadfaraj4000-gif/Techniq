export async function store(path:string, method='GET', data?:unknown) {
 const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
 const r=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/'+path,{method,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'},body:data===undefined?undefined:JSON.stringify(data)});
 if(!r.ok) throw Error('Coupon database unavailable');
 const text=await r.text();
 return text?JSON.parse(text):null;
}
export async function couponFor(code:unknown,email:unknown){
 if(!code)return null;
 if(typeof code!=='string'||code.length>64||typeof email!=='string'||email.length>254)return false;
 const [coupon]=await store('rpc/checkout_coupon','POST',{p_code:code,p_email:email});
 return coupon||false;
}
export function discount(coupon:{kind:string,value:number},subtotal:number){
 return Math.min(subtotal, Math.round(coupon.kind==='percent'?subtotal*coupon.value/100:coupon.value*100));
}
export async function trackLink(link:string,expires:string,consultationId?:string){
 await store('discount_links','POST',{link_id:link,expires_at:expires,consultation_id:consultationId});
}
