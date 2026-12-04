/* The public anon key identifies the project; database RLS enforces access. */
const db = supabase.createClient('https://wxfizlkphvgsmikhsosx.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4Zml6bGtwaHZnc21pa2hzb3N4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcxNTY0NjcsImV4cCI6MjA5MjczMjQ2N30.wKmhPWAr3Uu4ddL-rtpDkA374m2riOk_Gntzp77gbN0');
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = s => { try { const u=new URL(s); return ['https:','http:'].includes(u.protocol) ? u.href : ''; } catch { return ''; } };
const localDateTime = s => { if(!s) return ''; const d=new Date(s); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16); };
const fmt = s => s ? new Date(s).toLocaleString() : '—';
let customers=[], visits=[], consults=[], availability=[], orders=[], events=[], notificationJobs=[], productPayments=[], promotions=[], progressNotes=[], settings=null, intakes=[], salesItems=[], calendarMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1), availabilityWeek=startOfWeek(new Date()), tab=location.hash==='#intakes'?'intakes':'dashboard', selected=null, editingConsultation=null, formsUnavailable=false;
const status = (s, bad=false) => { $('#status').textContent=s; $('#status').className=bad?'danger':/^(Loading|Saving|Publishing)/.test(s)?'tq-loading':'';$('#status').setAttribute('role',bad?'alert':'status'); };
async function query(table, order='created_at',columns='*') { const {data,error}=await db.from(table).select(columns).order(order,{ascending:false}); if(error) throw new Error(`${table}: ${error.message}`); return data || []; }
const pageSize=25,pages={},hasMore={},searchTerms={};let loadVersion=0;
async function rows(q){const r=await q;if(r.error)throw r.error;return r.data||[]}
async function paged(table,columns,order){let q=db.from(table).select(columns).order(order,{ascending:false}).order('id');const term=searchTerms[tab];if(term){const value=term.replace(/[,().%_]/g,'');q=q.or(`${tab==='intakes'?'full_name':'name'}.ilike.%${value}%,email.ilike.%${value}%,phone.ilike.%${value}%`)}const offset=(pages[tab]||0)*pageSize;const data=await rows(q.range(offset,offset+pageSize));hasMore[tab]=data.length>pageSize;return data.slice(0,pageSize)}
async function refresh(){const version=++loadVersion,target=tab;status('Loading…');$('#content').setAttribute('aria-busy','true');try{
 if(target==='customers')customers=await paged('portal_customers','id,name,email,phone','created_at');
 else if(target==='intakes'){intakes=await paged('client_intake_forms','id,full_name,email,phone,created_at,reviewed_at,customer_id','created_at');formsUnavailable=false;}
 else if(target==='consultations'||target==='calendar'){let q=db.from('portal_consultations').select('id,customer_id,starts_at,status,portal_customers(name)').order('starts_at',{ascending:false}).order('id');if(target==='calendar'){const start=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),1-new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),1).getDay());const end=new Date(start);end.setDate(end.getDate()+42);q=q.gte('starts_at',start.toISOString()).lt('starts_at',end.toISOString())}else{const offset=(pages[target]||0)*pageSize;q=q.range(offset,offset+pageSize)}consults=await rows(q);hasMore[target]=target==='consultations'&&consults.length>pageSize;if(target==='consultations')consults=consults.slice(0,pageSize);orders=[];}
 else if(target==='availability'){weeklySchedule=(await rows(db.from('portal_weekly_schedule').select('enabled,slots').eq('id',true)))[0]||{enabled:false,slots:[]};const end=new Date(availabilityWeek);end.setDate(end.getDate()+7);availability=await rows(db.from('portal_availability').select('id,starts_at,ends_at,enabled,consultation_orders(availability_id,status)').lt('starts_at',end.toISOString()).gt('ends_at',availabilityWeek.toISOString()));orders=availability.flatMap(a=>a.consultation_orders||[]);}
 else if(target==='settings'){settings=(await rows(db.from('portal_settings').select('id,consultation_price,followup_days').eq('id',true)))[0];}
 else if(target==='promotions'){[customers,promotions]=await Promise.all([query('portal_customers','name','id,name,email,marketing_consent'),query('portal_promotions')]);}
 else if(target==='products'){const r=await db.rpc('portal_sales_summary');if(r.error)throw r.error;salesSummary=r.data;productPayments=salesSummary.recent;}
 else {const result=await db.rpc('portal_dashboard_summary');if(result.error)throw result.error;dashboardSummary=result.data;consults=dashboardSummary.upcoming;customers=[];intakes=[];orders=[];events=[];notificationJobs=dashboardSummary.notifications;}
 if(version!==loadVersion||target!==tab)return;status('');render();addPagination();
 }catch(e){if(version===loadVersion)status('Could not load this page. Please select the tab to retry. '+e.message,true)}finally{if(version===loadVersion)$('#content').removeAttribute('aria-busy')}}
let salesSummary={};let dashboardSummary={customers:0,consultations:0,intakes:0,bookings:0,issues:0,notification_count:0,upcoming:[],notifications:[]};
function addPagination(){if(!['customers','intakes','consultations'].includes(tab))return;const nav=document.createElement('div');nav.className='row pagination';nav.innerHTML=`<button class="secondary" id="page-prev" ${(pages[tab]||0)===0?'disabled':''}>Previous</button><span>Page ${(pages[tab]||0)+1}</span><button class="secondary" id="page-next" ${hasMore[tab]?'':'disabled'}>Next</button>`;$('#content').append(nav);$('#page-prev').onclick=()=>{pages[tab]--;refresh()};$('#page-next').onclick=()=>{pages[tab]=(pages[tab]||0)+1;refresh()};const input=$(tab==='customers'?'#search':'#intake-search');if(input){input.value=searchTerms[tab]||'';input.oninput=e=>{const value=e.target.value,target=tab;clearTimeout(input.searchTimer);input.searchTimer=setTimeout(()=>{if(tab!==target)return;searchTerms[target]=value;pages[target]=0;refresh()},300)}}}
async function save(table,data,id){const form=$('#portal-dialog form');const done=TechniqUI.busy(form);try{const q=id?db.from(table).update(data).eq('id',id):db.from(table).insert(data);const {error}=await q;if(error)throw error;await refresh();status('Saved successfully.');return true}catch(e){modalStatus('Could not save. Your entries are still here. '+e.message);return false}finally{done()}}

function field(name,label,value='',type='text',required=false){return `<label>${esc(label)}<input name="${name}" type="${type}" value="${esc(value)}" ${name==='consultation_price'?'min="0" step="0.01"':name==='followup_days'?'min="1" max="730" step="1"':''} ${required?'required':''}></label>`}
function area(name,label,value=''){return `<label>${esc(label)}<textarea name="${name}">${esc(value)}</textarea></label>`}
function customerName(id){return customers.find(c=>c.id===id)?.name || consults.find(c=>c.customer_id===id)?.portal_customers?.name || 'Unassigned';}
function closeDialog(){document.querySelector('#portal-dialog')?.remove()}
function modalStatus(message){const el=$('#dialog-status');if(el)el.textContent=message;else status(message,true)}
function showDialog(title,body){closeDialog();const d=document.createElement('dialog');d.id='portal-dialog';d.innerHTML=`<div class="dialog-header"><h2>${esc(title)}</h2><button type="button" class="dialog-close secondary" aria-label="Close">×</button></div><p id="dialog-status" role="alert"></p>${body}`;document.body.append(d);d.querySelector('.dialog-close').onclick=closeDialog;d.addEventListener('click',e=>{if(e.target===d)closeDialog()});d.addEventListener('close',()=>d.remove());d.showModal()}
const shopUrl = 'https://techniqskinandbeauty.com/products.html';
const homeUrl = 'https://techniqskinandbeauty.com/';
const promotionTemplates = {
  'Seasonal': ['A little seasonal self-care', 'Explore skincare', shopUrl],
  'Product spotlight': ['A closer look at your skincare routine', 'Shop products', shopUrl],
  'Holiday sale': ['Holiday offers from Techniq Skin & Beauty', 'Shop holiday offers', shopUrl],
  'New arrival': ['Something new for your routine', 'Explore new arrivals', shopUrl],
  'Client appreciation': ['Thank you for being part of Techniq', 'Visit Techniq', homeUrl],
  'Custom email': ['A note from Shaniqua at Techniq Skin & Beauty', 'Visit our website', homeUrl]
};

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

