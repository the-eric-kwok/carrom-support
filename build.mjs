import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, relative } from 'node:path/posix'
import { fileURLToPath } from 'node:url'
import { icon } from './icons.mjs'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const base = 'https://the-eric-kwok.github.io/carrom-support/'
const languages = ['en', 'zh', 'zh-Hant', 'ar', 'hi', 'bn', 'ur', 'bo']
const copies = Object.fromEntries(languages.map(id => [id, JSON.parse(readFileSync('content/' + id + '.json'))]))
const tag = id => id === 'zh' ? 'zh-Hans' : id
const editions = ['free', 'paid']
const defaultEdition = editions[0]
const types = ['support', 'privacy']
const route = (id, edition, type) => type === 'sitemap' ? id + '/sitemap.html' : [edition, id, type + '.html'].join('/')
const mail = 'eric_kwoc@icloud.com'
const urls = []
function save(path, html) {
  mkdirSync(dirname('site/' + path), { recursive: true })
  writeFileSync('site/' + path, html.replace(/[ \t]+$/gm, ''))
}

function support(d, free) {
  const items = free ? [...d.extra, ...d.faq] : d.faq
  return `<div class="columns">
  <section class="paper faq">
    <h2>${icon('chat')}${d.questions}</h2>
    ${items.map(([q, answer], i) => `<details${i ? '' : ' open'}><summary>${q}</summary>${answer}</details>`).join('\n    ')}
  </section>
  <aside class="panel contact">
    <h2>${icon('mail')}${d.contact}</h2>
    ${d.description}
    <a class="gold" dir="ltr" href="mailto:${mail}">${mail}</a>
  </aside>
</div>`
}

function privacy(d, free) {
  const parts = free ? [...d.free, d.paid.at(-1)] : d.paid
  const date = free ? '2026-12-24' : '2026-12-20'
  return `<div class="columns policy">
  <details class="panel toc">
    <summary>${icon('list')}${d.contents}${icon('down')}</summary>
    <nav>
    ${parts.map(([heading], i) => `<a href="#section-${i}">${heading}</a>`).join('\n    ')}
    </nav>
  </details>
  <article class="paper">
    <p class="date">${d.effective} <time datetime="${date}" dir="ltr">${date}</time>${free ? ' · <bdi>iOS / Android</bdi>' : ''}</p>
    ${free ? '<p>' + d.scope + '</p>' : ''}
    ${parts.map(([heading, body], i) => `<section id="section-${i}"><h2>${heading}</h2>${body}</section>`).join('\n    ')}
  </article>
</div>`
}

function sitemap(d, link) {
  return `<div class="maps">${editions.map(e => `<section class="paper">
    <h2>${icon(e === 'paid' ? 'crown' : 'player')}${d[e + 'Label']}</h2>
    ${languages.map(l => `<div class="maprow"><bdi lang="${tag(l)}">${copies[l].name}</bdi>
      ${types.map(t => `<a href="${link(l,e,t)}" hreflang="${tag(l)}">${d[t]}</a>`).join(' ')}
    </div>`).join('\n    ')}
  </section>`).join('')}</div>`
}

function render(id, edition, type, file = route(id, edition, type)) {
  const d = copies[id]
  const free = edition === 'free'
  const map = type === 'sitemap'
  const path = route(id, edition, type)
  const canonical = base + path
  const local = target => relative(dirname(file), target)
  const link = (l = id, e = edition, t = type) => local(route(l, e, t))
  const current = active => active ? ' aria-current="page"' : ''
  const title = [d[type], ...(map ? [] : [d[edition + 'Label']]), d.brand].join(' · ')
  const description = map ? d.brand + ' · ' + d.freeLabel + ' · ' + d.paidLabel + ' · ' + d.support + ' · ' + d.privacy
    : type === 'privacy' ? free ? d.scope : d.paid.map(([h]) => h).join(' · ')
    : [d.brand, d[edition+'Label'], (free ? d.extra : d.faq)[0][0], d.contact].join(' · ')
  const alternate = l => base + route(l,edition,type)
  if (file === path) urls.push(canonical)
  save(file, `<!doctype html>
<html lang="${tag(id)}" dir="${['ar','ur'].includes(id) ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#042e31">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
${languages.map(l => `<link rel="alternate" hreflang="${tag(l)}" href="${alternate(l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${alternate('en')}">
<link rel="icon" href="${local('assets/queen.webp')}">
<link rel="stylesheet" href="${local('style.css')}">
<script defer src="${local('menu.js')}"></script>
</head>
<body>
<header><div class="wrap bar">
  <a class="brand" href="${link(id,edition,'support')}"><img src="${local('assets/logo.webp')}" width="560" height="222" alt="Carrom"></a>
  <nav class="tabs">${types.map(t => `<a href="${link(id,edition,t)}"${current(t===type)}>${icon(t === 'support' ? 'book':'shield')}${d[t]}</a>`).join('')}</nav>
  <details class="language"><summary>${icon('globe')}${d.name}${icon('down')}</summary>
    <div>${languages.map(l => `<a dir="auto" lang="${tag(l)}" hreflang="${tag(l)}" href="${link(l)}"${current(l===id)}>${copies[l].name}</a>`).join('')}</div>
  </details>
</div></header>
<main class="wrap">
  <div class="hero${map ? ' compact' : ''}">
    <div class="intro">
      <p class="eyebrow">${d.brand}</p>
      <h1>${d[type]}</h1>
      ${map ? '' : `<nav class="editions">${editions.map(e => `<a href="${link(id,e)}"${current(e===edition)}>${icon(e === 'paid' ? 'crown' : 'player')}${d[e+'Label']}</a>`).join('')}</nav>`}
    </div>
    <img class="table" src="${local('assets/table.webp')}" alt="" width="1500" height="900">
  </div>
  ${map ? sitemap(d,link) : type === 'privacy' ? privacy(d,free) : support(d,free)}
</main>
<footer class="wrap"><bdi>© 2026 Yaoming Guo</bdi><a href="${link(id,edition,'sitemap')}"${current(map)}>${icon('map')}${d.sitemap}</a></footer>
</body>
</html>
`)
}

for (const id of languages) {
  for (const e of editions) for (const t of types) {
    render(id, e, t)
    // 已上架应用和商店仍使用原来的付费版地址。
    if (e === 'paid') render(id, e, t, id + '/' + t + '.html')
  }
  render(id,defaultEdition,'sitemap')
}
for (const e of editions) render('en',e,'support',e + '/index.html')
render('en',defaultEdition,'support','index.html')
render('en',defaultEdition,'sitemap','sitemap.html')
save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => '  <url><loc>' + url + '</loc></url>').join('\n')}
</urlset>
`)
save('.nojekyll','')
