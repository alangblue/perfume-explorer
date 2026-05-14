/* =========================================================
   PERFUME EXPLORER — script.js
   Responsabilidades:
     1. Carregamento de dados do backend
     2. Alternância de tema (dark/light)
     3. Renderização de cards (home + detalhe)
     4. Navegação entre views (home <-> detalhe)
     5. Busca integrada com backend
     6. Filtros funcionais com backend
   ========================================================= */

'use strict';

// ── 1. DATA LOADING ──────────────────────────────────────────
//       Estrutura do objeto mantida para facilitar o mapeamento com a API futura.
//       Sugestão: GET /api/perfumes retorna lista; GET /api/perfumes/:id retorna detalhe.

let PERFUMES = [];

// Tendências (dados estáticos — podem vir de endpoint separado no futuro)
// TODO: Integração com backend — fetch('/api/trends')
const TRENDS = [
  { icon: "🌿", name: "Perfumes Verdes", desc: "Notas de grama, folha e chá ganham destaque nas novidades de 2024." },
  { icon: "🪵", name: "Oud & Madeiras", desc: "Composições orientais com oud e madeiras exóticas continuam em alta." },
  { icon: "🌸", name: "Florais Minimalistas", desc: "Uma única flor — rosa ou jasmim — como protagonista absoluta." },
  { icon: "☕", name: "Gourmand Seco", desc: "Café, cacau e especiarias sem o excesso de açúcar dos anos anteriores." },
  { icon: "🌊", name: "Aquáticos Sofisticados", desc: "O clássico aquático reinventado com salinidade e ozônio." }
];

// Mapa de família olfativa → emoji + cores do header do card
const FAMILY_CONFIG = {
  'Cítrico':      { emoji: '🍋', gradient: 'linear-gradient(135deg, #2a2500, #1a3a00)' },
  'Floral':       { emoji: '🌸', gradient: 'linear-gradient(135deg, #2a001a, #3a0030)' },
  'Amadeirado':   { emoji: '🪵', gradient: 'linear-gradient(135deg, #1a1000, #2a1a00)' },
  'Oriental':     { emoji: '🔮', gradient: 'linear-gradient(135deg, #120020, #200035)' },
  'Aquático':     { emoji: '🌊', gradient: 'linear-gradient(135deg, #001a2a, #002a40)' },
  'Aromático':    { emoji: '🌿', gradient: 'linear-gradient(135deg, #001a10, #002a18)' },
  'Gourmand':     { emoji: '☕', gradient: 'linear-gradient(135deg, #1a0a00, #2a1200)' },
  'Especiado':    { emoji: '🌶️', gradient: 'linear-gradient(135deg, #2a0500, #3a0800)' },
  'Fougère':      { emoji: '🌾', gradient: 'linear-gradient(135deg, #0a1a00, #102500)' },
  'Chypre':       { emoji: '🍂', gradient: 'linear-gradient(135deg, #1a1000, #251800)' },
  'default':      { emoji: '✦',  gradient: 'linear-gradient(135deg, #0e0e28, #1a1a40)' },
};

// Emoji por tag
const TAG_EMOJI = {
  'Masculino': '🧔', 'Feminino': '👩', 'Unissex': '🧑',
  'Clássico': '🏛️', 'Contemporâneo': '⚡', 'Luxo': '💎',
  'Intenso': '🔥', 'Suave': '🕊️', 'Fresco': '💨',
};

// ── 2. ESTADO DA APLICAÇÃO ────────────────────────────────
const state = {
  currentFilter: 'all',
  currentPerfumeId: null,
  editingPerfumeId: null,
  discoverySelections: { family: [], occasion: [], period: [], season: [] }
};

