// Minimal HTTP/HTTPS ntfy stand-in for tests. Records each request as JSON and
// always replies 200. Never reachable outside localhost.
const http = require('http')
const https = require('https')
const fs = require('fs')

function handler(req, res) {
    let body = ''
    req.on('data', (chunk) => {
        body += chunk
    })
    req.on('end', () => {
        fs.appendFileSync(
            process.env.REQUEST_LOG,
            JSON.stringify({
                method: req.method,
                url: req.url,
                headers: req.headers,
                body
            }) + '\n'
        )
        const status = req.url.includes('fail500') ? 500 : 200
        res.writeHead(status, { 'Content-Type': 'text/plain' })
        res.end(status === 200 ? 'ok' : 'fail')
    })
}

if (process.env.PORT_FILE) {
    const server = https.createServer(
        {
            key: fs.readFileSync(process.env.TLS_KEY),
            cert: fs.readFileSync(process.env.TLS_CERT)
        },
        handler
    )
    server.listen(0, '127.0.0.1', () => {
        fs.writeFileSync(process.env.PORT_FILE, String(server.address().port))
    })
}

if (process.env.HTTP_PORT_FILE) {
    const server = http.createServer(handler)
    server.listen(0, '127.0.0.1', () => {
        fs.writeFileSync(process.env.HTTP_PORT_FILE, String(server.address().port))
    })
}
