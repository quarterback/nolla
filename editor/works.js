// Enhance the index in place. Keep ordinary project links for new tabs and
// readers without scripts. Only the selected template loads photographs.
;(()=>{
  const root=document.querySelector('.works')
  const entries=Array.from(root.querySelectorAll('[data-work]'))
  if(!entries.length)return
  const display=root.querySelector('#display')
  const toggle=root.querySelector('.toggle')
  const browse=root.querySelector('.browse')
  const dialog=root.querySelector('dialog')
  const phone=matchMedia('(max-width:850px)')
  const initial=entries.find(a=>a.dataset.work===root.dataset.start)||entries[0]
  let active,plate,thumbs,photo

  function setIndex(open,focus=false){
    root.classList.toggle('open',open)
    toggle.setAttribute('aria-expanded',String(open))
    toggle.textContent=open?'Close':'Works'
    if(focus)toggle.focus({preventScroll:true})
    if(phone.matches)window.scrollTo(0,0)
  }

  function showImage(i){
    if(!plate)return
    const total=thumbs.length||1
    photo=(i+total)%total
    const img=plate.querySelector('img')
    if(thumbs.length){
      thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===photo)))
      const selected=thumbs[photo].querySelector('img')
      plate.href=img.src=selected.src
      img.alt=selected.alt
      display.querySelector('.count').textContent=(photo+1)+' / '+total
    }
    plate.setAttribute('aria-label','Enlarge image. '+img.alt)
    if(dialog.open){
      const enlarged=dialog.querySelector('img')
      enlarged.src=img.src
      enlarged.alt=img.alt
      dialog.querySelector('span').textContent=(photo+1)+' / '+total
      for(const button of dialog.querySelectorAll('[data-prev],[data-next]'))button.hidden=total===1
    }
  }

  function showWork(link){
    if(dialog.open)dialog.close()
    active?.removeAttribute('aria-current')
    active=link
    active.setAttribute('aria-current','true')
    display.replaceChildren(active.nextElementSibling.content.cloneNode(true))
    root.querySelector('#position').textContent=(entries.indexOf(link)+1)+' / '+entries.length
    plate=display.querySelector('.plate')
    thumbs=Array.from(display.querySelectorAll('.strip button'))
    thumbs.forEach((button,i)=>button.onclick=()=>showImage(i))
    if(thumbs.length)display.querySelector('.count').onclick=()=>showImage(photo+1)
    if(plate&&typeof dialog.showModal==='function'){
      plate.onclick=event=>{
        if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
        event.preventDefault()
        dialog.showModal()
        showImage(photo)
      }
    }
    showImage(0)
  }

  function navigate(link){
    if(link!==active){
      history.pushState(null,'','#'+link.dataset.work)
      showWork(link)
    }
    setIndex(false,phone.matches&&root.classList.contains('open'))
  }
  function step(offset){
    navigate(entries[(entries.indexOf(active)+offset+entries.length)%entries.length])
  }
  function restore(){
    showWork(entries.find(a=>a.dataset.work===location.hash.slice(1))||initial)
    setIndex(false)
  }
  for(const link of entries)link.onclick=event=>{
    if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    event.preventDefault()
    navigate(link)
  }
  toggle.onclick=()=>setIndex(!root.classList.contains('open'))
  browse.querySelector('[data-prev]').onclick=()=>step(-1)
  browse.querySelector('[data-next]').onclick=()=>step(1)
  dialog.querySelector('[data-prev]').onclick=()=>showImage(photo-1)
  dialog.querySelector('[data-next]').onclick=()=>showImage(photo+1)
  dialog.querySelector('[data-close]').onclick=dialog.querySelector('img').onclick=()=>dialog.close()
  document.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
    const open=root.classList.contains('open')
    if(event.key==='Escape'&&open)setIndex(false,true)
    if(!open&&thumbs.length&&['ArrowLeft','ArrowRight'].includes(event.key)){
      event.preventDefault()
      showImage(photo+(event.key==='ArrowRight'?1:-1))
    }
    if(!dialog.open&&!phone.matches&&['ArrowDown','ArrowUp'].includes(event.key)){
      event.preventDefault()
      step(event.key==='ArrowDown'?1:-1)
      active.focus()
    }
  })
  phone.addEventListener('change',()=>setIndex(false))
  window.addEventListener('popstate',restore)
  restore()
  root.classList.add('ready')
})()
