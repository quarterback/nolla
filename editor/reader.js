// Runs on the public pages only. All links also work without this script.
;(()=>{
  const features=Array.from(document.querySelectorAll('.feature'))
  const homeTitle=document.title
  let current=null
  let viewer=null
  let switched=false

  function posters(root){
    for(const image of root.querySelectorAll('img[data-yt]')){
      function fallback(){
        if(image.naturalWidth<200 && image.dataset.yt){
          const id=image.dataset.yt
          delete image.dataset.yt
          image.src='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'
        }
      }
      if(image.complete)fallback()
      else {
        image.addEventListener('load',fallback,{once:true})
        image.addEventListener('error',fallback,{once:true})
      }
    }
  }
  posters(document)

  function play(link){
    const frame=document.createElement('iframe')
    frame.className='slot'
    frame.title=link.dataset.title
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
    frame.allowFullscreen=true
    frame.src='https://www.youtube-nocookie.com/embed/'+link.dataset.film+'?autoplay=1&rel=0'
    link.replaceWith(frame)
    frame.focus()
  }

  function enlarge(link){
    const dialog=document.createElement('dialog')
    dialog.className='viewer'
    dialog.setAttribute('aria-label','Enlarged image')
    const close=document.createElement('button')
    close.textContent='Close image'
    const image=new Image()
    image.alt=link.dataset.alt||link.querySelector('img')?.alt||''
    image.src=link.href
    dialog.append(close,image)
    dialog.addEventListener('click',e=>{if(e.target!==image)dialog.close()})
    dialog.addEventListener('close',()=>{
      dialog.remove()
      if(viewer===dialog)viewer=null
      if(link.isConnected)link.focus({preventScroll:true})
    })
    document.body.append(dialog)
    viewer=dialog
    dialog.showModal()
  }

  function collapse(){
    if(!current)return
    current.parentElement.querySelector('.reading').remove()
    current.setAttribute('aria-expanded','false')
    document.title=homeTitle
    current=null
  }
  function expand(link){
    const article=link.parentElement
    current=link
    article.append(article.querySelector('template').content.cloneNode(true))
    posters(article.querySelector('.reading'))
    link.setAttribute('aria-expanded','true')
    document.title=link.querySelector('h2').textContent+', 0000'
    article.querySelector('[data-close]').focus({preventScroll:true})
    link.querySelector('.desc').scrollIntoView({block:'start'})
  }
  if(features.length){
    for(const link of features)link.setAttribute('aria-expanded','false')
    addEventListener('popstate',event=>{
      viewer?.close()
      const old=current
      collapse()
      const next=features.find(a=>a.pathname===event.state?.reading)
      if(next)expand(next)
      else if(old){
        old.focus({preventScroll:true})
        const y=event.state?.homeY
        const moved=switched
        switched=false
        requestAnimationFrame(()=>{
          if(current)return
          if(moved)old.querySelector('.desc').scrollIntoView({block:'center'})
          else if(Number.isFinite(y))scrollTo(0,y)
        })
      }
    })
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape' && current && !viewer)history.back()
    })
  }
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    const link=e.target.closest('a[data-film],a[data-zoom],.feature,[data-close]')
    if(!link)return
    if(link.hasAttribute('data-film')){
      e.preventDefault()
      play(link)
    }else if(link.hasAttribute('data-zoom')){
      if(typeof HTMLDialogElement==='undefined')return
      e.preventDefault()
      enlarge(link)
    }else if(link.hasAttribute('data-close')||link===current){
      e.preventDefault()
      history.back()
    }else{
      e.preventDefault()
      const replace=!!current
      switched=replace
      collapse()
      if(!replace)history.replaceState({homeY:scrollY},'')
      history[replace?'replaceState':'pushState']({reading:link.pathname},'',link.href)
      expand(link)
    }
  })
})()