async function carregarPerfumes() {
  try {
    const response = await fetch("http://127.0.0.1:5000/api/perfumes");

    PERFUMES = await response.json();

    renderFeatured();
    renderAll();

  } catch (error) {
    console.error("Erro ao carregar perfumes:", error);
  }
}
// ── 3. ELEMENTOS DO DOM ───────────────────────────────────
const homeView     = document.getElementById('homeView');
const detailView   = document.getElementById('detailView');
const featuredGrid = document.getElementById('featuredGrid');
const allGrid      = document.getElementById('allGrid');
const trendsGrid   = document.getElementById('trendsGrid');
const similarsGrid = document.getElementById('similarsGrid');
const searchInput  = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
const themeToggle  = document.getElementById('themeToggle');
const logoLink     = document.getElementById('logoLink');
const backBtn      = document.getElementById('backBtn');
const exploreBtn   = document.getElementById('exploreBtn');
const createPerfumeBtn = document.getElementById('createPerfumeBtn');
const perfumeName = document.getElementById('perfumeName');
const perfumeBrand = document.getElementById('perfumeBrand');
const perfumeDescription = document.getElementById('perfumeDescription');
const perfumeTags = document.getElementById('perfumeTags');
const perfumeTopNotes = document.getElementById('perfumeTopNotes');
const perfumeHeartNotes = document.getElementById('perfumeHeartNotes');
const perfumeBaseNotes = document.getElementById('perfumeBaseNotes');
const formMessage = document.getElementById('formMessage');
const perfumeFamily = document.getElementById('perfumeFamily');
const perfumeAccords = document.getElementById('perfumeAccords');
const perfumeOccasion = document.getElementById('perfumeOccasion');
const perfumeSeason = document.getElementById('perfumeSeason');
const perfumePeriod = document.getElementById('perfumePeriod');
const perfumeImageUrl = document.getElementById('perfumeImageUrl');
const imagePreview = document.getElementById('imagePreview');
const imagePreviewFallback = document.getElementById('imagePreviewFallback');

// Pré-visualização ao colar URL
perfumeImageUrl.addEventListener('input', () => {
  const url = perfumeImageUrl.value.trim();
  if (url) {
    imagePreview.src = url;
    imagePreview.style.display = 'block';
    imagePreviewFallback.style.display = 'none';
    imagePreview.onerror = () => {
      imagePreview.style.display = 'none';
      imagePreviewFallback.style.display = 'block';
      imagePreviewFallback.textContent = 'URL inválida';
    };
  } else {
    imagePreview.style.display = 'none';
    imagePreviewFallback.style.display = 'block';
    imagePreviewFallback.textContent = 'Pré-visualização';
  }
});

// ── 4. TEMA (dark / light) ────────────────────────────────
function initTheme() {
  // Recupera tema salvo no localStorage (ou usa 'dark' como padrão)
  const saved = localStorage.getItem('pe_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next    = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('pe_theme', next);
}

themeToggle.addEventListener('click', toggleTheme);

// ── 5. NAVEGAÇÃO ENTRE VIEWS ──────────────────────────────
function showHome() {
  detailView.classList.remove('active');
  homeView.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  state.currentPerfumeId = null;
}

async function showDetail(perfumeId) {
  try{
    const response = await fetch(`http://127.0.0.1:5000/api/perfumes/${perfumeId}`);
    if (!response.ok) {
      console.error("perfume não encontrado");
      return;
    }
  const perfume = await response.json();
  state.currentPerfumeId = perfumeId;
  renderDetailPage(perfume);
  homeView.classList.remove('active');
  detailView.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
} catch (error) {
  console.error("Erro ao carregar detalhes do perfume:", error);
  }
}
logoLink.addEventListener('click', (e) => { e.preventDefault(); showHome(); });
backBtn.addEventListener('click', showHome);
exploreBtn.addEventListener('click', () => {
  document.getElementById('allSection').scrollIntoView({ behavior: 'smooth' });
});

//── 6. FUNÇÃO CRIAR PERFUMES ──────────────────────────────
async function criarPerfume() {

  const name = perfumeName.value;
  const brand = perfumeBrand.value;
  const description = perfumeDescription.value;
  const tags = perfumeTags.value;
  const top_notes = perfumeTopNotes.value;
  const heart_notes = perfumeHeartNotes.value;
  const base_notes = perfumeBaseNotes.value;
  const family = perfumeFamily.value;
  const main_accords = perfumeAccords.value;
  const occasion = perfumeOccasion.value;
  const season = perfumeSeason.value;
  const period = perfumePeriod.value;
  const image_url = perfumeImageUrl.value.trim() || null;

  if (state.editingPerfumeId) {
    await atualizarPerfume(state.editingPerfumeId);
    return;
  }

  if (!name || !brand) {
    formMessage.textContent = "Nome e marca são obrigatórios.";
    return;
  }

  try {
    createPerfumeBtn.textContent = "Adicionando...";
    createPerfumeBtn.disabled = true;  
    const response = await fetch("http://127.0.0.1:5000/api/perfumes",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name,
      brand,
      description,
      tags,
      top_notes,
      heart_notes,
      base_notes,
      family,
      main_accords,
      occasion,
      season,
      period,
      image_url
    })
  }
);
    const data = await response.json();
    console.log(data);
    await carregarPerfumesFiltrados();

    perfumeName.value = '';
    perfumeBrand.value = '';
    perfumeDescription.value = '';
    perfumeTags.value = '';
    perfumeTopNotes.value = '';
    perfumeHeartNotes.value = '';
    perfumeBaseNotes.value = '';
    perfumeImageUrl.value = '';
    imagePreview.style.display = 'none';
    imagePreviewFallback.style.display = 'block';
    imagePreviewFallback.textContent = 'Pré-visualização';
    
    formMessage.textContent = "Perfume criado com sucesso!";
  } catch (error) {
    console.error("Erro ao criar perfume:", error);
    formMessage.textContent = "Erro ao criar perfume."; 
  } finally {
    createPerfumeBtn.textContent = "Adicionar perfume";
    createPerfumeBtn.disabled = false;
  }
}
createPerfumeBtn.addEventListener('click', criarPerfume);

