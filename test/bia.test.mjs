import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { criarServidor } from '../server.mjs';

const lerJpeg = async arquivo => 'data:image/jpeg;base64,' +
  await readFile(new URL('../fotos/closet/' + arquivo + '.jpg', import.meta.url), 'base64');
const vestido = await lerJpeg('photo-1595777457583-95e059d581b8');
const tenis = await lerJpeg('photo-1549298916-b41d501d3772');
const pecas = [
  { nome: 'Minha peça', categoria: '', selected: true, foto: vestido },
  { nome: 'Minha peça', categoria: '', selected: false, foto: tenis }
];

function saida(objeto) {
  return Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(objeto) }] } }] });
}

async function abrir(t, fetchImpl, apiKey = 'teste-local') {
  const server = criarServidor({ apiKey, fetchImpl, origemSite: 'https://closet.example' });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = 'http://127.0.0.1:' + server.address().port + '/api/bia';
  return (body, headers) => fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body)
  });
}

test('a ocasião e os pixels das duas peças com o mesmo nome chegam ao Gemini junto aos ids corretos', async t => {
  const chamadas = [];
  const postar = await abrir(t, async (url, req) => {
    chamadas.push(JSON.parse(req.body));
    assert.equal(req.headers['x-goog-api-key'], 'teste-local');
    assert.ok(!url.includes('teste-local'));
    return chamadas.length === 1 ? saida({ tipo: 'fotos', texto: '' }) :
      saida({ tipo: 'look', texto: 'Use o vestido vermelho no jantar. A saia longa valoriza a ocasião.', ids: ['p1'] });
  });
  const pedido = { mensagem: 'Um jantar.', historico: [{ pergunta: 'Quero usar este vestido.', resposta: 'Para qual ocasião?' }] };
  assert.equal((await (await postar(pedido)).json()).tipo, 'fotos');
  const primeira = chamadas[0].contents;
  assert.equal(primeira[0].parts[0].text, pedido.historico[0].pergunta);
  assert.deepEqual(primeira.at(-1).parts, [{ text: pedido.mensagem }]);
  const retorno = await (await postar({ ...pedido, pecas })).json();
  assert.deepEqual(retorno.ids, ['p1']);
  const partes = chamadas[1].contents.at(-1).parts;
  assert.deepEqual(partes.at(-1), { text: pedido.mensagem });
  for (const [i, p] of pecas.entries()) {
    const ficha = JSON.parse(partes[2 * i].text);
    assert.equal(ficha.id, 'p' + (i + 1));
    assert.equal(ficha.selecionada, p.selected);
    assert.deepEqual(partes[2 * i + 1].inlineData, { mimeType: 'image/jpeg', data: p.foto.split(',')[1] });
  }
});

test('fora de contexto e falta de ocasião produzem respostas curtas sem miniaturas', async t => {
  for (const tipo of ['fora', 'ocasiao']) {
    const postar = await abrir(t, async () => saida({ tipo, texto: 'texto do provedor a descartar' }));
    const resultado = await (await postar({ mensagem: tipo === 'fora' ? 'Me ensine Python.' : 'Monte um look.' })).json();
    assert.deepEqual(resultado.ids, []);
    assert.equal(resultado.tipo, tipo);
    assert.doesNotMatch(resultado.texto, /texto do provedor/);
    assert.ok(resultado.texto.length < 100);
  }
});

test('closet vazio ou foto selecionada ilegível não gera recomendação', async t => {
  const postar = await abrir(t, () => assert.fail('Não deveria consultar o modelo'));
  for (const itens of [[], [{ ...pecas[0], foto: null }, pecas[1]], [{ ...pecas[0], foto: 'data:image/jpeg;base64,QUJD' }]]) {
    const resultado = await (await postar({ mensagem: 'Vou a um jantar.', pecas: itens })).json();
    assert.equal(resultado.tipo, 'ajuda');
    assert.deepEqual(resultado.ids, []);
    assert.match(resultado.texto, /foto/i);
  }
});

test('rejeita ids inventados, repetidos, sem foto e looks que omitem a peça-base', async t => {
  for (const ids of [['p9'], ['p1', 'p1'], ['p1', 'p3'], ['p2']]) {
    const postar = await abrir(t, async () => saida({ tipo: 'look', texto: 'Use estas peças.', ids }));
    const itens = [...pecas, { ...pecas[1], foto: null }];
    const retorno = await postar({ mensagem: 'Look para jantar', pecas: itens });
    assert.equal(retorno.status, 502);
    assert.ok(!(await retorno.json()).ids);
  }
});

test('falhas reais de integração não viram sugestões locais', async t => {
  for (const [chave, respostaGemini, status] of [
    ['', undefined, 503],
    ['teste-local', new Response(null, { status: 429 }), 429],
    ['teste-local', new Response(null, { status: 403 }), 502],
    ['teste-local', Response.json({ candidates: [] }), 502],
    ['teste-local', Response.json({ candidates: [{ finishReason: 'MAX_TOKENS' }] }), 502]
  ]) {
    const postar = await abrir(t, async () => respostaGemini, chave);
    const retorno = await postar({ mensagem: 'Que look usar para o jantar?', pecas });
    assert.equal(retorno.status, status);
    const corpo = await retorno.json();
    assert.ok(corpo.erro);
    assert.equal(corpo.ids, undefined);
  }
});

test('a API aceita o site estático configurado e rejeita origens externas e links no lugar de fotos', async t => {
  const postar = await abrir(t, async () => saida({ tipo: 'fotos', texto: '' }));
  const permitido = await postar({ mensagem: 'Look para o jantar' }, { Origin: 'https://closet.example' });
  assert.equal(permitido.headers.get('access-control-allow-origin'), 'https://closet.example');
  const externo = await postar({ mensagem: 'Look' }, { Origin: 'https://outro.example' });
  assert.equal(externo.status, 403);
  assert.equal(externo.headers.get('access-control-allow-origin'), null);
  const semImagem = await postar({ mensagem: 'Look para o jantar', pecas: [{ ...pecas[0], foto: 'https://example.com/vestido.jpg' }] });
  assert.equal(semImagem.status, 400);
});
