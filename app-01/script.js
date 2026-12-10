// 池袋アニメの企画を生成・保存するためのロジック。
// すべてのデータはブラウザの localStorage に保存し、GitHub Pages の静的構成で動作するようにしている。

const STORAGE_KEY = 'ikebukuro_anime_ideas';

const ikebukuroSpots = [
  'サンシャイン60',
  '乙女ロード',
  'いけふくろう',
  '池袋西口公園',
  '雑司が谷の鬼子母神',
  '池袋駅東口',
  '東池袋の飲食街',
  'サンシャインシティ',
  'シアター街',
  'ラーメン激戦区',
  '大塚の夜道',
  'アニメ・ゲーム系の路地裏'
];

const genres = [
  '異世界転生',
  '青春バンド',
  '日常系',
  'サイバーパンク',
  'ミステリー',
  'バトル',
  '恋愛コメディ',
  'ファンタジー',
  'ホラー',
  'スポーツ',
  '時代劇風',
  'ドラマ'
];

const keywordPool = [
  'ふくろう',
  'ネオン',
  '夜のラーメン屋',
  '雨の駅ホーム',
  '地下のライブハウス',
  '怪しい伝説',
  'ジャズの音',
  '屋上の植物園',
  '秘密の地下街',
  '手作りプリン',
  '人気の映画館',
  '街の観覧車'
];

const moods = [
  'ノスタルジック',
  '熱い',
  '切ない',
  'ユーモラス',
  '幻想的',
  '疾走感がある',
  'スリル満点',
  '清々しい',
  '儚い',
  'ガチでぶち当たる'
];

const targetAudiences = [
  '中高生',
  '20代前半',
  'アニメ好きの社会人',
  'ファミリー層',
  '夜更かし派',
  '音楽好き',
  '女子高生',
  'クリエイター志望'
];

const titlePrefixes = [
  '夜明けの',
  '消えない',
  '地下で生きる',
  'ラーメンに恋した',
  '星を追う',
  '迷子の',
  '再会の',
  '閉じた扉の',
  'ネオンに染まる',
  '月が見守る'
];

const titleSuffixes = [
  'レボリューション',
  'ステーション',
  'ミッドナイト',
  'エコー',
  'ハリケーン',
  'サーカス',
  'メモリー',
  'フォール',
  'カレイドスコープ',
  'シンフォニー'
];

const state = {
  ideas: [],
  currentIdea: null,
  filter: 'all'
};

const generateButton = document.getElementById('generateButton');
const rerollButton = document.getElementById('rerollButton');
const saveGeneratedButton = document.getElementById('saveGeneratedButton');
const resultCard = document.getElementById('resultCard');
const ideaList = document.getElementById('ideaList');
const customIdeaForm = document.getElementById('customIdeaForm');
const exportButton = document.getElementById('exportButton');
const toast = document.getElementById('toast');

function init() {
  registerEventHandlers();
  state.ideas = loadIdeas();
  renderIdeas();
  renderResultPlaceholder();
  activateFilterButton('all');
}

function registerEventHandlers() {
  generateButton.addEventListener('click', generateAnimeIdea);
  rerollButton.addEventListener('click', generateAnimeIdea);
  saveGeneratedButton.addEventListener('click', saveCurrentGeneratedIdea);
  customIdeaForm.addEventListener('submit', handleCustomIdeaSubmit);
  exportButton.addEventListener('click', exportIdeasAsJson);

  document.querySelectorAll('[data-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      const filterValue = button.dataset.filter;
      state.filter = filterValue;
      activateFilterButton(filterValue);
      renderIdeas();
    });
  });

  ideaList.addEventListener('click', (event) => {
    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) {
      return;
    }

    const ideaId = actionButton.dataset.id;
    const action = actionButton.dataset.action;

    if (action === 'toggle-favorite') {
      toggleFavorite(ideaId);
    }

    if (action === 'delete') {
      deleteIdea(ideaId);
    }
  });
}

