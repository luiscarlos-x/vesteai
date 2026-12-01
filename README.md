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
| Google Gemini API | IA generativa para sugestões de looks |
| Google Fonts (Inter) | Tipografia moderna |

## Estrutura de Arquivos

```
📁 veste-ai/
 ├── 📄 index.html   — Estrutura completa (Header, 4 Seções, Rodapé)
 ├── 📄 style.css    — Visual minimalista, responsivo
 ├── 📄 script.js    — Interação, chat com IA (Gemini API)
 └── 📄 README.md    — Este arquivo
```

## Como Usar

1. Use Node.js 22 ou superior e configure `GEMINI_API_KEY` no ambiente do servidor.
2. Execute `npm start` e abra http://localhost:3000. Para os testes, execute `npm test`.
3. No Render, o serviço deve executar `npm start` como Web Service Node. A porta vem de `PORT`. Se necessário, configure `GEMINI_MODEL` com um modelo multimodal compatível com generateContent e saída JSON.
4. Selecione uma peça no closet e informe a ocasião. As fotos vêm do armazenamento local do navegador e são enviadas pela API do site ao Gemini durante a consulta.

## RENDER SERVER 
  **Acesse o site Veste AI via Render**
  
 LINK: https://vesteai-e2wr.onrender.com/

## Persona da IA

A assistente **Bia** é a Personal Stylist virtual do Veste AI. Ela responde apenas sobre moda, roupas e estilo, recusando educadamente outros assuntos.

## Equipe

| Integrante | Responsabilidade |
|---|---|
| Pedro Rodrigues | Seções Closet/Planos/Cadastro + CSS responsivo |
| Luís Carlos | JavaScript, API Gemini + README + CSS Header/Hero |

##  Licença

Projeto acadêmico — Faculdade Estadual Piauí (PIT) - Bacharelado em IA — AV3 2026.
