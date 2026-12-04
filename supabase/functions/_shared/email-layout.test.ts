import {consultationConfirmation,consultationReceipt,newClientIntake} from './brevo.ts';
import {brandEmail} from './email-layout.ts';
const input={name:'Ahmad<test> Example',email:'ahmad.faraj4000@gmail.com',startsAt:'2026-11-14T22:08:39Z',meetingUrl:'https://meet.google.com/bbu-phjn-oze',senderEmail:'no-reply@techniqskinandbeauty.com',replyTo:'techniqskinandbeautyllc@gmail.com',intakeToken:'test-token'};
function assert(x:unknown){if(!x)throw Error('Assertion failed')}
Deno.test('all consultation emails share logo, palette and mobile layout',()=>{for(const m of [consultationConfirmation(input),consultationReceipt(input),newClientIntake(input)]){assert(m.htmlContent.includes('images/techniq-of.png'));assert(m.htmlContent.includes('max-width:600px'));assert(m.htmlContent.includes('#EBBBA8'));assert(m.htmlContent.includes('font-family:Arial,Helvetica,sans-serif'));assert(!m.htmlContent.includes('font-family:Georgia'));assert(m.htmlContent.includes('Hi Ahmad&lt;test&gt;,'));assert(!m.htmlContent.includes('Ahmad<test>'));assert(m.textContent.length>0);assert(m.replyTo?.email===input.replyTo)}});
Deno.test('action links preserve Meet and intake destinations',()=>{assert(consultationConfirmation(input).htmlContent.includes('href="https://meet.google.com/bbu-phjn-oze"'));assert(newClientIntake(input).htmlContent.includes('#intake_token=test-token'))});
Deno.test('promotions include unsubscribe, transactional templates do not',()=>{assert(brandEmail({eyebrow:'News',title:'Offer',preheader:'Preview',body:'<p>Offer</p>',marketing:true}).includes('{{ unsubscribe }}'));assert(!consultationReceipt(input).htmlContent.includes('{{ unsubscribe }}'))});

Deno.test('paid consultation emails greet the client and show the booked Eastern time',()=>{
 for (const build of [consultationConfirmation, consultationReceipt]) {
  const message=build({...input,name:'  Saida  Jones '});
  for(const body of [message.textContent,message.htmlContent]){
   assert(body.includes('Hi Saida,'));
   assert(body.includes('Saturday, November 14, 2026'));
   assert(body.includes('5:08 PM Eastern Time'));
  }
 }
});

Deno.test('campaign headings, body, button and footer share the selected font',()=>{
 const options={eyebrow:'Care',title:'Hello',preheader:'',body:'Sample',button:{url:'https://example.test',label:'Shop'},marketing:true};
 for(const [name,stack] of [['Arial','Arial,Helvetica,sans-serif'],['Playfair Display',"'Playfair Display',Georgia,serif"],['unknown','Arial,Helvetica,sans-serif']]){
  const html=brandEmail({...options,fontFamily:name});
  const families=[...html.matchAll(/font-family:([^;]+);/g)].map(match=>match[1]);
  assert(families.length>=8 && families.every(value=>value===stack));
 }
});

Deno.test('edge-to-edge posters can cap the card width while retaining fluid mobile sizing',()=>{
 const base={eyebrow:'Care',title:'Poster',preheader:'',body:'Hello',marketing:true,widePoster:true};
 for(const [size,width] of [['small',420],['medium',600],['large',780]] as const){
  const html=brandEmail({...base,posterSize:size});
  assert(html.includes('width="100%" cellspacing="0" cellpadding="0" border="0" style="table-layout:fixed;max-width:'+width+'px;'));
  assert(html.includes('padding:32px 0px 28px'));
 }
 assert(!brandEmail(base).includes('table-layout:fixed;max-width:'));
});