//── 7. FUNÇÃO DELETAR PERFUMES ──────────────────────────────
async function deletarPerfume(id) {
  const confirmar = confirm("Tem certeza que deseja deletar este perfume?");
  if (!confirmar) return;

  try {
    const response = await fetch(`http://127.0.0.1:5000/api/perfumes/${id}`, {
      method: "DELETE"
    });

    const data = await response.json();
    console.log(data);

    if (!response.ok) {
      formMessage.textContent = "Erro ao deletar perfume.";
      return;
    }

    await carregarPerfumesFiltrados();
    formMessage.textContent = "Perfume deletado com sucesso!";

  } catch (error) {
    console.error("Erro ao deletar perfume:", error);
    formMessage.textContent = "Erro ao deletar perfume.";
  }
}

//── 8. FUNÇÃO LIMPAR FORMULÁRIO ──────────────────────────────
function limparFormulario() {
  perfumeName.value = '';
  perfumeBrand.value = '';
  perfumeDescription.value = '';
  perfumeTags.value = '';

  perfumeTopNotes.value = '';
  perfumeHeartNotes.value = '';
  perfumeBaseNotes.value = '';

  perfumeFamily.value = '';
  perfumeAccords.value = '';
  perfumeOccasion.value = '';
  perfumeSeason.value = '';
  perfumePeriod.value = '';
}

