export const emailEscape=(s:string)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const emailFonts = {
  "Arial": "Arial,Helvetica,sans-serif",
  "Inter": "Inter,Arial,Helvetica,sans-serif",
  "Playfair Display": "'Playfair Display',Georgia,serif",
  "Georgia": "Georgia,serif",
  "Helvetica": "Helvetica,Arial,sans-serif",
  "Segoe UI": "'Segoe UI',Arial,sans-serif",
  "Roboto": "Roboto,Arial,sans-serif",
  "System UI": "system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif",
};
export function brandEmail(input:{eyebrow:string;title:string;preheader:string;body:string;button?:{label:string;url:string};detail?:{label:string;value:string};marketing?:boolean;widePoster?:boolean;posterSize?:string;fontFamily?:string}){
 const e=emailEscape;
 const name=input.fontFamily ?? 'Arial';
 const font=Object.hasOwn(emailFonts,name) ? emailFonts[name as keyof typeof emailFonts] : emailFonts.Arial;
 const webFont=['Inter','Playfair Display','Roboto'].includes(name)
   ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(name)}:wght@400;600;700&amp;display=swap">` : '';
 const wide=input.marketing && input.widePoster;
 const sizes:Record<string,number>={small:420,medium:600,large:780};
 const limit=wide && Object.hasOwn(sizes,input.posterSize ?? '') ? sizes[input.posterSize!] : 0;
 const cardStyle=wide ? 'table-layout:fixed;'+(limit?'max-width:'+limit+'px;':'') : 'max-width:600px;';
 const inset=wide?'padding-left:26px;padding-right:26px;':'';

 const button=input.button?`<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:28px auto"><tr><td align="center" bgcolor="#EBBBA8" style="background:#EBBBA8;border-radius:30px"><a href="${e(input.button.url)}" style="display:inline-block;padding:16px 28px;border:1px solid #d9a38d;border-radius:30px;color:#302c2a;font-family:${font};font-size:16px;line-height:22px;font-weight:bold;text-decoration:none">${e(input.button.label)}</a></td></tr></table>`:'';
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light">${webFont}<title>${e(input.title)}</title></head>
<body style="margin:0;padding:0;background:#f3f3f8;color:#2f2f2f;font-family:${font};-webkit-text-size-adjust:100%">
<div style="display:none;font-size:1px;color:#f3f3f8;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all">${e(input.preheader)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f3f3f8"><tr><td align="center" style="font-family:${font};padding:24px ${wide?0:12}px">
${limit?`<!--[if mso]><table role="presentation" width="${limit}" align="center"><tr><td><![endif]-->`:''}
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="${cardStyle}background:#ffffff;border:1px solid #e4e3ed;border-radius:24px;overflow:hidden">
<tr><td align="center" bgcolor="#ffffff" style="font-family:${font};padding:28px 24px 20px;border-radius:24px 24px 0 0"><a href="https://techniqskinandbeauty.com/" style="text-decoration:none"><img src="https://techniqskinandbeauty.com/images/techniq-of.png" width="150" height="150" alt="Techniq Skin &amp; Beauty" style="display:block;border:0;width:150px;height:150px;max-width:100%;color:#5b5465;font-family:${font};font-size:22px"></a><p style="margin:14px 0 0;font-size:10px;font-weight:bold;letter-spacing:2px;line-height:18px;color:#797181">PERSONALIZED CARE. HEALTHY, RADIANT SKIN.</p></td></tr>
<tr><td height="4" bgcolor="#EBBBA8" style="height:4px;font-size:0;line-height:0;background:#EBBBA8">&nbsp;</td></tr>
<tr><td style="font-family:${font};padding:32px ${wide?0:26}px 28px"><p style="${inset}text-align:center;margin:0 0 12px;font-size:11px;line-height:18px;letter-spacing:2px;font-weight:bold;color:#8b6d5e">${e(input.eyebrow.toUpperCase())}</p><h1 style="${inset}text-align:center;font-family:${font};font-size:32px;line-height:1.2;font-weight:normal;color:#302f31;margin:0 0 26px">${e(input.title)}</h1><div style="font-family:${font};font-size:16px;line-height:1.75;color:#55515a;overflow-wrap:anywhere">${input.body}</div>
${input.detail?`<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:24px"><tr><td align="center" bgcolor="#f0eff6" style="font-family:${font};padding:20px;border-radius:14px;background:#f0eff6"><p style="margin:0 0 8px;font-size:11px;line-height:18px;letter-spacing:1.5px;font-weight:bold;color:#797181">${e(input.detail.label.toUpperCase())}</p><p style="margin:0;font-family:${font};font-size:21px;line-height:1.45;color:#484252">${e(input.detail.value)}</p></td></tr></table>`:''}
${button}<p style="${inset}margin:28px 0 0;font-size:15px;line-height:1.7;color:#797181">With care,<br><strong style="color:#5b5465">Techniq Skin &amp; Beauty</strong></p></td></tr>
<tr><td align="center" bgcolor="#f7f1ee" style="font-family:${font};padding:24px;background:#f7f1ee"><p style="margin:0 0 8px;font-family:${font};font-size:20px;color:#5b5465">We’re here to help.</p><p style="margin:0;font-size:14px;line-height:1.8;color:#625b63">Reply to this email or call <a href="tel:8602304411" style="color:#715b50;text-decoration:underline">860-230-4411</a>.</p></td></tr>
<tr><td align="center" style="font-family:${font};padding:24px 20px;font-size:12px;line-height:1.9;color:#797181"><p style="margin:0 0 8px">Techniq Skin &amp; Beauty LLC<br>49 Tolland Turnpike, Suite 202<br>Manchester, CT 06042</p><a href="https://techniqskinandbeauty.com/" style="color:#62566d;text-decoration:underline">Visit our website</a><span style="color:#c0b6c2"> &nbsp;·&nbsp; </span><a href="https://techniqskinandbeauty.com/privacy.html" style="color:#62566d;text-decoration:underline">Privacy</a>${input.marketing?'<p style="margin:14px 0 0"><a href="{{ unsubscribe }}" style="color:#62566d;text-decoration:underline">Unsubscribe from promotional emails</a></p>':''}</td></tr>
</table>${limit?'<!--[if mso]></td></tr></table><![endif]-->':''}</td></tr></table></body></html>`;
}
