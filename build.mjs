// No Render Static Site, a origem pública da API é definida no build.
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const saida = new URL('./dist/', import.meta.url);
let html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
if (process.env.BIA_API_ORIGIN) {
  const url = new URL(process.env.BIA_API_ORIGIN);
  if (url.protocol !== 'https:' || url.origin !== url.href.replace(/\/$/, '')) {
    throw new Error('BIA_API_ORIGIN deve ser uma origem HTTPS, sem caminho ou credenciais.');
  }
  html = html.replace('content="/api/bia"', `content="${url.origin}/api/bia"`);
}
await mkdir(saida, { recursive: true });
await writeFile(new URL('index.html', saida), html);
for (const arquivo of ['script.js', 'style.css', 'fotos']) {
  await cp(new URL(arquivo, import.meta.url), new URL(arquivo, saida), { recursive: true });
}
