import {types,arrangements,startProject,blocks,section,create,slugify,site,decode,encode,problems,mediaURL,singles,address} from './site.config.js'
import {render,esc} from './render.js'
import {fetchImages,connection,entries,openPage,saveDraft,publish,local} from './storage.js'

const $=s=>document.querySelector(s),root=$('#app'),dialog=$('#dialog'),status=$('#notice')
const branch=site.repo.branch,base=site.repo.owner+'/'+site.repo.name,mark=document.querySelector('#mark').innerHTML
let doc,page,gh,preview=false,saved=[],remote=[],urls={},busy=false,timer,noticeTimer,drag,undo
let storageOK=true
const glyphs={
 back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',up:'M12 20V4m-7 7 7-7 7 7',down:'M12 4v16m-7-7 7 7 7-7',
 plus:'M12 4v16M4 12h16',close:'M5 5l14 14M19 5 5 19',copy:'M8 8h12v12H8zM4 16V4h12',move:'M5 8h14M5 12h14M5 16h14',
 eye:'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 git:'M6 6v12m12-12c0 8-12 3-12 10M9 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M9 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
}
const icon=name=>'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyphs[name]+'"/></svg>'
const button=(action,text,style='',attr='')=>`<button type="button" data-do="${action}" class="${style}" ${attr}>${text}</button>`
const tool=(action,img,title,off=false)=>button(action,icon(img),'icon','title="'+title+'" aria-label="'+title+'" '+(off?'disabled':''))
const close=()=>tool('close','close','Close')
function note(s,error=false){
  const info=dialog.querySelector('[role="alert"]')
  if(info)info.remove()
  if(error&&dialog.open){
    const el=document.createElement('p');el.setAttribute('role','alert');el.textContent=s;dialog.append(el);return
  }
  clearTimeout(noticeTimer);status.textContent=s;status.className=error?'error':''
  noticeTimer=setTimeout(()=>status.textContent='',error?8500:3200)
}
function modal(title,html){
  dialog.innerHTML='<header><h2>'+title+'</h2>'+close()+'</header>'+html
  if(!dialog.open)dialog.showModal()
}
function message(e){note(e.message||String(e),true)}
function state(msg){
  if($('#state'))$('#state').textContent=msg
}
async function persist(){
  clearTimeout(timer)
  if(!doc)return
  doc.time=Date.now()
  const id=doc.id
  try{
    await local('write',id,doc);storageOK=true
    if(doc?.id===id)state('Saved on this device')
  }catch{
    storageOK=false;state('Local save failed')
    note('This browser could not save a local copy. Download the draft before leaving.',true)
  }
}
function changed(){
  state('Saving…')
  clearTimeout(timer);timer=setTimeout(persist,280)
  if($('#publish'))$('#publish').disabled=true
}
addEventListener('pagehide',()=>{if(doc)persist()})
addEventListener('beforeunload',e=>{if(doc&&(!storageOK||busy||$('#state')?.textContent==='Saving…')){e.preventDefault();e.returnValue=''}})
function brand(){return '<strong class="ed-brand"><svg aria-hidden="true" viewBox="125 125 775 775">'+mark+'</svg>0000<span>Editor</span></strong>'}
// Where the page being edited will be served.
const where=()=>page.format==='project'?'/projects/'+(slugify(page.slug||page.title)||'…'):address(page)
// A project by its address, for the front page preview: a local copy when one exists.
const find=slug=>saved.find(d=>d.page.slug===slug&&d.page.format==='project')?.page||{...create('project'),title:slug.replaceAll('-',' '),slug}
const label=t=>types[t][0]
function connectionButton(){
  return button('connect',icon('git')+(gh?'Connected':'Connect GitHub'),'quiet')
}
// These are small layout drawings. No fictional case copy enters a draft.
function specimen(type){
  const line=(x,y,w,h=3,opacity=.55)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" opacity="${opacity}"/>`
  const lines=(x,y,w,n)=>Array.from({length:n},(_,i)=>line(x,y+i*6,i===n-1?w*.63:w)).join('')
  const diagram=(x,y,w,h)=>line(x,y,w,h,.17)+`<path d="M${x} ${y+h}l${w*.32} -${h*.57} ${w*.18} ${h*.23} ${w*.22} -${h*.42} ${w*.28} ${h*.47}V${y+h}Z" opacity=".78"/><circle cx="${x+w*.22}" cy="${y+h*.24}" r="${w*.07}"/>`
  const title=(x,y,w)=>line(x,y,w,10,1)+line(x,y+13,w*.65,10,1)
  const art={
    practice:title(18,17,82)+lines(118,19,64,4)+line(18,58,164,48,.12)+[40,100,160].map(x=>`<circle cx="${x}" cy="82" r="11"/>`).join('')+line(40,81,120,2)+lines(48,122,104,4),
    case:title(18,16,136)+lines(18,49,105,2)+[18,75,132].map(x=>line(x,75,50,44,.17)+line(x+6,83,23,6,1)+lines(x+6,96,38,3)).join('')+lines(37,132,126,3),
    product:title(18,16,120)+line(18,54,164,82,1)+`<g fill="var(--sheet)">${line(30,66,55,8,1)+lines(30,85,53,4)+line(30,116,32,8,1)+[95,119,143].map(y=>line(y,68,20,42,.85)).join('')}</g>`,
    note:diagram(17,16,80,65)+diagram(103,16,80,65)+line(17,94,112,9,1)+lines(17,114,136,5),
    artifact:title(16,15,128)+line(16,52,99,90,.13)+lines(25,61,76,5)+line(25,74,57,6,1)+lines(25,99,77,6)+[65,103].map(y=>`<circle cx="113" cy="${y}" r="6"/>`+lines(128,y-2,53,4)).join(''),
    article:title(40,16,123)+lines(40,52,119,4)+line(40,88,26,27,1)+lines(72,88,86,5)+lines(40,118,119,5)
  }
  return `<span class="mini m-${type}"><svg viewBox="0 0 200 150" fill="currentColor" aria-hidden="true">${art[type]||art[({exhibition:"artifact",publication:"article",gathering:"practice",experiment:"case",interactive:"product",passage:"artifact",document:"artifact",handoff:"case",sorts:"case",situation:"product"})[type]]||art.article}</svg></span>`
}
async function home(showSaved=false){
  if(doc && (doc.key||doc.time||page.title||page.subhead||timer)){await persist();if(!storageOK&&!confirm('Local save failed. Leave this page anyway?'))return}
  doc=page=null;preview=false;undo=null;release()
  try{saved=(await local('list')).sort((a,b)=>b.time-a.time)}catch{saved=[];storageOK=false}
  root.innerHTML=`<main class="desk"><header class="top">${brand()}${connectionButton()}</header>
  <div class="intro"><h1>${showSaved?'Saved pages':'New page'}</h1>
  <div class="actions">${button(showSaved?'home':'saved',showSaved?icon('plus')+'New page':'Saved pages','plain')}
  ${button('import','Import draft','quiet')}<input type="file" hidden id="import" accept=".md"></div></div>
  ${showSaved?'<div id="saved"></div>':`<p class="hint">Start a project. You can add, move or remove any section as you write. The front page and About open from Saved pages.</p>
  <div class="templates">${Object.entries({...types,...arrangements}).filter(([key])=>!Object.hasOwn(singles,key)).map(([key,[name,summary]])=>button('new:'+key,specimen(key)+'<span class="choice"><strong>'+name+'</strong>'+icon('next')+'</span><span>'+summary+'</span>','template')).join('')}</div>`}
  <footer>Decibel CMS <span>${gh?esc(base+' / '+branch):'Drafts stay in this browser until you save to GitHub.'}</span></footer></main>`
  window.scrollTo(0,0)
  if(showSaved){
    const container=$('#saved')
    const item=(action,title,detail)=>button(action,'<strong>'+esc(title)+'</strong><span>'+esc(detail)+'</span>'+icon('next'),'row')
    container.innerHTML='<h2>On this device</h2>'+(saved.map((d,i)=>'<div class="local-row">'+item('local:'+i,d.page.title||'Untitled',label(d.page.format)+' · '+new Date(d.time).toLocaleString())+tool('discard:'+i,'close','Delete local copy')+'</div>').join('')||'<p>No local drafts yet.</p>')+
      '<h2>GitHub</h2><div id="remote">'+(gh?'Loading…':'Connect GitHub to open a saved page or an unpublished draft.')+'</div>'
    if(gh){
      const dest=$('#remote')
      try{remote=await entries(gh);dest.innerHTML=remote.map((d,i)=>item('remote:'+i,d.key,d.draft?'Draft':'Published to '+branch)).join('')||'No pages created in Decibel yet.'}
      catch(e){dest.textContent='Could not load pages.';message(e)}
    }
  }
}
function release(){for(const u of Object.values(urls))URL.revokeObjectURL(u);urls={}}
function start(data){
  release();doc={id:crypto.randomUUID(),files:{},...data};page=doc.page
  for(const [path,file] of Object.entries(doc.files))urls[path]=URL.createObjectURL(file)
  preview=false;undo=null;draw();window.scrollTo(0,0)
  if(!page.title&&page.format!=='home')$('#headline').focus()
}
function shown(input){
  if(Object.hasOwn(urls,input))return urls[input]
  return mediaURL(input)
}
function previewPage(){
  const copy=structuredClone(page)
  if(copy.format!=='home')copy.title ||= 'Untitled'
  copy.cover=shown(copy.cover)
  copy.frontCover=shown(copy.frontCover)
  for(const block of copy.sections)for(const i of [block,...block.items])if(i.src)i.src=shown(i.src)
  return copy
}
const reserved=__RESERVED__
function askLogin(){
  modal('Connect GitHub',`<p>${esc(base)} · <strong>${esc(branch)}</strong></p>
  <p>Use a fine-grained token with read and write access to Contents for this repository. It stays in memory until you disconnect or reload.</p>
  <label>GitHub token<input id="token" type="password" autocomplete="off"></label>
  ${button('login','Connect','primary')}`)
}
function field(path,name,kind='text',hint=''){
  const val=get(path)??''
  const attr='data-field="'+path+'" placeholder="'+esc(hint||(kind==='image'?'Paste URL or choose a file':''))+'"'
  if(kind==='image'){
    const img=shown(val)
    return `<div class="upload">${img?'<img alt="" src="'+esc(img)+'">':''}<div>
      <label>${name}<input ${attr} value="${esc(val)}" type="text" aria-label="${name}"></label>
      <label class="pick">Choose image<input type="file" data-file="${path}" accept="image/jpeg,image/webp,image/png,image/gif,image/avif"></label>
      ${val?button('clear:'+path,'Remove','quiet'):''}</div></div>`
  }
  return '<label>'+name+(kind==='long'?`<textarea rows="3" ${attr}>${esc(val)}</textarea>`:
    `<input type="${kind==='percent'?'number':'text'}" ${kind==='percent'?'min="0" max="100"':''} ${attr} value="${esc(val)}" ${path==='slug'&&doc.key?'readonly':''}>` )+'</label>'
}
function get(path){return path.split('.').reduce((o,k)=>o[k],page)}
function set(path,value){
  const keys=path.split('.'),key=keys.pop()
  keys.reduce((o,k)=>o[k],page)[key]=value
  changed()
}
function blockUI(block,i){
  const [label,fields,group]=blocks[block.kind],at='sections.'+i
  const form=(key,defs)=>defs.map(([k,n,t])=>field(key+'.'+k,n,t,k==='text'&&block.kind==='narrative'?'Write here. Markdown is welcome.':'')).join('')
  return `<section class="block" data-kind="${block.kind}" data-index="${i}">
    <header><span draggable="true" title="Drag to reorder">${icon('move')}</span><h2>${button('fold:'+i,label,'fold','aria-expanded="true"')}</h2>
    ${tool('up:'+i,'up','Move up',!i)}${tool('down:'+i,'down','Move down',i===page.sections.length-1)}${tool('copy:'+i,'copy','Duplicate block')}${tool('remove:'+i,'close','Remove block')}</header>
    ${form(at,fields)}
    ${block.kind==='figure'&&shown(block.src)?'<p>Click the image to pin a new note, or enter its position below.</p>':''}
    ${group?block.items.map((v,j)=>`<div class="sub"><header><strong>${group[0]} ${j+1}</strong>
      ${tool('prev:'+i+':'+j,'up','Move item up',!j)}${tool('next:'+i+':'+j,'down','Move item down',j===block.items.length-1)}${tool('drop:'+i+':'+j,'close','Remove item')}</header>
      ${form(at+'.items.'+j,group[1])}</div>`).join('')+button('item:'+i,icon('plus')+'Add '+group[0].toLowerCase(),'quiet'):''}
    </section>`
}
function details(){
  const project=page.format==='project'
  return `<aside class="details"><h2>Page details</h2>
    <p>${label(page.format)}</p>
    ${field('slug','Page address','text','From your title')}
    <small id="path">${esc(where())}</small>
    ${project?field('medium','Medium')+field('place','Place')+field('when','Date'):''}
    ${page.format==='home'?'':field('video','Lead film address','text','A YouTube link or a video file')+field('videoTitle','Film title','text','Uses the page title')+
      field('cover','Lead picture, or your own film poster','image')+field('coverAlt','Lead picture description')}
    ${project?field('caption','Lead picture caption')+field('frontCover','Front page picture (optional)','image')+field('frontAlt','Front page picture description')+field('related','Related projects','text','Project addresses, separated by commas'):''}
    ${project?`<details><summary>Works index</summary>
      ${field('worksTitle','Title','text','Uses the page title')}
      ${field('worksLine','Description','long','Uses the short phrase')}
      ${field('worksCredit','Credit','text','Place or medium. The year appears automatically.')}
      ${field('worksOrder','Picture order','long','File names separated by commas. Other pictures follow.')}
    </details>`:''}
    ${page.format==='home'?field('worksStart','Opening work in the index','text','Project address, e.g. death-to-ux'):''}
    ${field('description','Search description','long')}
    ${button('export','Download draft','quiet')}
    ${connectionButton()}<small>${esc(base+' · '+branch)}</small></aside>`
}
function draw(){
  const canPublish=doc.draft&&gh&&doc.source===encode(page)
  root.innerHTML=`<header class="bar">${button('saved',icon('back')+'Pages','quiet')}<span id="state">${doc.time?'Saved on this device':label(page.format)}</span>
    <div class="actions">${button('preview',preview?'Write':icon('eye')+'Preview','quiet')}
    ${button('save','Save draft','primary')}
    ${button('publish','Publish','plain','id="publish" '+(canPublish?'':'disabled'))}</div></header>
    ${preview?`<main class="wrap"><div class="shell"><div class="grid"><div class="main">${render(previewPage(),find)}</div></div></div></main>`:
    `<main class="editor-layout"><div class="manuscript">
      <textarea id="headline" data-field="title" rows="1" aria-label="Title" placeholder="${page.format==='home'?'One sentence that says what 0000 is':'Title'}">${esc(page.title)}</textarea>
      <textarea id="subhead" data-field="subhead" rows="1" aria-label="Short phrase" placeholder="Add a short phrase" ${page.format==='home'?'hidden':''}>${esc(page.subhead)}</textarea>
      <div id="blocks">${page.sections.map(blockUI).join('')}</div>
      <div class="actions">${button('add',icon('plus')+'Add block','plain')}${undo?button('undo','Undo last change','quiet'):''}</div>
    </div>${details()}</main>`}`
  document.querySelectorAll('textarea').forEach(resize)
}
function resize(el){el.style.height='auto';el.style.height=(el.scrollHeight+3)+'px'}
function mutate(fn,focus){
  undo=structuredClone(page.sections);fn();draw();changed()
  if(focus!==undefined)document.querySelector('[data-index="'+focus+'"]')?.scrollIntoView({block:'nearest'})
}
function move(i,j){if(i!==j)mutate(()=>page.sections.splice(j,0,page.sections.splice(i,1)[0]),j)}
function validateKey(){
  page.slug=slugify(page.slug||page.title)
  const input=$('[data-field=slug]')
  if(input){input.value=page.slug;$('#path').textContent=where()}
  if(Object.hasOwn(reserved,page.slug))throw Error('That address is already in use by the existing site. Pick a different one.')
  const errors=problems(page)
  if(errors.length)throw Error(errors.join(' '))
}
// Says which part of the token is wrong, so the fix is one step.
async function why(token){
  const name=site.repo.owner+'/'+site.repo.name
  const edit=' Open the token in GitHub under Settings, Developer settings, Fine-grained tokens and edit it.'
  let res
  try{res=await fetch('https://api.github.com/repos/'+name,{headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token}})}
  catch{return 'Could not reach GitHub. Check your connection and try again.'}
  if(res.status===401)return 'GitHub did not accept that token. It may be mistyped or expired. Copy it again or make a new one.'
  if(res.status===404||res.status===403)return 'This token cannot see '+name+'. Under Repository access choose that repository, then under Permissions set Contents to Read and write.'+edit
  const info=await res.json().catch(()=>({}))
  if(info.permissions&&!info.permissions.push)return 'This token can see '+name+' but cannot save to it. Under Permissions set Contents to Read and write.'+edit
  return 'This token can see '+name+' but cannot read its files. Under Permissions set Contents to Read and write.'+edit
}
async function connect(){
  if(!$('#token').value.trim())throw Error('Enter a GitHub token.')
  const token=$('#token').value.trim(),adapter=connection(token)
  let found=null
  try{found=await adapter.getBranchSha(branch)}catch{}
  if(!found)throw Error(await why(token))
  const list=await entries(adapter)
  gh=adapter;remote=list;dialog.close();dialog.innerHTML=''
  if(doc)draw();else await home(true)
  note('Connected to '+branch+'.')
}
async function backup(){
  await persist()
  if(!gh){
    if(!storageOK)return
    modal('Saved on this device','<p>Connect to GitHub to save a second copy on a draft branch. You can keep writing offline.</p>'+button('connect','Connect GitHub','primary')+button('close','Keep writing','quiet'))
    return
  }
  validateKey()
  Object.assign(doc,await saveDraft(gh,doc,doc.files))
  await persist();draw();note('Draft saved to GitHub.')
}
async function doPublish(){
  validateKey()
  const issues=problems(page,true)
  if(issues.length)throw Error(issues.join(' '))
  const result=await publish(gh,doc)
  if(result.kept)note('Published. A newer GitHub draft is still available.')
  else note('Published to '+branch+'.')
  doc.draft=false;await persist();draw()
}
function download(){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([encode(page)],{type:'text/markdown'}))
  a.download=(slugify(page.slug||page.title)||'draft')+'.md';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  if(Object.keys(doc.files).length)note('Markdown downloaded. Local images stay in this browser until saved to GitHub.')
}
async function act(value){
  const [action,key,n]=value.split(':'),i=Number(key),j=Number(n)
  switch(action){
    case 'home':case 'saved':return home(action==='saved')
    case 'new':return start({page:startProject(key)})
    case 'discard':
      if(confirm('Delete this local copy? This will not change GitHub.')){await local('delete',saved[i].id);return home(true)}
      return
    case 'local':return start(saved[i])
    case 'remote':{
      const r=remote[i],data=await openPage(gh,r.key,r.draft)
      if(!data.page.format)throw Error('The page could not be opened.')
      data.files=await fetchImages(data,gh);start(data);return
    }
    case 'connect':
      if(!gh)return askLogin()
      modal('Connected to GitHub','<p>'+esc(base+' · '+branch)+'</p>'+button('disconnect','Disconnect','plain'));return
    case 'disconnect':gh=null;remote=[];dialog.close();if(doc)draw();else await home(true);return
    case 'login':return connect()
    case 'import':$('#import').click();return
    case 'export':return download()
    case 'preview':await persist();preview=!preview;draw();window.scrollTo(0,0);return
    case 'save':return backup()
    case 'publish':modal('Publish this page?',`<p>Merge the saved draft of “${esc(page.title)}” into <strong>${esc(branch)}</strong>.${branch==='main'?' This updates the live site.':' This updates the branch preview only.'}</p>`+button('confirm','Publish to '+esc(branch),'primary')+button('close','Cancel','quiet'));return
    case 'confirm':dialog.close();return doPublish()
    case 'close':dialog.close();dialog.innerHTML='';return
    case 'clear':set(key,'');draw();return
    case 'fold':{
      const el=document.querySelector('[data-index="'+i+'"]')
      el.querySelector('.fold').setAttribute('aria-expanded',String(!el.classList.toggle('folded')))
      if(!el.classList.contains('folded'))el.querySelectorAll('textarea').forEach(resize)
      return
    }
    case 'add':modal('Add a block','<div class="palette">'+Object.entries(blocks).map(([k,[name]])=>button('insert:'+k,icon('plus')+name,'quiet')).join('')+'</div>');return
    case 'insert':dialog.close();return mutate(()=>page.sections.push(section(key)),page.sections.length)
    case 'undo':page.sections=undo;undo=null;draw();changed();return
    case 'copy':return mutate(()=>page.sections.splice(i+1,0,structuredClone(page.sections[i])),i+1)
    case 'remove':return mutate(()=>page.sections.splice(i,1))
    case 'up':case 'down':return move(i,i+(action==='up'?-1:1))
    case 'item':return mutate(()=>page.sections[i].items.push({}),i)
    case 'drop':return mutate(()=>page.sections[i].items.splice(j,1))
    case 'prev':case 'next':return mutate(()=>{const a=page.sections[i].items;a.splice(j+(action==='prev'?-1:1),0,a.splice(j,1)[0])})
  }
}
async function run(fn){
  if(busy)return
  busy=true
  try{
    const task=fn()
    if(task instanceof Promise){
      if(!dialog.open && !document.activeElement?.matches('textarea,input'))root.inert=true
      await task
    }
  }catch(e){message(e)}finally{busy=false;root.inert=false}
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-do]')
  if(btn)return run(()=>act(btn.dataset.do))
  if(e.target.matches('.upload img')){
    const i=Number(e.target.closest('.block')?.dataset.index)
    const b=page.sections[i]
    if(b?.kind==='figure'){
      const rect=e.target.getBoundingClientRect()
      mutate(()=>{
        const item=b.items.find(a=>a.x==null&&a.y==null)??{}
        item.x=Math.round(100*(e.clientX-rect.x)/rect.width)
        item.y=Math.round(100*(e.clientY-rect.y)/rect.height)
        if(!b.items.includes(item))b.items.push(item)
      })
    }
  }
})
document.addEventListener('input',e=>{
  const el=e.target,key=el.dataset.field
  if(!key)return
  if(el.tagName==='TEXTAREA')resize(el)
  const automatic=!doc.key&&(!page.slug||page.slug===slugify(page.title))
  set(key,el.value)
  if(key==='title'&&automatic){page.slug=slugify(page.title);$('[data-field=slug]').value=page.slug}
  if(['title','slug'].includes(key))$('#path').textContent=where()
})
document.addEventListener('change',e=>{
  const el=e.target
    if(el.dataset.field?.match(/(src|cover)$/)){
    const upload=el.closest('.upload')
    const src=shown(el.value)
    if(src){
      const img=upload.querySelector('img')||new Image()
      img.alt='';img.src=src;upload.prepend(img)
    }else upload.querySelector('img')?.remove()
  }
  const file=el.files?.[0]
  if(!file)return
  if(el.id==='import')return run(async()=>{const data=decode(await file.text());start({page:data});changed()})
  if(!el.dataset.file)return
  const ext=file.type.split('/')[1]
  if(!['jpeg','webp','png','avif','gif'].includes(ext))return note('Choose a JPEG, PNG, WebP, GIF or AVIF image.',true)
  const url=site.media.publicPath+'/'+crypto.randomUUID()+'.'+ext
  doc.files[url]=file;urls[url]=URL.createObjectURL(file);set(el.dataset.file,url);draw()
})
document.addEventListener('dragstart',e=>{
  if(!e.target.matches('[draggable=true]'))return
  drag=Number(e.target.closest('.block').dataset.index);e.dataTransfer.setData('text/plain',String(drag))
})
document.addEventListener('dragover',e=>{
  const target=e.target.closest('.block')
  if(drag!=null&&target){e.preventDefault();target.classList.add('over')}
})
document.addEventListener('dragleave',e=>e.target.closest('.block')?.classList.remove('over'))
document.addEventListener('drop',e=>{
  const target=e.target.closest('.block')
  if(drag!=null&&target){e.preventDefault();target.classList.remove('over');move(drag,Number(target.dataset.index))}
  drag=null
})
document.addEventListener('dragend',()=>{drag=null;document.querySelectorAll('.over').forEach(x=>x.classList.remove('over'))})
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&doc){e.preventDefault();run(backup)}
  if(e.key==='Enter'&&e.target.id==='token')run(connect)
})
home()