let promotionView = 'campaign', settingsView='general';

function openPromo(draft, initialTemplate = 'Seasonal') {
  const template = draft?.template ?? initialTemplate;
  const names = [...new Set([...Object.keys(promotionTemplates), template])];
  const [subject, label, link] = promotionTemplates[template] || promotionTemplates['Custom email'];
  showDialog(draft ? 'Edit promotional email' : 'Create promotional email', `
    <div class="promo-composer">
      <form id="promo-form">
        <label>Email template<select name="template">${names.map(name => `<option ${name === template ? 'selected' : ''}>${esc(name)}</option>`).join('')}</select></label>
        <label>Email font<select name="font_family">${Object.keys(emailFonts).map(name=>`<option value="${esc(name)}" ${name===(draft?.font_family || 'Arial')?'selected':''}>${esc(name)}${name==='Arial'?' · Default':''}</option>`).join('')}</select></label>
        <label>Message body<textarea name="body" required placeholder="Write your message here…">${esc(draft?.body)}</textarea></label>
        <input type="hidden" name="poster_size" value="${esc(draft ? draft.poster_size || 'fluid' : 'medium')}">
        <fieldset class="media-tools"><legend>Images and attachments</legend>
          <label>Insert a picture<input type="file" accept="image/jpeg,image/png,image/gif" multiple data-file-kind="image"></label>
          <label>Attach a PDF<input type="file" accept="application/pdf" data-file-kind="pdf"></label>
          <small>One PDF per email. Leave a blank line between paragraphs to place a picture between them.</small>
          <div class="media-list"></div>
        </fieldset>
        <details class="promo-settings"><summary>Subject and button settings</summary>
          ${field('heading', 'Email subject and heading', draft?.heading ?? subject, 'text', true)}
          ${field('button_text', 'Button text', draft?.button_text ?? label)}
          ${field('button_url', 'Button link', draft?.button_url ?? link, 'url')}
        </details>
        <button>Save draft</button>
      </form>
      <section class="promo-preview"><h3>Live email preview</h3>
        <p>Subject · <strong id="promo-subject"></strong></p>
        <iframe title="Branded email preview" sandbox="allow-same-origin" src="promotion-preview.html?v=5"></iframe>
      </section>
    </div>`);
  $('#portal-dialog').classList.add('promo-dialog');
  const form = $('#promo-form');
  const fields = form.elements;
  const frame = $('.promo-preview iframe');
  const media = emailMediaEditor(form,draft?.media,preview);
  function preview() {
    $('#promo-subject').textContent = fields.heading.value;
    const font=emailFonts[fields.font_family.value] || emailFonts.Arial;
    fields.body.style.fontFamily=font;
    const doc = frame.contentDocument;
    if (!doc?.getElementById('heading')) return;
    doc.body.style.fontFamily=font;
    doc.getElementById('heading').textContent = fields.heading.value;
    media.render(doc);
    doc.getElementById('cta').textContent = fields.button_text.value;
    doc.getElementById('action').hidden = !(fields.button_text.value && fields.button_url.value);
  }
  let previewObserver;
  function fitPreview() {
    previewObserver?.disconnect();
    const body = frame.contentDocument?.body;
    if (!body?.querySelector('#heading')) return;
    preview();
    const fit = () => {
      // Include the iframe border when fitting the email to its natural height.
      frame.style.height = Math.ceil(body.getBoundingClientRect().height + frame.offsetHeight - frame.clientHeight) + 'px';
    };
    fit();
    previewObserver = new ResizeObserver(fit);
    previewObserver.observe(body);
    frame.contentWindow.addEventListener('pagehide', () => previewObserver.disconnect(), {once:true});
  }
  frame.onload = fitPreview;
  fitPreview();
  fields.template.onchange = () => {
    const defaults = promotionTemplates[fields.template.value];
    if (defaults) [fields.heading.value, fields.button_text.value, fields.button_url.value] = defaults;
    preview();
  };
  form.oninput = preview;
  form.addEventListener('invalid', event => {
    if (event.target.closest('details')) event.target.closest('details').open = true;
  }, true);
  preview();
  form.onsubmit = async event => {
    event.preventDefault();
    if (!fields.body.value.trim()) return modalStatus('Enter a message.');
    if (fields.button_url.value && !fields.button_url.value.startsWith('https://')) {
      form.querySelector('details').open = true;
      return modalStatus('Use an https link for the email button.');
    }
    if(form.inert) return;
    const payload = Object.fromEntries(new FormData(form));
    form.inert = true;
    const done = TechniqUI.busy(form,'Saving draft…');
    try {
      payload.media = await media.upload();
      if (await save('portal_promotions', payload, draft?.id) && form.isConnected) closeDialog();
    } catch(error) { modalStatus(error.message); }
    finally { done(); form.inert=false; }
  };
}

