import { emailEscape } from './email-layout.ts';

type Asset = {
 path: string; kind: 'pdf'|'image'; after?: number; align?: 'left'|'center'|'right'; width?: number; widthPercent?: number; heightPx?: number; alt?: string;
};

// The browser stores paths, never arbitrary remote URLs or authored HTML.
export function campaignContent(body: string, media: unknown, origin: string) {
 if (!Array.isArray(media)) throw Error('Invalid attachment list.');
 const paragraphs = body.replaceAll('\r\n','\n').split(/\n[ \t]*\n+/);
 const slots = Array.from({length:paragraphs.length+1},()=>[] as string[]);
 let widePoster=false;
 let attachmentUrl: string | undefined;
 for (const item of media as Asset[]) {
  if (!item || typeof item.path !== 'string' || !/^[0-9a-f-]{36}\/[A-Za-z0-9_-]+\.(pdf|png|jpg|gif)$/.test(item.path))
   throw Error('Invalid email file.');
  const url = origin+'/storage/v1/object/public/email-media/'+item.path;
  if (item.kind === 'pdf' && item.path.endsWith('.pdf') && !attachmentUrl) {
   attachmentUrl=url;
   continue;
  }
  const percent=item.widthPercent;
  const validWidth=percent === undefined ? [160,320,520].includes(item.width ?? 0)
    : Number.isInteger(percent) && percent >= 10 && percent <= 100;
  const height=item.heightPx;
  const validHeight=height === undefined || (Number.isInteger(height) && height >= 50 && height <= 3000);
  if (item.kind !== 'image' || item.path.endsWith('.pdf') || !['left','center','right'].includes(item.align ?? '') ||
      !validWidth || !validHeight || !Number.isSafeInteger(item.after) || item.after! < -1 || typeof item.alt !== 'string')
   throw Error('Invalid inline image.');
  if(percent !== undefined) widePoster=true;
  const index=item.after === -1 ? paragraphs.length : Math.min(item.after!,paragraphs.length);
  const width=percent === undefined ? String(item.width) : percent+'%';
  const cssWidth=percent === undefined ? width+'px' : width;
  slots[index].push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="${item.align}" style="padding:10px 0"><img src="${emailEscape(url)}" alt="${emailEscape(item.alt)}" width="${width}"${height===undefined?'':' height="'+height+'"'} style="display:block;width:${cssWidth};max-width:100%;height:${height===undefined?'auto':height+'px'};border:0"></td></tr></table>`);
 }
 const html=slots.map((images,i)=>images.join('')+(i < paragraphs.length ? `<p style="margin:0 0 16px;${widePoster?'padding:0 26px;':''}">${emailEscape(paragraphs[i]).replaceAll('\n','<br>')}</p>` : '')).join('');
 return {html,attachmentUrl,widePoster};
}
