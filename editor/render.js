import MarkdownIt from 'markdown-it'
import {list,mediaURL,filled,youtubeId,address,hasContent} from './site.config.js'
const md=new MarkdownIt({html:false,linkify:false,breaks:false})
export const esc=s=>md.utils.escapeHtml(String(s??''))
const prose=s=>s?md.render(s):''
export const source=s=>mediaURL(s)||(/^blob:/.test(s)?s:'')
const img=(s,a,more='')=>source(s)?'<img src="'+esc(source(s))+'" alt="'+esc(a)+'" loading="lazy"'+more+'>':''

// A title carries its year, the way a work is captioned: Title (2023). The
// year is the last one in the project's date.
export const year=p=>(String(p.when||'').match(/\b(19|20)\d\d\b/g)||[]).pop()
const facts=p=>{
  const when=String(p.when||'').trim()
  return [String(p.place||'').trim(),when===year(p)?'':when].filter(Boolean).join(', ')
}
const dated=p=>esc(p.title)+(year(p)?' <span class="yr">('+year(p)+')</span>':'')

function film(url,title,poster){
  const id=youtubeId(url),href=esc(mediaURL(url)),name=esc(title)
  if(!href)return ''
  if(!id)return '<video class="slot" controls playsinline preload="metadata" aria-label="'+name+'"'+(source(poster)?' poster="'+esc(source(poster))+'"':'')+' src="'+href+'"></video>'
  const picture=source(poster)?img(poster,''):'<img src="https://i.ytimg.com/vi/'+id+'/maxresdefault.jpg" alt="" loading="lazy" data-yt="'+id+'">'
  return '<a class="slot play" data-film="'+id+'" data-title="'+name+'" href="'+href+'" aria-label="Play film: '+name+'">'+picture+'</a>'
}
function figure(src,alt,caption){
  if(!source(src))return ''
  return '<figure><a data-zoom href="'+esc(source(src))+'">'+img(src,alt)+'</a>'+
    (caption?'<figcaption class="meta">'+esc(caption)+'</figcaption>':'')+'</figure>'
}
const lead=p=>p.video?film(p.video,p.videoTitle||p.title,p.cover):figure(p.cover,p.coverAlt,p.caption)

function renderBlock(b){
  if(!filled(b))return ''
  const items=(b.items||[]).filter(filled)
  const h=b.heading?'<h2 class="t-h2">'+esc(b.heading)+'</h2>':''
  switch(b.kind){
    case 'narrative':return '<section class="sec">'+h+'<div class="prose">'+prose(b.text)+'</div></section>'
    case 'video':return '<section class="sec">'+film(b.url,b.label,b.src)+'</section>'
    case 'gallery':return '<section class="sec">'+h+'<div class="pics n'+Math.min(items.length,4)+'">'+items.map(i=>figure(i.src,i.alt,i.caption)).join('')+'</div></section>'
    case 'list':return '<section class="sec">'+(b.heading?'<h2 class="t-h3">'+esc(b.heading)+'</h2>':'')+'<ul class="facts two">'+items.map(i=>'<li><span>'+esc(i.date)+'</span><span>'+esc(i.text)+'</span></li>').join('')+'</ul></section>'
    case 'credits':return '<section class="sec"><h2 class="t-h3">'+esc(b.heading||'Credits')+'</h2><ul class="facts four">'+items.map(i=>'<li><span>'+esc(i.role)+'</span><span>'+esc(i.name)+'</span></li>').join('')+'</ul></section>'
  }
  return ''
}
function projectBody(p,find){
  const sections=p.sections.map(renderBlock).join('')
  const related=[...new Set(list(p.related))].map(find).filter(q=>q&&q.slug!==p.slug&&hasContent(q))
  if(!related.length)return sections
  return sections+'<section class="sec related"><h2 class="t-h3">Related projects</h2><ul>'+
    related.map(q=>'<li><a href="'+esc(address(q))+'">'+dated(q)+'</a></li>').join('')+'</ul></section>'
}

