// ===== VESTE AI — script.js =====

// ============================================================
// 1. CLOSET — Carrossel Horizontal de Roupas
// ============================================================

const STORAGE_KEY = 'vesteai_closet';

// Peças padrão pré-carregadas (editorial de moda)
const PECAS_EXEMPLO = [
  {
    nome: 'Calça Jeans',
    categoria: 'Parte de Baixo',
    img: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80'
  },
  {
    nome: 'Camisa Branca',
    categoria: 'Parte de Cima',
    img: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80'
  },
  {
    nome: 'Blazer Preto',
    categoria: 'Terceira Peça',
    img: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80'
  },
  {
    nome: 'Tênis Casual',
    categoria: 'Calçado',
    img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80'
  },
  {
    nome: 'Vestido Minimalista',
    categoria: 'Peça Única',
    img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80'
  },
  {
    nome: 'Sobretudo Bege',
    categoria: 'Terceira Peça',
    img: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=600&q=80'
  }
];

const carousel = document.getElementById('closet-carousel');
const btnPrev = document.querySelector('.carousel-prev');
const btnNext = document.querySelector('.carousel-next');
const btnAddRoupa = document.getElementById('btn-add-roupa');
const inputAddRoupa = document.getElementById('input-add-roupa');

// --- Dados do closet ---
let closetItems = carregarCloset();

function carregarCloset() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        return parsed.filter(item => item && typeof item.img === 'string' && item.img && !item.img.startsWith('data:image/svg'));
      }
    }
  } catch (e) { /* ignora erros de parsing */ }
  return PECAS_EXEMPLO.map(p => ({ ...p }));
}

function salvarCloset() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(closetItems));
  } catch (e) {
    console.warn('Não foi possível salvar no localStorage:', e);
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

    const categoria = item.categoria || '';

    card.innerHTML = `
      <img class="roupa-card-bg" src="${item.img}" alt="${item.nome}" loading="lazy">
      <div class="roupa-card-overlay">
        <span class="selo-selecionado">✓ Selecionado</span>
        <button class="btn-remove-roupa" title="Remover peça">&times;</button>
        <div class="roupa-card-label">
          ${categoria ? `<span class="roupa-card-cat">${categoria}</span>` : ''}
          <span class="roupa-card-nome">${item.nome}</span>
        </div>
      </div>
    `;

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

inputAddRoupa.addEventListener('change', (e) => {
  const files = e.target.files;
  if (!files || files.length === 0) return;

  Array.from(files).forEach(file => {
    comprimirImagem(file, (base64) => {
      const nome = prompt('Nome da peça (ex: Vestido Preto):', file.name.replace(/\.[^.]+$/, '')) || 'Peça Nova';
      const categoria = prompt('Categoria (ex: Parte de Cima, Calçado, Terceira Peça):', '') || '';
      closetItems.push({ nome, categoria, img: base64, selected: false });
      salvarCloset();
      renderCarrossel();
    });
  });

  inputAddRoupa.value = '';
});

// --- Compressão de imagem via <canvas> (max 300px) ---
function comprimirImagem(file, callback) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX = 300;
      let w = img.width;
      let h = img.height;

      if (w > h) {
        if (w > MAX) { h = Math.round(h * MAX / w); w = MAX; }
      } else {
        if (h > MAX) { w = Math.round(w * MAX / h); h = MAX; }
      }

      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const base64 = canvas.toDataURL('image/jpeg', 0.7);
      callback(base64);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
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

const historico = [];

async function obterFoto(item) {
  if (/^data:image\/(jpeg|png|webp);base64,/.test(item.img)) return item.img;
  const imagem = new Image();
  imagem.crossOrigin = 'anonymous';
  imagem.src = item.img;
  await imagem.decode();
  const escala = Math.min(1, 640 / Math.max(imagem.width, imagem.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(imagem.width * escala));
  canvas.height = Math.max(1, Math.round(imagem.height * escala));
  canvas.getContext('2d').drawImage(imagem, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

async function consultarGemini(mensagem) {
  const itens = closetItems.map(item => ({ ...item }));
  const pecas = await Promise.all(itens.map(async item => {
    let foto;
    try {
      foto = await obterFoto(item);
    } catch {
      foto = null;
    }
    return { selecionada: Boolean(item.selected), nome: item.nome, foto };
  }));
  const resposta = await fetch('/api/consultoria', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mensagem, pecas, historico })
  });
  if (!resposta.ok) throw new Error('Serviço indisponível');
  const resultado = await resposta.json();
  historico.push({ role: 'user', texto: mensagem }, { role: 'model', texto: resultado.texto });
  if (historico.length > 8) historico.splice(0, 2);
  return { texto: resultado.texto, itens: resultado.ids.map(id => itens[id]) };
}

// --- Envio de mensagens com IA Gemini ---
chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const texto = chatInput.value.trim();
  if (!texto) return;

  // Mensagem do usuário
  addMsg(texto, 'user');
  chatInput.value = '';
  chatInput.disabled = true;

  // Indicador animado de digitação
  const typingDiv = document.createElement('div');
  typingDiv.className = 'msg bot typing-msg';
  typingDiv.innerHTML = '<span class="typing-dots">✦ Bia está analisando seu guarda-roupa...</span>';
  chatMessages.appendChild(typingDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  try {
    const { texto: resposta, itens: pecasUsadas } = await consultarGemini(texto);
    typingDiv.remove();
    const msgDiv = addMsg(resposta, 'bot');

    // Se houver peças identificadas, renderiza as miniaturas
    if (pecasUsadas.length > 0) {
      const thumbsContainer = document.createElement('div');
      thumbsContainer.className = 'msg-pecas-container';
      thumbsContainer.innerHTML = '<span class="msg-pecas-title">Peças do seu guarda-roupa:</span>';

      const thumbsGrid = document.createElement('div');
      thumbsGrid.className = 'msg-pecas-thumbs';

      pecasUsadas.forEach(item => {
        const card = document.createElement('div');
        card.className = 'msg-peca-card';
        const foto = new Image();
        foto.src = item.img;
        foto.alt = item.nome;
        const legenda = document.createElement('span');
        legenda.textContent = item.nome;
        card.append(foto, legenda);
        thumbsGrid.appendChild(card);
      });

      thumbsContainer.appendChild(thumbsGrid);
      msgDiv.appendChild(thumbsContainer);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
  } catch (err) {
    console.error('Erro no fluxo do chat:', err);
    typingDiv.remove();
    addMsg('A análise está indisponível. Tente enviar sua mensagem novamente em instantes.', 'bot');
  } finally {
    chatInput.disabled = false;
    chatInput.focus();
  }
});

function addMsg(text, cls) {
  const div = document.createElement('div');
  div.className = `msg ${cls}`;
  div.textContent = text;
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
