# Veste AI

> Consultoria de estilo inteligente, Monte looks com as roupas que você já tem, com inteligência artificial

## Sobre o Projeto

**Veste AI** é um web app de consultoria de moda digital que usa inteligência artificial (Google Gemini) para sugerir combinações de roupas personalizadas com base nas peças que o usuário já possui e na ocasião desejada, combinando o melhor look. O objetivo principal é oferecer uma opção de testar diferentes looks de forma rápida e prática, diminuindo o tempo de escolha do usuário. A ideia pode ser ofertada diretamente para o usuário final, quanto para o mercado de varejo de roupa e moda em geral. Neste protótipo, nos concentramos em criar uma versão mínima viável 100% utilizável. Nosso foco, será integrar um sistema de Realidade Aumentada (RV) para que, o usuário possa, literalmente, se vestir. 

### Produto Digital Oferecido
- **Look Express** (R$ 14,90) — 5 combinações para evento único
- **Closet Inteligente Pro** (R$ 29,90/mês) — Sugestões diárias + consultoria 24h
- **Guia Armário Cápsula** (R$ 49,90) — E-book interativo com 30 looks

## Tecnologias Utilizadas

| Tecnologia | Uso |
|---|---|
| HTML5 | Estrutura semântica da página |
| CSS3 | Design responsivo, Flexbox, Grid, animações |
| JavaScript | Interatividade, integração com API |
| Google Gemini API | Análise visual das fotos e sugestões por ocasião |
| Node.js 22+ | API da Bia e servidor local |
| Google Fonts (Inter) | Tipografia moderna |

## Como experimentar

1. Na pasta do projeto, defina `GEMINI_API_KEY` no ambiente do servidor. Para desenvolvimento, também pode criar um arquivo local `.env` com essa variável e iniciar com `node --env-file=.env server.mjs`. Gere uma chave nova no [Google AI Studio](https://aistudio.google.com/apikey).
2. Com a variável já exportada, execute `npm start` e abra [localhost:3000](http://localhost:3000). O projeto usa Node.js 22 ou superior e os módulos nativos do Node.
3. Em **Meu Closet**, selecione uma peça ou use **Adicionar fotos**. Abra **Montar look com a Bia** e diga, por exemplo, “Quero usar esse vestido num jantar à noite. O que combina com ele?”.
4. Para rodar os testes de integração locais com o Gemini simulado, execute `npm test`.

## Como a Bia escolhe as peças

O closet é salvo no navegador em `localStorage`, na chave `vesteai_closet`. O próprio site serve as seis fotos de demonstração do Unsplash. As peças adicionadas pelo usuário ficam nesse navegador.

O chat primeiro identifica o pedido. Uma dúvida sobre o site recebe resposta curta. Para um look sem ocasião definida, a Bia pergunta qual é o evento. Quando precisa ver as roupas, o navegador envia à API as fotos do closet, a seleção e a pergunta. O servidor associa cada foto a um identificador e repassa seus pixels ao Gemini. As miniaturas correspondem aos identificadores devolvidos para aquela consulta. Uma falha ao ler a peça selecionada ou ao consultar o Gemini aparece no chat.

O modelo padrão é `gemini-3.5-flash-lite`. A variável opcional `GEMINI_MODEL` permite usar outro modelo com entrada de imagens e saída estruturada compatível com `generateContent`. [Documentação do modelo](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite).

## Publicação no Render

O serviço Node atende tanto a página quanto `POST /api/bia`. Para publicar tudo em uma origem, use um **Web Service** com build `node --check server.mjs`, início `npm start` e `GEMINI_API_KEY` no ambiente desse serviço.

Para preservar o endereço do site estático e o closet já salvo pelos visitantes, use a seguinte configuração.

| Serviço | Configuração |
|---|---|
| Web Service da API | Mesmo repositório e versão do frontend. Início `npm start`. Defina `GEMINI_API_KEY` como segredo e `VESTEAI_ORIGIN=https://vesteai-e2wr.onrender.com`. |
| Static Site existente | Build `npm run build`, pasta publicada `dist`. Defina `BIA_API_ORIGIN` com a origem HTTPS pública do Web Service da API e refaça o build. |

O frontend usa apenas o endereço público da API. Substitua a chave que estava no JavaScript anterior e desative a credencial antiga no Google AI Studio. [Gerenciamento de chaves](https://ai.google.dev/gemini-api/docs/api-key).

[Site Veste AI no Render](https://vesteai-e2wr.onrender.com/)

## Equipe

| Integrante | Responsabilidade |
|---|---|
| Pedro Rodrigues | Seções Closet/Planos/Cadastro + CSS responsivo |
| Luís Carlos | JavaScript, API Gemini + README + CSS Header/Hero |

##  Licença

Projeto acadêmico — Faculdade Estadual Piauí (PIT) - Bacharelado em IA — AV3 2026.
