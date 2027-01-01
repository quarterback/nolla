// Builds the public pages and the editor into dist/. Runs after vite build,
// which empties dist/ first.
import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync,rmSync,copyFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
// The branch the editor reads and publishes to. A deploy is always main.
let branch=process.env.SITE_BRANCH||'main'
if(!/^[\w./-]+$/.test(branch)||branch.startsWith('draft/'))throw Error('Build for a site branch, never a draft.')
// Addresses a project can't take, because the site already uses them.
const reserved=Object.fromEntries(['projects','desk','chat','api','editor','fonts','uploads','assets','site'].map(k=>[k,true]))
const define={__SITE_BRANCH__:JSON.stringify(branch),__RESERVED__:JSON.stringify(reserved)}
mkdirSync('dist/editor',{recursive:true})
rmSync('dist/_site',{recursive:true,force:true})
// The pages. The generator stops the build when a content file is wrong.
mkdirSync('.build',{recursive:true})
await build({entryPoints:['editor/generate.js'],outfile:'.build/generate.cjs',bundle:true,platform:'node',define,logLevel:'warning'})
execFileSync('node',['.build/generate.cjs','dist/_site'],{stdio:'inherit'})
copyFileSync('editor/site.css','dist/site.css')
copyFileSync('editor/works.css','dist/works.css')
// The editor: one page with its script and styles inside it.
const js=(await build({entryPoints:['editor/app.js'],bundle:true,write:false,minify:true,target:'es2022',define,logLevel:'warning'})).outputFiles[0].text
const hash=createHash('sha256').update(js).digest('base64')
const styles=['editor/site.css','editor/editor.css'].map(s=>read(s,'utf8')).join('\n')
const mark=read('editor/mark.svg','utf8').trim()
write('dist/editor/index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; font-src 'self'; connect-src 'self' https://api.github.com; img-src 'self' https: data: blob:; frame-src https://www.youtube-nocookie.com; media-src https: 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>Editor, 0000</title>
<link rel="icon" href="/0000.svg" type="image/svg+xml">
<style>${styles}</style></head><body>
<template id="mark">${mark}</template>
<div id="app"></div><dialog id="dialog"></dialog><div id="notice" role="status"></div>
<script>${js}</script></body></html>`)
write('dist/editor/license.txt',read('node_modules/decibel-cms/LICENSE','utf8'))
console.log('Built the editor for '+branch)
