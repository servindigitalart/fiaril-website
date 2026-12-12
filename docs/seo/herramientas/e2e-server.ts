// Local E2E harness: serves dist/ and wires POST /api/enviar to the REAL handler with a MOCK Resend sender.
// Nothing leaves this machine. Captured payloads are written to captured.json (attachments reduced to size).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const REPO = process.argv[2]; const OUT = process.argv[3]; const PORT = 4399;
const { handle } = await import(path.join(REPO, 'netlify/functions/enviar.ts'));
const captured: unknown[] = []; const mode = { fail: false };
const send = async (e: any, key: string) => {
  if (mode.fail) return { error: { name: 'application_error', statusCode: 500 } };
  captured.push({ key, ...e, html: e.html.length, attachments: e.attachments?.map((a: any) => ({ filename: a.filename, bytes: a.content.length })) });
  fs.writeFileSync(OUT, JSON.stringify(captured, null, 2)); return { id: 'mock-' + captured.length };
};
http.createServer(async (req, res) => {
  const url = new URL(req.url!, `http://localhost:${PORT}`);
  if (url.pathname === '/__mode') { mode.fail = url.searchParams.get('fail') === '1'; res.end('ok'); return; }
  if (url.pathname === '/api/enviar') {
    const chunks: Buffer[] = []; for await (const c of req) chunks.push(c as Buffer);
    const r = new Request(url, { method: req.method, headers: req.headers as any, body: req.method === 'POST' ? Buffer.concat(chunks) : undefined });
    const out = await handle(r, { send, env: { MAIL_FROM: 'Prueba <test@example.invalid>', RESEND_API_KEY: 'mock' }, ip: '127.0.0.' + Math.floor(Math.random()*250) });
    res.writeHead(out.status, Object.fromEntries(out.headers)); res.end(Buffer.from(await out.arrayBuffer())); return;
  }
  let p = path.join(REPO, 'dist', decodeURIComponent(url.pathname)); if (p.endsWith('/')) p += 'index.html';
  if (!fs.existsSync(p)) { res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }); fs.createReadStream(path.join(REPO, 'dist', '404.html')).pipe(res); return; } // as Netlify does
  const types: Record<string,string> = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.avif':'image/avif', '.jpg':'image/jpeg', '.png':'image/png', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.glb':'model/gltf-binary' };
  res.writeHead(200, { 'content-type': types[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
}).listen(PORT, () => console.log('ready ' + PORT));
