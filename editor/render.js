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
export const year=p=>(String(p.when||'').match(/\b(19|20)\d\d\b/g)||[]).pop()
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
    '<div class="reader-tools"><a href="/projects">All works</a><button type="button" data-close>Close project</button></div></div></template></article>'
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
      sections+'<p class="sec"><a href="/projects">All works</a></p>'
  return '<h1 class="vh">'+esc(page.title||'About')+'</h1>'+lead(page)+
    (String(page.subhead||'').trim()?'<p class="t-h2 intro">'+esc(page.subhead)+'</p>':'')+sections
}

export function projectNav(page,series){
  const i=series.indexOf(page)
  const link=(p,label)=>p?'<a href="'+esc(address(p))+'">'+label+'<span>'+esc(p.title)+'</span></a>':''
  return '<nav class="neighbors" aria-label="Browse projects">'+link(series[i-1],'Previous')+
    '<a href="/projects">All works</a>'+link(series[i+1],'Next')+'</nav>'
}

// Each work keeps its own gallery. A preferred order only affects this index.
// Missing names drop out and new uploads follow in their original order.
export function workImages(p){
  const images=new Map()
  const add=(url,alt)=>{
    const src=source(url)
    if(src&&!images.has(src))images.set(src,{src,alt})
  }
  add(p.cover,p.coverAlt)
  for(const block of p.sections)if(block.kind==='gallery'){
    for(const item of block.items||[])add(item.src,item.alt)
  }
  if(!images.size)add(p.frontCover,p.frontAlt)
  const order=list(p.worksOrder)
  const rank=({src})=>{
    const i=order.indexOf(src.split('/').pop())
    return i<0?order.length:i
  }
  return [...images.values()].sort((a,b)=>rank(a)-rank(b))
}

function workPanel(p){
  const title=esc(p.worksTitle||p.title)
  const line=p.worksLine||p.subhead
  const credit=[p.worksCredit||p.place||p.medium,year(p)].filter(Boolean).join(', ')
  const pictures=workImages(p)
  const thumbs=pictures.length>1?pictures.map(({src,alt},i)=>
    '<button aria-label="Image '+(i+1)+'. '+esc(alt)+'" aria-pressed="'+(i===0)+'">'+img(src,alt)+'</button>'
  ).join(''):''
  const first=pictures[0]
  return '<template><article>'+
    '<header><h2><a href="'+esc(address(p))+'">'+title+'</a></h2>'+
    (line?'<p>'+esc(line)+'</p>':'')+
    (credit?'<p class="credit">'+esc(credit)+'</p>':'')+
    (thumbs?'<button class="count" aria-label="Next image">1 / '+pictures.length+'</button>':'')+
    '</header>'+
    (first?'<div class="gallery"><a class="plate" href="'+esc(first.src)+'" aria-label="Enlarge image">'+
      '<img src="'+esc(first.src)+'" alt="'+esc(first.alt)+'"></a>'+
      (thumbs?'<div class="strip" role="group" aria-label="Select image">'+thumbs+'</div>':'')+'</div>':
      '<a class="read" href="'+esc(address(p))+'">'+(p.video?'View film':'Read work')+'</a>')+
    '</article></template>'
}

// With scripts off the year index still links directly to every project.
export function renderList(projects,initial='',about=true){
  const groups=new Map()
  for(const p of projects){
    const date=year(p)||'Undated'
    if(!groups.has(date))groups.set(date,[])
    const title=esc(p.worksTitle||p.title)
    const entry=hasContent(p)?'<a data-work="'+esc(p.slug)+'" href="'+esc(address(p))+'">'+title+'</a>'+workPanel(p):title
    groups.get(date).push('<li>'+entry+'</li>')
  }
  const years=[...groups].map(([date,items])=>
    '<section><h2>'+date+'</h2><ul>'+items.join('')+'</ul></section>').join('')
  return `<main class="works" data-start="${esc(initial)}">
    <a class="brand" href="/" aria-label="0000, home">${MARK}</a>
    <h1>Works</h1>
    <button class="toggle" aria-controls="index" aria-expanded="false">Works</button>
    <nav class="links" aria-label="Main">${about?'<a href="/about">About</a>':''}<a href="mailto:bronsonr@umich.edu">Contact</a></nav>
    <nav id="index" aria-label="Works by year">${years}</nav>
    <div id="display" aria-live="polite"></div>
    <nav class="browse" aria-label="Browse works">
      <span id="position"></span><button data-prev>Previous</button><button data-next>Next work</button>
    </nav>
    <dialog aria-label="Enlarged image">
      <img alt="">
      <div><span></span><button data-prev>Previous</button><button data-next>Next</button><button autofocus data-close>Close</button></div>
    </dialog>
  </main>`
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
  const archive=path==='/projects'
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
${social({title,description,path,image,imageAlt,index})}<link rel="icon" href="/0000.svg" type="image/svg+xml">
${archive?'<link rel="stylesheet" href="/works.css">':`<link rel="preload" href="/fonts/raizent-regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">`}
</head>
<body data-site="0000">
${archive?body:`<div class="shell">
<div class="grid">
<nav class="nav" aria-label="Main"><a class="brand" href="/" aria-label="0000, home"${current==='home'?' aria-current="page"':''}>${MARK}</a><ul>${about?link('/about','About','about'):''}${link('/projects','Works','projects')}${link('mailto:bronsonr@umich.edu','Contact','contact')}</ul></nav>
<main class="main">
${body}
</main>
</div>
</div>`}
${script?'<script>'+script+'</script>':''}
</body>
</html>
`
}
