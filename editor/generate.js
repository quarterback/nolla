// Builds every public page from content/site into the folder named on the
// command line. Run from the repository root by build.mjs.
import {readdirSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {pages,decode,problems,list,singles,address,hasContent,filled,youtubeId} from './site.config.js'
import {render,renderList,shell,SCRIPT,MARK,SITE_NAME} from './render.js'

const out=process.argv[2]
const mark=readFileSync('editor/mark.svg','utf8').trim()
const all=readdirSync(pages.folder).filter(n=>n.endsWith('.md')).sort().map(name=>{
  const p=decode(readFileSync(pages.folder+'/'+name,'utf8'))
  const errors=problems(p,true)
  if(name!==p.slug+'.md'||Object.hasOwn(__RESERVED__,p.slug))errors.push('Duplicate or invalid address')
  if(errors.length)throw Error(name+': '+errors.join(' '))
  return p
})
const projects=all.filter(p=>p.format==='project')
const home=all.find(p=>p.format==='home'),aboutPage=all.find(p=>p.format==='about')
if(!home)throw Error('content/site/home.md is missing')
const find=slug=>projects.find(p=>p.slug===slug)||null
for(const b of home.sections)if(b.kind==='projects')for(const slug of list(b.pages))if(!find(slug))throw Error('The front page names a missing project: '+slug)
// Newest first, by the last year in each project's date, then the first month
// named. Ties keep title order.
const MONTHS=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec']
const stamp=p=>{
  const w=String(p.when||'').toLowerCase(),y=(w.match(/\b(19|20)\d\d\b/g)||[]).pop()||0
  const m=(w.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/)||[])[1]
  return y*100+(m?MONTHS.indexOf(m)+1:0)
}
const ordered=[...projects].sort((a,b)=>stamp(b)-stamp(a)||a.title.localeCompare(b.title))
const about=!!(aboutPage&&(aboutPage.cover||aboutPage.sections.some(filled)))
const write=(file,doc)=>{
  mkdirSync(out+'/'+file.split('/').slice(0,-1).join('/'),{recursive:true})
  writeFileSync(out+'/'+file,shell({...doc,about,script:SCRIPT}).replace(MARK,MARK.replace('__MARK__',mark)))
}
// Every page carries a description. A page without its own uses the front
// page's. A project shares its lead picture, or its film's poster.
const fallback=home.description||home.title||SITE_NAME
const first=p=>p.sections.flatMap(b=>b.kind==='gallery'?(b.items||[]):[]).find(i=>i.src)
const picture=p=>p.cover?{image:p.cover,imageAlt:p.coverAlt}:first(p)?{image:first(p).src,imageAlt:first(p).alt}:youtubeId(p.video)?{image:'https://i.ytimg.com/vi/'+youtubeId(p.video)+'/hqdefault.jpg',imageAlt:p.videoTitle||p.title}:{}
write('home.html',{title:SITE_NAME,description:fallback,path:'/',current:'home',body:render(home,find),...picture(home)})
write('projects.html',{title:'Activities, '+SITE_NAME,description:'Exhibitions, gatherings, publications and software from '+SITE_NAME+'.',path:'/activities',current:'projects',body:renderList(ordered)})
if(about)write('about.html',{title:(aboutPage.title||'About')+', '+SITE_NAME,description:aboutPage.description||fallback,path:'/about',current:'about',body:render(aboutPage,find),...picture(aboutPage)})
for(const p of projects.filter(hasContent))
  write('projects/'+p.slug+'.html',{title:p.title+', 0000',description:p.description||p.subhead||fallback,path:address(p),current:'projects',body:render(p,find),...picture(p)})
write('404.html',{title:'Page not found, 0000',description:'',path:'/',current:'',index:false,body:'<h1 class="t-h1">Page not found</h1><p class="t-lede">That address has no page. <a href="/">Go to the front page</a>.</p>'})
console.log('Built '+(3+(about?1:0)+projects.filter(hasContent).length)+' pages for 0000th.ai')
