import MarkdownIt from 'markdown-it'
import {list,mediaURL,filled,youtubeId,address,hasContent} from './site.config.js'
const md=new MarkdownIt({html:false,linkify:false,breaks:false})
export const esc=s=>md.utils.escapeHtml(String(s??''))
const prose=s=>s?md.render(s):''
export const source=s=>mediaURL(s)||(/^blob:/.test(s)?s:'')
const img=(s,a,more='')=>source(s)?'<img src="'+esc(source(s))+'" alt="'+esc(a)+'" loading="lazy"'+more+'>':''
const facts=p=>[p.place,p.when].map(s=>String(s||'').trim()).filter(Boolean).join(', ')

// A title carries its year, the way a work is captioned: Title (2023). The
// year is the last one in the project's date.
const year=p=>(String(p.when||'').match(/\b(19|20)\d\d\b/g)||[]).pop()
const dated=p=>esc(p.title)+(year(p)?' <span class="yr">('+year(p)+')</span>':'')

// A film: a YouTube poster that turns into the player when chosen, or a
// video file with its own controls. `still` leaves it as a picture, for use
// inside a link to the project.
function film(url,title,poster,still=false){
  const id=youtubeId(url),href=esc(mediaURL(url)),name=esc(title)
  if(!href)return ''
  if(!id)return still?(source(poster)?'<div class="slot play">'+img(poster,'')+'</div>':''):
    '<video class="slot" controls playsinline preload="metadata" aria-label="'+name+'"'+(source(poster)?' poster="'+esc(source(poster))+'"':'')+' src="'+href+'"></video>'
  const picture=source(poster)?img(poster,''):'<img src="https://i.ytimg.com/vi/'+id+'/maxresdefault.jpg" alt="" loading="lazy" data-yt="'+id+'">'
  return still?'<div class="slot play">'+picture+'</div>':
    '<a class="slot play" data-film="'+id+'" data-title="'+name+'" href="'+href+'" aria-label="Play film: '+name+'">'+picture+'</a>'
}
const lead=(p,still)=>p.video?film(p.video,p.videoTitle||p.title,p.cover,still):
  source(p.cover)?'<div class="slot">'+img(p.cover,still?'':p.coverAlt)+'</div>':''

