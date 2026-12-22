"use strict";

HomeUI.skins = (() => {
  const skinDialog = document.getElementById("skinDialog");
  const skinClasses = document.getElementById("skinClasses");
  const skinPicker = document.getElementById("skinPicker");
  const skinList = document.getElementById("skinList");
  const skinClose = document.getElementById("skinClose");
  const skinMessage = document.getElementById("skinMessage");
  var skinKey = "sva.home.leaders.v2";
  var skinClass = 0, skinPage = 0, skinDraft, skinOptions;
  var savedSkins = {};
  try {
    var stored = JSON.parse(localStorage.getItem(skinKey) || "{}");
    var legacy = Number(localStorage.getItem("sva.home.leader.v1"));
    HomeUI.leaders.forEach(function (group, i) {
      var id = stored && stored[i + 1] != null ? stored[i + 1] : legacy;
      if (id === "random" || group.some(function (item) { return item[0] === id; })) savedSkins[i + 1] = id;
    });
  } catch (err) {}

  function leaderForJob(job) {
    const group = HomeUI.leaders[job - 1];
    const id = savedSkins[job];
    if (id === "random") return group[Math.floor(Math.random() * group.length)];
    return group.find(row => row[0] === id) || group[0];
  }

  function showClasses() {
    skinPicker.hidden = true;
    skinClasses.hidden = skinClose.hidden = false;
    skinClasses.innerHTML = HomeUI.leaders.map(function (group, i) {
      var selected = savedSkins[i + 1], info = HomeUI.classes[i];
      var row = leaderForJob(i + 1);
      var title = info[1] + " · " + (selected === "random" ? "随机" : row[1]);
      return '<button type="button" class="sk-class" style="--tint:' + info[2] + '" title="' + HomeUI.common.esc(title) +
        '" aria-label="变更' + HomeUI.common.esc(title) + '" data-class="' + i + '"><img class="sk-art" data-id="' + row[0] + '" src="' + HomeUI.common.leaderUrl(row[0]) +
        '" alt="' + HomeUI.common.esc(row[1]) + '" referrerpolicy="no-referrer">' + HomeUI.common.classIcon(info) + '<span class="sk-change">变更</span></button>';
    }).join("");
    skinClasses.children[skinClass].focus({preventScroll:true});
  }

  function drawSkins(delta) {
    var count = Math.ceil(skinOptions.length / 4);
    skinPage = (skinPage + delta + count) % count;
    var start = skinPage * 4;
    skinList.innerHTML = skinOptions.slice(start, start + 4).map(function (row, i) {
      var random = row[0] === "random";
      var title = random ? "随机显示该职业的皮肤。" : row[1];

      var crop = {1005:[-118,-12,360], 1203:[-82,-25,375], 1314:[-98,-42,400], 1401:[-49,5,275], 1403:[-66,-42,340]};
      var box = crop[row[0]] || [-84,-30,368];
      var portrait = random ? "" : '<image href="' + HomeUI.common.leaderUrl(row[0]) + '" x="' + box[0] + '" y="' + box[1] + '" width="' + box[2] + '" height="' + box[2] + '" clip-path="url(#skClip)"/>';
      return '<button type="button" class="sk-option" data-index="' + (start + i) + '" aria-pressed="' + (row[0] === skinDraft) +
        '" title="' + HomeUI.common.esc(title) + '"><svg class="sk-frame" viewBox="0 0 200 192" aria-hidden="true">' +
        '<use href="#skShield" fill="' + (random ? "#101114" : HomeUI.classes[skinClass][2]) + '"/>' +
        '<use href="#skShield" fill="url(#skShade)"/>' + portrait +
        '<use href="#skShield" fill="none" stroke="' + (random ? "#59606b" : "url(#skGold)") + '" stroke-width="' + (random ? 1 : 3) + '"/>' +
        (random ? "" : '<use href="#skFiligree" stroke="url(#skGold)" fill="none" stroke-width="1.6"/>') +
        (row[0] === 1203 ? '<use href="#skJewel"/>' : "") + '</svg>' +
        (random ? '<span class="sk-random"><svg viewBox="0 0 80 56" aria-hidden="true"><path d="M0 5Q18 5 31 20L24 28Q15 16 0 16ZM0 41C32 41 30 5 61 5V0L80 11 61 22V16C39 16 40 52 0 52ZM48 29Q55 41 61 41V35L80 46 61 56V51Q48 51 41 37Z"/></svg>随机</span>' : "") +
        '<span class="sk-label' + (random || title.length > 9 ? " long" : "") + '">' + HomeUI.common.esc(title) + '</span></button>';
    }).join("");
    document.getElementById("skinPage").textContent = (skinPage + 1) + " / " + count + "　页";
    (skinList.querySelector('[aria-pressed="true"]') || skinList.firstElementChild).focus({preventScroll:true});
  }

  function exitSkins() {
    skinDialog.hidden = true;
    document.getElementById("pfSkin").focus({preventScroll:true});
  }
  document.getElementById("pfSkin").addEventListener("click", function () {
    HomeUI.profile.hideKey();
    skinDialog.hidden = false;
    skinMessage.textContent = "";
    showClasses();
  });
  skinClasses.addEventListener("click", function (e) {
    var btn = e.target.closest(".sk-class");
    if (!btn) return;
    skinClass = Number(btn.dataset.class);
    var group = HomeUI.leaders[skinClass];
    skinOptions = [["random", "随机"]].concat(group);
    skinDraft = savedSkins[skinClass + 1] || group[0][0];
    skinPage = Math.floor(skinOptions.findIndex(function (x) { return x[0] === skinDraft; }) / 4);
    skinClasses.hidden = skinClose.hidden = true;
    skinPicker.hidden = false;
    skinMessage.textContent = "";
    drawSkins(0);
  });
  skinList.addEventListener("click", function (e) {
    var btn = e.target.closest(".sk-option");
    if (!btn) return;
    skinDraft = skinOptions[Number(btn.dataset.index)][0];
    Array.from(skinList.children).forEach(function (item) { item.setAttribute("aria-pressed", item === btn); });
  });
  document.getElementById("skinSave").addEventListener("click", function () {
    savedSkins[skinClass + 1] = skinDraft;
    try { localStorage.setItem(skinKey, JSON.stringify(savedSkins)); }
    catch (err) { skinMessage.textContent = "设置保存失败。"; }
    showClasses();
  });
  document.getElementById("skinCancel").addEventListener("click", showClasses);
  document.getElementById("skinNext").addEventListener("click", function () { drawSkins(1); });
  document.getElementById("skinPrev").addEventListener("click", function () { drawSkins(-1); });
  document.getElementById("skinX").addEventListener("click", exitSkins);
  document.getElementById("skinBackdrop").addEventListener("click", exitSkins);
  skinClose.addEventListener("click", exitSkins);
  skinDialog.addEventListener("click", function (e) { e.stopPropagation(); });

  return {
    drawSkins,
    exitSkins,
    leaderForJob,
    showClasses,
    skinDialog,
    skinPicker
  };
})();
