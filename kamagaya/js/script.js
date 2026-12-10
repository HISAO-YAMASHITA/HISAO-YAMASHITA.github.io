const spots = [
  {
    category: "TASTE OF KAMAGAYA",
    title: "旬の梨を味わう",
    description: "梨の産地として知られる鎌ケ谷。季節になったら、直売所でお気に入りの品種を探してみよう。",
    icon: "🍐",
    art: "pear",
    imageAlt: "鎌ケ谷の梨畑をイメージした写真",
    link: "https://www.city.kamagaya.chiba.jp/",
    linkLabel: "鎌ケ谷市の公式サイト"
  },
  {
    category: "A GATEWAY TO THE CITY",
    title: "新鎌ケ谷駅から出発",
    description: "鉄道が集まる新鎌ケ谷駅を起点に、駅周辺の街並みや気になるスポットをのんびり散策。",
    icon: "🚃",
    art: "rail",
    imageAlt: "新鎌ケ谷駅周辺をイメージした写真",
    link: "https://www.city.kamagaya.chiba.jp/",
    linkLabel: "鎌ケ谷市の公式サイト"
  },
  {
    category: "HISTORY & CULTURE",
    title: "鎌ケ谷大仏を訪ねる",
    description: "地域の歴史を感じる鎌ケ谷大仏へ。街歩きの途中に立ち寄って、いつもと違う景色に出会おう。",
    icon: "⛩️",
    art: "history",
    imageAlt: "鎌ケ谷の歴史ある名所をイメージした写真",
    link: "https://www.city.kamagaya.chiba.jp/",
    linkLabel: "鎌ケ谷市の公式サイト"
  }
];

const reviews = [
  {
    quote: "駅から出発して気軽に街歩き。梨の季節にまた来たいと思いました。",
    name: "週末に訪れた方",
    detail: "新鎌ケ谷から街めぐり"
  },
  {
    quote: "鎌ケ谷大仏の名前にびっくり。近くを歩いて、地域の歴史にも興味がわきました。",
    name: "歴史好きの方",
    detail: "鎌ケ谷大仏を訪問"
  },
  {
    quote: "都心から行きやすいのに、ゆったりした空気。のんびり過ごせるのが魅力です。",
    name: "親子でお出かけの方",
    detail: "家族で鎌ケ谷散策"
  }
];

const dayIdeas = [
  {
    title: "梨の直売所はいつごろ楽しめますか？",
    answer: "梨の販売時期は品種やその年の生育状況によって異なります。お出かけ前に、鎌ケ谷市や各直売所の最新情報をご確認ください。"
  },
  {
    title: "新鎌ケ谷駅から街歩きを始められますか？",
    answer: "はい。新鎌ケ谷駅は鎌ケ谷を訪れるときの便利な出発点です。行き先や営業状況、交通機関の最新情報を確認してからお出かけください。"
  },
  {
    title: "鎌ケ谷大仏はどこにありますか？",
    answer: "鎌ケ谷大仏駅の近くにあります。周辺の交通案内や見学に関する最新情報は、現地の案内をご確認ください。"
  },
  {
    title: "市内のイベント情報はどこで確認できますか？",
    answer: "イベントの日程や開催内容は変更になる場合があります。鎌ケ谷市の公式サイトで最新のお知らせをご確認ください。"
  }
];

const spotList = document.getElementById("spot-list");
const reviewList = document.getElementById("review-list");
const faqList = document.getElementById("faq-list");

spotList.innerHTML = spots.map((spot) => `
  <article class="spot-card">
    <div class="spot-art spot-art-${spot.art}">
      <img class="spot-image" src="https://placehold.jp/600x400.png?text=Item" alt="${spot.imageAlt}">
      <span class="spot-art-symbol">${spot.icon}</span>
    </div>
    <div class="spot-content">
      <p class="spot-category">${spot.category}</p>
      <h3>${spot.title}</h3>
      <p>${spot.description}</p>
      <a class="spot-link" href="${spot.link}" target="_blank" rel="noopener noreferrer">
        ${spot.linkLabel}<span aria-hidden="true">↗</span>
      </a>
    </div>
  </article>
`).join("");

reviewList.innerHTML = reviews.map((review) => `
  <article class="review-card">
    <p class="review-stars" aria-label="おすすめ">★★★★★</p>
    <blockquote>${review.quote}</blockquote>
    <div class="review-person">
      <img class="review-avatar" src="https://placehold.jp/150x150.png?text=User" alt="">
      <p>${review.name}<span>${review.detail}</span></p>
    </div>
  </article>
`).join("");

faqList.innerHTML = dayIdeas.map((item, index) => `
  <article class="faq-item">
    <h3>
      <button class="faq-question" type="button" aria-expanded="false" aria-controls="faq-answer-${index}" id="faq-question-${index}">
        <span class="faq-question-label"><span>Q${String(index + 1).padStart(2, "0")}</span>${item.title}</span>
        <span class="faq-toggle" aria-hidden="true">+</span>
      </button>
    </h3>
    <div class="faq-answer" id="faq-answer-${index}" role="region" aria-labelledby="faq-question-${index}" aria-hidden="true">
      <p>${item.answer}</p>
    </div>
  </article>
`).join("");

faqList.addEventListener("click", (event) => {
  const button = event.target.closest(".faq-question");

  if (!button) {
    return;
  }

  const expanded = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", String(!expanded));
  button.closest(".faq-item").classList.toggle("is-open", !expanded);
  document.getElementById(button.getAttribute("aria-controls")).setAttribute("aria-hidden", String(expanded));
});

document.getElementById("current-year").textContent = new Date().getFullYear();
