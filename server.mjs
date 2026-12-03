import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const webhook = process.env.N8N_WEBHOOK ?? 'http://127.0.0.1:5678/webhook/aula-trilhas';
const projectZip = process.env.PROJECT_ZIP;
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.mjs', ['app.mjs', 'text/javascript; charset=utf-8']],
  ['/trilhas.mjs', ['trilhas.mjs', 'text/javascript; charset=utf-8']],
  ['/workflows/trilhas.json', ['workflows/trilhas.json', 'application/json']],
]);

function json(response, code, result) {
  response.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(result));
}

async function forward(request, response) {
  if (!request.headers['content-type']?.startsWith('application/json')) {
    return json(response, 415, { error: 'Envia os dados como JSON.' });
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 4096) {
      request.resume();
      return json(response, 413, { error: 'A solicitação ultrapassa 4 KB.' });
    }
    chunks.push(chunk);
  }

  let input;
  try {
    input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return json(response, 400, { error: 'O corpo da solicitação contém JSON inválido.' });
  }

  const upstream = await fetch(webhook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(8000),
    redirect: 'error',
  });
  if (![200, 400].includes(upstream.status)) {
    return json(response, 502, { error: 'Confere se o workflow está publicado e se a URL do webhook está correta.' });
  }
  const result = await upstream.json();
  if (typeof result?.ok !== 'boolean') {
    return json(response, 502, { error: 'O n8n devolveu uma resposta inesperada.' });
  }
  json(response, upstream.status, result);
}

createServer(async (request, response) => {
  const path = (request.url ?? '/').split('?')[0];
  try {
    if (request.method === 'GET' && path === '/api/status.json') {
      return json(response, 200, { live: true });
    }
    if (request.method === 'POST' && path === '/api/trilhas') {
      return await forward(request, response);
    }
    if (request.method === 'GET' && path === '/projeto.zip' && projectZip) {
      const body = await readFile(projectZip);
      response.writeHead(200, {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="fluxo-pronto-n8n.zip"',
      });
      return response.end(body);
    }
    const file = files.get(path);
    if (request.method !== 'GET' || !file) return json(response, 404, { error: 'Página não encontrada.' });
    const [name, contentType] = file;
    const body = await readFile(new URL('./site/' + name, import.meta.url));
    response.writeHead(200, { 'Content-Type': contentType, 'X-Content-Type-Options': 'nosniff' });
    response.end(body);
  } catch {
    if (!response.headersSent) {
      json(response, 502, { error: 'Falha ao acessar o n8n. Confere se ele está rodando e se o workflow está publicado.' });
    }
  }
}).listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1');