// The title is a regular link. The inline reader uses the same project
// content, without another request or a second copy of the lead film.
export function entry(p,find){
  const open=hasContent(p),line=String(p.subhead||'').trim()||facts(p)
  const pic=p.frontCover||p.cover
  const media=p.video?film(p.video,p.videoTitle||p.title,pic):
    source(pic)?'<div class="slot">'+img(pic,p.frontCover?p.frontAlt:p.coverAlt)+'</div>':''
  const caption='<div class="desc"><div><h2 class="t-title">'+dated(p)+'</h2>'+
    (line?'&ensp;<span>'+esc(line)+'</span>':'')+'</div>'+(open?'<span class="v">View project</span>':'')+'</div>'
  if(!open)return '<article class="ex">'+caption+'</article>'
  const href=esc(address(p))
  const content=(facts(p)?'<p class="meta">'+esc(facts(p))+'</p>':'')+
    (!p.video&&p.frontCover&&p.frontCover!==p.cover?lead(p):
      !p.video&&source(p.cover)?'<a class="enlarge" data-zoom href="'+esc(source(p.cover))+'" data-alt="'+esc(p.coverAlt)+'">Enlarge image</a>':'')+
    projectBody(p,find)
  return '<article class="ex">'+(p.video?media:'')+
    '<a class="feature" href="'+href+'">'+(p.video?'':media)+caption+'</a>'+
    '<template><div class="reading"><div class="reader-tools"><a href="'+href+'">Project page</a>'+
    '<button type="button" data-close>Close project</button></div>'+content+
    '<div class="reader-tools"><a href="/projects">All projects</a><button type="button" data-close>Close project</button></div></div></template></article>'
}

export function render(page,find=()=>null){
  if(page.format==='project'){
    const line=facts(page)
    return '<header class="head"><h1 class="t-h1">'+dated(page)+'</h1>'+
      (line?'<p class="meta">'+esc(line)+'</p>':'')+(page.subhead?'<p class="t-lede">'+esc(page.subhead)+'</p>':'')+'</header>'+
      lead(page)+projectBody(page,find)
  }
  const sections=page.sections.map(b=>{
    if(b.kind!=='projects')return renderBlock(b)
    return list(b.pages).map(find).filter(Boolean).map(p=>entry(p,find)).join('')
  }).join('')
  if(page.format==='home')
    return (String(page.title||'').trim()?'<h1 class="t-display">'+esc(page.title)+'</h1>':'<h1 class="vh">0000</h1>')+
      lead(page)+sections
  return '<h1 class="vh">'+esc(page.title||'About')+'</h1>'+lead(page)+
    (String(page.subhead||'').trim()?'<p class="t-h2 intro">'+esc(page.subhead)+'</p>':'')+sections
}

export function projectNav(page,series){
  const i=series.indexOf(page)
  const link=(p,label)=>p?'<a href="'+esc(address(p))+'">'+label+'<span>'+esc(p.title)+'</span></a>':''
  return '<nav class="neighbors" aria-label="Browse projects">'+link(series[i-1],'Previous')+
    '<a href="/projects">All projects</a>'+link(series[i+1],'Next')+'</nav>'
}

// The picture a project shows on the Projects page: its lead picture, its
// first gallery picture, or its film's poster.
export function cardPicture(p){
  if(source(p.cover))return {src:source(p.cover),alt:p.coverAlt}
  for(const block of p.sections)if(block.kind==='gallery')
    for(const item of block.items||[])if(source(item.src))return {src:source(item.src),alt:item.alt}
  if(source(p.frontCover))return {src:source(p.frontCover),alt:p.frontAlt}
  const id=youtubeId(p.video)
  return id?{src:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg',alt:p.videoTitle||p.title}:null
}

// Every project, four to a row: picture, name, year and one phrase.
export function renderList(projects){
  const cards=projects.map(p=>{
    const pic=cardPicture(p),line=String(p.worksLine||p.subhead||'').trim()
    const inner=(pic?'<span class="slot"><img src="'+esc(pic.src)+'" alt="'+esc(pic.alt)+'" loading="lazy"></span>':'<span class="slot"></span>')+
      '<span class="t-title">'+esc(p.worksTitle||p.title)+(year(p)?' <span class="yr">('+year(p)+')</span>':'')+'</span>'+
      (line?'<span class="line">'+esc(line)+'</span>':'')
    return '<li>'+(hasContent(p)?'<a href="'+esc(address(p))+'">'+inner+'</a>':'<div>'+inner+'</div>')+'</li>'
  }).join('')
  return '<h1 class="t-h1">Projects</h1><ul class="cards">'+cards+'</ul>'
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
<nav class="nav" aria-label="Main"><a class="brand" href="/" aria-label="0000, home"${current==='home'?' aria-current="page"':''}>${MARK}</a><ul>${about?link('/about','About','about'):''}${link('/projects','Projects','projects')}${link('mailto:bronsonr@umich.edu','Contact','contact')}</ul></nav>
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
