import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const types = { html: 'text/html', webp: 'image/webp', css: 'text/css', js: 'text/javascript', xml: 'application/xml' }
const root = new URL('./site/', import.meta.url)
createServer(async (req,res) => {
  const path = new URL(req.url, 'http://localhost').pathname
  const file = new URL('.' + (path.endsWith('/') ? path + 'index.html' : path), root)
  const type = types[file.pathname.split('.').pop()]
  try {
    if (!type || !file.href.startsWith(root.href)) throw Error()
    const data = await readFile(file)
    res.writeHead(200, {'Content-Type': type, 'Cache-Control': 'no-store'})
    res.end(data)
  } catch {
    res.writeHead(404).end('404')
  }
}).listen(4278, '127.0.0.1', () => console.log('http://127.0.0.1:4278/paid/zh/support.html'))
