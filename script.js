// ===== VESTE AI — script.js =====

// ============================================================
// 1. CLOSET — Carrossel Horizontal de Roupas
// ============================================================

const STORAGE_KEY = 'vesteai_closet';

// Fotos do catálogo distribuídas com o site. O identificador Unsplash permite reconhecer closets antigos.
const CATALOGO = [
  { foto: 'photo-1541099649105-f69ad21f3246', nome: 'Calça jeans com aplicações', antigo: 'Calça Jeans', categoria: 'Parte de Baixo' },
  { foto: 'photo-1596755094514-f87e34085b2c', nome: 'Camisa azul estampada', antigo: 'Camisa Branca', categoria: 'Parte de Cima' },
  { foto: 'photo-1591047139829-d91aecb6caea', nome: 'Jaqueta terracota', antigo: 'Blazer Preto', categoria: 'Terceira Peça' },
  { foto: 'photo-1549298916-b41d501d3772', nome: 'Tênis caramelo', antigo: 'Tênis Casual', categoria: 'Calçado' },
  { foto: 'photo-1595777457583-95e059d581b8', nome: 'Vestido longo vermelho', antigo: 'Vestido Minimalista', categoria: 'Peça Única' },
  { foto: 'photo-1539533018447-63fcce2678e3', nome: 'Sobretudo caramelo', antigo: 'Sobretudo Bege', categoria: 'Terceira Peça' }
];

const carousel = document.getElementById('closet-carousel');
const btnPrev = document.querySelector('.carousel-prev');
const btnNext = document.querySelector('.carousel-next');
const btnAddRoupa = document.getElementById('btn-add-roupa');
const inputAddRoupa = document.getElementById('input-add-roupa');
const closetStatus = document.getElementById('closet-status');
let closetItems = carregarCloset();

function carregarCloset() {
  try {
    const salvas = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(salvas)) {
      return salvas.filter(p => typeof p?.img === 'string').map(p => {
        const origem = p.img.split('?')[0];
        const exemplo = CATALOGO.find(item => origem === 'https://images.unsplash.com/' + item.foto);
        const nome = typeof p.nome === 'string' && p.nome.trim() ? p.nome : 'Peça sem nome';
        return {
          nome: exemplo && nome === exemplo.antigo ? exemplo.nome : nome,
          categoria: typeof p.categoria === 'string' ? p.categoria : '',
          img: exemplo ? 'fotos/closet/' + exemplo.foto + '.jpg' : p.img,
          selected: p.selected === true
        };
      });
    }
  } catch { /* Sem closet legível, começa com o catálogo de demonstração. */ }
  return CATALOGO.map(p => ({ nome: p.nome, categoria: p.categoria, img: 'fotos/closet/' + p.foto + '.jpg', selected: false }));
}

function salvarCloset() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(closetItems));
    closetStatus.textContent = '';
  } catch {
    closetStatus.textContent = 'O navegador não conseguiu salvar a alteração. Ela vale apenas nesta aba.';
  }
}

// --- Renderizar carrossel editorial ---
function renderCarrossel() {
  carousel.innerHTML = '';

  if (closetItems.length === 0) {
    carousel.innerHTML = '<p class="closet-empty">Seu closet está vazio. Adicione peças clicando no botão abaixo!</p>';
    return;
  }

  closetItems.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'roupa-card';
    card.dataset.index = index;
    if (item.selected) card.classList.add('selected');

    card.innerHTML = `
      <img class="roupa-card-bg" loading="lazy">
      <div class="roupa-card-overlay">
        <span class="selo-selecionado">✓ Selecionado</span>
        <button class="btn-remove-roupa" title="Remover peça">&times;</button>
        <div class="roupa-card-label">
          <span class="roupa-card-cat"></span>
          <span class="roupa-card-nome"></span>
        </div>
      </div>
    `;
    const imagem = card.querySelector('img');
    imagem.src = item.img;
    imagem.alt = item.nome;
    card.querySelector('.roupa-card-cat').textContent = item.categoria;
    card.querySelector('.roupa-card-nome').textContent = item.nome;

    // Clique no card → seleciona/deseleciona
    card.addEventListener('click', (e) => {
      if (e.target.closest('.btn-remove-roupa')) return;
      item.selected = !item.selected;
      card.classList.toggle('selected', item.selected);
      salvarCloset();
    });

    // Botão remover
    card.querySelector('.btn-remove-roupa').addEventListener('click', (e) => {
      e.stopPropagation();
      closetItems.splice(index, 1);
      salvarCloset();
      renderCarrossel();
    });

    carousel.appendChild(card);
  });
}

// --- Navegação do carrossel ---
btnPrev.addEventListener('click', () => {
  carousel.scrollBy({ left: -280, behavior: 'smooth' });
  pausarAutoScroll();
});

