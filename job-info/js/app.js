/**
 * ホワイト職場プレゼン 共通フロントエンド処理
 * - ナビゲーション開閉（レスポンシブ）
 * - データ取得（モック / GAS連携の自動切り替え、approvedのみ表示）
 * - トップページ：注目ピックアップ表示
 * - 一覧ページ：職種・属性・タグ絞り込み＆エピソード折りたたみ
 * - 投稿ページ：全項目必須バリデーション・文字数制限・連打防止・簡易ハニーポット
 */
(function () {
  "use strict";

  var CONFIG = window.APP_CONFIG || {};
  var LIMITS = CONFIG.LIMITS || {};
  var STORAGE_PENDING_KEY = "white_workplace_pending_submissions";
  var STORAGE_COOLDOWN_KEY = "white_workplace_last_submit_at";

  /**
   * GASモードかどうかを判定
   */
  function isGasMode() {
    return Boolean(
      CONFIG.GAS_ENDPOINT_URL && CONFIG.GAS_ENDPOINT_URL.trim().length > 0
    );
  }

  /**
   * 承認済み（approved）データのみ取得
   */
  async function fetchApprovedReviews() {
    if (isGasMode()) {
      var url = CONFIG.GAS_ENDPOINT_URL.trim();
      var separator = url.indexOf("?") === -1 ? "?" : "&";
      var response = await fetch(url + separator + "action=list", {
        method: "GET"
      });
      if (!response.ok) {
        throw new Error("データの取得に失敗しました (HTTP " + response.status + ")");
      }
      var payload = await response.json();
      var items = Array.isArray(payload) ? payload : payload.items || [];
      return normalizeAndFilterApproved(items);
    }

    // モックモード：approved のみを抽出して返す
    var mockItems = Array.isArray(window.MOCK_REVIEWS) ? window.MOCK_REVIEWS : [];
    return normalizeAndFilterApproved(mockItems);
  }

  /**
   * ステータスが approved の項目のみに絞り込み、日付降順に並べる
   */
  function normalizeAndFilterApproved(items) {
    return items
      .filter(function (item) {
        return (
          item &&
          String(item.status || "").toLowerCase() === "approved"
        );
      })
      .map(function (item) {
        var tags = item.tags;
        if (typeof tags === "string") {
          tags = tags
            .split(",")
            .map(function (t) {
              return t.trim();
            })
            .filter(Boolean);
        } else if (!Array.isArray(tags)) {
          tags = [];
        }
        return {
          id: String(item.id || ""),
          jobCategory: String(item.jobCategory || ""),
          workAttribute: String(item.workAttribute || ""),
          catchcopy: String(item.catchcopy || ""),
          tags: tags,
          episode: String(item.episode || ""),
          nickname: String(item.nickname || ""),
          createdAt: String(item.createdAt || ""),
          status: "approved",
          featured: Boolean(item.featured)
        };
      })
      .sort(function (a, b) {
        return b.createdAt.localeCompare(a.createdAt);
      });
  }

  /**
   * プレゼンカードのDOM要素を生成（すべて textContent で安全に描画）
   */
  function createPresentCard(item, options) {
    var opts = options || {};
    var card = document.createElement("article");
    card.className = "present-card";

    // ヘッダー（職種・職場属性）
    var header = document.createElement("div");
    header.className = "present-card-header";

    var metaGroup = document.createElement("div");
    metaGroup.className = "present-meta-group";

    var jobPill = document.createElement("span");
    jobPill.className = "attr-pill";
    jobPill.textContent = item.jobCategory;
    metaGroup.appendChild(jobPill);

    if (item.workAttribute) {
      var attrPill = document.createElement("span");
      attrPill.className = "workstyle-pill";
      attrPill.textContent = item.workAttribute;
      metaGroup.appendChild(attrPill);
    }

    header.appendChild(metaGroup);
    card.appendChild(header);

    // ひとことキャッチコピー
    var title = document.createElement("h3");
    title.className = "present-catchcopy";
    title.textContent = item.catchcopy;
    card.appendChild(title);

    // タグバッジ一覧
    var tagList = document.createElement("ul");
    tagList.className = "tag-list";
    var atmosphereSet = new Set(CONFIG.ATMOSPHERE_TAGS || []);

    item.tags.forEach(function (tag) {
      var li = document.createElement("li");
      li.className = atmosphereSet.has(tag)
        ? "tag-badge tag-badge-highlight"
        : "tag-badge";
      li.textContent = tag;
      tagList.appendChild(li);
    });
    card.appendChild(tagList);

    // 推しポイント・具体エピソード（長い場合は抜粋＋全文トグル）
    var maxPreviewLen = opts.previewLength || 130;
    var fullText = item.episode;
    var isLong = fullText.length > maxPreviewLen;

    var episodeEl = document.createElement("p");
    episodeEl.className = "present-episode";
    episodeEl.textContent = isLong
      ? fullText.slice(0, maxPreviewLen) + "…"
      : fullText;
    card.appendChild(episodeEl);

    if (isLong && !opts.disableToggle) {
      var expanded = false;
      var toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "present-episode-toggle";
      toggleBtn.textContent = "エピソードの全文を読む";
      toggleBtn.setAttribute("aria-expanded", "false");

      toggleBtn.addEventListener("click", function () {
        expanded = !expanded;
        episodeEl.textContent = expanded
          ? fullText
          : fullText.slice(0, maxPreviewLen) + "…";
        toggleBtn.textContent = expanded
          ? "抜粋表示に戻す"
          : "エピソードの全文を読む";
        toggleBtn.setAttribute("aria-expanded", String(expanded));
      });
      card.appendChild(toggleBtn);
    }

    // フッター（投稿者・投稿日）
    var footer = document.createElement("div");
    footer.className = "present-card-footer";

    var authorSpan = document.createElement("span");
    authorSpan.textContent = "投稿者: " + item.nickname;
    footer.appendChild(authorSpan);

    var dateSpan = document.createElement("span");
    dateSpan.textContent = item.createdAt;
    footer.appendChild(dateSpan);

    card.appendChild(footer);
    return card;
  }

  /**
   * 共通ナビゲーションの初期化
   */
  function initNavigation() {
    var toggleBtn = document.getElementById("nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!toggleBtn || !nav) {
      return;
    }

    toggleBtn.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("is-open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
      toggleBtn.textContent = isOpen ? "閉じる" : "メニュー";
    });
  }

  /**
   * トップページ（index.html）のピックアップ表示
   */
  async function initHomePage() {
    var container = document.getElementById("pickup-list");
    if (!container) {
      return;
    }

    try {
      var reviews = await fetchApprovedReviews();
      var featured = reviews.filter(function (item) {
        return item.featured;
      });
      var pickupItems = (featured.length >= 3 ? featured : reviews).slice(0, 3);

      container.innerHTML = "";
      if (pickupItems.length === 0) {
        var empty = document.createElement("p");
        empty.textContent = "現在公開中の職場プレゼンはありません。";
        container.appendChild(empty);
        return;
      }

      pickupItems.forEach(function (item) {
        container.appendChild(
          createPresentCard(item, { previewLength: 105, disableToggle: false })
        );
      });
    } catch (err) {
      container.innerHTML = "";
      var errMsg = document.createElement("p");
      errMsg.textContent =
        "職場プレゼンの読み込み中にエラーが発生しました。時間をおいて再度お試しください。";
      container.appendChild(errMsg);
    }
  }

  /**
   * 一覧ページ（list.html）の初期化・絞り込み
   */
  async function initListPage() {
    var listContainer = document.getElementById("all-reviews-list");
    if (!listContainer) {
      return;
    }

    var jobSelect = document.getElementById("filter-job");
    var attrSelect = document.getElementById("filter-attribute");
    var workstyleChipsEl = document.getElementById("filter-workstyle-tags");
    var atmosphereChipsEl = document.getElementById("filter-atmosphere-tags");
    var resetBtn = document.getElementById("filter-reset");
    var countEl = document.getElementById("result-count");
    var modeEl = document.getElementById("data-mode-indicator");

    if (modeEl) {
      modeEl.textContent = isGasMode()
        ? "データ連携: スプレッドシート (GAS) 接続中"
        : "表示モード: サンプルデータ（承認済みのみ表示）";
    }

    // セレクト選択肢を生成
    (CONFIG.JOB_CATEGORIES || []).forEach(function (cat) {
      var opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      jobSelect.appendChild(opt);
    });

    (CONFIG.WORK_ATTRIBUTES || []).forEach(function (attr) {
      var opt = document.createElement("option");
      opt.value = attr;
      opt.textContent = attr;
      attrSelect.appendChild(opt);
    });

    var selectedTags = new Set();

    function buildTagChips(targetEl, tags) {
      tags.forEach(function (tag) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "filter-chip";
        btn.textContent = tag;
        btn.setAttribute("aria-pressed", "false");

        btn.addEventListener("click", function () {
          if (selectedTags.has(tag)) {
            selectedTags.delete(tag);
            btn.classList.remove("is-selected");
            btn.setAttribute("aria-pressed", "false");
          } else {
            selectedTags.add(tag);
            btn.classList.add("is-selected");
            btn.setAttribute("aria-pressed", "true");
          }
          renderFiltered();
        });
        targetEl.appendChild(btn);
      });
    }

    buildTagChips(workstyleChipsEl, CONFIG.WORKSTYLE_TAGS || []);
    buildTagChips(atmosphereChipsEl, CONFIG.ATMOSPHERE_TAGS || []);

    var allReviews = [];

    function renderFiltered() {
      var selectedJob = jobSelect.value;
      var selectedAttr = attrSelect.value;

      var filtered = allReviews.filter(function (item) {
        if (selectedJob && item.jobCategory !== selectedJob) {
          return false;
        }
        if (selectedAttr && item.workAttribute !== selectedAttr) {
          return false;
        }
        if (selectedTags.size > 0) {
          var hasAllTags = Array.from(selectedTags).every(function (t) {
            return item.tags.indexOf(t) !== -1;
          });
          if (!hasAllTags) {
            return false;
          }
        }
        return true;
      });

      countEl.textContent = "表示件数: " + filtered.length + "件（全" + allReviews.length + "件中）";
      listContainer.innerHTML = "";

      if (filtered.length === 0) {
        var emptyBox = document.createElement("div");
        emptyBox.className = "empty-state";
        var p = document.createElement("p");
        p.textContent =
          "選択された条件に一致する職場プレゼンが見つかりませんでした。条件をゆるめて再度お試しください。";
        var clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "btn btn-secondary";
        clearBtn.textContent = "絞り込み条件をリセット";
        clearBtn.addEventListener("click", resetFilters);
        emptyBox.appendChild(p);
        emptyBox.appendChild(clearBtn);
        listContainer.appendChild(emptyBox);
        return;
      }

      filtered.forEach(function (item) {
        listContainer.appendChild(
          createPresentCard(item, { previewLength: 160, disableToggle: false })
        );
      });
    }

    function resetFilters() {
      jobSelect.value = "";
      attrSelect.value = "";
      selectedTags.clear();
      var chips = document.querySelectorAll(".filter-chip");
      chips.forEach(function (chip) {
        chip.classList.remove("is-selected");
        chip.setAttribute("aria-pressed", "false");
      });
      renderFiltered();
    }

    jobSelect.addEventListener("change", renderFiltered);
    attrSelect.addEventListener("change", renderFiltered);
    resetBtn.addEventListener("click", resetFilters);

    try {
      allReviews = await fetchApprovedReviews();
      renderFiltered();
    } catch (err) {
      countEl.textContent = "読み込みエラー";
      listContainer.innerHTML = "";
      var errBox = document.createElement("div");
      errBox.className = "empty-state";
      var errP = document.createElement("p");
      errP.textContent =
        "一覧データの取得に失敗しました。GASのURL設定や通信状況をご確認ください。";
      errBox.appendChild(errP);
      listContainer.appendChild(errBox);
    }
  }

  /**
   * 投稿ページ（post.html）の初期化・バリデーション・送信制御
   */
  function initPostPage() {
    var form = document.getElementById("post-form");
    if (!form) {
      return;
    }

    var jobSelect = document.getElementById("field-job");
    var attrSelect = document.getElementById("field-attribute");
    var catchcopyInput = document.getElementById("field-catchcopy");
    var catchcopyCount = document.getElementById("catchcopy-count");
    var workstyleTagsBox = document.getElementById("field-workstyle-tags");
    var atmosphereTagsBox = document.getElementById("field-atmosphere-tags");
    var episodeInput = document.getElementById("field-episode");
    var episodeCount = document.getElementById("episode-count");
    var nicknameInput = document.getElementById("field-nickname");
    var nicknameCount = document.getElementById("nickname-count");
    var agreementCheckbox = document.getElementById("field-agreement");
    var honeypotInput = document.getElementById("hp-website");
    var submitBtn = document.getElementById("submit-btn");
    var feedbackBox = document.getElementById("form-feedback");
    var modeNotice = document.getElementById("post-mode-notice");

    if (modeNotice) {
      modeNotice.textContent = isGasMode()
        ? "現在の送信先：Googleスプレッドシート（GAS連携モード / 投稿直後は未承認 pending として登録されます）"
        : "現在の送信先：フロントエンド確認用モックモード（投稿直後は未承認 pending としてブラウザ内に一時保存されます）";
    }

    // 選択肢の生成
    (CONFIG.JOB_CATEGORIES || []).forEach(function (cat) {
      var opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      jobSelect.appendChild(opt);
    });

    (CONFIG.WORK_ATTRIBUTES || []).forEach(function (attr) {
      var opt = document.createElement("option");
      opt.value = attr;
      opt.textContent = attr;
      attrSelect.appendChild(opt);
    });

    function buildTagCheckboxes(container, tags) {
      tags.forEach(function (tag, idx) {
        var label = document.createElement("label");
        label.className = "checkbox-card";

        var cb = document.createElement("input");
        cb.type = "checkbox";
        cb.name = "tags";
        cb.value = tag;
        cb.id = container.id + "-" + idx;

        var span = document.createElement("span");
        span.textContent = tag;

        label.appendChild(cb);
        label.appendChild(span);
        container.appendChild(label);
      });
    }

    buildTagCheckboxes(workstyleTagsBox, CONFIG.WORKSTYLE_TAGS || []);
    buildTagCheckboxes(atmosphereTagsBox, CONFIG.ATMOSPHERE_TAGS || []);

    // 文字数カウンター更新
    function bindCounter(inputEl, counterEl, maxLen) {
      function update() {
        var len = inputEl.value.trim().length;
        counterEl.textContent = len + " / " + maxLen + "文字";
      }
      inputEl.addEventListener("input", update);
      update();
    }

    bindCounter(catchcopyInput, catchcopyCount, LIMITS.catchcopyMax || 50);
    bindCounter(episodeInput, episodeCount, LIMITS.episodeMax || 800);
    bindCounter(nicknameInput, nicknameCount, LIMITS.nicknameMax || 20);

    // エラー表示ヘルパー
    function clearErrors() {
      var errors = form.querySelectorAll(".field-error");
      errors.forEach(function (el) {
        el.textContent = "";
      });
      feedbackBox.hidden = true;
      feedbackBox.innerHTML = "";
    }

    function setError(errorId, message) {
      var el = document.getElementById(errorId);
      if (el) {
        el.textContent = message;
      }
    }

    function showFeedback(titleText, bodyText) {
      feedbackBox.innerHTML = "";
      var strong = document.createElement("strong");
      strong.textContent = titleText;
      var p = document.createElement("p");
      p.style.margin = "0";
      p.textContent = bodyText;
      feedbackBox.appendChild(strong);
      feedbackBox.appendChild(p);
      feedbackBox.hidden = false;
      feedbackBox.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    // 連打防止：クールダウン確認
    function getRemainingCooldownSeconds() {
      var cooldownMs = (LIMITS.cooldownSeconds || 60) * 1000;
      var lastAt = Number(localStorage.getItem(STORAGE_COOLDOWN_KEY) || "0");
      var diff = Date.now() - lastAt;
      if (lastAt > 0 && diff < cooldownMs) {
        return Math.ceil((cooldownMs - diff) / 1000);
      }
      return 0;
    }

    var isSubmitting = false;

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (isSubmitting) {
        return;
      }

      clearErrors();

      // 1. 簡易ハニーポットチェック（ボット対策）
      if (honeypotInput && honeypotInput.value.trim() !== "") {
        showFeedback(
          "送信できませんでした",
          "不正な入力が検出されたため送信を中断しました。"
        );
        return;
      }

      // 2. 連打防止クールダウンチェック
      var remaining = getRemainingCooldownSeconds();
      if (remaining > 0) {
        showFeedback(
          "連続送信の制限中です",
          "スパム防止のため、前回の送信から少し時間を空けてください（あと約" +
            remaining +
            "秒）。"
        );
        return;
      }

      // 3. 全項目必須＆文字数制限バリデーション
      var hasError = false;
      var jobValue = jobSelect.value.trim();
      var attrValue = attrSelect.value.trim();
      var catchcopyValue = catchcopyInput.value.trim();
      var episodeValue = episodeInput.value.trim();
      var nicknameValue = nicknameInput.value.trim();
      var checkedTags = Array.from(
        form.querySelectorAll('input[name="tags"]:checked')
      ).map(function (cb) {
        return cb.value;
      });

      if (!jobValue) {
        setError("error-job", "職種・業種を選択してください。");
        hasError = true;
      }

      if (!attrValue) {
        setError("error-attribute", "職場属性を選択してください。");
        hasError = true;
      }

      var ccMin = LIMITS.catchcopyMin || 5;
      var ccMax = LIMITS.catchcopyMax || 50;
      if (!catchcopyValue) {
        setError("error-catchcopy", "ひとことキャッチコピーを入力してください。");
        hasError = true;
      } else if (catchcopyValue.length < ccMin || catchcopyValue.length > ccMax) {
        setError(
          "error-catchcopy",
          ccMin + "文字以上" + ccMax + "文字以内で入力してください。"
        );
        hasError = true;
      }

      if (checkedTags.length === 0) {
        setError(
          "error-tags",
          "働き方・安心ポイントタグを1つ以上選択してください。"
        );
        hasError = true;
      }

      var epMin = LIMITS.episodeMin || 40;
      var epMax = LIMITS.episodeMax || 800;
      if (!episodeValue) {
        setError(
          "error-episode",
          "推しポイント・具体エピソードを入力してください。"
        );
        hasError = true;
      } else if (episodeValue.length < epMin || episodeValue.length > epMax) {
        setError(
          "error-episode",
          epMin + "文字以上" + epMax + "文字以内で入力してください。"
        );
        hasError = true;
      }

      var nnMin = LIMITS.nicknameMin || 2;
      var nnMax = LIMITS.nicknameMax || 20;
      if (!nicknameValue) {
        setError("error-nickname", "投稿者ニックネームを入力してください。");
        hasError = true;
      } else if (nicknameValue.length < nnMin || nicknameValue.length > nnMax) {
        setError(
          "error-nickname",
          nnMin + "文字以上" + nnMax + "文字以内で入力してください。"
        );
        hasError = true;
      }

      if (!agreementCheckbox.checked) {
        setError(
          "error-agreement",
          "投稿ルール・ガイドラインへの同意チェックが必要です。"
        );
        hasError = true;
      }

      if (hasError) {
        showFeedback(
          "入力内容をご確認ください",
          "必須項目または文字数制限を満たしていない箇所があります。"
        );
        return;
      }

      // 送信ペイロード（初期ステータスは必ず pending）
      var submission = {
        jobCategory: jobValue,
        workAttribute: attrValue,
        catchcopy: catchcopyValue,
        tags: checkedTags,
        episode: episodeValue,
        nickname: nicknameValue,
        status: "pending",
        honeypot: honeypotInput ? honeypotInput.value : "",
        createdAt: new Date().toISOString().slice(0, 10)
      };

      isSubmitting = true;
      submitBtn.disabled = true;
      submitBtn.textContent = "送信中…";

      try {
        if (isGasMode()) {
          // GASへのPOSTはプリフライトを避けるため text/plain で送信
          var res = await fetch(CONFIG.GAS_ENDPOINT_URL.trim(), {
            method: "POST",
            headers: {
              "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify(submission)
          });
          if (!res.ok) {
            throw new Error("送信に失敗しました (HTTP " + res.status + ")");
          }
          var result = await res.json();
          if (result && result.ok === false) {
            throw new Error(result.message || "送信を受け付けられませんでした。");
          }
        } else {
          // モックモード：未承認(pending)データとしてローカルに保存し、一覧には非公開のままにする
          var pendingList = [];
          try {
            pendingList = JSON.parse(
              localStorage.getItem(STORAGE_PENDING_KEY) || "[]"
            );
          } catch (e) {
            pendingList = [];
          }
          pendingList.push(submission);
          localStorage.setItem(STORAGE_PENDING_KEY, JSON.stringify(pendingList));
        }

        localStorage.setItem(STORAGE_COOLDOWN_KEY, String(Date.now()));
        form.reset();
        catchcopyInput.dispatchEvent(new Event("input"));
        episodeInput.dispatchEvent(new Event("input"));
        nicknameInput.dispatchEvent(new Event("input"));

        showFeedback(
          "職場プレゼンを受け付けました（承認待ち: pending）",
          "ご投稿ありがとうございます。内容に個人情報や不適切な表現が含まれていないか管理者が確認・承認（approved）した後に、一覧ページへ公開されます。"
        );
      } catch (err) {
        showFeedback(
          "送信時にエラーが発生しました",
          err.message || "通信環境を確認して、時間をおいて再度お試しください。"
        );
      } finally {
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.textContent = "この内容でプレゼンを投稿する";
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNavigation();
    initHomePage();
    initListPage();
    initPostPage();
  });
})();