//── 9. FUNÇÃO ATUALIZAR PERFUMES ──────────────────────────────
async function atualizarPerfume(id) {
  const name = perfumeName.value;
  const brand = perfumeBrand.value;
  const description = perfumeDescription.value;
  const tags = perfumeTags.value;

  const top_notes = perfumeTopNotes.value;
  const heart_notes = perfumeHeartNotes.value;
  const base_notes = perfumeBaseNotes.value;

  const family = perfumeFamily.value;
  const main_accords = perfumeAccords.value;
  const occasion = perfumeOccasion.value;
  const season = perfumeSeason.value;
  const period = perfumePeriod.value;
  const image_url = perfumeImageUrl.value.trim() || null;

  await fetch(`http://127.0.0.1:5000/api/perfumes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name, brand, description, tags,
      top_notes, heart_notes, base_notes,
      family, main_accords, occasion, season, period,
      image_url
    })
  });

  await carregarPerfumesFiltrados();

  state.editingPerfumeId = null;
  createPerfumeBtn.textContent = "Adicionar perfume";
  formMessage.textContent = "Perfume atualizado com sucesso!";

  limparFormulario();
}

//── 10. FUNÇÃO EDITAR PERFUMES ──────────────────────────────
function editarPerfume(perfume) {
  state.editingPerfumeId = perfume.id;

  perfumeName.value = perfume.name;
  perfumeBrand.value = perfume.brand;
  perfumeDescription.value = perfume.description;
  perfumeTags.value = perfume.tags.join(', ');

  perfumeTopNotes.value = perfume.notes.top.join(', ');
  perfumeHeartNotes.value = perfume.notes.heart.join(', ');
  perfumeBaseNotes.value = perfume.notes.base.join(', ');

  perfumeFamily.value = perfume.family || '';
  perfumeAccords.value = perfume.main_accords?.join(', ') || '';
  perfumeOccasion.value = perfume.occasion?.join(', ') || '';
  perfumeSeason.value = perfume.season?.join(', ') || '';
  perfumePeriod.value = perfume.period?.join(', ') || '';

  // Preenche imagem e mostra preview
  const url = perfume.image_url || '';
  perfumeImageUrl.value = url;
  if (url) {
    imagePreview.src = url;
    imagePreview.style.display = 'block';
    imagePreviewFallback.style.display = 'none';
  } else {
    imagePreview.style.display = 'none';
    imagePreviewFallback.style.display = 'block';
    imagePreviewFallback.textContent = 'Pré-visualização';
  }

  createPerfumeBtn.textContent = "Salvar alterações";
  formMessage.textContent = "Editando perfume...";

  document.querySelector('.form-container').scrollIntoView({
    behavior: 'smooth'
  });
}

// ── 11. RENDERIZAÇÃO — CARDS ───────────────────────────────
/**
 * Cria um elemento card de perfume.
 * @param {Object} perfume - Objeto de perfume do array PERFUMES.
 * @returns {HTMLElement}
 */
function createCard(perfume) {
  const card = document.createElement('div');
  card.className = 'card';
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', `Ver detalhes de ${perfume.name}`);

  // Resolve config visual baseado na família olfativa do perfume
  const familyKey = perfume.family
    ? Object.keys(FAMILY_CONFIG).find(k => perfume.family.toLowerCase().includes(k.toLowerCase()))
    : null;
  const familyCfg = FAMILY_CONFIG[familyKey] || FAMILY_CONFIG['default'];

  const idx = PERFUMES.indexOf(perfume);
  card.style.animationDelay = `${idx * 60}ms`;

  card.innerHTML = `
    <div class="card-accent-line"></div>

    <!-- Header visual: imagem real se existir, senão emoji da família -->
    <div class="card-header" style="background: ${familyCfg.gradient}">
      ${perfume.image_url
        ? `<img src="${perfume.image_url}" alt="${perfume.name}" class="card-header-img" />`
        : `<span class="card-header-emoji">${familyCfg.emoji}</span>`
      }
    </div>

    <p class="card-brand">${perfume.brand}</p>
    <h3 class="card-name">${perfume.name}</h3>
    <p class="card-description">${perfume.description}</p>

    <div class="card-tags">
      ${perfume.tags.slice(0, 3).map(t => `<span class="tag">${TAG_EMOJI[t.trim()] ? TAG_EMOJI[t.trim()] + ' ' : ''}${t}</span>`).join('')}
    </div>

    <button type="button" class="edit-btn">
      ✏️ Editar
    </button>

    <button type="button" class="delete-btn">
      🗑 Deletar
    </button>
  `;

  const deleteBtn = card.querySelector('.delete-btn');
  deleteBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    await deletarPerfume(perfume.id);
  });

  card.addEventListener('click', (e) => {
    if (e.target.closest('.delete-btn')) return;

    showDetail(perfume.id);
  });
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      showDetail(perfume.id);
    }
  });

  const editBtn = card.querySelector('.edit-btn');
  editBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    editarPerfume(perfume);
  });
  return card;
}

// ── 12. RENDERIZAÇÃO — HOME ────────────────────────────────
function renderFeatured() {
  const featured = PERFUMES.filter(p => p.featured);
  featuredGrid.innerHTML = '';
  featured.forEach(p => featuredGrid.appendChild(createCard(p)));
}

async function carregarPerfumesFiltrados(filter = 'all') {
  try {
    let url = "http://127.0.0.1:5000/api/perfumes";
    if (filter != 'all') {
      url += `?filter=${encodeURIComponent(filter)}`;
    }
    const response = await fetch(url);
    PERFUMES = await response.json();
    renderFeatured();
    renderAll();
  } catch (error) {
    console.error("Erro ao carregar perfumes filtrados:", error);
  }
}

function renderAll() {
  allGrid.innerHTML = '';
  PERFUMES.forEach(p => {
    allGrid.appendChild(createCard(p));
  });
}

function renderTrends() {
  trendsGrid.innerHTML = '';
  TRENDS.forEach(trend => {
    const card = document.createElement('div');
    card.className = 'trend-card';
    card.innerHTML = `
      <div class="trend-icon">${trend.icon}</div>
      <p class="trend-name">${trend.name}</p>
      <p class="trend-desc">${trend.desc}</p>
    `;
    trendsGrid.appendChild(card);
  });
}

// ── 13. RENDERIZAÇÃO — DETALHE ─────────────────────────────
async function renderDetailPage(perfume) {
  // Dados principais
  document.getElementById('detailBrand').textContent       = perfume.brand;
  document.getElementById('detailName').textContent        = perfume.name;
  document.getElementById('detailDescription').textContent = perfume.description;
  // Badge: imagem real se existir, senão mostra a inicial
  const badge = document.getElementById('detailBadge');
  const initial = document.getElementById('detailInitial');
  if (perfume.image_url) {
    badge.classList.add('has-image');
    initial.innerHTML = `<img src="${perfume.image_url}" alt="${perfume.name}" class="detail-badge-img" />`;
  } else {
    badge.classList.remove('has-image');
    initial.textContent = perfume.name[0];
  }
  document.getElementById('detailFamily').textContent   = perfume.family ? `🌿 ${perfume.family}` : '-';
  document.getElementById('detailAccords').textContent  = perfume.main_accords?.join(' · ') || '-';
  document.getElementById('detailOccasion').textContent = perfume.occasion?.map(o => `${o}`).join(', ') || '-';
  document.getElementById('detailSeason').textContent   = perfume.season?.join(', ') || '-';
  document.getElementById('detailPeriod').textContent   = perfume.period?.join(', ') || '-';
  
  // Tags
  const tagsEl = document.getElementById('detailTags');
  tagsEl.innerHTML = perfume.tags.map(t => `<span class="tag">${t}</span>`).join('');

  // Notas olfativas
  renderNotes('notesTop',   perfume.notes.top);
  renderNotes('notesHeart', perfume.notes.heart);
  renderNotes('notesBase',  perfume.notes.base);

  // Similares
  // TODO: Implementar sistema de recomendação real (ex.: similaridade por notas, algoritmo de ML)
  similarsGrid.innerHTML = '';

  const response = await fetch(`http://127.0.0.1:5000/api/perfumes/${perfume.id}/similar`);
  const similars = await response.json();

  similars.forEach(p => {
    const card = createCard(p);

    const score = document.createElement('div');
    score.className = 'similarity-score';

    const percent = Math.min(100, p.similarity_score * 10);
    score.textContent = `${percent}% similar`;

    card.appendChild(score);
    similarsGrid.appendChild(card);
  });
}
function renderNotes(elementId, notesArray) {
  const el = document.getElementById(elementId);
  el.innerHTML = notesArray.map(n => `<span class="note-pill">${n}</span>`).join('');
}

// ── 14. FILTROS ────────────────────────────────────────────
document.getElementById('filtersBar').addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;

  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const filter = btn.getAttribute('data-filter');
  state.currentFilter = filter;
  carregarPerfumesFiltrados(filter);
});

