/**
 * ホワイト職場プレゼン 設定ファイル
 *
 * GAS_ENDPOINT_URL に Google Apps Script のウェブアプリURLを設定すると、
 * スプレッドシート連携モードへ自動的に切り替わります。
 * 空文字（""）のままにすると、フロントエンド単体確認用のモックデータモードで動作します。
 */
window.APP_CONFIG = {
  // 例: "https://script.google.com/macros/s/XXXXXXXXXXXX/exec"
  GAS_ENDPOINT_URL: "",

  // 入力制限・スパム対策設定
  LIMITS: {
    catchcopyMin: 5,
    catchcopyMax: 50,
    episodeMin: 40,
    episodeMax: 800,
    nicknameMin: 2,
    nicknameMax: 20,
    cooldownSeconds: 60
  },

  // 職種・業種マスタ
  JOB_CATEGORIES: [
    "IT・Web・エンジニア",
    "事務・管理・バックオフィス",
    "営業・企画・マーケティング",
    "医療・福祉・介護",
    "製造・技術・品質管理",
    "小売・サービス・飲食",
    "教育・保育・公務",
    "その他"
  ],

  // 職場属性マスタ
  WORK_ATTRIBUTES: [
    "正社員（中小・ベンチャー）",
    "正社員（中堅・大手）",
    "契約・派遣・パート",
    "リモート中心",
    "シフト制・現場勤務"
  ],

  // 働き方条件タグ
  WORKSTYLE_TAGS: [
    "残業少なめ",
    "有給が取りやすい",
    "リモート・柔軟勤務",
    "研修・フォロー充実",
    "評価基準が明確"
  ],

  // 安心・空気感タグ
  ATMOSPHERE_TAGS: [
    "相談しやすい上司",
    "ハラスメント対策明確",
    "ミスを責めない文化",
    "定時で帰りやすい空気",
    "穏やかなコミュニケーション"
  ]
};
