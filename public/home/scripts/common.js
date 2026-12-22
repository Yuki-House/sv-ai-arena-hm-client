"use strict";

HomeUI.common = (() => {
  const BASE = "https://sva.hypd.asia/";
  function toNum(value, fallback) {
    var n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function esc(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  const API_BASE = "";
  function apiGet(path, headers, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var opt = { method: "GET", credentials: "omit", redirect: "error", cache: "no-store", headers: headers || {} };
      var timer = null;
      if (window.AbortController) {
        var ctrl = new AbortController();
        opt.signal = ctrl.signal;
        timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, timeoutMs || 6500);
      }
      fetch(API_BASE + path, opt).then(function (r) {
        if (timer) clearTimeout(timer);
        if (!r.ok) {
          var e = new Error("请求失败");
          e.status = r.status;
          reject(e);
          return;
        }
        r.json().then(resolve, reject);
      }, function (e) {
        if (timer) clearTimeout(timer);
        reject(e);
      });
    });
  }

  function fmtNum(v) {
    var n = toNum(v, NaN);
    if (!isFinite(n)) return "—";
    return String(Math.round(n));
  }

  function trayFocus(root, e) {
    var list = Array.prototype.filter.call(
      root.querySelectorAll("button:not([disabled]),input:not([disabled]),a[href]"),
      function (el) { return el.offsetParent !== null; }
    );
    if (!list.length) return;
    var first = list[0], last = list[list.length - 1], active = document.activeElement;
    if (e.shiftKey && (active === first || !root.contains(active))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (active === last || !root.contains(active))) { e.preventDefault(); first.focus(); }
  }

  function leaderUrl(id) { return BASE + "data/leader-skin-previews/" + id + ".webp"; }
  function classInfo(name) {
    var key = String(name || "").toLowerCase();
    return HomeUI.classes.find(function (row) { return row.indexOf(key) >= 0; }) || ["", name || "—", "#72aacb"];
  }

  function classIcon(row) {
    if (!row[0]) return '<span class="pf-class-icon">?</span>';
    return '<img class="pf-class-icon" alt="" referrerpolicy="no-referrer" src="https://shadowverse-wb.com/assets/images/common/common/class/class_' + row[0] + '.svg">';
  }

  return {
    panel: { body: document.getElementById("pgBody"), sub: document.getElementById("pgSub") },
    emblem: document.querySelector(".rank-emblem").src,
    BASE,
    API_BASE,
    apiGet,
    classIcon,
    classInfo,
    esc,
    fmtNum,
    leaderUrl,
    message(error, fallback) {
      return /^[\u4e00-\u9fff]/.test(error?.message) ? error.message : fallback;
    },
    toNum,
    trayFocus
  };
})();