// ── 15. BUSCA VISUAL ──────────────────────────────────────
// TODO: Implementar lógica de busca real com:
//       - Debounce + fetch('/api/perfumes/search?q=...')
//       - Highlighting dos resultados
//       - Página de resultados de busca completa
async function filterPerfumes(query) {
  if (!query.trim()) return [];
  try {
    const response = await fetch(`http://127.0.0.1:5000/api/perfumes/search?q=${query}`);
    const results = await response.json();
    return results;
  } catch (error) {
    console.error("Erro na busca:", error);
    return [];
  }
}

function renderSearchResults(results) {
  searchResults.innerHTML = '';
  if (results.length === 0) {
    searchResults.innerHTML = '<p class="search-no-results">Nenhum perfume encontrado</p>';
    searchResults.classList.add('visible');
    return;
  }
  results.forEach(p => {
    const item = document.createElement('div');
    item.className = 'search-result-item';

    const familyKey = p.family
      ? Object.keys(FAMILY_CONFIG).find(k => p.family.toLowerCase().includes(k.toLowerCase()))
      : null;
    const familyCfg = FAMILY_CONFIG[familyKey] || FAMILY_CONFIG['default'];

    item.innerHTML = `
      <div class="result-thumb" style="background: ${familyCfg.gradient}">
        ${p.image_url
          ? `<img src="${p.image_url}" alt="${p.name}" />`
          : `<span>${familyCfg.emoji}</span>`
        }
      </div>
      <div class="result-text">
        <span class="result-name">${p.name}</span>
        <span class="result-brand">${p.brand} · ${p.tags.slice(0, 2).join(', ')}</span>
      </div>
    `;
    item.addEventListener('click', () => {
      clearSearch();
      showDetail(p.id);
    });
    searchResults.appendChild(item);
  });
  searchResults.classList.add('visible');
}

function clearSearch() {
  searchInput.value = '';
  searchResults.classList.remove('visible');
  searchResults.innerHTML = '';
}

// Debounce simples para a busca
let searchTimer;
searchInput.addEventListener('input', async (e) => {
  clearTimeout(searchTimer);
  const q = e.target.value;
  if (!q.trim()) {
    searchResults.classList.remove('visible');
    return;
  }
  searchTimer = setTimeout(async () => {
    const results = await filterPerfumes(q);
    renderSearchResults(results);
  }, 200);
});