function generateAnimeIdea() {
  const location = randomPick(ikebukuroSpots);
  const genre = randomPick(genres);
  const keyword = randomPick(keywordPool);
  const mood = randomPick(moods);
  const audience = randomPick(targetAudiences);

  const title = buildTitle(location, genre, keyword);
  const summary = 
    `${location}を舞台に、${genre}の世界観で${keyword}が物語の鍵になる。` +
    `主人公はちょっと不器用な日常から、街の闇と向き合いながら${mood.toLowerCase()}な成長を遂げる。` +
    `その先に待つのは、池袋の夜を彩る、笑いと涙の大冒険だ。`;

  const idea = {
    id: makeId(),
    title,
    genre,
    location,
    summary,
    memo: `${keyword}を軸にした演出。${audience}向けの熱い設定。`,
    favorite: false,
    targetAudience: audience,
    createdAt: new Date().toISOString()
  };

  state.currentIdea = idea;
  renderGeneratedIdea();
  saveGeneratedButton.disabled = false;
  showToast('新しいアイデアが生まれました!');
}

function buildTitle(location, genre, keyword) {
  const prefix = randomPick(titlePrefixes);
  const suffix = randomPick(titleSuffixes);
  const titleCandidates = [
    `${prefix}${location}の${genre}`,
    `${location}の${keyword}${suffix}`,
    `${genre}と${keyword}の${location}`,
    `${location}に届く${prefix}${suffix}`,
    `${keyword}を探す${genre}の物語`,
    `${prefix}${genre}と${location}`
  ];

  return `${titleCandidates[Math.floor(Math.random() * titleCandidates.length)]}`;
}

