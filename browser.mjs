import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
const browser = await chromium.launch({channel:'chrome'})
const base = 'http://127.0.0.1:4278/'
const site = new URL('./site/',import.meta.url)
const files = readdirSync(site,{recursive:true}).filter(file=>file.endsWith('.html'))
const urls = [...readFileSync(new URL('sitemap.xml',site),'utf8').matchAll(/carrom-support\/(.+?)<\/loc>/g)].map(m=>m[1])
const errors = []
try {
  for(const path of [...files,'sitemap.xml']) {
    const r = await fetch(base+path)
    assert.equal(r.status,200,path)
    assert.equal(await r.text(),readFileSync(new URL(path,site),'utf8'))
  }
  const page = await browser.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  page.setDefaultTimeout(4000)
  const go = path => page.goto(base+path)
  const size = width => page.setViewportSize({width,height:850})
  const widths = [320,390,610,768,900,1360]
  for (const url of urls) {
    await go(url)
    for (const w of widths) {
      await size(w)
      const issues = await page.evaluate(()=>{
        const root=document.documentElement, bad=[]
        if(root.scrollWidth>root.clientWidth)bad.push('scroll')
        for(const img of document.images) if(!img.naturalWidth)bad.push('image')
        for(const el of document.querySelectorAll('summary,h1,h2,.editions a,.tabs a,.table,.gold,.maprow')) {
          const box=el.getBoundingClientRect()
          if(box.left<-.1||box.right>root.clientWidth+.1||el.scrollWidth>el.clientWidth+2)bad.push(el.tagName+el.textContent.slice(0,14))
        }
        const image=document.querySelector('.table').getBoundingClientRect()
        const next=document.querySelector('.editions,.maps').getBoundingClientRect()
        if(root.clientWidth<=610 && image.bottom>next.top+4)bad.push('board overlap '+Math.round(image.bottom-next.top))
        return bad
      })
      if(issues.length) errors.push([url,w,issues])
    }
  }
  console.log(files.length,'pages,',urls.length*widths.length,'layouts, issues:',errors.slice(0,24))
  await size(390)
  await go('')
  assert.equal(await page.locator('.editions a[aria-current]').getAttribute('href'),'free/en/support.html')
  await go('zh/support.html')
  assert.equal(await page.locator('.editions a[aria-current]').getAttribute('href'),'../paid/zh/support.html')
  const click = selector => page.locator(selector).first().click()
  await click('.editions a[href*="free/zh/"]')
  assert.equal(page.url(),base+'free/zh/support.html')
  await click('.faq details:nth-of-type(2) summary')
  assert(await page.locator('.faq details:nth-of-type(2) p').isVisible())
  await click('.tabs a:last-child')
  assert.equal(page.url(),base+'free/zh/privacy.html')
  assert(!await page.locator('.toc nav').isVisible())
  await click('.toc summary')
  await click('.toc a:nth-child(4)')
  assert(page.url().endsWith('#section-3'))
  await click('.language summary')
  await page.keyboard.press('Escape')
  assert(!await page.locator('.language div').isVisible())
  await click('.language summary')
  await click('.language [lang=ar]')
  assert.equal(page.url(),base+'free/ar/privacy.html')
  await click('.editions a[href*="paid/ar/"]')
  assert.equal(page.url(),base+'paid/ar/privacy.html')
  await click('footer a')
  assert.equal(await page.locator('.tabs a').first().getAttribute('href'),'../free/ar/support.html')
  await click('.maps a[href*="free/zh-Hant/support"]')
  assert.equal(page.url(),base+'free/zh-Hant/support.html')
  await size(1360)
  await go('free/zh/privacy.html')
  assert(await page.locator('.toc nav').isVisible())
  assert.deepEqual(errors,[])
  console.log('Navigation, language, FAQ, privacy, sitemap OK')
} finally { await browser.close() }
