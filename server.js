// Minimal static file server — no npm dependencies required.
// Serves the pre-built Vite dist from ./app/dist on $PORT (default 3000).

const http = require('http')
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, 'app', 'dist')
const PORT = process.env.PORT || 3000

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript',
  '.css':  'text/css',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.ico':  'image/x-icon',
  '.json': 'application/json',
  '.woff2':'font/woff2',
  '.woff': 'font/woff',
}

http.createServer((req, res) => {
  let urlPath = req.url.split('?')[0]
  if (urlPath === '/') urlPath = '/index.html'

  let filePath = path.join(ROOT, urlPath)

  // SPA fallback — serve index.html for unknown paths
  if (!fs.existsSync(filePath)) filePath = path.join(ROOT, 'index.html')

  const ext = path.extname(filePath)
  const contentType = MIME[ext] || 'application/octet-stream'

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404)
      res.end('Not found')
      return
    }
    res.writeHead(200, { 'Content-Type': contentType })
    res.end(data)
  })
}).listen(PORT, () => {
  console.log(`Serving app/dist on http://0.0.0.0:${PORT}`)
})