btnNext.addEventListener('click', () => {
  carousel.scrollBy({ left: 280, behavior: 'smooth' });
  pausarAutoScroll();
});

// --- Auto-scroll contínuo do carrossel com retorno suave ---
let autoScrollInterval = null;
let autoScrollPaused = false;
let isResetting = false;

function iniciarAutoScroll() {
  if (autoScrollInterval) return;
  autoScrollInterval = setInterval(() => {
    if (autoScrollPaused || isResetting) return;

    const maxScroll = carousel.scrollWidth - carousel.clientWidth;
    if (maxScroll <= 0) return;

    // Detecta o fim da arara com margem de segurança de 4px
    if (carousel.scrollLeft >= maxScroll - 4) {
      isResetting = true;
      setTimeout(() => {
        carousel.scrollTo({ left: 0, behavior: 'smooth' });
        setTimeout(() => {
          isResetting = false;
        }, 1200);
      }, 1000);
      return;
    }

    carousel.scrollLeft += 1;
  }, 35);
}

function pausarAutoScroll() {
  autoScrollPaused = true;
  clearTimeout(window._autoScrollResumeTimer);
  window._autoScrollResumeTimer = setTimeout(() => {
    autoScrollPaused = false;
  }, 4000);
}

// Pausa o auto-scroll durante interação com mouse ou toque
carousel.addEventListener('mouseenter', () => { autoScrollPaused = true; });
carousel.addEventListener('mouseleave', () => {
  clearTimeout(window._autoScrollResumeTimer);
  window._autoScrollResumeTimer = setTimeout(() => {
    if (!isResetting) autoScrollPaused = false;
  }, 1500);
});
carousel.addEventListener('touchstart', () => { pausarAutoScroll(); }, { passive: true });
carousel.addEventListener('touchend', () => { pausarAutoScroll(); }, { passive: true });

// Inicia o auto-scroll suavemente
setTimeout(iniciarAutoScroll, 1500);

// --- Adicionar roupas (câmera / galeria) ---
btnAddRoupa.addEventListener('click', () => {
  inputAddRoupa.click();
});

inputAddRoupa.addEventListener('change', async () => {
  const arquivos = Array.from(inputAddRoupa.files);
  inputAddRoupa.value = '';
  for (const arquivo of arquivos) {
    const origem = URL.createObjectURL(arquivo);
    try {
      const img = await prepararFoto(origem);
      const nome = prompt('Nome da peça', arquivo.name.replace(/\.[^.]+$/, '')) || 'Peça nova';
      const categoria = prompt('Categoria da peça (opcional)', '') || '';
      closetItems.push({ nome, categoria, img, selected: false });
      salvarCloset();
      renderCarrossel();
    } catch {
      closetStatus.textContent = 'Não consegui abrir essa foto. Escolha outra imagem da peça.';
    } finally {
      URL.revokeObjectURL(origem);
    }
  }
});

// Lê os pixels completos da foto, sem o recorte visual do carrossel.
async function prepararFoto(origem) {
  if (/^data:image\/svg/i.test(origem)) throw new Error('A peça tem apenas uma ilustração.');
  const imagem = new Image();
  imagem.crossOrigin = 'anonymous';
  imagem.src = origem;
  const prazo = setTimeout(() => imagem.removeAttribute('src'), 15000);
  try {
    await imagem.decode();
  } finally {
    clearTimeout(prazo);
  }
  const escala = Math.min(1, 640 / Math.max(imagem.naturalWidth, imagem.naturalHeight));
  // As fotos de usuários já comprimidas mantêm os bytes originais.
  if (escala === 1 && origem.startsWith('data:image/jpeg;base64,')) return origem;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(imagem.naturalWidth * escala));
  canvas.height = Math.max(1, Math.round(imagem.naturalHeight * escala));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(imagem, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

// Inicializar carrossel
renderCarrossel();

// ============================================================
// 2. WIDGET FLUTUANTE — CHAT DA BIA
// ============================================================

const biaFab = document.getElementById('bia-fab');
const biaChatWindow = document.getElementById('bia-chat-window');
const biaChatClose = document.getElementById('bia-chat-close');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');

// Toggle abrir/fechar chat flutuante
biaFab.addEventListener('click', () => {
  biaChatWindow.classList.toggle('hidden');
  if (!biaChatWindow.classList.contains('hidden')) {
    chatInput.focus();
  }
});

biaChatClose.addEventListener('click', () => {
  biaChatWindow.classList.add('hidden');
});

// ============================================================
// 3. ASSISTENTE BIA — INTEGRAÇÃO GEMINI & GUARDA-ROUPA VIRTUAL
// ============================================================

const endpointBia = document.querySelector('meta[name="bia-endpoint"]').content;
const historico = [];

document.getElementById('btn-montar-look').addEventListener('click', () => {
  biaChatWindow.classList.remove('hidden');
  chatInput.focus();
});

async function perguntar(mensagem, pecas) {
  const response = await fetch(endpointBia, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mensagem, historico, pecas })
  });
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('O chat não conseguiu acessar a API da Bia. Verifique a conexão com o serviço.');
  }
  const dados = await response.json();
  if (!response.ok) throw new Error(dados.erro || 'A Bia não conseguiu concluir a consulta.');
  if (typeof dados.texto !== 'string' || !Array.isArray(dados.ids)) {
    throw new Error('A API da Bia retornou uma resposta incompleta. Tente novamente.');
  }
  return dados;
}

