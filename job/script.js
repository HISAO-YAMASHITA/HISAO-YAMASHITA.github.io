const WORKPLACE_PRESENTATIONS = [
  {
    id: 1,
    title: "残業より、振り返りを大切にするチーム",
    companyType: "地域・行政系",
    occupation: "IT・エンジニア",
    catchphrase: "「無理」は早めに共有できる文化",
    workStyle: "リモート可",
    atmosphere: "相談しやすい",
    approved: true,
    excerpt: "週の終わりに無理を共有する場があり、持ち帰る仕事は原則ありません。困ったときは、役割ではなくチームで動いてくれます。",
    author: "まり / 20代"
  },
  {
    id: 2,
    title: "小さな成功を、ちゃんと見える化",
    companyType: "サービス・小売",
    occupation: "営業・販売",
    catchphrase: "成果だけでなく、工夫した過程も褒め合える",
    workStyle: "時短・短時間勤務",
    atmosphere: "学べる環境",
    approved: true,
    excerpt: "数字だけでなく、先輩への共有や改善の工夫をチームで喜ぶ文化があります。月1回の振り返りで次の工夫につなげています。",
    author: "ゆう / 30代"
  },
  {
    id: 3,
    title: "休みを、休みとして使える職場",
    companyType: "メーカー・製造",
    occupation: "設計・開発",
    catchphrase: "連絡は業務時間内。翌日の準備も一緒に。",
    workStyle: "フレックス",
    atmosphere: "休みを尊重",
    approved: true,
    excerpt: "有給は事前申請ではなく、必要な日をチームで調整します。急な休みにも引継ぎが残っているので、休んだあとに責められません。",
    author: "けん / 40代"
  },
  {
    id: 4,
    title: "育児と仕事を切り替えられる支援",
    companyType: "福祉・医療",
    occupation: "専門職",
    catchphrase: "生活リズムが変わっても、相談できる",
    workStyle: "時短・短時間勤務",
    atmosphere: "相談しやすい",
    approved: true,
    excerpt: "保護者の都合に合わせた勤務調整を、個人の問題ではなく職場全体の運用として考えています。",
    author: "なお / 30代"
  },
  {
    id: 5,
    title: "先輩が答えを教える前に考える時間",
    companyType: "地域・行政系",
    occupation: "企画・事務",
    catchphrase: "失敗を「次の型」に変える文化",
    workStyle: "在宅勤務",
    atmosphere: "学べる環境",
    approved: true,
    excerpt: "小さな失敗を責めることより、再発防止の方法を一緒に考えます。週次ミーティングで学びを共有しています。",
    author: "さとる / 20代"
  },
  {
    id: 6,
    title: "評価基準が見える、納得感のある場",
    companyType: "企業・事業会社",
    occupation: "企画・事務",
    catchphrase: "期待と期限を、最初にそろえてくれる",
    workStyle: "フレックス",
    atmosphere: "対話がある",
    approved: true,
    excerpt: "目標の数値だけでなく、成果につながる行動と進捗の基準を確認できます。人によって曖昧に評価されることがありません。",
    author: "みほ / 30代"
  }
];

// GAS連携時はこのURLをWebアプリの公開URLに差し替えてください。
// 未設定の間はフロントエンド単体のモック送信として動作します。
const GAS_ENDPOINT_URL = "";

function getApprovedPresentations() {
  return WORKPLACE_PRESENTATIONS.filter((item) => item.approved);
}

