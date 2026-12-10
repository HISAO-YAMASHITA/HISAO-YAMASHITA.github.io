/**
 * ホワイト職場プレゼン Google Apps Script (GAS) 連携用コード
 *
 * 【セットアップ手順】
 * 1. Google スプレッドシートを新規作成し、1行目に以下のヘッダーを入力してください。
 *    A: id
 *    B: jobCategory
 *    C: workAttribute
 *    D: catchcopy
 *    E: tags
 *    F: episode
 *    G: nickname
 *    H: createdAt
 *    I: status
 *    J: featured
 * 2. シート名を「reviews」に変更します（別の名前にする場合は下の SHEET_NAME を変更）。
 * 3. メニュー「拡張機能」＞「Apps Script」を開き、このコードを貼り付けます。
 * 4. 「デプロイ」＞「新しいデプロイ」＞種類「ウェブアプリ」を選択し、
 *    アクセスできるユーザーを「全員」にしてデプロイします。
 * 5. 発行されたウェブアプリURLを js/config.js の GAS_ENDPOINT_URL に貼り付けます。
 *
 * 【運用方法】
 * - フォームから投稿されると status 列に "pending"（未承認）で追加されます。
 * - 管理者が内容を確認し、問題なければ status 列を "approved" に書き換えると一覧・トップに表示されます。
 */

var SHEET_NAME = "reviews";

function getTargetSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error("シート '" + SHEET_NAME + "' が見つかりません。");
  }
  return sheet;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * 承認済み（approved）の投稿一覧のみ返却する
 */
function doGet(e) {
  try {
    var sheet = getTargetSheet_();
    var values = sheet.getDataRange().getValues();
    if (values.length <= 1) {
      return jsonResponse_({ ok: true, items: [] });
    }

    var headers = values[0];
    var items = [];

    for (var i = 1; i < values.length; i++) {
      var row = values[i];
      var record = {};
      for (var c = 0; c < headers.length; c++) {
        record[headers[c]] = row[c];
      }
      if (String(record.status || "").toLowerCase() === "approved") {
        items.push({
          id: String(record.id || ""),
          jobCategory: String(record.jobCategory || ""),
          workAttribute: String(record.workAttribute || ""),
          catchcopy: String(record.catchcopy || ""),
          tags: String(record.tags || ""),
          episode: String(record.episode || ""),
          nickname: String(record.nickname || ""),
          createdAt: String(record.createdAt || ""),
          status: "approved",
          featured: record.featured === true || String(record.featured).toUpperCase() === "TRUE"
        });
      }
    }

    return jsonResponse_({ ok: true, items: items });
  } catch (err) {
    return jsonResponse_({ ok: false, message: err.message });
  }
}

/**
 * 新規投稿を「未承認（pending）」として追記する
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, message: "送信データが空です。" });
    }

    var data = JSON.parse(e.postData.contents);

    // 簡易ハニーポットチェック
    if (data.honeypot && String(data.honeypot).trim() !== "") {
      return jsonResponse_({ ok: false, message: "不正な送信を検出しました。" });
    }

    var jobCategory = String(data.jobCategory || "").trim();
    var workAttribute = String(data.workAttribute || "").trim();
    var catchcopy = String(data.catchcopy || "").trim();
    var tags = Array.isArray(data.tags) ? data.tags : [];
    var episode = String(data.episode || "").trim();
    var nickname = String(data.nickname || "").trim();

    // 必須・文字数チェック
    if (
      !jobCategory ||
      !workAttribute ||
      catchcopy.length < 5 ||
      catchcopy.length > 50 ||
      tags.length === 0 ||
      episode.length < 40 ||
      episode.length > 800 ||
      nickname.length < 2 ||
      nickname.length > 20
    ) {
      return jsonResponse_({
        ok: false,
        message: "必須項目の不足または文字数制限違反があります。"
      });
    }

    var sheet = getTargetSheet_();
    var id = "post-" + new Date().getTime();
    var createdAt = Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyy-MM-dd");

    // 初期ステータスは必ず "pending"（未承認）で保存
    sheet.appendRow([
      id,
      jobCategory,
      workAttribute,
      catchcopy,
      tags.join(", "),
      episode,
      nickname,
      createdAt,
      "pending",
      false
    ]);

    return jsonResponse_({ ok: true, id: id, status: "pending" });
  } catch (err) {
    return jsonResponse_({ ok: false, message: err.message });
  }
}
