import { defineSite } from 'decibel-cms/src/config/defineSite'
import { defineCollection } from 'decibel-cms/src/core/Collection'
import { fields, slugify } from 'decibel-cms/src/core/fields'
import { parseEntry, stringifyEntry } from 'decibel-cms/src/core/frontmatter'

export {slugify}
// The pages that exist once. They open from Saved pages, never from New page.
export const singles = {home:'Front page', about:'About'}
// [Display name, one line summary, sections a new page starts with]
export const types = {
  project: ['Project', 'A title, a film or picture, text, pictures and credits.', ['narrative']],
  about: ['About', 'A picture, text and dated lists.', ['narrative','list']],
  home: ['Front page', 'One sentence, then the projects in the order you set.', ['projects']]
}

// Starting arrangements share the project format, URL scheme and editor.
export const arrangements = {
  exhibition: ['Exhibition', 'Installation, photographs and credits.', ['narrative','gallery','credits']],
  publication: ['Publication', 'Pages, reading links and credits.', ['gallery','narrative','credits']],
  gathering: ['Gathering', 'Program, photographs and collaborators.', ['narrative','list','gallery','credits']],
  experiment: ['Experiment', 'An idea, the participants and what happened.', ['narrative','gallery','narrative']],
  interactive: ['Interactive work', 'A film, instructions and links to the work.', ['video','narrative','credits']]
}
export function startProject(kind){
  if(!Object.hasOwn(arrangements,kind))return create(kind)
  const [medium,,layout]=arrangements[kind]
  return {...create('project'),medium,sections:layout.map(section)}
}

// [Display name, fields, optional repeatable group]. Every section is movable
// and repeatable.
const text = ['text','Text','long'], image = ['src','Image','image'],
  alt = ['alt','Image description'], heading = ['heading','Heading']