// Fechar ao clicar fora
document.addEventListener('click', (e) => {
  if (!e.target.closest('.nav-search')) clearSearch();
});

// Navegar com teclado nos resultados
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') clearSearch();
});

// ── 16. DISCOVERY FILTER (filtro guiado) ────────────────
/**
 * Inicializa os chips de filtro guiado.
 * Cada chip alterna entre selecionado/não-selecionado.
 * O estado fica em state.discoverySelections por grupo.
 */
function initDiscovery() {
  // Toggle de chips
  document.querySelectorAll('.discover-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const group = chip.closest('.discovery-chips').getAttribute('data-group');
      const value = chip.getAttribute('data-value');

      if (chip.classList.contains('selected')) {
        chip.classList.remove('selected');
        state.discoverySelections[group] = state.discoverySelections[group].filter(v => v !== value);
      } else {
        chip.classList.add('selected');
        state.discoverySelections[group].push(value);
      }
    });
  });

  // Botão Descobrir
  document.getElementById('discoverBtn').addEventListener('click', runDiscovery);

  // Botão Limpar
  document.getElementById('clearDiscoveryBtn').addEventListener('click', () => {
    document.querySelectorAll('.discover-chip.selected').forEach(c => c.classList.remove('selected'));
    state.discoverySelections = { family: [], occasion: [], period: [], season: [] };
    document.getElementById('discoveryResults').classList.remove('visible');
  });
}

/**
 * Executa o filtro guiado contra os perfumes já carregados.
 * Lógica: AND entre grupos, OR dentro do grupo.
 * Ex: (Cítrico OR Floral) AND (Trabalho OR Escritório) AND (Dia)
 */
function runDiscovery() {
  const sel = state.discoverySelections;
  const hasAnyFilter = Object.values(sel).some(arr => arr.length > 0);

  if (!hasAnyFilter) {
    alert('Selecione pelo menos uma preferência para descobrir perfumes! 😊');
    return;
  }

  const results = PERFUMES.filter(p => {
    // Família — testa contra p.family e p.tags
    if (sel.family.length > 0) {
      const familyMatch = sel.family.some(f =>
        (p.family && p.family.toLowerCase().includes(f.toLowerCase())) ||
        p.tags.some(t => t.toLowerCase().includes(f.toLowerCase())) ||
        (p.main_accords && p.main_accords.some(a => a.toLowerCase().includes(f.toLowerCase())))
      );
      if (!familyMatch) return false;
    }

    // Ocasião — testa contra p.occasion
    if (sel.occasion.length > 0) {
      const occasionMatch = sel.occasion.some(o =>
        p.occasion && p.occasion.some(po => po.toLowerCase().includes(o.toLowerCase()))
      );
      if (!occasionMatch) return false;
    }

    // Período — testa contra p.period
    if (sel.period.length > 0) {
      const periodMatch = sel.period.some(pe =>
        p.period && p.period.some(pp => pp.toLowerCase().includes(pe.toLowerCase()))
      );
      if (!periodMatch) return false;
    }

    // Clima/Estação — testa contra p.season
    if (sel.season.length > 0) {
      const seasonMatch = sel.season.some(s =>
        p.season && p.season.some(ps => ps.toLowerCase().includes(s.toLowerCase()))
      );
      if (!seasonMatch) return false;
    }

    return true;
  });

  renderDiscoveryResults(results);
}

function renderDiscoveryResults(results) {
  const container = document.getElementById('discoveryResults');
  const grid      = document.getElementById('discoveryGrid');
  const empty     = document.getElementById('discoveryEmpty');
  const count     = document.getElementById('discoveryCount');

  container.classList.add('visible');
  grid.innerHTML = '';

  if (results.length === 0) {
    empty.style.display = 'block';
    count.textContent = '';
  } else {
    empty.style.display = 'none';
    count.textContent = `${results.length} perfume${results.length > 1 ? 's' : ''} encontrado${results.length > 1 ? 's' : ''}`;
    results.forEach(p => grid.appendChild(createCard(p)));
  }

  // Scroll suave até os resultados
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── 17. INICIALIZAÇÃO ─────────────────────────────────────
function init() {
  initTheme();
  initDiscovery();
  carregarPerfumesFiltrados();
  renderTrends();
}

document.addEventListener('DOMContentLoaded', init);