async function customerDialog(c){if(c){status('Loading client details…');try{const result=await db.rpc("portal_customer_details",{p_id:c.id});if(result.error)throw result.error;c=result.data.customer;c._details=result.data;status('');}catch(e){status(e.message,true);return}}const detail=c?._details;const intakesForCustomer=detail?.intakes||intakes,consultationsForCustomer=detail?.consultations||consults,visitsForCustomer=detail?.visits||visits,progressForCustomer=detail?.progress||progressNotes;const forms=c?intakesForCustomer.filter(i=>i.customer_id===c.id||(!i.customer_id&&i.email&&i.email.trim().toLowerCase()===(c.email||'').trim().toLowerCase())):[];showDialog(c?'Client details':'Add client',`<form id="customer-form">${field('name','Name',c?.name||'','text',true)}${field('email','Email',c?.email||'','email',true)}${field('phone','Phone',c?.phone||'')}<label class="check"><input type="checkbox" name="marketing_consent" ${c?.marketing_consent?'checked':''}> Client has opted in to promotional email</label><button>${c?'Save changes':'Add client'}</button></form>${c?`<hr><h3>Intake forms</h3>${formsUnavailable?'<p>Intake forms are unavailable.</p>':forms.map(f=>`<div class="intake-link-row"><span>Submitted ${esc(fmt(f.created_at))} · ${f.reviewed_at?'Reviewed':'Awaiting review'}</span><button type="button" class="secondary" data-customer-intake="${esc(f.id)}">View intake</button></div>`).join('')||'<p>No matching intake forms yet.</p>'}<h3>Consultations</h3>${consultationsForCustomer.filter(x=>x.customer_id===c.id).map(x=>`<div class="intake-link-row"><span>${esc(fmt(x.starts_at))} · ${esc(x.status)}</span><button type="button" class="secondary" data-client-consultation="${esc(x.id)}">View consultation</button></div>`).join('')||'<p>No consultations recorded.</p>'}<hr><h3>Visit history</h3>${visitsForCustomer.filter(v=>v.customer_id===c.id).map(v=>`<p><strong>${esc(v.visit_date)}</strong><br>${esc(v.notes)}</p>`).join('')||'<p>No visits recorded.</p>'}`:''}`);$('#customer-form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);if(await save('portal_customers',{name:f.get('name').trim(),email:f.get('email').trim().toLowerCase(),phone:f.get('phone').trim(),marketing_consent:f.has('marketing_consent'),updated_at:new Date().toISOString()},c?.id))closeDialog()};if(c)document.querySelectorAll('[data-customer-intake]').forEach(b=>b.onclick=()=>intakeDetails(intakesForCustomer.find(f=>f.id===b.dataset.customerIntake)));if(c)document.querySelectorAll('[data-client-consultation]').forEach(b=>b.onclick=()=>consultDetails(consultationsForCustomer.find(x=>x.id===b.dataset.clientConsultation)))}
async function consultDialog(c){customers=await rows(db.from("portal_customers").select("id,name").order("name"));showDialog(c?'Edit consultation':'Add consultation',`<p class="muted">Add an appointment directly. Online bookings are confirmed when Square verifies payment.</p><form id="consult-form"><label>Client<select name="customer_id" required><option value="">Choose a client</option>${customers.map(x=>`<option value="${esc(x.id)}" ${c?.customer_id===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>${field('starts_at','Date and time',localDateTime(c?.starts_at),'datetime-local',true)}${field('meeting_url','Google Meet link',c?.meeting_url||'','url')}${area('focus','Areas of focus',c?.focus||'')}${area('current_products','Products in use',c?.current_products||'')}${area('notes','Consultation notes',c?.notes||'')}<button>${c?'Save changes':'Add consultation'}</button></form>`);$('#consult-form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),link=f.get('meeting_url').trim();if(link&&!safeUrl(link))return modalStatus('Enter an http or https meeting link.');if(await save('portal_consultations',{customer_id:f.get('customer_id'),starts_at:new Date(f.get('starts_at')).toISOString(),meeting_url:link,focus:f.get('focus'),current_products:f.get('current_products'),notes:f.get('notes')},c?.id))closeDialog()}}
async function consultDetails(c){if(!c)return;status('Loading consultation…');try{const result=await db.rpc("portal_consultation_details",{p_id:c.id});if(result.error)throw result.error;c=result.data.consultation;progressNotes=result.data.progress;status('');}catch(e){status(e.message,true);return}showDialog('Consultation details',`<div class="detail-list"><p><strong>Client</strong><br>${esc(customerName(c.customer_id))}</p><p><strong>Date and time</strong><br>${esc(fmt(c.starts_at))}</p><p><strong>Google Meet</strong><br>${safeUrl(c.meeting_url)?`<a href="${esc(safeUrl(c.meeting_url))}" target="_blank" rel="noopener noreferrer">Open meeting link</a>`:esc(c.calendar_sync_error||'Google Meet link is being generated. Reopen these details shortly.')}</p><p><strong>Areas of focus</strong><br><span class="preserve">${esc(c.focus||'Not recorded.')}</span></p><p><strong>Products in use</strong><br><span class="preserve">${esc(c.current_products||'Not recorded.')}</span></p><p><strong>Consultation notes</strong><br><span class="preserve">${esc(c.notes||'No notes added.')}</span></p><label>Status<select id="consult-status">${['scheduled','completed','cancelled'].map(s=>`<option ${s===c.status?'selected':''}>${s}</option>`).join('')}</select></label></div><hr><h3>Client progress</h3>${progressNotes.filter(n=>n.consultation_id===c.id).map(n=>`<div class="progress-entry"><strong>${esc(fmt(n.created_at))}</strong><p class="preserve">${esc(n.notes)}</p></div>`).join('')||'<p>No progress notes yet.</p>'}${c.customer_id?`<form id="progress-form">${area('notes','Add progress note')}<button type="submit">Save progress note</button></form>`:'<p>Assign a client before adding a progress note.</p>'}<div class="dialog-actions"><button id="edit-consult">Edit consultation</button></div>`);if(c.customer_id)$('#progress-form').onsubmit=async e=>{e.preventDefault();const notes=new FormData(e.target).get('notes').trim();if(!notes)return modalStatus('Enter a progress note.');if(await save('consultation_progress',{consultation_id:c.id,customer_id:c.customer_id,notes})){await consultDetails(c)}};$('#edit-consult').onclick=()=>consultDialog(c);$('#consult-status').onchange=async e=>{if(await save('portal_consultations',{status:e.target.value},c.id))closeDialog()}}
function downloadFile(name,content,type){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function exportIntakes(rows){const keys=['created_at','reviewed_at','full_name','dob','phone','email','emergency_contact','appointment_date','health_history','medications','allergy_details','used_last_6_months','main_concerns','skin_type','reactions_experienced','current_routine','lifestyle','client_printed_name','signature_date','consent_confirmed','agreement_version','no_show_policy','agreement_text','admin_notes'];const cell=v=>{let x=typeof v==='object'&&v!==null?JSON.stringify(v):String(v??'');if(/^[=+@\-\t\r]/.test(x))x="'"+x;return '"'+x.replaceAll('"','""')+'"'};downloadFile('techniq-intake-forms.csv',[keys.join(','),...rows.map(f=>keys.map(k=>cell(f[k]??f.signed_agreement_snapshot?.[k]??f.full_payload?.[k])).join(','))].join('\n'),'text/csv')}
function startOfWeek(value){const d=new Date(value);d.setHours(0,0,0,0);d.setDate(d.getDate()-d.getDay());return d}
function sameDay(a,b){a=new Date(a);b=new Date(b);return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate()}
async function intakeDetails(f){if(!f)return;status('Loading intake form…');try{f=(await rows(db.from("client_intake_forms").select("*").eq("id",f.id).single()));status('');}catch(e){status(e.message,true);return}const sections=[['Contact',['full_name','dob','phone','email','emergency_contact','appointment_date']],['Health history',['health_history','medications','allergy_details','used_last_6_months']],['Skin profile',['main_concerns','skin_type','reactions_experienced']],['Current routine',['current_routine']],['Lifestyle',['lifestyle']],['Consent and signature',['client_printed_name','signature_date','consent_confirmed','agreement_version','no_show_policy','minimum_scheduling_notice_hours','agreement_text']]];const agreement=f.signed_agreement_snapshot||f.full_payload||{};for(const k of ['agreement_version','agreement_text','no_show_policy','minimum_scheduling_notice_hours'])if(!f[k]&&agreement[k])f={...f,[k]:agreement[k]};const pretty=x=>String(x).replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());const val=v=>{if(v==null||v==='')return '—';if(Array.isArray(v))return esc(v.join(', ')||'—');if(typeof v==='object')return Object.entries(v).map(([k,x])=>`<div><strong>${esc(pretty(k))}:</strong> ${val(x)}</div>`).join('');return esc(String(v))};showDialog(f.full_name||'Intake details',`<p class="muted">Submitted ${esc(fmt(f.created_at))} · ${f.reviewed_at?'Reviewed':'Awaiting review'}</p>${sections.map(([title,keys])=>`<section class="intake-section"><h3>${esc(title)}</h3><div class="intake-fields">${keys.map(k=>`<div><strong>${esc(pretty(k))}</strong><div class="preserve">${val(f[k])}</div></div>`).join('')}</div></section>`).join('')}${typeof f.signature_image==='string'&&/^data:image\/(png|jpeg);base64,[a-z0-9+/=]+$/i.test(f.signature_image)?`<img class="intake-signature" src="${esc(f.signature_image)}" alt="Client signature">`:''}<label>Admin notes<textarea id="intake-notes">${esc(f.admin_notes||'')}</textarea></label><div class="dialog-actions row"><button type="button" id="print-intake" class="secondary">Print</button><button type="button" id="download-intake" class="secondary">Download JSON</button><button type="button" id="save-intake-notes">Save notes</button><button type="button" class="secondary" id="review-intake">${f.reviewed_at?'Reviewed':'Mark reviewed'}</button></div>`);$('#print-intake').onclick=()=>window.print();$('#download-intake').onclick=()=>downloadFile('techniq-intake.json',JSON.stringify(f,null,2),'application/json');$('#save-intake-notes').onclick=async()=>{const {error}=await db.from('client_intake_forms').update({admin_notes:$('#intake-notes').value}).eq('id',f.id);if(error)return modalStatus(error.message);closeDialog();await refresh();status('Notes saved.')};$('#review-intake').onclick=async()=>{const {error}=await db.from('client_intake_forms').update({reviewed_at:new Date().toISOString()}).eq('id',f.id);if(error)return modalStatus(error.message);closeDialog();await refresh();status('Intake marked reviewed.')}}
function renderCalendar(content){const y=calendarMonth.getFullYear(),m=calendarMonth.getMonth(),first=new Date(y,m,1),start=new Date(y,m,1-first.getDay());let days='';for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const day=consults.filter(c=>sameDay(c.starts_at,d)).sort((a,b)=>new Date(a.starts_at)-new Date(b.starts_at));days+=`<div class="month-day ${d.getMonth()!==m?'outside':''}"><span class="day-number">${d.getDate()}</span>${day.slice(0,5).map(c=>`<button type="button" class="calendar-event" data-calendar-consult="${esc(c.id)}">${esc(new Date(c.starts_at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}))} ${esc(customerName(c.customer_id))}</button>`).join('')}${day.length>5?`<button class="more-events" data-day="${esc(d.toISOString())}">+${day.length-5} more</button>`:''}</div>`}content.innerHTML=`<div class="calendar-toolbar"><h2>${esc(first.toLocaleDateString([],{month:'long',year:'numeric'}))}</h2><div class="row"><button class="secondary" id="cal-prev" aria-label="Previous month">‹</button><button class="secondary" id="cal-today">Today</button><button class="secondary" id="cal-next" aria-label="Next month">›</button></div></div><div class="calendar-scroll"><div class="month-grid"><div class="calendar-weekdays">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>`<span>${x}</span>`).join('')}</div><div class="month-days">${days}</div></div></div>`;const agenda=document.createElement('div');agenda.className='mobile-calendar-agenda';const entries=consults.filter(c=>new Date(c.starts_at).getMonth()===m&&new Date(c.starts_at).getFullYear()===y).sort((a,b)=>new Date(a.starts_at)-new Date(b.starts_at));agenda.innerHTML=entries.length?entries.map(c=>`<button type="button" class="mobile-appointment" data-mobile-consult="${esc(c.id)}"><span class="appointment-date">${esc(new Date(c.starts_at).toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'}))}</span><strong>${esc(customerName(c.customer_id))}</strong><span>${esc(new Date(c.starts_at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}))} · ${esc(c.status)}</span><small>View details</small></button>`).join(''):'<div class="card"><p>No consultations this month.</p></div>';content.append(agenda);agenda.querySelectorAll('[data-mobile-consult]').forEach(b=>b.onclick=()=>consultDetails(consults.find(c=>c.id===b.dataset.mobileConsult)));$('#cal-prev').onclick=()=>{calendarMonth=new Date(y,m-1,1);refresh()};$('#cal-next').onclick=()=>{calendarMonth=new Date(y,m+1,1);refresh()};$('#cal-today').onclick=()=>{calendarMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);refresh()};document.querySelectorAll('[data-calendar-consult]').forEach(b=>b.onclick=()=>consultDetails(consults.find(c=>c.id===b.dataset.calendarConsult)));document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{const list=consults.filter(c=>sameDay(c.starts_at,b.dataset.day));showDialog('Consultations',list.map(c=>`<p><strong>${esc(customerName(c.customer_id))}</strong> · ${esc(fmt(c.starts_at))}</p>`).join(''))})}
let weeklySchedule={enabled:false,slots:[]};let availabilityDraft=JSON.parse(localStorage.getItem('techniq-availability-draft')||'{}');let availabilityAutosaveTimer;
function autosaveAvailability(){clearTimeout(availabilityAutosaveTimer);try{localStorage.setItem('techniq-availability-draft',JSON.stringify(availabilityDraft));const el=$('#availability-status');if(el)el.textContent='Autosaved on this device · Not yet published';return true}catch{const el=$('#availability-status');if(el)el.textContent='Autosave failed. Keep this page open and publish your changes.';return false}}
window.addEventListener('pagehide',()=>{if(availabilityAutosaveTimer)autosaveAvailability()});
function renderAvailability(content){const start=new Date(availabilityWeek),end=new Date(start);end.setDate(end.getDate()+6);const dates=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return d});let rows='';for(let slot=16;slot<36;slot++){const hour=Math.floor(slot/2),minute=(slot%2)*30;rows+=`<div class="week-label">${esc(new Date(2026,0,1,hour,minute).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}))}</div>`+dates.map(day=>{const t=new Date(day);t.setHours(hour,minute,0,0);const next=new Date(t.getTime()+1800000);const overlaps=availability.filter(a=>new Date(a.starts_at)<next&&new Date(a.ends_at)>t);const exact=overlaps.find(a=>+new Date(a.starts_at)===+t&&+new Date(a.ends_at)===+next);const reserved=overlaps.some(a=>orders.some(o=>o.availability_id===a.id&&['paid','awaiting_payment','creating_checkout','needs_attention'].includes(o.status)));const past=t<=new Date();const enabled=availabilityDraft[t.toISOString()]??exact?.enabled??false;const label=reserved?'Booked':overlaps.length&&!exact?'Other window':enabled?'Available':'Blocked';return `<button class="week-slot ${enabled?'available':'blocked'} ${reserved?'reserved':''}" data-slot-start="${esc(t.toISOString())}" ${exact?`data-slot-id="${esc(exact.id)}" data-slot-enabled="${exact.enabled}"`:''} ${reserved||past||(overlaps.length&&!exact)?'disabled':''} title="${esc(fmt(t))}: ${label}">${label}</button>`}).join('')};content.innerHTML=`<div class="calendar-toolbar"><div><p class="muted">${esc(start.toLocaleDateString())} – ${esc(end.toLocaleDateString())} · ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</p></div><div class="row"><button class="secondary" id="week-prev" aria-label="Previous week">‹</button><button class="secondary" id="week-today">This week</button><button class="secondary" id="week-next" aria-label="Next week">›</button></div></div><p class="muted">Drag across times to paint them available or blocked. Green is available; red is blocked. Edits autosave on this device after two seconds of inactivity. Publish makes them bookable. Booked times are protected.</p><div class="row"><button id="publish-availability">Publish availability</button><span id="availability-status" role="status" aria-live="polite">${Object.keys(availabilityDraft).length?'Autosaved draft restored · Not yet published':'All changes published'}</span></div><div class="recurring-panel"><div><strong>${weeklySchedule.enabled?'Weekly schedule is repeating':'Repeat this schedule every week'}</strong><p>Use the displayed week as your regular hours. The schedule stays active until changed, with booking available 90 days ahead. Published individual-week changes remain exceptions.</p></div><div class="row"><button id="repeat-week" class="secondary">${weeklySchedule.enabled?'Update repeating schedule':'Make this my weekly schedule'}</button>${weeklySchedule.enabled?'<button id="stop-repeat" class="secondary">Turn off repeating schedule</button>':''}</div></div><p class="muted">8:00 a.m.–6:00 p.m.</p><div class="calendar-scroll"><div class="week-grid"><div></div>${dates.map(d=>`<div class="week-heading">${esc(d.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'}))}</div>`).join('')}${rows}</div></div>`;const dayControl=document.createElement('label');dayControl.className='mobile-availability-day';dayControl.innerHTML='Day to edit<select aria-label="Day to edit">'+dates.map((d,i)=>`<option value="${i}">${esc(d.toLocaleDateString([],{weekday:'long',month:'short',day:'numeric'}))}</option>`).join('')+'</select>';content.querySelector('.calendar-scroll').before(dayControl);const daySelect=dayControl.querySelector('select');daySelect.value=String(Math.max(0,dates.findIndex(d=>sameDay(d,new Date()))));const filterDay=()=>{const selected=Number(daySelect.value);content.querySelectorAll('.week-grid>div,.week-grid>button').forEach((el,i)=>el.classList.toggle('mobile-day-hidden',i%8!==0&&i%8!==selected+1))};daySelect.onchange=filterDay;filterDay();const setRepeating=async enabled=>{const slots=[...document.querySelectorAll('[data-slot-start]')].filter(b=>b.classList.contains('available')||b.classList.contains('reserved')).map(b=>{const d=new Date(b.dataset.slotStart);return {day:d.getDay(),minute:d.getHours()*60+d.getMinutes()}});if(!await TechniqUI.confirm(enabled?'Use this week as your repeating schedule? Existing bookings and published week-specific exceptions will be preserved.':'Turn off repeating availability? Existing bookings and week-specific times will remain.'))return;if(enabled){const weekEnd=new Date(availabilityWeek);weekEnd.setDate(weekEnd.getDate()+7);const edits=Object.entries(availabilityDraft).filter(([start])=>new Date(start)>=availabilityWeek&&new Date(start)<weekEnd);if(edits.length){const published=await db.rpc('publish_availability',{p_slots:edits.map(([starts_at,enabled])=>({starts_at,enabled}))});if(published.error)return status(published.error.message,true);edits.forEach(([start])=>delete availabilityDraft[start]);localStorage.setItem('techniq-availability-draft',JSON.stringify(availabilityDraft));}}const r=await db.rpc('set_weekly_schedule',{p_slots:enabled?slots:weeklySchedule.slots,p_enabled:enabled});if(r.error)return status(r.error.message,true);await refresh();status(enabled?'Repeating weekly schedule updated.':'Repeating schedule turned off.');};const runRepeating=async(button,enabled)=>{const done=TechniqUI.busy(button,'Updating…');try{await setRepeating(enabled)}catch(e){status('Could not update availability. Your draft is still saved. '+e.message,true)}finally{done()}};$('#repeat-week').onclick=e=>runRepeating(e.currentTarget,true);if($('#stop-repeat'))$('#stop-repeat').onclick=e=>runRepeating(e.currentTarget,false);$('#week-prev').onclick=()=>{availabilityWeek.setDate(availabilityWeek.getDate()-7);refresh()};$('#week-next').onclick=()=>{availabilityWeek.setDate(availabilityWeek.getDate()+7);refresh()};$('#week-today').onclick=()=>{availabilityWeek=startOfWeek(new Date());refresh()};let painting=false,paintValue=true;const paint=b=>{if(!b||b.disabled)return;availabilityDraft[b.dataset.slotStart]=paintValue;b.classList.toggle('available',paintValue);b.classList.toggle('blocked',!paintValue);b.textContent=paintValue?'Available':'Blocked';$('#availability-status').textContent='Unsaved changes…';clearTimeout(availabilityAutosaveTimer);availabilityAutosaveTimer=setTimeout(()=>{autosaveAvailability();availabilityAutosaveTimer=null},2000);};document.querySelectorAll('[data-slot-start]').forEach(b=>{b.onpointerdown=e=>{if(b.disabled)return;e.preventDefault();painting=true;paintValue=!b.classList.contains('available');paint(b)};b.onpointerenter=()=>{if(painting)paint(b)};b.onclick=e=>{if(e.detail===0){paintValue=!b.classList.contains('available');paint(b)}}});document.onpointermove=e=>{if(painting){const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot-start]');paint(b)}};document.onpointerup=()=>painting=false;document.onpointercancel=()=>painting=false;$('#publish-availability').onclick=async()=>{const button=$('#publish-availability');const stopBusy=TechniqUI.busy(button,'Publishing…');try{const result=await db.rpc('publish_availability',{p_slots:Object.entries(availabilityDraft).map(([starts_at,enabled])=>({starts_at,enabled}))});if(result.error)throw result.error;clearTimeout(availabilityAutosaveTimer);availabilityAutosaveTimer=null;availabilityDraft={};localStorage.removeItem('techniq-availability-draft');await refresh();render();$('#availability-status').textContent='Availability published';}catch(e){$('#availability-status').textContent='Could not publish all changes. Your remaining draft is kept. '+e.message;button.disabled=false;}finally{stopBusy()}}}

function render(){
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
 const content=$('#content');
 const headings={intakes:['Intake forms','Review submissions and keep client notes in one place.'],calendar:['Calendar','See consultations across the month.'],availability:['Availability','Choose which consultation times clients can book.'],dashboard:['Dashboard','Your business at a glance.'],customers:['Clients','Manage client profiles, notes, and consultation history.'],consultations:['Consultations','Manage appointments, availability, and online booking activity.'],products:['Products & sales','Review recorded online sales and open your storefront.'],promotions:['Emails','Create and preview messages for your clients.'],settings:['Settings','Manage business preferences and connections.']};
 $('#page-title').textContent=headings[tab][0]; $('#page-description').textContent=headings[tab][1]; content.setAttribute('aria-label',headings[tab][0]);
 document.querySelectorAll('nav button[data-tab]').forEach(b=>{if(b.dataset.tab===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(tab==='dashboard'){
  const upcoming=consults.filter(c=>c.status==='scheduled' && new Date(c.starts_at)>=new Date()).sort((a,b)=>new Date(a.starts_at)-new Date(b.starts_at));
  content.innerHTML=`<div class="grid dashboard-metrics"><div class="card"><p>Clients</p><div class="number">${dashboardSummary.customers}</div><button class="secondary" data-go="customers">View clients</button></div><div class="card"><p>Upcoming consultations</p><div class="number">${dashboardSummary.consultations}</div><button class="secondary" data-go="consultations">View consultations</button></div><div class="card"><p>Intakes awaiting review</p><div class="number">${dashboardSummary.intakes}</div><button class="secondary" data-go="intakes">Review intake forms</button></div></div><div class="card" style="margin-top:16px"><h2>Coming up</h2>${upcoming.length?upcoming.slice(0,5).map(c=>`<p><strong>${esc(customerName(c.customer_id))}</strong> · ${esc(fmt(c.starts_at))}</p>`).join(''):'<p>No upcoming consultations recorded.</p>'}<p class="notice">${dashboardSummary.bookings} booking(s) need review; ${dashboardSummary.issues} integration issue(s) and ${dashboardSummary.notification_count} notification(s) need attention.</p>${notificationJobs.filter(j=>['failed','unknown'].includes(j.state)).slice(0,5).map(j=>`<p><strong>${esc(j.kind.replaceAll('_',' '))}</strong> · ${esc(fmt(j.created_at))} · ${esc(j.state)}<br>${esc(j.last_error||'Please review delivery.')}</p>`).join('')}</div>`;
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{tab=b.dataset.go;refresh()});
 } else if(tab==='intakes'){
  content.innerHTML=`<div class="section-actions"><div class="row"><span class="muted">${intakes.filter(f=>!f.reviewed_at).length} awaiting review</span><button type="button" id="export-intakes" class="secondary">Export page CSV</button><button type="button" id="export-intakes-json" class="secondary">Export page JSON</button></div></div><div class="card list-card"><input id="intake-search" placeholder="Search by name, email or phone" aria-label="Search intake forms">${formsUnavailable?'<p>Intake forms are unavailable. Check your access and try again.</p>':intakes.map(f=>`<div class="record-row" data-intake-row><div><strong>${esc(f.full_name||'Unnamed client')}</strong><div class="muted">${esc(f.email||'')} · ${esc(f.phone||'')} · ${esc(fmt(f.created_at))} · ${f.reviewed_at?'Reviewed':'Awaiting review'}</div></div><button class="secondary" data-intake="${esc(f.id)}">View details</button></div>`).join('')||'<p>No intake submissions yet.</p>'}</div>`;
  const filteredIntakes=()=>{const q=$('#intake-search').value.toLowerCase();return intakes.filter(f=>[f.full_name,f.email,f.phone].join(' ').toLowerCase().includes(q))};$('#export-intakes').onclick=async()=>exportIntakes(await rows(db.from('client_intake_forms').select('*').in('id',filteredIntakes().map(f=>f.id))));$('#export-intakes-json').onclick=async()=>downloadFile('techniq-intake-forms.json',JSON.stringify(await rows(db.from('client_intake_forms').select('*').in('id',filteredIntakes().map(f=>f.id))),null,2),'application/json');
  $('#intake-search').oninput=e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('[data-intake-row]').forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(q))};document.querySelectorAll('[data-intake]').forEach(b=>b.onclick=()=>intakeDetails(intakes.find(f=>f.id===b.dataset.intake)));
 } else if(tab==='calendar'){
  renderCalendar(content);
 } else if(tab==='availability'){
  renderAvailability(content);
 } else if(tab==='customers'){
  content.innerHTML=`<div class="section-actions"><button id="new-customer">+ Add client</button></div><div class="card list-card"><input id="search" placeholder="Search by name, email or phone" aria-label="Search clients"><div class="record-list">${customers.map(c=>`<div class="record-row" data-customer-row><div><strong>${esc(c.name)}</strong><div class="muted">${esc(c.email)}${c.phone?' · '+esc(c.phone):''}</div></div><button class="secondary" data-customer="${esc(c.id)}">View details</button></div>`).join('')||'<p>No clients yet. Add your first client to get started.</p>'}</div></div>`;
  $('#search').oninput=e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('[data-customer-row]').forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(q))};
  $('#new-customer').onclick=()=>customerDialog();
  document.querySelectorAll('[data-customer]').forEach(b=>b.onclick=()=>customerDialog(customers.find(c=>c.id===b.dataset.customer)));
 } else if(tab==='consultations'){
  content.innerHTML=`<div class="section-actions"><button id="new-consult">+ Add consultation</button></div><div class="card list-card"><div class="record-list">${consults.map(c=>`<div class="record-row"><div><strong>${esc(customerName(c.customer_id))}</strong><div class="muted">${esc(fmt(c.starts_at))} · ${esc(c.status)}</div></div><button class="secondary" data-details-consult="${esc(c.id)}">View details</button></div>`).join('')||'<p>No consultations recorded yet.</p>'}</div></div><details class="card extra-section"><summary>Online booking activity</summary>${orders.map(o=>`<p><strong>${esc(o.name)}</strong> · ${esc(fmt(o.starts_at))} · ${esc((o.status||'').replaceAll('_',' '))}</p>`).join('')||'<p>No online bookings yet.</p>'}</details>`;
  const activity=$('details.extra-section');activity.ontoggle=async()=>{if(!activity.open||activity.dataset.loaded)return;try{const records=await rows(db.from('consultation_orders').select('id,name,starts_at,status').order('created_at',{ascending:false}).limit(25));activity.innerHTML='<summary>Online booking activity · latest 25</summary>'+records.map(o=>`<p><strong>${esc(o.name)}</strong> · ${esc(fmt(o.starts_at))} · ${esc(o.status)}</p>`).join('');activity.dataset.loaded='true'}catch(e){status(e.message,true)}};$('#new-consult').onclick=()=>consultDialog();
  document.querySelectorAll('[data-details-consult]').forEach(b=>b.onclick=()=>consultDetails(consults.find(c=>c.id===b.dataset.detailsConsult)));
 } else if(tab==='products'){
  const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100),now=new Date(),month=new Date(now.getFullYear(),now.getMonth(),1),last=new Date(now.getFullYear(),now.getMonth()-1,1),sum=rows=>rows.reduce((a,p)=>a+Number(p.amount_cents||0),0),current=productPayments.filter(p=>new Date(p.paid_at)>=month),previous=productPayments.filter(p=>new Date(p.paid_at)>=last&&new Date(p.paid_at)<month),paid=new Set(productPayments.map(p=>p.square_order_id)),counts={};
  salesItems.filter(x=>paid.has(x.square_order_id)).forEach(x=>{counts[x.product_name]=(counts[x.product_name]||0)+Number(x.quantity||0)});const top=(salesSummary.top||[]).map(x=>[x.product_name,x.quantity]);
  content.innerHTML=`<div class="section-actions"><a class="topbar-link" href="../products.html">View storefront</a></div><div class="sales-metrics"><div class="card metric"><span>This month</span><strong>${esc(money(salesSummary.current))}</strong><small>${salesSummary.current_count} payments</small></div><div class="card metric"><span>Last month</span><strong>${esc(money(salesSummary.previous))}</strong><small>${salesSummary.previous_count} payments</small></div><div class="card metric"><span>Recorded sales</span><strong>${esc(money(salesSummary.total))}</strong><small>${salesSummary.count} payments</small></div></div><div class="sales-layout"><div class="card"><h2>Top products</h2><p class="muted">Units sold in recorded paid online orders.</p>${top.length?`<table><thead><tr><th>Product</th><th>Units sold</th></tr></thead><tbody>${top.map(([name,n])=>`<tr><td>${esc(name)}</td><td>${n}</td></tr>`).join('')}</tbody></table>`:'<p>No product-level sales have been recorded yet.</p>'}</div><div class="card"><h2>Recent payments</h2>${productPayments.length?`<table><thead><tr><th>Date</th><th>Amount</th></tr></thead><tbody>${productPayments.slice(0,10).map(p=>`<tr><td>${esc(fmt(p.paid_at))}</td><td>${esc(money(Number(p.amount_cents||0)))}</td></tr>`).join('')}</tbody></table>`:'<p>No online payments recorded yet.</p>'}</div></div><p class="muted">Totals include shipping and tax. Product rankings are available only for orders recorded with item details.</p>`;
 } else if(tab==='promotions'){
  content.innerHTML = `
    <aside class="email-balance card" aria-label="Daily email allowance"><div><strong>Daily email allowance</strong><p id="allowance-count" role="status">Checking Brevo…</p></div><button id="refresh-allowance" class="secondary">Refresh balance</button></aside>
    <div class="promo-toolbar">
      <div class="promo-views" role="group" aria-label="Email views">
        <button class="secondary" data-view="campaign" aria-controls="promo-campaign">Choose your message</button>
        <button class="secondary" data-view="library" aria-controls="promo-library">Email library</button><button class="secondary" data-view="birthdays" aria-controls="promo-birthdays">Birthdays</button>
      </div>
      <button id="new-promo">Create email</button>
    </div>
    <section id="promo-campaign" class="card campaign-panel">
      <div class="campaign-columns">
        <div>
          <h3>Message</h3>
          <label>Saved email<select id="send-draft"><option value="">Choose a draft</option>${promotions.map(p=>`<option value="${esc(p.id)}">${esc(p.heading)}</option>`).join('')}</select></label>
          <p id="draft-summary" class="muted"></p>
          <button type="button" class="secondary" id="review-draft" hidden>Preview and edit</button>
          ${promotions.length ? '' : '<p class="muted">Create an email to save your first draft.</p>'}
        </div>
        <div>
          <h3>Recipients</h3>
          <div class="recipient-toolbar"><label class="check"><input type="checkbox" id="select-all-recipients"> Select all eligible</label><span id="recipient-count" class="selection-count">0 selected</span></div>
          <div class="recipient-list">${customers.filter(c=>c.marketing_consent).map(c=>`<label class="recipient-row"><input type="checkbox" class="recipient" value="${esc(c.id)}"><span><strong>${esc(c.name)}</strong><small>${esc(c.email)}</small></span></label>`).join('')||'<p>No clients have a recorded email opt-in.</p>'}</div>
          ${customers.some(c=>!c.marketing_consent) ? `<details open class="promo-settings"><summary>Clients without a recorded opt-in (${customers.filter(c=>!c.marketing_consent).length})</summary>
            <p>If a client has agreed to promotional emails, open their profile to record it.</p>
            ${customers.filter(c=>!c.marketing_consent).map(c=>`<div class="record-row"><div><strong>${esc(c.name)}</strong><div class="muted">${esc(c.email)}</div></div><button type="button" class="secondary" data-opt-in="${esc(c.id)}">Open profile</button></div>`).join('')}</details>` : ''}
        </div>
      </div>
      <div class="campaign-footer"><button type="button" id="send-promotion" disabled>Send email</button><p id="send-promotion-status" role="status"></p></div>
    </section>
    <section class="card" id="promo-birthdays" hidden><h3>Client birthdays</h3><p>Birthdays come from intake forms. Opted-in clients receive a private 10% coupon valid for 14 days.</p><div id="birthday-list" role="status"></div></section>
    <section id="promo-library" class="card drafts-panel" hidden>
      <h3>Email templates</h3><div class="template-library">${Object.keys(promotionTemplates).map(name=>`<button type="button" class="secondary" data-template="${esc(name)}">${esc(name)}</button>`).join('')}</div>
      <h3>Saved emails</h3>
      ${promotions.map(p=>`<div class="record-row"><div><strong>${esc(p.heading)}</strong><div class="muted">${esc(p.template)}</div></div><button class="secondary" data-promotion="${esc(p.id)}">Preview and edit</button><button class="secondary" data-use="${esc(p.id)}">Select for sending</button></div>`).join('')||'<p class="muted">Choose a template above to create your first draft.</p>'}
    </section>`;
  function switchView(view) {
    promotionView = view;
    $('#promo-birthdays').hidden=view!=='birthdays';
    if(view==='birthdays')loadBirthdays($('#birthday-list'));
    $('#promo-campaign').hidden = view !== 'campaign';
    $('#promo-library').hidden = view !== 'library';
    content.querySelectorAll('[data-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === view)));
  }
  content.querySelectorAll('[data-view]').forEach(button => button.onclick = () => switchView(button.dataset.view));
  switchView(promotionView);
  function selectedDraft() {
    return promotions.find(p => p.id === $('#send-draft').value);
  }
  $('#review-draft').onclick = () => openPromo(selectedDraft());
  content.querySelectorAll('[data-use]').forEach(button => button.onclick = () => {
    $('#send-draft').value = button.dataset.use;
    $('#send-draft').dispatchEvent(new Event('change'));
    switchView('campaign');
    $('#review-draft').focus();
  });
  content.querySelectorAll('[data-opt-in]').forEach(button => button.onclick = () => customerDialog(customers.find(c=>c.id===button.dataset.optIn)));
  $('#select-all-recipients').disabled = !customers.some(c=>c.marketing_consent);
  let remaining=null;
  const updateSelection=()=>{const selected=document.querySelectorAll('.recipient:checked').length,eligible=document.querySelectorAll('.recipient:not(:disabled)').length;$('#recipient-count').textContent=selected+' selected'+(remaining!==null&&selected>remaining?' · exceeds daily allowance':'');$('#send-promotion').disabled=!selected||remaining===null||selected>remaining||!$('#send-draft').value;$('#select-all-recipients').checked=eligible>0&&selected===eligible;$('#select-all-recipients').indeterminate=selected>0&&selected<eligible;};$('#select-all-recipients').onchange=e=>{document.querySelectorAll('.recipient:not(:disabled)').forEach(x=>x.checked=e.target.checked);updateSelection()};document.querySelectorAll('.recipient').forEach(x=>x.onchange=updateSelection);$('#send-draft').onchange=()=>{
    const draft = selectedDraft();
    $('#draft-summary').textContent = draft?.body || '';
    $('#review-draft').hidden = !draft;
    updateSelection();
  };
  const balanceNode=$('#allowance-count');
  async function reloadAllowance(){
   const {data,error}=await db.functions.invoke('send-promotion',{body:{action:'allowance'}});
   if(!balanceNode.isConnected)return;
   remaining=!error&&Number.isInteger(data?.remaining)?data.remaining:null;
   balanceNode.textContent=remaining===null?'Balance unavailable. Refresh to enable sending.':remaining+' of 300 available'+(data.source==='portal'?' · based on portal sends in the past 24 hours':' · checked against Brevo');
   updateSelection();
  }
  $('#refresh-allowance').onclick=reloadAllowance;
  reloadAllowance();
  $('#send-promotion').onclick=async e=>{const promotion=$('#send-draft').value,ids=[...document.querySelectorAll('.recipient:checked')].map(x=>x.value),message=$('#send-promotion-status');if(!promotion||!ids.length){message.textContent='Choose a draft and at least one opted-in recipient.';return}if(!await TechniqUI.confirm(`Send this email to ${ids.length} selected client(s)?`))return;e.target.disabled=true;message.textContent='Sending campaign…';try{const {data,error}=await db.functions.invoke('send-promotion',{body:{request_id:crypto.randomUUID(),promotion_id:promotion,customer_ids:ids}});if(error||!data?.sent){const detail=await error?.context?.json?.().catch(()=>null);throw Error(detail?.error||data?.error||'Send could not be confirmed. Check Brevo before retrying.')}message.textContent=`Campaign submitted for ${data.count} selected client(s); Brevo suppresses unsubscribed contacts.`;document.querySelectorAll('.recipient:checked').forEach(x=>x.checked=false);$('#select-all-recipients').checked=false}catch(err){message.textContent=err.message||'Send could not be confirmed. Check Brevo before retrying.'}finally{await reloadAllowance()}};
  document.querySelectorAll('[data-template]').forEach(button=>button.onclick=()=>openPromo(null,button.dataset.template));
  $('#new-promo').onclick=()=>openPromo();document.querySelectorAll('[data-promotion]').forEach(b=>b.onclick=()=>openPromo(promotions.find(p=>p.id===b.dataset.promotion)));
 } else {
  content.innerHTML=`<div class="promo-views" role="group" aria-label="Settings views"><button class="secondary" data-settings="general">General</button><button class="secondary" data-settings="coupons">Coupons</button></div><section class="card" id="coupon-settings" hidden></section><div class="card" id="general-settings"><p class="notice">Set the online consultation price and product follow-up interval.</p><form id="settings-form">${field('consultation_price','Consultation price ($)',settings?.consultation_price??0,'number',true)}${field('followup_days','Product follow-up after (days)',settings?.followup_days??90,'number',true)}<button>Save settings</button></form><hr><h3>Connections</h3><p>Square, Brevo, Pushover and Google Calendar are connected. New consultations receive a Google Meet link automatically. Open a consultation to view its link or any connection issue.</p></div>`;
  function openSettings(view){
   settingsView=view;
   $('#general-settings').hidden=view!=='general';
   $('#coupon-settings').hidden=view!=='coupons';
   content.querySelectorAll('[data-settings]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.settings===view)));
   if(view==='coupons')couponSettings($('#coupon-settings'));
  }
  content.querySelectorAll('[data-settings]').forEach(b=>b.onclick=()=>openSettings(b.dataset.settings));
  openSettings(settingsView);
  $('#settings-form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target), price=Number(f.get('consultation_price')), days=Number(f.get('followup_days'));if(price<0||!Number.isInteger(days)||days<1||days>730)return status('Enter a valid price and 1–730 days.',true);const {error}=await db.from('portal_settings').upsert({id:true,consultation_price:price,followup_days:days});if(error)status(error.message,true);else{await refresh();status('Saved.')}};
 }
}
async function loadBirthdays(node){
 node.textContent='Loading birthdays…';
 try{
  const [people,gifts]=await Promise.all([rows(db.from('client_birthdays').select('*').order('month').order('day')),rows(db.from('store_coupons').select('customer_id,starts_on,delivery').not('customer_id','is',null).order('starts_on',{ascending:false}))]);
  node.innerHTML=people.map(person=>{
   const date=new Date(2000,person.month-1,person.day).toLocaleDateString('en-US',{month:'long',day:'numeric'});
   const gift=gifts.find(g=>g.customer_id===person.id);
   const state=gift?gift.starts_on+' · '+gift.delivery:'Awaiting birthday';
   return `<div class="record-row"><div><strong>${esc(person.name)}</strong><p>${esc(date)}</p></div><span>${esc(person.marketing_consent?state:'Email opt-in needed')}</span></div>`;
  }).join('')||'No birthdays recorded on client intake forms yet.';
 }catch{node.textContent='Birthdays could not load. Open this tab again to retry.'}
}
async function couponSettings(node){
 node.innerHTML=`<h3>Automated coupons</h3><p><strong>Birthday gift · 10% off</strong><br>Valid for 14 days on consultations and products. Each code belongs to one client.</p><hr><h3>Create a manual coupon</h3><form id="coupon-form">
 <label>Coupon name<input name="name" required maxlength="80" placeholder="Summer skincare"></label>
 <div class="grid"><label>Discount type<select name="kind"><option value="percent">Percentage off</option><option value="amount">Dollars off</option></select></label><label><span id="discount-label">Percentage off (%)</span><input name="value" type="number" min="0.01" max="100" step="0.01" required></label></div>
 <div class="grid"><label>First active date<input name="starts_on" type="date" required></label><label>Last active date (inclusive)<input name="ends_on" type="date" required></label></div>
 <button>Generate coupon</button><p role="status" id="coupon-result"></p></form><hr><h3>Generated coupons</h3><div id="coupon-history">Loading coupons…</div>`;
 const form=node.querySelector('form'), f=form.elements, result=node.querySelector('#coupon-result'), history=node.querySelector('#coupon-history');
 f.kind.onchange=()=>{node.querySelector('#discount-label').textContent=f.kind.value==='percent'?'Percentage off (%)':'Amount off ($)';f.value.max=f.kind.value==='percent'?100:99999999};
 f.starts_on.onchange=()=>{f.ends_on.min=f.starts_on.value};
 async function list(){try{
 const gifts=await rows(db.from('store_coupons').select('name,code,kind,value,starts_on,ends_on,customer_id').order('starts_on',{ascending:false}));
 history.innerHTML=gifts.map(g=>`<div class="record-row"><div><strong>${esc(g.name)}</strong><p>${esc(g.code)}</p></div><div>${esc(g.kind==='amount'?'$'+Number(g.value).toFixed(2):g.value+'%')} off<br>${esc(g.starts_on)} – ${esc(g.ends_on)}</div></div>`).join('')||'No coupons generated yet.';
 }catch{history.textContent='Coupon history could not load.'}}
 form.onsubmit=async e=>{e.preventDefault();const button=form.querySelector('button');button.disabled=true;result.textContent='Generating…';
 try{const name=f.name.value.trim(),prefix=name.toUpperCase().replace(/[^A-Z0-9]+/g,'-').slice(0,30).replace(/-$/,'')||'GIFT',code=prefix+'-'+crypto.randomUUID().slice(0,8).toUpperCase();
 const {error}=await db.from('store_coupons').insert({name,code,kind:f.kind.value,value:Number(f.value.value),starts_on:f.starts_on.value,ends_on:f.ends_on.value});if(error)throw error;
 result.textContent='Coupon ready to share: '+code;form.reset();f.kind.onchange();f.ends_on.min='';await list();
 }catch{result.textContent='Could not generate the coupon. Check the discount and dates and try again.'}finally{button.disabled=false}};
 await list();
}
const shell=$('#app'), sidebarToggle=$('#sidebar-toggle'), mobileToggle=$('#mobile-nav-toggle'), backdrop=$('#nav-backdrop');
function setCollapsed(value){shell.classList.toggle('sidebar-collapsed',value);sidebarToggle.setAttribute('aria-expanded',String(!value));sidebarToggle.setAttribute('aria-label',value?'Expand navigation':'Collapse navigation');sidebarToggle.querySelector('.nav-label').textContent=value?'Expand sidebar':'Collapse sidebar';try{localStorage.setItem('techniq-sidebar-collapsed',String(value))}catch{}}
function syncMobileNav(){const mobile=window.matchMedia('(max-width: 800px)').matches;$('#sidebar').inert=mobile&&!shell.classList.contains('mobile-nav-open');if(!mobile){shell.classList.remove('mobile-nav-open');backdrop.hidden=true;mobileToggle.setAttribute('aria-expanded','false')}}
function setMobileNav(open){shell.classList.toggle('mobile-nav-open',open);backdrop.hidden=!open;mobileToggle.setAttribute('aria-expanded',String(open));syncMobileNav();if(!open)mobileToggle.focus()}
window.addEventListener('resize',syncMobileNav);syncMobileNav();
try{setCollapsed(localStorage.getItem('techniq-sidebar-collapsed')==='true')}catch{setCollapsed(false)}
sidebarToggle.onclick=()=>setCollapsed(!shell.classList.contains('sidebar-collapsed'));
mobileToggle.onclick=()=>setMobileNav(!shell.classList.contains('mobile-nav-open'));$('#sidebar-close').onclick=()=>setMobileNav(false);backdrop.onclick=()=>setMobileNav(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&shell.classList.contains('mobile-nav-open'))setMobileNav(false)});
document.querySelectorAll('nav button[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;status('');refresh();if(shell.classList.contains('mobile-nav-open'))setMobileNav(false)});
$('#login-form').onsubmit=async e=>{e.preventDefault();const form=e.target,done=TechniqUI.busy(form,'Signing in…');$('#login-status').textContent='';try{const f=new FormData(form);const {error}=await db.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});if(error)throw error;await enter()}catch(e){$('#login-status').textContent='Could not sign in. Check your email and password, then try again.'}finally{done()}};
$('#open-intakes').onclick=()=>{tab='intakes';refresh()};
$('#logout').onclick=async()=>{await db.auth.signOut();location.reload()};
async function enter(){const {data:{session}}=await db.auth.getSession();if(!session)return; if((session.user.email||'').toLowerCase()!=='techniqskinandbeautyllc@gmail.com'){await db.auth.signOut();$('#login-status').textContent='This account is not authorized for the portal.';return} $('#login').hidden=true;$('#app').hidden=false;await refresh()}
enter();
