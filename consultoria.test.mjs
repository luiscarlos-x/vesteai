import assert from 'node:assert/strict';
import test from 'node:test';
import { consultar } from './server.mjs';

process.env.GEMINI_API_KEY = 'test-only';
const foto = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=';
const pedido = {
  mensagem: 'Qual combinação para o casamento?',
  pecas: [{ nome: 'Vestido', selecionada: true, foto: 'data:image/png;base64,' + foto },
    { nome: 'Bolsa', foto: null }]
};
const retorno = ids => Response.json({ candidates: [{ content: { parts: [
  { text: JSON.stringify({ texto: 'Resposta de teste', ids }) }
] } }] });

test('envia bytes da foto, seleção e ocasião, mantendo o vínculo com a miniatura', async () => {
  const resultado = await consultar(pedido, async (url, options) => {
    const { contents } = JSON.parse(options.body);
    const parts = contents.at(-1).parts;
    assert.equal(JSON.parse(parts[0].text).selecionada, true);
    assert.deepEqual(parts[1].inlineData, { mimeType: 'image/png', data: foto });
    assert.equal(JSON.parse(parts[2].text).fotoDisponivel, false);
    assert.equal(parts.at(-1).text, pedido.mensagem);
    return retorno([0]);
  });
  assert.deepEqual(resultado.ids, [0]);
});

test('rejeita uma recomendação que referencia foto indisponível', async () => {
  await assert.rejects(consultar(pedido, async () => retorno([1])), { status: 502 });
});

test('preserva respostas sem miniatura mesmo com vestido selecionado', async () => {
  assert.deepEqual((await consultar(pedido, async () => retorno([]))).ids, []);
});

test('falha do Gemini não produz um look', async () => {
  await assert.rejects(consultar(pedido, async () => new Response(null, { status: 429 })), { status: 429 });
});
