const http = require('http');
const fs = require('fs');
const path = require('path');
const port = Number(process.env.PORT || 52052);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('端口必须在 1–65535 之间，建议使用 52052。');
http.createServer((req, res) => {
  let name;
  try { name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { res.writeHead(400).end(); return; }
  const file = path.resolve(__dirname, '.' + (name === '/' ? '/index.html' : name));
  if (!file.startsWith(__dirname + path.sep)) { res.writeHead(403).end(); return; }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) { res.writeHead(404).end('Not found'); return; }
    res.setHeader('Content-Type', ({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.mp3':'audio/mpeg','.m4a':'audio/mp4'})[path.extname(file)] || 'application/octet-stream');
    res.setHeader('Accept-Ranges', 'bytes');
    let start=0, end=stat.size-1;
    if (req.headers.range) {
      const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (!match || (!match[1] && !match[2])) { res.writeHead(416, {'Content-Range':`bytes */${stat.size}`}).end(); return; }
      if (!match[1]) start=Math.max(0,stat.size-Number(match[2]));
      else { start=Number(match[1]); if(match[2]) end=Math.min(end,Number(match[2])); }
      if (start>end || start>=stat.size) { res.writeHead(416, {'Content-Range':`bytes */${stat.size}`}).end(); return; }
      res.statusCode=206;
      res.setHeader('Content-Range',`bytes ${start}-${end}/${stat.size}`);
    }
    res.setHeader('Content-Length', Math.max(0,end-start+1));
    if (req.method==='HEAD' || stat.size===0) { res.end(); return; }
    const stream=fs.createReadStream(file,{start,end});
    stream.on('error',()=>res.destroy());
    res.on('close',()=>stream.destroy());
    stream.pipe(res);
  });
}).listen(port, '0.0.0.0', () => console.log(`Birthday world: http://localhost:${port}`));
