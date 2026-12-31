import {describe, it, expect} from 'vitest'
import {readFileSync,readdirSync} from 'node:fs'
import {decode,encode,startProject,arrangements,problems,hasContent,address} from '../editor/site.config.js'
import {render,renderList,projectNav} from '../editor/render.js'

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