function renderGeneratedIdea() {
  const idea = state.currentIdea;
  if (!idea) {
    renderResultPlaceholder();
    return;
  }

  resultCard.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-3">
      <span class="tag-pill">${idea.genre}</span>
      <span class="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-300">
        ${idea.targetAudience || '全世代'}
      </span>
    </div>
    <h3 class="mt-4 text-2xl font-black leading-tight text-white">${idea.title}</h3>
    <div class="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-300">
      <span class="rounded-full bg-slate-800/80 px-2.5 py-1">舞台：${idea.location}</span>
      <span class="rounded-full bg-slate-800/80 px-2.5 py-1">キーワード：${idea.memo.split('。')[0]}</span>
    </div>
    <p class="mt-4 text-sm leading-7 text-slate-200">${idea.summary}</p>
    <div class="mt-4 rounded-xl border border-slate-700 bg-slate-950/50 p-3">
      <p class="text-xs uppercase tracking-[0.2em] text-slate-400">メモ</p>
      <p class="mt-2 text-sm text-slate-300">${idea.memo}</p>
    </div>
  `;
}

function renderResultPlaceholder() {
  resultCard.innerHTML = `
    <div class="text-sm text-slate-400">
      まだ企画が生まれていません。ボタンを押して、池袋の街とアニメのネタを混ぜてみましょう。
    </div>
  `;
}

function handleCustomIdeaSubmit(event) {
  event.preventDefault();

  const formData = new FormData(customIdeaForm);
  const title = formData.get('title')?.toString().trim();
  const genre = formData.get('genre')?.toString().trim();
  const location = formData.get('location')?.toString().trim();
  const summary = formData.get('summary')?.toString().trim();
  const memo = formData.get('memo')?.toString().trim();

  if (!title || !genre || !location || !summary) {
    showToast('タイトル・ジャンル・舞台・あらすじは必須です');
    return;
  }

  const idea = {
    id: makeId(),
    title,
    genre,
    location,
    summary,
    memo: memo || '自分で考えた企画メモです。',
    favorite: false,
    targetAudience: 'オリジナル企画',
    createdAt: new Date().toISOString()
  };

  state.ideas = [idea, ...state.ideas];
  persistIdeas();
  renderIdeas();
  customIdeaForm.reset();
  showToast('自分の企画をストックしました');
}

function saveCurrentGeneratedIdea() {
  if (!state.currentIdea) {
    showToast('生成された企画がありません');
    return;
  }

  const idea = { ...state.currentIdea, id: makeId(), createdAt: new Date().toISOString() };
  state.ideas = [idea, ...state.ideas];
  persistIdeas();
  renderIdeas();
  showToast('生成した企画を保存しました');
}

function renderIdeas() {
  const filteredIdeas = state.filter === 'favorite'
    ? state.ideas.filter((idea) => idea.favorite)
    : state.ideas;

  if (!filteredIdeas.length) {
    ideaList.innerHTML = `
      <div class="col-span-full rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
        保存されたアイデアはまだありません。
      </div>
    `;
    return;
  }

  ideaList.innerHTML = filteredIdeas
    .map((idea) => {
      const isFavorite = idea.favorite ? 'is-favorite' : '';
      const cardClass = idea.favorite ? 'favorite-active' : '';

      return `
        <article class="idea-card ${cardClass} rounded-2xl p-4">
          <div class="relative z-10">
            <div class="mb-3 flex items-start justify-between gap-3">
              <span class="tag-pill">${escapeHtml(idea.genre)}</span>
              <button
                type="button"
                class="favorite-button ${isFavorite} rounded-full px-2.5 py-1 text-sm transition hover:scale-105"
                data-action="toggle-favorite"
                data-id="${idea.id}"
                aria-label="お気に入り切り替え"
              >
                ${idea.favorite ? '★' : '☆'}
              </button>
            </div>

            <h3 class="text-xl font-bold text-white">${escapeHtml(idea.title)}</h3>
            <p class="mt-2 text-xs uppercase tracking-[0.2em] text-slate-400">${escapeHtml(idea.location)}</p>
            <p class="mt-3 text-sm leading-6 text-slate-200">${escapeHtml(idea.summary)}</p>

            <div class="mt-4 rounded-xl border border-slate-700 bg-slate-950/50 p-3">
              <p class="text-[10px] uppercase tracking-[0.2em] text-slate-500">メモ</p>
              <p class="mt-2 text-sm text-slate-300">${escapeHtml(idea.memo || 'メモはありません。')}</p>
            </div>

            <div class="mt-4 flex items-center justify-between gap-3">
              <span class="text-[11px] uppercase tracking-[0.2em] text-slate-500">
                ${escapeHtml(idea.targetAudience || '未分類')}
              </span>
              <button
                type="button"
                class="rounded-full border border-red-400/30 bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-200 transition hover:bg-red-500/20"
                data-action="delete"
                data-id="${idea.id}"
              >
                削除
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function toggleFavorite(ideaId) {
  state.ideas = state.ideas.map((idea) => {
    if (idea.id === ideaId) {
      return { ...idea, favorite: !idea.favorite };
    }
    return idea;
  });

  persistIdeas();
  renderIdeas();
}

function deleteIdea(ideaId) {
  state.ideas = state.ideas.filter((idea) => idea.id !== ideaId);
  persistIdeas();
  renderIdeas();
  showToast('アイデアを削除しました');
}

function exportIdeasAsJson() {
  if (!state.ideas.length) {
    showToast('出力するアイデアがありません');
    return;
  }

  const jsonString = JSON.stringify(state.ideas, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const downloadLink = document.createElement('a');
  downloadLink.href = url;
  downloadLink.download = `ikebukuro_anime_ideas_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  URL.revokeObjectURL(url);
  showToast('JSONとしてエクスポートしました');
}

function loadIdeas() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('localStorageの読み込みに失敗しました:', error);
    return [];
  }
}

function persistIdeas() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.ideas));
  } catch (error) {
    console.error('localStorageの保存に失敗しました:', error);
    showToast('保存が失敗しました。ストレージ容量を確認してください。');
  }
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function randomPick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function activateFilterButton(filterValue) {
  document.querySelectorAll('.filter-button').forEach((button) => {
    const isActive = button.dataset.filter === filterValue;
    button.classList.toggle('is-active', isActive);
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove('opacity-0', 'translate-y-4');
  toast.classList.add('opacity-100', 'translate-y-0');

  clearTimeout(showToast.timeoutId);
  showToast.timeoutId = setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-4');
    toast.classList.remove('opacity-100', 'translate-y-0');
  }, 1800);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

init();
