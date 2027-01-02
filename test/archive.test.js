import {describe, it, expect} from 'vitest'
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {decode,encode,startProject,arrangements,problems,hasContent,address} from '../editor/site.config.js'
import {render,renderList,projectNav,workImages} from '../editor/render.js'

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
  it('builds the Works index from the editor fields and local pictures',()=>{
    const home=all.find(p=>p.format==='home')
    const index=renderList(projects,home.worksStart)
    expect(index).toContain('data-start="'+home.worksStart+'"')
    for(const p of projects){
      const saved=decode(encode(p))
      for(const field of ['worksTitle','worksLine','worksCredit','worksOrder']){
        expect(saved[field]).toBe(p[field])
      }
      for(const {src,alt} of workImages(saved)){
        if(src.startsWith('/uploads/'))expect(existsSync('public'+src)).toBe(true)
        expect(alt).toBeTruthy()
      }
    }
  })
  it('orders existing images once and keeps new gallery uploads',()=>{
    const p={...startProject('project'),cover:'/a.jpg',coverAlt:'A',worksOrder:'gone.jpg, b.jpg',
      sections:[{kind:'gallery',items:[{src:'/b.jpg',alt:'B'},{src:'/a.jpg'},{src:'/c.jpg',alt:'C'}]}]}
    expect(workImages(p)).toEqual([{src:'/b.jpg',alt:'B'},{src:'/a.jpg',alt:'A'},{src:'/c.jpg',alt:'C'}])
    expect(p.sections[0].items[0].src).toBe('/b.jpg')
  })
  it('keeps full pages available and escapes archive text',()=>{
    const p={...startProject('project'),slug:'zine',title:'Full title',when:'2021',
      worksTitle:'Short title',worksLine:'A < B',worksCredit:'R & S',sections:[{kind:'narrative',text:'Read this.'}]}
    const index=renderList([p])
    expect(index).toContain('href="/projects/zine">Short title</a>')
    expect(index).toContain('A &lt; B')
    expect(index).toContain('R &amp; S, 2021')
    expect(index).toContain('Read work')
    expect(render(p)).toContain('Full title')
    expect(renderList([{...p,sections:[]}])).not.toContain('href="/projects/zine"')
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
  it('escapes captions and never links an empty project',()=>{
    const empty={...startProject('project'),slug:'empty',title:'Empty'}
    const p={...empty,slug:'test',cover:'/photo.jpg',caption:'A < B',related:'empty'}
    expect(render(p,()=>empty)).toContain('A &lt; B')
    expect(render(p,()=>empty)).not.toContain('href="/projects/empty"')
    expect(projectNav(p,[p])).toContain('href="/projects"')
  })
})
