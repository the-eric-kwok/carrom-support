import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('./site/',import.meta.url)))
const base = 'https://the-eric-kwok.github.io/carrom-support/'
const read = file => readFileSync(file,'utf8')
const files = new Set(readdirSync('.', {recursive:true}))
const routes = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])
const unique = new Set(routes)
const canonicals = new Set()
let links = 0, pages = 0
assert.equal(unique.size, routes.length)
for (const file of files) {
  if (!file.endsWith('.html')) continue
  pages++
  const html = read(file)
  assert(!/undefined|\[object Object\]/.test(html),file)
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)[1]
  assert(unique.has(canonical),file)
  if (base + file === canonical) canonicals.add(canonical)
  for (const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = new URL(href,base+file)
    if (!target.href.startsWith(base)) {
      assert.match(href,/^(https:|mailto:)/,file+' '+href)
      continue
    }
    const path = target.href.slice(base.length).split('#')[0]
    assert(files.has(path),file+' → '+path)
    if(target.hash) assert(read(path).includes('id="'+target.hash.slice(1)+'"'),file+' '+href)
    links++
  }
  const alternates = [...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
  assert.equal(new Set(alternates.map(m=>m[1])).size,9)
  for (const [,lang,url] of alternates) {
    assert(unique.has(url),url)
    const translated = read(url.slice(base.length))
    assert(translated.includes('rel="alternate" hreflang="'+html.match(/html lang="([^"]+)"/)[1]+'" href="'+canonical+'"'),url)
    if (lang!=='x-default') assert(translated.includes('html lang="'+lang+'"'),url)
  }
  if(file.endsWith('privacy.html')) {
    assert.equal(html.includes('AdMob'),file.startsWith('free/'),file)
    assert(html.includes(file.startsWith('free/')?'2026-12-24':'2026-12-20'),file)
  }
}
assert.deepEqual(unique,canonicals)
for (const locale of readdirSync('../content').map(f=>f.split('.')[0])) {
  for (const type of ['support','privacy']) {
    const path = locale+'/'+type+'.html'
    assert(files.has(path))
    for (const edition of ['free','paid']) assert(unique.has(base+edition+'/'+path))
  }
  assert(unique.has(base+locale+'/sitemap.html'))
}
console.log({pages,links,canonical:unique.size})