export const blocks = {
  narrative: ['Text',[heading,text]],
  video: ['Film',[['url','YouTube or video file address','url'],['label','Film title'],['src','Poster image, if you want your own','image']]],
  gallery: ['Row of pictures',[heading],['Picture',[image,alt,['caption','Caption']]]],
  list: ['Dated list',[heading],['Entry',[['date','Date'],['text','What and where']]]],
  credits: ['Credits',[heading],['Credit',[['role','Role'],['name','Name']]]],
  projects: ['Front page: projects',[['pages','Project addresses in order, separated by commas']]]
}
export const pages=defineCollection({
  name:'site',label:'Site',folder:'content/site',titleField:'title',
  subtitleField:'subhead',slug:({fields:f})=>f.slug || slugify(f.title),
  frontmatter:[
    fields.text('title',{label:'Title',required:true}),
    fields.text('subhead',{label:'Short phrase',multiline:true}),
    fields.slug('slug',{label:'Page address',required:true}),
    fields.text('format',{label:'Page type',required:true}),
    fields.text('worksStart',{label:'Opening work'}),
    fields.text('worksTitle',{label:'Projects page title'}),
    fields.text('worksLine',{label:'Projects page phrase'}),
    fields.text('worksCredit',{label:'Index credit'}),
    fields.text('worksOrder',{label:'Index picture order'}),
    fields.text('medium',{label:'Medium'}),
    fields.text('related',{label:'Related project addresses'}),
    fields.image('frontCover',{label:'Front page picture',publicPath:'/uploads'}),
    fields.text('frontAlt',{label:'Front page picture description'}),
    fields.text('caption',{label:'Lead picture caption'}),
    fields.text('place',{label:'Place'}),
    fields.text('when',{label:'Date'}),
    fields.text('video',{label:'Film address'}),
    fields.text('videoTitle',{label:'Film title'}),
    fields.image('cover',{label:'Lead picture',publicPath:'/uploads'}),
    fields.text('coverAlt',{label:'Lead picture description'}),
    fields.text('description',{label:'Search description',multiline:true})
  ]
})
export const site=defineSite({
  brand:{name:'0000'},
  repo:{owner:'quarterback',name:'nolla',branch:__SITE_BRANCH__},
  media:{folder:'public/uploads',publicPath:'/uploads'},
  collections:[pages]
})
export function section(kind){
  if(!Object.hasOwn(blocks,kind)) throw Error('Unknown block type')
  const count=({gallery:2,list:3,credits:2})[kind]||0
  return {kind,items:Array.from({length:count},()=>({}))}
}
export function create(format){
  if(!Object.hasOwn(types,format)) throw Error('Unknown page type')
  return {...Object.fromEntries(pages.frontmatter.map(f=>[f.name,f.defaultValue()])),
    format,sections:types[format][2].map(section)}
}
// Keep one ordinary Markdown body for hand editing. The first text block's
// position stays explicit, even when the writer moves it below other blocks.
export function encode(page){
  const data={}
  for(const f of pages.frontmatter){
    const value=f.serialize(page[f.name])
    if(value!=null && value!=='') data[f.name]=value
  }
  let body='',used=false
  data.sections=page.sections.map(b=>{
    const {items,...part}=b
    if(items?.length)part.items=items
    if(!used && b.kind==='narrative'){
      used=true; body=b.text||'';delete part.text;part.body=true
    }
    return part
  })
  return stringifyEntry(data,body)
}
export function decode(raw){
  const {frontmatter:f,body}=parseEntry(raw)
  const page=create(Object.hasOwn(types,f.format)?f.format:'project')
  for(const field of pages.frontmatter)if(Object.hasOwn(f,field.name))page[field.name]=field.deserialize(f[field.name])
  let used=false
  page.sections=(f.sections??[]).map(b=>{
    if(!Object.hasOwn(blocks,b.kind)||b.items && !Array.isArray(b.items))throw Error('Unsupported section in this page.')
    const {body:slot,...copy}=b
    if(slot){if(used || b.kind!=='narrative')throw Error('Invalid Markdown slot');used=true;copy.text=body.replace(/^\r?\n/, '').trimEnd()}
    return {items:[],...copy}
  })
  if(!used && body.trim())page.sections.unshift({...section('narrative'),text:body.replace(/^\r?\n/, '').trimEnd()})
  return page
}
export function list(value){
  return String(value||'').split(',').map(s=>s.trim()).filter(Boolean)
}
export const validKey=s=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)
export function mediaURL(value){
  const str=String(value||'').trim()
  if(/[\\\s\u0000-\u001f]/.test(str))return ''
  return /^(https:\/\/[^/]|\/(?!\/))/.test(str)?str:''
}
// The YouTube id in a watch, share, embed or shorts address, or ''.
export function youtubeId(value){
  const m=String(value||'').trim().match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([\w-]{11})(?:[?&#/]|$)/)
  return m?m[1]:''
}
// The address a page is served at.
export const address=page=>page.format==='home'?'/':page.format==='about'?'/about':'/projects/'+page.slug
export function problems(page,full=false){
  const errors=[]
  if(!page.title.trim()&&page.format!=='home')errors.push('Enter a title.')
  if(!validKey(page.slug))errors.push('Choose a page address with letters, numbers and hyphens.')
  if(Object.hasOwn(singles,page.slug)!==(page.format!=='project'))errors.push('Only the front page and About use those page types.')
  if(!full)return errors
  function checkImage(src,alt){
    if(src && !mediaURL(src))errors.push('Use an HTTPS image or a path starting with /.')
    if(src && !alt?.trim())errors.push('Describe each picture for screen readers.')
  }
  checkImage(page.cover,page.coverAlt)
  checkImage(page.frontCover,page.frontAlt)
  for(const slug of list(page.related))if(!validKey(slug)||slug===page.slug)errors.push('Check the related project addresses.')
  if(page.video && !mediaURL(page.video))errors.push('Use an HTTPS address for the film.')
  if(page.video && !(page.videoTitle||page.title).trim())errors.push('Give the film a title.')
  for(const b of page.sections){
    if(!filled(b)) continue
    for(const i of b.items||[]){
      if(b.kind==='gallery' && !i.src && (i.caption||i.alt))errors.push('Choose a picture for this description or caption.')
      checkImage(i.src,i.alt)
    }
    if(b.kind==='video'){
      if(!mediaURL(b.url)||!b.label?.trim())errors.push('Give each film an HTTPS address and a title.')
      if(b.src && !mediaURL(b.src))errors.push('Use an HTTPS image or a path starting with /.')
    }
    if(b.kind==='projects')for(const key of list(b.pages))if(!validKey(key))errors.push('Check the project addresses.')
  }
  return [...new Set(errors)]
}
export function filled(b){
  return Object.entries(b).some(([k,v])=>k==='items'?v.some(filled):!['kind','alt'].includes(k)&&String(v||'').trim())
}
// A page has something to show beyond its title.
export const hasContent=page=>!!(page.video||page.cover||page.sections.some(filled))
