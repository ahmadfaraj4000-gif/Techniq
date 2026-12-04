// Saved media paths are immutable so editing a draft cannot change an email already sent.
function emailMediaEditor(form, existing, preview) {
  const bucket = db.storage.from('email-media');
  const items = (existing || []).map(item => ({...item}));
  const urls = [];
  const sizeField=form.elements.poster_size;
  const sizeLimits={small:420,medium:600,large:780,fluid:0};
  const list = form.querySelector('.media-list');
  const body = form.elements.body;
  const paragraphs = () => body.value.replaceAll('\r\n','\n').split(/\n[ \t]*\n+/);
  const url = item => item.preview || bucket.getPublicUrl(item.path).data.publicUrl;
  const dialog = form.closest('dialog');
  const observer = new MutationObserver(() => {
    if (dialog.isConnected) return;
    urls.forEach(value => URL.revokeObjectURL(value));
    observer.disconnect();
  });
  observer.observe(document.body, {childList:true});

  const extensions = {'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/gif':'gif'};
  function addFile(file, kind) {
    const ext = extensions[file.type];
    if (!ext || (kind === 'pdf') !== (ext === 'pdf')) throw Error('Choose a PDF, or a JPG, PNG or GIF image.');
    if (!file.size || file.size > 4000000) throw Error('Choose a nonempty file up to 4 MB.');
    const filename = (file.name.replace(/\.[^.]*$/,'').replace(/[^a-z0-9_-]+/gi,'-').slice(0,90) || 'file')+'.'+ext;
    const item = {kind, path:crypto.randomUUID()+'/'+filename, file};
    if (kind === 'image') {
      Object.assign(item,{align:'center',widthPercent:100,after:-1,alt:'',preview:URL.createObjectURL(file)});
      urls.push(item.preview);
    } else {
      const old = items.findIndex(entry=>entry.kind==='pdf');
      if (old >= 0) items.splice(old,1);
    }
    items.push(item);
  }
  for (const input of form.querySelectorAll('[data-file-kind]')) {
    input.onchange = () => {
      try { for (const file of input.files) addFile(file,input.dataset.fileKind); modalStatus(''); }
      catch(error) { modalStatus(error.message); }
      input.value='';
      renderControls();
      preview();
    };
  }
  function options(entries,value) {
    return entries.map(([key,text])=>`<option value="${key}" ${String(key)===String(value)?'selected':''}>${esc(text)}</option>`).join('');
  }
  let paragraphCount = 0;
  function renderControls() {
    paragraphCount = paragraphs().length;
    const positions = [[0,'Before message'],...Array.from({length:Math.max(0,paragraphCount-1)},(_,i)=>[i+1,'After paragraph '+(i+1)]),[-1,'After message']];
    list.innerHTML = items.map((item,i)=>{
      if (item.after > 0 && item.after >= paragraphCount) item.after=-1;
      const name = item.path.split('/').pop();
      return `<div class="media-item" data-index="${i}"><strong>${esc(name)}</strong>
        ${item.kind==='pdf' ? '<small>PDF attachment</small>' : `
        <label>Position<select data-setting="after">${options(positions,item.after)}</select></label>
        <label>Alignment<select data-setting="align">${options([['left','Left'],['center','Center'],['right','Right']],item.align)}</select></label>
        <fieldset class="poster-presets"><legend>Proportional poster size</legend>
          <div>${Object.entries(sizeLimits).map(([size,limit])=>`<button type="button" class="secondary" data-preset="${size}" aria-pressed="${sizeField.value===size && item.widthPercent===100 && item.heightPx==null}">${size==='fluid'?'Full width':size[0].toUpperCase()+size.slice(1)}${limit?`<small>${limit} px</small>`:''}</button>`).join('')}</div>
          <small>Sets the email width and fits this picture edge to edge at its original proportions.</small>
        </fieldset>
        <div class="image-sizing">
          <label for="image-width-${i}">Image width</label>
          <output for="image-width-${i}" data-width-label>${item.widthPercent == null ? esc(item.width)+' px' : esc(item.widthPercent)+'%'}</output>
          <input id="image-width-${i}" type="range" min="10" max="100" step="1" data-setting="widthPercent"
            value="${esc(item.widthPercent ?? Math.round(item.width / 598 * 100))}">
          <button type="button" class="secondary" data-fill-width>Fill width</button>
        </div>
        <label>Image height<select data-setting="heightMode">
          ${options([['auto','Automatic · keep proportions'],['custom','Set height in pixels']],item.heightPx == null?'auto':'custom')}
        </select></label>
        <div class="image-sizing" data-height-controls ${item.heightPx == null?'hidden':''}>
          <label for="image-height-${i}">Poster height</label>
          <output data-height-label for="image-height-${i}">${esc(item.heightPx ?? 600)} px</output>
          <input id="image-height-${i}" type="range" min="50" max="3000" step="1" data-setting="heightPx" value="${esc(item.heightPx ?? 600)}">
        </div>
        <label>Image description<input data-setting="alt" value="${esc(item.alt)}"></label>`}
        <button type="button" class="secondary" data-remove>Remove</button></div>`;
    }).join('');
  }
  list.oninput = event => {
    const setting=event.target.dataset.setting;
    if (!setting) return;
    const item=items[Number(event.target.closest('[data-index]').dataset.index)];
    const doc = form.closest('.promo-composer').querySelector('iframe').contentDocument;
    const image = doc?.getElementById('media-'+item.path);
    function syncPresetButtons() {
      event.target.closest('.media-item').querySelectorAll('[data-preset]').forEach(button=>{
        button.setAttribute('aria-pressed',String(button.dataset.preset===sizeField.value && item.widthPercent===100 && item.heightPx==null));
      });
    }
    if (setting === 'heightMode' || setting === 'heightPx') {
      const controls=event.target.closest('.media-item').querySelector('[data-height-controls]');
      const slider=controls.querySelector('input');
      if (setting==='heightMode') {
        controls.hidden=event.target.value==='auto';
        if (!controls.hidden) slider.value=Math.round(image?.getBoundingClientRect().height || 600);
      }
      if (controls.hidden) delete item.heightPx;
      else item.heightPx=slider.valueAsNumber;
      controls.querySelector('output').textContent=slider.value+' px';
      slider.setAttribute('aria-valuetext',slider.value+' pixels');
      if(image) image.style.height=item.heightPx == null?'auto':item.heightPx+'px';
      syncPresetButtons();
      event.stopPropagation();
      return;
    }
    if (setting === 'widthPercent') {
      item.widthPercent = event.target.valueAsNumber;
      delete item.width;
      const row = event.target.closest('[data-index]');
      row.querySelector('[data-width-label]').textContent = item.widthPercent+'%';
      event.target.setAttribute('aria-valuetext',item.widthPercent+' percent of message width');
      doc?.body.classList.add('wide-poster');
      if (image) image.style.width = item.widthPercent+'%';
      syncPresetButtons();
      event.stopPropagation();
      return;
    }
    item[setting]=setting==='after' ? Number(event.target.value) : event.target.value;
  };
  list.onclick = event => {
    const preset=event.target.closest('[data-preset]');
    if(preset){
      const index=Number(preset.closest('[data-index]').dataset.index);
      const item=items[index];
      sizeField.value=preset.dataset.preset;
      item.widthPercent=100;
      delete item.width;
      delete item.heightPx;
      renderControls();
      preview();
      list.querySelector(`[data-index="${index}"] [data-preset="${sizeField.value}"]`).focus({preventScroll:true});
      return;
    }
    if (event.target.closest('[data-fill-width]')) {
      const slider = event.target.closest('.media-item').querySelector('[data-setting="widthPercent"]');
      slider.value = '100';
      slider.dispatchEvent(new Event('input',{bubbles:true}));
      return;
    }
    if (!event.target.closest('[data-remove]')) return;
    items.splice(Number(event.target.closest('[data-index]').dataset.index),1);
    renderControls();
    preview();
  };
  body.addEventListener('input',()=>{if (paragraphCount!==paragraphs().length) renderControls();});
  renderControls();
  return {
    render(doc) {
      const limit=sizeLimits[sizeField.value];
      doc.body.style.setProperty('--poster-max',limit ? limit+'px' : 'none');
      doc.body.classList.toggle('wide-poster',items.some(item=>item.kind==='image' && item.widthPercent!=null));
      const container=doc.getElementById('body');
      const parts=paragraphs();
      container.replaceChildren();
      for(let i=0;i<=parts.length;i++) {
        for(const item of items.filter(x=>x.kind==='image' && (x.after===-1?parts.length:x.after)===i)) {
          const wrapper=doc.createElement('div'), img=doc.createElement('img');
          wrapper.style.cssText='padding:10px 0;text-align:'+item.align;
          img.src=url(item); img.alt=item.alt; img.id='media-'+item.path;
          img.style.cssText='max-width:100%;height:auto;vertical-align:middle';
          img.style.width = item.widthPercent == null ? item.width+'px' : item.widthPercent+'%';
          if(item.heightPx != null) img.style.height=item.heightPx+'px';
          wrapper.append(img); container.append(wrapper);
        }
        if(i<parts.length) {
          const p=doc.createElement('p'); p.style.cssText='white-space:pre-wrap;margin:0 0 16px';
          p.textContent=parts[i] || (parts.length===1?'Your message will appear here.':'');
          container.append(p);
        }
      }
    },
    async upload() {
      for(const item of items) {
        if(!item.file) continue;
        const {error}=await bucket.upload(item.path,item.file,{contentType:item.file.type,upsert:false});
        if(error) throw Error('Could not upload '+item.file.name+'. '+error.message);
        delete item.file;
      }
      return items.map(({preview, ...saved})=>saved);
    }
  };
}
