import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { consultarBia, ErroConsulta } from './server/bia.mjs';

const LIMITE_CORPO = 12 * 1024 * 1024; // Base64, histórico e fichas já incluídos.
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png' };

function json(res, status, objeto) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(objeto));
}

async function lerCorpo(req) {
  const partes = [];
  let bytes = 0;
  for await (const parte of req.iterator({ destroyOnReturn: false })) {
    bytes += parte.length;
    if (bytes > LIMITE_CORPO) {
      req.resume();
      throw new ErroConsulta(413, 'As fotos excedem o tamanho da consulta. Use imagens menores.');
    }
    partes.push(parte);
  }
  try {
    return JSON.parse(Buffer.concat(partes).toString('utf8'));
  } catch {
    throw new ErroConsulta(400, 'A consulta deve ser enviada em JSON.');
  }
}

export function criarServidor({
  apiKey = process.env.GEMINI_API_KEY,
  modelo = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  origemSite = process.env.VESTEAI_ORIGIN,
  fetchImpl = fetch
} = {}) {
  let emUso = 0;
  return createServer(async (req, res) => {
    try {
      const caminho = new URL(req.url, 'http://localhost').pathname;
      if (caminho === '/api/bia') {
        res.setHeader('Vary', 'Origin');
        const origem = req.headers.origin;
        if (origem) {
          const mesmaOrigem = [`https://${req.headers.host}`, `http://${req.headers.host}`].includes(origem);
          if (origem !== origemSite && !mesmaOrigem) throw new ErroConsulta(403, 'Origem não permitida.');
          res.setHeader('Access-Control-Allow-Origin', origem);
        }
        if (req.method === 'OPTIONS') {
          res.writeHead(204, { 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' });
          return res.end();
        }
        if (req.method !== 'POST') throw new ErroConsulta(405, 'Use POST para consultar a Bia.');
        if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
          throw new ErroConsulta(415, 'A consulta deve ser enviada em JSON.');
        }
        if (emUso >= 8) throw new ErroConsulta(429, 'A Bia está atendendo outras consultas. Tente novamente em instantes.');
        emUso++;
        try {
          const resultado = await consultarBia(await lerCorpo(req), { apiKey, modelo, fetchImpl });
          return json(res, 200, resultado);
        } finally {
          emUso--;
        }
      }

      // Somente os arquivos públicos do site podem ser servidos.
      const arquivo = caminho === '/' ? '/index.html' : caminho;
      const publico = ['/index.html', '/style.css', '/script.js'].includes(arquivo) ||
        /^\/fotos\/(?:[\w-]+\/)*[\w-]+\.(?:jpg|png)$/.test(arquivo);
      if (!publico || !['GET', 'HEAD'].includes(req.method)) throw new ErroConsulta(404, 'Página não encontrada.');
      const conteudo = await readFile(new URL('.' + arquivo, import.meta.url));
      res.writeHead(200, { 'Content-Type': MIME[extname(arquivo)], 'X-Content-Type-Options': 'nosniff' });
      res.end(req.method === 'HEAD' ? undefined : conteudo);
    } catch (erro) {
      if (erro.code === 'ENOENT') return json(res, 404, { erro: 'Arquivo não encontrado.' });
      const esperado = erro instanceof ErroConsulta;
      json(res, esperado ? erro.status : 500, { erro: esperado ? erro.message : 'Não foi possível concluir a consulta.' });
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const porta = Number(process.env.PORT || 3000);
  criarServidor().listen(porta, '0.0.0.0', () => console.log('Veste AI disponível na porta', porta));
}
