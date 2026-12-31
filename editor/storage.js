import {GitHubAdapter,GitHubNotFound} from 'decibel-cms/src/core/storage'
import {ensureDraftBranch,publishDraft,listDraftSlugs,draftBranchName} from 'decibel-cms/src/core/drafts'
import {pages,site,validKey,encode,decode,problems} from './site.config.js'

const repo=site.repo, target=repo.branch
// Isolate test-branch drafts from drafts made after the editor ships.
const group=target==='main'?pages.name:pages.name+'-'+target.replace(/[^a-z0-9_-]/gi,'-')
const credentials=new WeakMap()
export function connection(token){
  // The adapter calls the repository `repo`. The site config calls it `name`.
  const adapter=new GitHubAdapter({owner:repo.owner,repo:repo.name,branch:repo.branch,token})
  credentials.set(adapter,token)
  return adapter
}
// Unpublished branch images have no deployed URL. Read only this repo's
// uploaded raster images, and keep the credential out of the document.
export async function fetchImages(doc,gh){
  const pending={}
  const paths=new Set(doc.source.match(/\/uploads\/[a-f0-9-]+\.(?:png|jpeg|webp|avif|gif)/g)||[])
  for(const path of paths){
    const url='https://api.github.com/repos/'+repo.owner+'/'+repo.name+'/contents/public'+path+'?ref='+encodeURIComponent(doc.branch)
    const res=await fetch(url,{headers:{Accept:'application/vnd.github.raw+json',Authorization:'Bearer '+credentials.get(gh)}})
    if(res.ok)pending[path]=await res.blob()
  }
  return pending
}
const keyOf=key=>{
  if(!validKey(key)) throw Error('Invalid page address.')
  return pages.folder+'/'+key+'.md'
}
export async function entries(gh){
  const [files,drafts]=await Promise.all([gh.list(pages.folder,{extensions:['md']}),listDraftSlugs(gh,group)])
  const published=new Set(files.map(f=>f.name.slice(0,-3)))
  return [...new Set([...drafts,...published])].filter(validKey)
    .map(key=>({key,draft:drafts.includes(key),published:published.has(key)}))
}
export async function openPage(gh,key,draft){
  const branch=draft?draftBranchName(group,key):target
  const file=await gh.read(keyOf(key),{branch})
  const page=decode(file.content)
  page.slug=key
  return {page,key,sha:file.sha,draft,branch,source:file.content}
}
export async function saveDraft(gh,doc,files){
  const page=doc.page,key=page.slug
  const errors=problems(page)
  if(errors.length)throw Error(errors.join(' '))
  if(doc.key && doc.key!==key)throw Error('The address is fixed after the first save.')
  const path=keyOf(key)
  if(!doc.key){
    const other=(await entries(gh)).find(d=>d.key===key)
    if(other){
      try{
        await openPage(gh,key,other.draft)
        throw Error('That page already exists. Open it from Saved pages or choose another address.')
      }catch(e){if(!(e instanceof GitHubNotFound))throw e}
    }
  }
  const branch=await ensureDraftBranch(gh,target,group,key)
  if(doc.key){
    const previous=await gh.read(path,{branch})
    if(previous.sha!==doc.sha)throw Error('A newer version is on GitHub. Your local copy is safe. Reopen the GitHub version before saving.')
  }
  const content=encode(page)
  for(const [url,file] of Object.entries(files)){
    if(!content.includes(url))continue
    if(!/^\/uploads\/[\da-f-]+\.(png|jpe?g|webp|gif|avif)$/.test(url))throw Error('Unsupported image path.')
    const media='public'+url
    if(!(await gh.list(site.media.folder,{branch})).some(item=>item.path===media)){
      await gh.uploadBinary(media,await file.arrayBuffer(),{branch,message:'Add an image for '+key})
    }
  }
  const result=await gh.write(path,content,{branch,sha:doc.sha,message:'Save draft of '+key})
  return {key,sha:result.sha,source:content,draft:true,branch}
}
export async function publish(gh,doc){
  if(!doc.draft||doc.key!==doc.page.slug||doc.source!==encode(doc.page))throw Error('Save your latest changes first.')
  const errors=problems(doc.page,true)
  if(errors.length)throw Error(errors.join(' '))
  const branch=draftBranchName(group,doc.key)
  const head=await gh.getBranchSha(branch)
  const file=await gh.read(keyOf(doc.key),{branch})
  if(!head || file.sha!==doc.sha || file.content!==doc.source)throw Error('The draft changed. Reopen it before publishing.')
  // Pin the merge to the revision checked above, including concurrent saves.
  const guarded=Object.create(gh)
  let first=true
  guarded.getBranchSha=async name=>{
    if(first&&name===branch){first=false;return head}
    return gh.getBranchSha(name)
  }
  return publishDraft(guarded,target,group,doc.key)
}

export function local(mode,id,record){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('site-0000-'+target,1)
    req.onupgradeneeded=()=>req.result.createObjectStore('pages')
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>{
      const db=req.result
      const tx=db.transaction('pages',mode==='list'?'readonly':'readwrite')
      const store=tx.objectStore('pages')
      const op=mode==='list'?store.getAll():mode==='delete'?store.delete(id):store.put(record,id)
      tx.oncomplete=()=>{db.close();resolve(op.result)}
      tx.onabort=()=>{db.close();reject(tx.error)}
    }
  })
}