function makeCard(item) {
  return `
    <article class="presentation-card">
      <span class="tag">${escapeHtml(item.companyType)}</span>
      <h3>${escapeHtml(item.catchphrase)}</h3>
      <div class="tag-list">
        <span class="tag">${escapeHtml(item.workStyle)}</span>
        <span class="tag">${escapeHtml(item.atmosphere)}</span>
        <span class="tag">${escapeHtml(item.occupation)}</span>
      </div>
      <p class="excerpt">${escapeHtml(item.excerpt)}</p>
      <div class="card-meta">${escapeHtml(item.title)} / ${escapeHtml(item.author)}</div>
    </article>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderTopPresentations() {
  const target = document.querySelector("[data-presentation-list]");
  if (!target) return;
  target.innerHTML = getApprovedPresentations()
    .slice(0, 3)
    .map(makeCard)
    .join("");
}

function renderPresentationList() {
  const target = document.querySelector("#presentation-list");
  if (!target) return;

  const workStyle = document.querySelector("#work-style");
  const atmosphere = document.querySelector("#atmosphere");
  const keyword = document.querySelector("#keyword");
  const count = document.querySelector("#result-count");

  const applyFilters = () => {
    const styleValue = workStyle.value;
    const atmosphereValue = atmosphere.value;
    const keywordValue = keyword.value.trim();

    const filtered = getApprovedPresentations().filter((item) => {
      const matchesStyle = !styleValue || item.workStyle === styleValue;
      const matchesAtmosphere = !atmosphereValue || item.atmosphere === atmosphereValue;
      const matchesKeyword =
        !keywordValue ||
        `${item.title} ${item.catchphrase} ${item.occupation} ${item.companyType} ${item.excerpt}`
          .includes(keywordValue);
      return matchesStyle && matchesAtmosphere && matchesKeyword;
    });

    count.textContent = `${filtered.length}件の職場プレゼン`;
    target.innerHTML = filtered.length
      ? filtered.map(makeCard).join("")
      : '<p class="form-status">条件に合う職場プレゼンはまだありません。条件を変更してお試しください。</p>';
  };

  [workStyle, atmosphere].forEach((control) => control.addEventListener("change", applyFilters));
  keyword.addEventListener("input", applyFilters);
  applyFilters();
}

function setupSubmissionForm() {
  const form = document.querySelector("#presentation-form");
  if (!form) return;

  const status = document.querySelector("#form-status");
  const submitButton = form.querySelector('button[type="submit"]');
  let lastSubmittedAt = 0;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (form.elements.website.value.trim()) {
      status.textContent = "送信を受け付けられませんでした。";
      return;
    }

    const now = Date.now();
    if (now - lastSubmittedAt < 5000) {
      status.textContent = "連続投稿を防止しています。少し時間をおいてから送信してください。";
      return;
    }

    const requiredFields = [
      "occupation",
      "catchphrase",
      "episode",
      "nickname"
    ];
    const emptyRequired = requiredFields.some((name) => !form.elements[name].value.trim());
    const checkedTags = form.querySelectorAll('input[name="workTags"]:checked');
    const consent = form.elements.consent.checked;

    if (emptyRequired || checkedTags.length === 0 || !consent) {
      status.textContent = "必須項目をすべて入力し、ルールへの同意をチェックしてください。";
      return;
    }

    if (form.elements.catchphrase.value.length > 50) {
      status.textContent = "キャッチコピーは50文字以内で入力してください。";
      return;
    }

    if (form.elements.episode.value.length > 1200) {
      status.textContent = "推しポイント・エピソードは1200文字以内で入力してください。";
      return;
    }

    submitButton.disabled = true;
    status.textContent = "送信しています...";

    const payload = {
      occupation: form.elements.occupation.value.trim(),
      catchphrase: form.elements.catchphrase.value.trim(),
      workTags: Array.from(form.querySelectorAll('input[name="workTags"]:checked')).map((item) => item.value),
      episode: form.elements.episode.value.trim(),
      nickname: form.elements.nickname.value.trim(),
      consent: form.elements.consent.checked,
      status: "pending"
    };

    const finishMockSubmission = () => {
      lastSubmittedAt = now;
      submitButton.disabled = false;
      status.textContent = "送信を受け付けました。内容確認後、承認された投稿だけが公開されます。";
      form.reset();
    };

    if (!GAS_ENDPOINT_URL) {
      window.setTimeout(finishMockSubmission, 500);
      return;
    }

    fetch(GAS_ENDPOINT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(payload)
    })
      .then((response) => {
        if (!response.ok) throw new Error("Submission failed");
        return response.json();
      })
      .then(() => finishMockSubmission())
      .catch(() => {
        submitButton.disabled = false;
        status.textContent = "送信に失敗しました。通信環境を確認して、もう一度お試しください。";
      });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderTopPresentations();
  renderPresentationList();
  setupSubmissionForm();
});
