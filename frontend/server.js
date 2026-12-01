/**
 * 零依赖的静态服务器 + 接口代理。
 *
 * npm run dev        起在 http://localhost:5500/
 * 后端需同时运行在   http://localhost:8080
 *
 * 页面里的 /apply /nailong /audit /confire 会被转发到后端，
 * 这样浏览器看到的始终是同一个源，不需要处理跨域。
 */

const http = require('http')
const fs = require('fs')
const path = require('path')

const ROOT = __dirname
const PORT = Number(process.env.PORT) || 5500
const BACKEND_HOST = 'localhost'
const BACKEND_PORT = Number(process.env.BACKEND_PORT) || 8080

const PROXY_PREFIXES = ['/apply', '/nailong', '/audit', '/confire', '/find']

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
}

function shouldProxy(urlPath) {
    return PROXY_PREFIXES.some(
        (prefix) => urlPath === prefix || urlPath.startsWith(prefix + '/')
    )
}

function proxy(req, res, urlPath) {
    const options = {
        hostname: BACKEND_HOST,
        port: BACKEND_PORT,
        path: req.url,
        method: req.method,
        headers: req.headers
    }

    const upstream = http.request(options, (upstreamRes) => {
        res.writeHead(upstreamRes.statusCode, upstreamRes.headers)
        upstreamRes.pipe(res)
    })

    upstream.on('error', () => {
        res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' })
        res.end(`后端没有响应（${BACKEND_HOST}:${BACKEND_PORT}），先启动 Spring Boot。`)
    })

    req.pipe(upstream)
}

function serveFile(req, res, urlPath) {
    const filePath = path.join(ROOT, urlPath)

    if (!filePath.startsWith(ROOT)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('403 Forbidden')
        return
    }

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
            res.end(`404 Not Found: ${urlPath}`)
            return
        }

        const ext = path.extname(filePath).toLowerCase()
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' })
        res.end(data)
    })
}

http.createServer((req, res) => {
    let urlPath = decodeURIComponent(req.url.split('?')[0])

    if (urlPath === '/') {
        urlPath = '/html/index.html'
    }

    if (shouldProxy(urlPath)) {
        proxy(req, res, urlPath)
        return
    }

    serveFile(req, res, urlPath)
}).listen(PORT, () => {
    console.log(`前端已启动    http://localhost:${PORT}/`)
    console.log(`接口转发目标  http://${BACKEND_HOST}:${BACKEND_PORT}`)
})