function renderBlock(b){
  if(!filled(b))return ''
  const items=(b.items||[]).filter(filled)
  const h=b.heading?'<h2 class="t-h2">'+esc(b.heading)+'</h2>':''
  switch(b.kind){
    case 'narrative':return '<section class="sec">'+h+'<div class="prose">'+prose(b.text)+'</div></section>'
    case 'video':return '<section class="sec">'+film(b.url,b.label,b.src)+'</section>'
    case 'gallery':return '<section class="sec">'+h+'<div class="pics n'+Math.min(items.length,4)+'">'+items.map(i=>'<div class="slot">'+img(i.src,i.alt)+'</div>').join('')+'</div></section>'
    case 'list':return '<section class="sec">'+(b.heading?'<h2 class="t-h3">'+esc(b.heading)+'</h2>':'')+'<ul class="facts two">'+items.map(i=>'<li><span>'+esc(i.date)+'</span><span>'+esc(i.text)+'</span></li>').join('')+'</ul></section>'
    case 'credits':return '<section class="sec"><h2 class="t-h3">'+esc(b.heading||'Credits')+'</h2><ul class="facts four">'+items.map(i=>'<li><span>'+esc(i.role)+'</span><span>'+esc(i.name)+'</span></li>').join('')+'</ul></section>'
  }
  return ''
}
// One project on the front page. It links to its page only when that page
// has more to show than the title.
export function entry(p){
  const open=hasContent(p),picture=lead(p,true),line=String(p.subhead||'').trim()||facts(p)
  const inner=picture+'<div class="desc"><div><h2 class="t-title">'+dated(p)+'</h2>'+(line?'&ensp;<span>'+esc(line)+'</span>':'')+'</div>'+(open?'<span class="v">View project</span>':'')+'</div>'
  return open?'<a class="ex" href="'+esc(address(p))+'">'+inner+'</a>':'<div class="ex">'+inner+'</div>'
}
// `find` returns a project by its address, or null.
export function render(page,find=()=>null){
  const sections=page.sections.map(b=>{
    if(b.kind!=='projects')return renderBlock(b)
    return list(b.pages).map(find).filter(Boolean).map(entry).join('')
  }).join('')
  if(page.format==='home')
    return lead(page)+(String(page.title||'').trim()?'<h1 class="t-display">'+esc(page.title)+'</h1>':'<h1 class="vh">0000</h1>')+sections
  if(page.format==='about')
    return '<h1 class="vh">'+esc(page.title||'About')+'</h1>'+lead(page)+
      (String(page.subhead||'').trim()?'<p class="t-h2 intro">'+esc(page.subhead)+'</p>':'')+sections
  const line=facts(page)
  return '<header class="head"><h1 class="t-h1">'+dated(page)+'</h1>'+
    (line?'<p class="meta">'+esc(line)+'</p>':'')+(page.subhead?'<p class="t-lede">'+esc(page.subhead)+'</p>':'')+'</header>'+lead(page)+sections
}
// Every activity as a picture and a captioned title, four to a row, at
// /activities. An activity with no page of its own is not a link.
const tile=p=>{
  const g=p.sections.flatMap(b=>b.kind==='gallery'?(b.items||[]):[]).find(i=>i.src),src=p.cover||(g&&g.src)
  const id=youtubeId(p.video)
  const pic='<div class="slot">'+(source(src)?img(src,''):id?'<img src="https://i.ytimg.com/vi/'+id+'/hqdefault.jpg" alt="" loading="lazy">':'')+'</div>'
  const inner=pic+'<h2 class="t-title">'+dated(p)+'</h2>'
  const to=hasContent(p)?address(p):mediaURL(p.link)
  return '<li>'+(to?'<a href="'+esc(to)+'">'+inner+'</a>':inner)+'</li>'
}
export function renderList(projects){
  return '<h1 class="t-h1">Activities</h1><ul class="acts">'+projects.map(tile).join('')+'</ul>'
}
export const MARK='<svg aria-hidden="true" viewBox="125 125 775 775">__MARK__</svg>'
// The whole document. `nav.about` says whether the About page exists.
export const SITE_NAME='0000th Thinking Weapons Field Operations Group'
export const SITE_URL='https://0000th.ai'
export const CARD='/card.png'
const absolute=s=>/^https?:/.test(s)?s:SITE_URL+s
// Search and share tags: one description, an Open Graph card and a
// Twitter card. A page with no picture of its own shares the site card.
function social({title,description,path,image,imageAlt,index}){
  if(index===false)return '<meta name="robots" content="noindex">\n'
  const d=esc(description),u=esc(SITE_URL+path),i=esc(absolute(image||CARD)),a=esc(image&&imageAlt?imageAlt:'The 0000 mark, a black grid with four blue ovals.')
  return '<meta name="description" content="'+d+'">\n<link rel="canonical" href="'+u+'">\n'+
    '<meta property="og:type" content="website">\n<meta property="og:site_name" content="'+esc(SITE_NAME)+'">\n'+
    '<meta property="og:title" content="'+esc(title)+'">\n<meta property="og:description" content="'+d+'">\n'+
    '<meta property="og:url" content="'+u+'">\n<meta property="og:image" content="'+i+'">\n<meta property="og:image:alt" content="'+a+'">\n'+
    '<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="'+esc(title)+'">\n'+
    '<meta name="twitter:description" content="'+d+'">\n<meta name="twitter:image" content="'+i+'">\n<meta name="twitter:image:alt" content="'+a+'">\n'
}
export function shell({title,description,path,current,body,about,script,image,imageAlt,index}){
  const link=(href,text,key)=>'<li'+(key==='contact'?' class="apart"':'')+'><a href="'+href+'"'+(current===key?' aria-current="page"':'')+'>'+text+'</a></li>'
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
${social({title,description,path,image,imageAlt,index})}<link rel="icon" href="/0000.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/raizent-regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
</head>
<body data-site="0000">
<div class="shell">
<div class="grid">
<nav class="nav" aria-label="Main"><a class="brand" href="/" aria-label="0000, home"${current==='home'?' aria-current="page"':''}>${MARK}</a><ul>${about?link('/about','About','about'):''}${link('/activities','Activities','projects')}${link('mailto:bronsonr@umich.edu','Contact','contact')}</ul></nav>
<main class="main">
${body}
</main>
</div>
</div>
${script?'<script>'+script+'</script>':''}
</body>
</html>
`
}
// Swaps a missing large YouTube poster for the standard one, and turns a
// film poster into the player when chosen.
export const SCRIPT=`document.querySelectorAll('img[data-yt]').forEach(function(i){function f(){if(i.naturalWidth&&i.naturalWidth<200&&!i.dataset.s){i.dataset.s=1;i.src='https://i.ytimg.com/vi/'+i.dataset.yt+'/hqdefault.jpg'}}i.complete?f():i.addEventListener('load',f)});document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-film]');if(!a)return;e.preventDefault();var f=document.createElement('iframe');f.className='slot';f.title=a.dataset.title;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.src='https://www.youtube-nocookie.com/embed/'+a.dataset.film+'?autoplay=1&rel=0';a.replaceWith(f);f.focus()})`
