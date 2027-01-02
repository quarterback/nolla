import {describe, it, expect} from 'vitest'
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {decode,encode,startProject,arrangements,problems,hasContent,address} from '../editor/site.config.js'
import {render,renderList,projectNav,cardPicture} from '../editor/render.js'

describe('Studio archive',()=>{
  const all=readdirSync('content/site').filter(s=>s.endsWith('.md')).map(s=>decode(readFileSync('content/site/'+s,'utf8')))
  const projects=all.filter(p=>p.format==='project')
  const find=key=>projects.find(p=>p.slug===key)
  it('retains the archive when the home selection changes',()=>{
    const selected=projects.find(hasContent)
    const home={format:'home',sections:[{kind:'projects',pages:selected.slug}]}
    const html=render(home,find)
    expect(html.match(/class="feature"/g)).toHaveLength(1)
    expect(html).toContain('href="'+address(selected)+'"')
    const index=renderList(projects)
    for(const project of projects.filter(hasContent))expect(index).toContain('href="'+address(project)+'"')
  })
  it('lists every project on the Projects page with a name, a year and local pictures',()=>{
    const index=renderList(projects)
    expect(index).toContain('<h1 class="t-h1">Projects</h1>')
    expect(index.match(/<li>/g)).toHaveLength(projects.length)
    for(const p of projects){
      const saved=decode(encode(p))
      for(const field of ['worksTitle','worksLine'])expect(saved[field]).toBe(p[field])
      const pic=cardPicture(saved)
      expect(pic).toBeTruthy()
      if(pic.src.startsWith('/uploads/'))expect(existsSync('public'+pic.src)).toBe(true)
      expect(pic.alt).toBeTruthy()
    }
  })
  it('keeps full pages available and escapes the phrase',()=>{
    const p={...startProject('project'),slug:'zine',title:'Full title',when:'2021',
      worksTitle:'Short title',worksLine:'A < B',sections:[{kind:'narrative',text:'Read this.'}]}
    const index=renderList([p])
    expect(index).toContain('href="/projects/zine"')
    expect(index).toContain('Short title <span class="yr">(2021)</span>')
    expect(index).toContain('A &lt; B')
    expect(render(p)).toContain('Full title')
    expect(renderList([{...p,sections:[]}])).not.toContain('href="/projects/zine"')
  })
  it('shows a picture and no projects on the front page',()=>{
    const home=all.find(p=>p.format==='home')
    const html=render(home,find)
    expect(html).toContain('<figure>')
    expect(html).not.toContain('class="feature"')
  })
  it('preserves page sections and captions after editing',()=>{
    for(const page of all){
      const saved=decode(encode(page))
      expect(problems(saved,true)).toEqual([])
      expect(render(saved,find)).toBe(render(page,find))
    }
  })
  it('starts each arrangement as an ordinary project',()=>{
    for(const type of Object.keys(arrangements)){
      const p=startProject(type)
      expect(p.format).toBe('project')
      expect(p.sections.map(b=>b.kind)).toEqual(arrangements[type][2])
      expect(hasContent(p)).toBe(false)
    }
  })
  it('uses a direct film link outside the project link and retains the year',()=>{
    const p={format:'project',title:'Film',slug:'film',video:'https://youtu.be/dwemDtD4mTk',when:'May 13, 2023',sections:[]}
    const html=render({format:'home',sections:[{kind:'projects',pages:p.slug}]},()=>p)
    expect(html).toMatch(/data-film=.*<\/a><a class="feature" href="\/projects\/film"/)
    expect(html).toContain('(2023)')
  })
  it('shows a standalone year once and preserves the place and detailed date',()=>{
    const page={...startProject('project'),title:'Example',when:'2026'}
    const html=render(page)
    expect(html.match(/2026/g)).toHaveLength(1)
    expect(html).not.toContain('class="meta"')
    expect(render({...page,place:'Portland'})).toContain('class="meta">Portland</p>')
    expect(render({...page,place:'Portland',when:'March 27, 2026'})).toContain('Portland, March 27, 2026')
  })
  it('escapes captions and never links an empty project',()=>{
    const empty={...startProject('project'),slug:'empty',title:'Empty'}
    const p={...empty,slug:'test',cover:'/photo.jpg',caption:'A < B',related:'empty'}
    expect(render(p,()=>empty)).toContain('A &lt; B')
    expect(render(p,()=>empty)).not.toContain('href="/projects/empty"')
    expect(projectNav(p,[p])).toContain('href="/projects"')
  })
})
