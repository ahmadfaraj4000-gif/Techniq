import { campaignContent } from './campaign-media.ts';

const dir='04a84280-7754-44c1-afa8-5d38c3143bb7/';
const origin='https://example.test';
function assert(value:unknown){if(!value) throw Error('Assertion failed');}

Deno.test('renders placed images and keeps the PDF separate from the message',()=>{
 const media=[
  {kind:'image',path:dir+'skin.png',align:'right',after:1,width:320,alt:'Skin & care'},
  {kind:'pdf',path:dir+'guide.pdf'}
 ];
 const result=campaignContent('Start\nsecond line\n\nFinish',media,origin);
 assert(result.html.indexOf('Start<br>second line')<result.html.indexOf('<img'));
 assert(result.html.indexOf('<img')<result.html.indexOf('Finish'));
 assert(result.html.includes('align="right"') && result.html.includes('width="320"') && result.html.includes('Skin &amp; care'));
 assert(result.attachmentUrl===origin+'/storage/v1/object/public/email-media/'+dir+'guide.pdf');
 assert(!result.html.includes('guide.pdf'));
});

Deno.test('preserves plain drafts and rejects invalid media',()=>{
 const original=campaignContent('<body>',[],origin);
 assert(original.html.includes('&lt;body&gt;') && !original.attachmentUrl);
 const pdf={kind:'pdf',path:dir+'guide.pdf'};
 for(const media of [[pdf,pdf],[{...pdf,path:'https://other.test/a.pdf'}]]){
  let failed=false;try{campaignContent('Message',media,origin)}catch{failed=true}assert(failed);
 }
});

Deno.test('uses responsive image widths and rejects invalid percentages',()=>{
 const item={kind:'image',path:dir+'guide.jpg',align:'center',after:-1,alt:'Guide'};
 for(const widthPercent of [10,73,100]){
  const {html}=campaignContent('Body',[{...item,widthPercent}],origin);
  assert(html.includes('width="'+widthPercent+'%"') && html.includes('width:'+widthPercent+'%;max-width:100%;height:auto'));
 }
 for(const widthPercent of [0,120,55.5,'100']){
  let failed=false;try{campaignContent('Body',[{...item,widthPercent}],origin)}catch{failed=true}assert(failed);
 }
});

Deno.test('poster height is independent of width and optional',()=>{
 const poster={kind:'image',path:dir+'poster.png',align:'center',after:-1,alt:'Poster',widthPercent:100};
 const sized=campaignContent('Message',[{...poster,heightPx:713}],origin);
 assert(sized.widePoster && sized.html.includes('height="713"') && sized.html.includes('height:713px'));
 assert(campaignContent('Message',[poster],origin).html.includes('height:auto'));
 for(const heightPx of [-1,3001,42.5,'500']){
  let failed=false;try{campaignContent('Message',[{...poster,heightPx}],origin)}catch{failed=true}assert(failed);
 }
});
