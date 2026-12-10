const showcaseItems = [
  {
    title: 'いけふくろう',
    tag: 'Signature',
    description: '静かな時間と心地よい余白を大切にする、こだわりの空間体験を提案します。',
    image:
      'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'アニメ',
    tag: 'Culture',
    description: 'アニメの情景や世界観を感じられる、温かく視線を惹くデザインを楽しめます。',
    image:
      'https://images.unsplash.com/photo-1542204165-65bf26472b9b?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'マンガ',
    tag: 'Story',
    description: '物語の余韻や再読の魅力を、丁寧な演出で静かに伝えるコンテンツ設計です。',
    image:
      'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80',
  },
];

const faqItems = [
  {
    question: '営業時間はいつですか？',
    answer: '平日・土曜は10:00〜19:00、日曜は11:00〜17:00です。定休日は月曜と祝日の翌日です。',
  },
  {
    question: '予約はできますか？',
    answer: 'はい、事前予約を推奨しています。お問い合わせフォームまたは電話でご予約いただけます。',
  },
  {
    question: '駐車場はありますか？',
    answer: '店舗前に数台分の駐車スペースをご用意しています。満車の場合は近隣の有料駐車場もご案内します。',
  },
  {
    question: '初めての方でも安心ですか？',
    answer: 'もちろんです。店内のご案内やおすすめの過ごし方も丁寧にご案内いたします。',
  },
];

const showcaseList = document.querySelector('#showcase-list');

if (showcaseList) {
  showcaseList.innerHTML = showcaseItems
    .map(
      (item) => `
        <article class="showcase-card">
          <figure>
            <img src="${item.image}" alt="${item.title}のイメージ画像" />
          </figure>
          <div class="showcase-content">
            <span class="tag">${item.tag}</span>
            <h3>${item.title}</h3>
            <p>${item.description}</p>
          </div>
        </article>
      `,
    )
    .join('');
}

const faqList = document.querySelector('#faq-list');

if (faqList) {
  faqList.innerHTML = faqItems
    .map(
      (item, index) => `
        <div class="faq-item ${index === 0 ? 'is-open' : ''}">
          <button class="faq-question" type="button" aria-expanded="${index === 0 ? 'true' : 'false'}">
            <span>${item.question}</span>
            <span>＋</span>
          </button>
          <div class="faq-answer">
            <p>${item.answer}</p>
          </div>
        </div>
      `,
    )
    .join('');

  const faqButtons = faqList.querySelectorAll('.faq-question');

  faqButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const item = button.closest('.faq-item');
      const isOpen = item.classList.contains('is-open');

      faqList.querySelectorAll('.faq-item').forEach((faqItem) => {
        faqItem.classList.remove('is-open');
        faqItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('is-open');
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });
}