chatForm.addEventListener('submit', async e => {
  e.preventDefault();
  const mensagem = chatInput.value.trim();
  if (!mensagem || chatInput.disabled) return;
  // A seleção e a ordem pertencem a este turno, mesmo que o closet mude durante a análise.
  const closet = closetItems.map(item => ({ ...item }));
  addMsg(mensagem, 'user');
  chatInput.value = '';
  chatInput.disabled = true;
  const enviar = chatForm.querySelector('button');
  enviar.disabled = true;
  const status = addMsg('Bia está respondendo…', 'bot typing-msg');
  try {
    let resultado = await perguntar(mensagem);
    if (resultado.tipo === 'fotos') {
      status.textContent = 'Bia está analisando as fotos do closet…';
      const pecas = await Promise.all(closet.map(async ({ nome, categoria, selected, img }) => {
        let foto = null;
        try { foto = await prepararFoto(img); } catch { /* A API recebe a ficha sem foto. */ }
        return { nome, categoria, selected, foto };
      }));
      resultado = await perguntar(mensagem, pecas);
    }
    const msg = addMsg(resultado.texto, 'bot');
    const porId = new Map(closet.map((peca, i) => ['p' + (i + 1), peca]));
    const usadas = resultado.ids.map(id => porId.get(id)).filter(Boolean);
    if (usadas.length) mostrarMiniaturas(msg, usadas);
    historico.push({ pergunta: mensagem, resposta: resultado.texto });
    if (historico.length > 4) historico.shift();
    chatMessages.scrollTop = chatMessages.scrollHeight;
  } catch (erro) {
    addMsg(erro instanceof TypeError ? 'Não consegui conectar à Bia. Verifique a conexão e tente novamente.' : erro.message, 'bot');
  } finally {
    status.remove();
    chatInput.disabled = false;
    enviar.disabled = false;
    if (!biaChatWindow.classList.contains('hidden')) chatInput.focus();
  }
});

function mostrarMiniaturas(msg, pecas) {
  const container = document.createElement('div');
  container.className = 'msg-pecas-container';
  container.innerHTML = '<span class="msg-pecas-title">Peças do seu closet</span><div class="msg-pecas-thumbs"></div>';
  const grid = container.querySelector('.msg-pecas-thumbs');
  for (const peca of pecas) {
    const card = document.createElement('div');
    card.className = 'msg-peca-card';
    const imagem = document.createElement('img');
    imagem.src = peca.img;
    imagem.alt = imagem.title = peca.nome;
    const nome = document.createElement('span');
    nome.textContent = peca.nome;
    card.append(imagem, nome);
    grid.append(card);
  }
  msg.append(container);
}

function addMsg(texto, classe) {
  const div = document.createElement('div');
  div.className = 'msg ' + classe;
  div.textContent = texto;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

// ============================================================
// 4. FORMULÁRIO DE CADASTRO
// ============================================================

const signupForm = document.getElementById('signup-form');
const signupMsg = document.getElementById('signup-msg');

signupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const dados = new FormData(signupForm);
  const nome = dados.get('nome');
  const estilo = dados.get('estilo');

  signupMsg.textContent = `🎉 Perfeito, ${nome}! Seu perfil "${estilo}" foi salvo. Em breve você receberá seu look VIP gratuito por e-mail!`;
  signupMsg.classList.remove('hidden');
  signupForm.reset();
  setTimeout(() => signupMsg.classList.add('hidden'), 8000);
});

// ============================================================
// 5. CABEÇALHO & MENU MOBILE
// ============================================================

const header = document.getElementById('header');
const menuToggle = document.getElementById('menu-toggle');
const navMenu = document.getElementById('nav-menu');

function atualizarHeader() {
  header.classList.toggle('scrolled', window.scrollY > 30);
}

window.addEventListener('scroll', atualizarHeader, { passive: true });
atualizarHeader();

// Menu mobile toggle
if (menuToggle && navMenu) {
  menuToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navMenu.classList.toggle('open');
    menuToggle.classList.toggle('active', isOpen);
    menuToggle.setAttribute('aria-expanded', isOpen);
  });

  // Fechar menu mobile ao clicar em um link
  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Fechar menu mobile ao clicar fora
  document.addEventListener('click', (e) => {
    if (!header.contains(e.target)) {
      navMenu.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });
}
