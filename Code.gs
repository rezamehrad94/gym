/**
 * ☁️ کد همگام‌سازی Google Apps Script برای برنامه تمرین بدنسازی
 *
 * راه‌اندازی:
 * ۱. یک Google Sheet جدید بساز
 * ۲. از منوی Extensions → Apps Script را باز کن
 * ۳. این کد را آنجا کپی کن
 * ۴. در خط زیر، TOKEN را به یک رمز دلخواه تغییر بده:
 */
var TOKEN = "CHANGE_ME_TO_A_SECRET_TOKEN";

/**
 * ۵. روی Deploy → New deployment کلیک کن
 * ۶. نوع Web App را انتخاب کن
 * ۷. Execute as: Me
 * ۸. Who has access: Anyone
 * ۹. Deploy کن و URL را کپی کن
 * ۱۰. URL و TOKEN را در برنامه وارد کن
 */

var SHEET_NAME = "gym_data";
var HISTORY_NAME = "gym_history";
var MAX_HISTORY = 50;

/**
 * دریافت نام اسپردشیت فعال
 */
function getSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(["timestamp", "data"]);
  }
  return sheet;
}

function getHistorySheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(HISTORY_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(HISTORY_NAME);
    sheet.appendRow(["timestamp", "date", "size"]);
  }
  return sheet;
}

/**
 * بررسی توکن
 */
function checkToken(token) {
  return token === TOKEN;
}

/**
 * GET: ?action=load&token=XXX
 * خواندن آخرین داده
 */
function doGet(e) {
  var params = e.parameter || {};
  var action = params.action || "";
  var token = params.token || "";

  if (!checkToken(token)) {
    return jsonOut({ ok: false, error: "توکن نامعتبر" });
  }

  if (action === "load") {
    var sheet = getSheet();
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) {
      return jsonOut({ ok: true, data: null, message: "هنوز داده‌ای ذخیره نشده" });
    }
    var data = sheet.getRange(lastRow, 2).getValue();
    return jsonOut({ ok: true, data: data, timestamp: sheet.getRange(lastRow, 1).getValue() });
  }

  if (action === "list") {
    var hist = getHistorySheet();
    var lastHistRow = hist.getLastRow();
    if (lastHistRow < 2) {
      return jsonOut({ ok: true, versions: [] });
    }
    var rows = hist.getRange(2, 1, lastHistRow - 1, 3).getValues();
    var versions = rows.reverse().slice(0, MAX_HISTORY).map(function (r) {
      return { timestamp: r[0], date: r[1], size: r[2] };
    });
    return jsonOut({ ok: true, versions: versions });
  }

  return jsonOut({ ok: false, error: "action نامعتبر" });
}

/**
 * POST: { token, action, data }
 * action: "save" → ذخیره داده جدید
 */
function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonOut({ ok: false, error: "JSON نامعتبر" });
  }

  if (!checkToken(body.token)) {
    return jsonOut({ ok: false, error: "توکن نامعتبر" });
  }

  if (body.action === "save" && body.data) {
    var sheet = getSheet();
    var now = new Date();

    // ذخیره در sheet اصلی
    if (sheet.getLastRow() < 2) {
      sheet.appendRow([now, body.data]);
    } else {
      sheet.getRange(2, 1, 1, 2).setValues([[now, body.data]]);
    }

    // ذخیره در history
    var hist = getHistorySheet();
    hist.appendRow([now, now, body.data.length]);

    // پاک کردن نسخه‌های قدیمی
    var lastHistRow = hist.getLastRow();
    if (lastHistRow > MAX_HISTORY + 1) {
      hist.deleteRows(2, lastHistRow - MAX_HISTORY - 1);
    }

    return jsonOut({ ok: true, timestamp: now });
  }

  return jsonOut({ ok: false, error: "action نامعتبر" });
}

/**
 * خروجی JSON
 */
function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * تابع تست برای اجرای دستی
 */
function testSetup() {
  var sheet = getSheet();
  var hist = getHistorySheet();
  Logger.log("Sheet created: " + sheet.getName());
  Logger.log("History sheet created: " + hist.getName());
  Logger.log("Token: " + TOKEN);
  Logger.log("Please deploy as Web App and copy the URL");
}
