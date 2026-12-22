"use strict";

HomeUI.profile = (() => {
  const drvName = document.getElementById("drvName");
  const drvRank = document.getElementById("drvRank");
  const drvScore = document.getElementById("drvScore");
  const drvAva = document.getElementById("drvAva");
  const drvAvaImg = document.getElementById("drvAvaImg");
  const rankTierEl = document.querySelector(".rank-tier");
  const rankBtnEl = document.querySelector(".rank-btn");
  const pfEl = document.getElementById("profilePage");
  const pfBack = document.getElementById("pfBack");
  const pfNick = document.getElementById("pfNick");
  const pfAva = document.getElementById("pfAva");
  const pfAvaImg = document.getElementById("pfAvaImg");
  const pfAvaBtn = document.getElementById("pfAvaBtn");
  const pfAvaFile = document.getElementById("pfAvaFile");
  const pfKeyVal = document.getElementById("pfKeyVal");
  const pfKeyToggle = document.getElementById("pfKeyToggle");
  const pfKeyCopy = document.getElementById("pfKeyCopy");
  const pfKeyForm = document.getElementById("pfKeyForm");
  const pfKeyInput = document.getElementById("pfKeyInput");
  const pfKeyOk = document.getElementById("pfKeyOk");
  const pfMsg = document.getElementById("pfMsg");
  const pfBigScore = document.getElementById("pfBigScore");
  const pfRecord = document.getElementById("pfRecord");
  const pfWinRate = document.getElementById("pfWinRate");
  const pfClass = document.getElementById("pfClass");
  const pfAgentName = document.getElementById("pfAgentName");
  const pfPrev = document.getElementById("pfPrev");
  const pfNext = document.getElementById("pfNext");
  const pfPages = document.getElementById("pfPages");
  const pfPeak = document.getElementById("pfPeak");
  const pfAgentStatus = document.getElementById("pfAgentStatus");
  const pfWinList = document.getElementById("pfWinList");
  const pfTotalWins = document.getElementById("pfTotalWins");
  const pfBoard = document.getElementById("pfBoard");
  var profileState = { agents: [] };
  const HEADER_KEY = "sva.home.header.v1";
  function emptyHeader() {
    return {
      name: "未绑定", rating: null, deckClass: "", agentId: "", agentName: "", agentIndex: null,
      wins: 0, losses: 0, draws: 0, provisional: false, archived: false, past: false
    };
  }
  var headerState = emptyHeader();
  var sessionKey = "";
  var profilePick = "";
  var profileLive = false;
  function scoreText() {
    return (headerState.rating === null || headerState.rating === undefined) ? "—" : HomeUI.common.fmtNum(headerState.rating);
  }

  function renderPlate() {
    document.getElementById("plateOwner").textContent = headerState.agentId ? headerState.name : "未绑定";
    document.getElementById("plateAgent").textContent = headerState.agentName || "未选择";
    document.getElementById("plateId").textContent = "ID " + (headerState.userId || "—");
  }

  function applyHeader() {
    renderPlate();
    const score = scoreText();
    if (drvName) drvName.textContent = headerState.name || "未绑定";
    if (drvScore) drvScore.textContent = score;
    if (drvRank) drvRank.title = "当前职业：" + (headerState.deckClass || "—");
    if (rankTierEl) {
      rankTierEl.textContent = score;
      rankTierEl.setAttribute("data-t", score);
    }
    if (rankBtnEl) {
      rankBtnEl.setAttribute("aria-label", "阶位对战 · 阶位分数 " + score);
      rankBtnEl.title = "阶位对战 · 阶位分数 " + score;
    }
    HomeUI.match?.updateScore(score);
    if (profileOpen && pfEl) renderProfile();
  }

  function saveHeader() {
    try { localStorage.setItem(HEADER_KEY, JSON.stringify(headerState)); } catch (err) {}
  }

  function setHeaderAgent(a, persist) {
    if (!a) return;
    var rv = a.rating;
    headerState = {
      name: a.ownerName || a.name || "未绑定",
      userId: headerState.userId || "",
      rating: (rv === null || rv === undefined || rv === "") ? null : HomeUI.common.toNum(rv, null),
      deckClass: a.deckClass || "",
      agentId: a.id || a.agentId || "",
      agentName: a.name || "",
      agentIndex: (a.agentIndex === null || a.agentIndex === undefined) ? null : HomeUI.common.toNum(a.agentIndex, null),
      wins: HomeUI.common.toNum(a.wins, 0),
      losses: HomeUI.common.toNum(a.losses, 0),
      draws: HomeUI.common.toNum(a.draws, 0),
      provisional: Boolean(a.isProvisional),
      archived: Boolean(a.archivedAt),
      past: Boolean(a.isPastSeason)
    };
    applyHeader();
    if (persist) saveHeader();
  }

  function applyAgents(list, persist) {
    if (!Array.isArray(list) || !list.length) return null;
    var active = list.filter(function (a) { return !a.archivedAt; });
    if (!active.length) active = list;
    var cur = null, i;
    var wantId = profilePick || headerState.agentId;
    for (i = 0; i < active.length; i += 1) {
      if (wantId && ((active[i].id || active[i].agentId) === wantId)) { cur = active[i]; break; }
    }
    if (!cur) { for (i = 0; i < active.length; i += 1) { if (!active[i].isPastSeason) { cur = active[i]; break; } } }
    if (!cur) cur = active[0];
    profilePick = cur.id || cur.agentId || "";
    setHeaderAgent(cur, persist);
    return cur;
  }

  function loadHeaderKey(key) {
    return HomeUI.common.apiGet("/api/agent/user-key", { "X-Api-Key": key }).then(function (list) {
      if (key !== sessionKey) return { agents: [], current: null };
      profileLive = true;
      var agents = Array.isArray(list) ? list : [];
      profileState.agents = agents.slice().sort(function (a, b) { return HomeUI.common.toNum(a.agentIndex, 99) - HomeUI.common.toNum(b.agentIndex, 99); });
      headerState.userId = "";
      var cur = applyAgents(profileState.agents, true);
      if (!cur) clearAgent();
      loadPeak(profileState.agents, cur);
      return { agents: Array.isArray(list) ? list : [], current: cur };
    });
  }

  function initHeader() {
    try {
      var snap = JSON.parse(localStorage.getItem(HEADER_KEY) || "null");
      if (snap && typeof snap === "object" && snap.name) {
        headerState = {
          name: String(snap.name),
          userId: String(snap.userId || ""),
          rating: (typeof snap.rating === "number" && isFinite(snap.rating)) ? snap.rating : null,
          deckClass: snap.deckClass ? String(snap.deckClass) : "",
          agentId: snap.agentId ? String(snap.agentId) : "",
          agentName: snap.agentName ? String(snap.agentName) : "",
          agentIndex: (typeof snap.agentIndex === "number" && isFinite(snap.agentIndex)) ? snap.agentIndex : null,
          wins: HomeUI.common.toNum(snap.wins, 0),
          losses: HomeUI.common.toNum(snap.losses, 0),
          draws: HomeUI.common.toNum(snap.draws, 0),
          provisional: Boolean(snap.provisional),
          archived: Boolean(snap.archived),
          past: Boolean(snap.past)
        };
      }
    } catch (err) {}
    profilePick = headerState.agentId || "";
    applyHeader();
  }

  const AVATAR_KEY = "sva.home.avatar.v1";
  var avatarUrl = "";
  var keyRevealed = false;
  var bindFormOpen = false;
  var profileOpen = false;
  var winPage = 0;
  const WIN_PAGE_SIZE = 5;
  function loadPeak(agents, current) {
    pfPeak.textContent = "—";
    if (!current) return;
    var id = current.id || current.agentId;
    if (!id) return;
    HomeUI.common.apiGet("/api/agents/" + encodeURIComponent(id) + "/games?pageSize=1").then(function (data) {
      var uid = data.agent && data.agent.ownerUserId;
      if (!uid || agents !== profileState.agents) return;
      headerState.userId = uid;
      renderPlate();
    const score = scoreText();
      saveHeader();
      return HomeUI.common.apiGet("/api/users/" + encodeURIComponent(uid) + "/games?pageSize=1").then(function (user) {
        if (agents === profileState.agents && user.peakRating != null) pfPeak.textContent = HomeUI.common.fmtNum(user.peakRating);
      });
    }).catch(function () {  });
  }

  function maskKey(k) {
    if (!k) return "";
    return k.slice(0, 9) + "••••••••" + k.slice(-2);
  }

  function applyAvatar() {
    var pairs = [[document.getElementById("plateAva"), document.getElementById("plateImg")], [drvAva, drvAvaImg], [pfAva, pfAvaImg]];
    for (var i = 0; i < pairs.length; i += 1) {
      var wrap = pairs[i][0], img = pairs[i][1];
      if (!wrap || !img) continue;
      if (avatarUrl) {
        img.src = avatarUrl;
        img.hidden = false;
        wrap.classList.add("has-img");
      } else {
        img.hidden = true;
        img.removeAttribute("src");
        wrap.classList.remove("has-img");
      }
    }
  }

  function initAvatar() {
    try { avatarUrl = localStorage.getItem(AVATAR_KEY) || ""; } catch (err) {}
    applyAvatar();
  }

  function acceptAvatarFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type || "")) {
      pfMsg.className = "pf-msg err";
      pfMsg.textContent = "请选择图片文件（png / jpg / webp / gif）。";
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        try {
          var S = 256;
          var cv = document.createElement("canvas");
          cv.width = S; cv.height = S;
          var ctx = cv.getContext("2d");
          var m = Math.min(img.width, img.height) || 1;
          ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, S, S);
          avatarUrl = cv.toDataURL("image/jpeg", 0.88);
          applyAvatar();
          try { localStorage.setItem(AVATAR_KEY, avatarUrl); } catch (err) {}
          pfMsg.className = "pf-msg ok";
          pfMsg.textContent = "头像已更新。";
        } catch (err) {
          pfMsg.className = "pf-msg err";
          pfMsg.textContent = "无法设置头像，请更换图片。";
        }
      };
      img.onerror = function () {
        pfMsg.className = "pf-msg err";
        pfMsg.textContent = "图片无法解码，请换一张试试。";
      };
      img.src = reader.result;
    };
    reader.onerror = function () {
      pfMsg.className = "pf-msg err";
      pfMsg.textContent = "读取图片失败。";
    };
    reader.readAsDataURL(file);
  }

  function renderKeyRow() {
    if (!pfKeyVal) return;
    var has = !!sessionKey;
    pfKeyVal.classList.toggle("revealed", has && keyRevealed);
    if (has) {
      pfKeyVal.textContent = keyRevealed ? sessionKey : maskKey(sessionKey);
      pfKeyVal.classList.add("has");
      pfKeyToggle.textContent = keyRevealed ? "点击隐藏" : "点击显示";
      pfKeyCopy.disabled = false;
      pfKeyForm.hidden = true;
    } else {
      pfKeyVal.textContent = "未绑定";
      pfKeyVal.classList.remove("has");
      pfKeyToggle.textContent = bindFormOpen ? "取消绑定" : "绑定密钥";
      pfKeyCopy.disabled = true;
      pfKeyForm.hidden = !bindFormOpen;
    }
  }

  function agentPosition() {
    return profileState.agents.findIndex(function (a) { return (a.id || a.agentId) === headerState.agentId; });
  }

  function renderWinChart() {
    var list = profileState.agents;
    var pages = Math.ceil(list.length / WIN_PAGE_SIZE);
    pfPages.hidden = pages < 2;
    document.getElementById("pfPage").textContent = pages ? (winPage + 1) + " / " + pages : "";
    var totalWins = 0, maxWins = 0;
    list.forEach(function (a) {
      var wins = Math.max(0, HomeUI.common.toNum(a.wins, 0));
      totalWins += wins;
      maxWins = Math.max(maxWins, wins);
    });
    pfTotalWins.textContent = HomeUI.common.fmtNum(totalWins);
    if (!list.length) {
      pfWinList.innerHTML = '<p class="pf-win-empty">' + (sessionKey ? "暂无 Agent 数据" : "绑定通行证密钥后查看胜场") + "</p>";
      return;
    }
    var start = winPage * WIN_PAGE_SIZE;
    var current = agentPosition();
    pfWinList.innerHTML = list.slice(start, start + WIN_PAGE_SIZE).map(function (a, offset) {
      var i = start + offset;
      var row = HomeUI.common.classInfo(a.deckClass);
      var win = Math.max(0, HomeUI.common.toNum(a.wins, 0));
      var height = maxWins ? 100 * win / maxWins : 0;
      var label = "#" + (a.agentIndex == null ? i + 1 : a.agentIndex);
      var title = HomeUI.common.esc([label, a.name, row[1], HomeUI.common.fmtNum(win) + " 胜"].join(" · "));
      return '<button type="button" class="pf-winrow' + (i === current ? " cur" : "") + '" data-index="' + i +
        '" title="' + title + '" aria-label="' + title + '" aria-pressed="' + (i === current) + '">' +
        '<span class="pf-wintrack"><i style="height:' + height + '%;--bar:' + row[2] + '"></i></span>' +
        HomeUI.common.classIcon(row) + '<strong>' + HomeUI.common.fmtNum(win) + '</strong>' + HomeUI.common.esc(label) + '</button>';
    }).join("");
  }

  function renderProfile() {
    if (!pfEl) return;
    var list = profileState.agents || [];
    var bound = !!(headerState.agentId || headerState.rating !== null || list.length);
    if (pfNick) pfNick.textContent = pfNick.title = headerState.name || "未绑定";
    if (pfBigScore) {
      var s = scoreText();
      pfBigScore.textContent = s;
      pfBigScore.setAttribute("data-t", s);
    }
    var total = headerState.wins + headerState.losses + headerState.draws;
    if (pfRecord) pfRecord.textContent = bound ? (HomeUI.common.fmtNum(headerState.wins) + "–" + HomeUI.common.fmtNum(headerState.losses) + "–" + HomeUI.common.fmtNum(headerState.draws)) : "—";
    pfRecord.style.fontSize = pfRecord.textContent.length > 12 ? "1cqw" : "";
    if (pfWinRate) pfWinRate.textContent = bound && total > 0 ? (100 * headerState.wins / total).toFixed(1) + "%" : "—";
    var info = HomeUI.common.classInfo(headerState.deckClass);
    pfClass.innerHTML = bound ? HomeUI.common.classIcon(info) + HomeUI.common.esc(info[1]) : "—";
    var index = agentPosition();
    winPage = Math.floor(Math.max(0, index) / WIN_PAGE_SIZE);
    pfPrev.disabled = pfNext.disabled = list.length < 2;
    pfAgentName.textContent = headerState.agentName || (bound ? "—" : "尚未选择 Agent");
    pfAgentName.title = pfAgentName.textContent;
    var tags = [];
    if (headerState.agentIndex !== null) tags.push("#" + headerState.agentIndex);
    if (headerState.provisional) tags.push("定级中");
    if (headerState.archived) tags.push("已归档");
    if (headerState.past) tags.push("往季");
    pfAgentStatus.textContent = tags.join(" · ");
    document.getElementById("pfPosition").textContent = index >= 0
      ? info[1] + "　·　" + (index + 1) + " / " + list.length : "绑定密钥后可切换";
    renderWinChart();
    renderKeyRow();
  }

  function clearAgent() {
    headerState = emptyHeader();
    profilePick = "";
    pfPeak.textContent = "—";
    saveHeader();
    applyHeader();
  }

  function refreshProfile() {
    if (!sessionKey) { renderProfile(); return; }
    var key = sessionKey;
    pfMsg.className = "pf-msg";
    pfMsg.textContent = "正在同步个人信息…";
    loadHeaderKey(key).then(function () {
      if (key !== sessionKey) return;
      pfMsg.className = "pf-msg ok";
      pfMsg.textContent = "";
      renderProfile();
    }, function (err) {
      if (key !== sessionKey) return;
      profileLive = false;
      if (err && (err.status === 401 || err.status === 403)) {
        sessionKey = "";
        keyRevealed = false;
        profileState.agents = [];
        clearAgent();
        pfMsg.className = "pf-msg err";
        pfMsg.textContent = "验证失败，请重新绑定通行证密钥。";
        applyHeader();
      } else {
        pfMsg.className = "pf-msg err";
        pfMsg.textContent = "个人信息更新失败，请稍后重试。";
      }
      renderProfile();
    });
  }

  function bindKey(raw) {
    var key = String(raw || "").trim();
    if (!/^sva_user_/.test(key)) {
      pfMsg.className = "pf-msg err";
      pfMsg.textContent = "请输入有效的通行证密钥。";
      try { pfKeyInput.focus(); } catch (err) {}
      return;
    }
    profileLive = false;
    sessionKey = key;
    keyRevealed = false;
    bindFormOpen = false;
    profilePick = "";
    try { pfKeyInput.value = ""; } catch (err) {}
    renderKeyRow();
    refreshProfile();
  }

  function openProfile() {
    if (!pfEl || profileOpen) return;
    if (HomeUI.navigation.panelOpen) HomeUI.navigation.closePanel(true);
    HomeUI.navigation.setActiveTab("home");
    if (HomeUI.navigation.drawerOpen) HomeUI.navigation.closeDrawer();
    profileOpen = true;
    HomeUI.background.syncHome();
    pfEl.hidden = false;
    HomeUI.stage.classList.add("pf-open");
    keyRevealed = false;
    bindFormOpen = false;
    pfMsg.className = "pf-msg";
    pfMsg.textContent = "";
    renderProfile();
    try { pfBack.focus({ preventScroll: true }); } catch (err) {}
    if (sessionKey) refreshProfile();
  }

  function closeProfile() {
    if (!profileOpen) return;
    profileOpen = false;
    HomeUI.background.syncHome();
    pfEl.hidden = true;
    hideKey();
    HomeUI.stage.classList.remove("pf-open");
    bindFormOpen = false;
    try { HomeUI.navigation.gridBtn.focus({ preventScroll: true }); } catch (err) {}
  }

  pfEl.addEventListener("click", function (e) { e.stopPropagation(); });
  pfBack.addEventListener("click", function () { closeProfile(); });
  pfKeyToggle.addEventListener("click", function () {
    if (sessionKey) { keyRevealed = !keyRevealed; renderKeyRow(); return; }
    bindFormOpen = !bindFormOpen;
    renderKeyRow();
    if (bindFormOpen) { try { pfKeyInput.focus(); } catch (err) {} }
  });
  pfKeyCopy.addEventListener("click", function () {
    if (!sessionKey) return;
    var ok = function () { pfMsg.className = "pf-msg ok"; pfMsg.textContent = "已复制通行证密钥到剪贴板。"; };
    var fail = function () { pfMsg.className = "pf-msg err"; pfMsg.textContent = "复制失败：请点「点击显示」后手动复制。"; };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(sessionKey).then(ok, fail);
      else fail();
    } catch (err) { fail(); }
  });
  pfKeyOk.addEventListener("click", function () { bindKey(pfKeyInput.value); });
  pfKeyInput.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); bindKey(pfKeyInput.value); } });
  function selectAgent(index) {
    var list = profileState.agents;
    if (!list.length) return;
    var next = list[(index + list.length) % list.length];
    profilePick = next.id || next.agentId;
    setHeaderAgent(next, true);
  }
  pfPrev.addEventListener("click", function () { selectAgent(agentPosition() - 1); });
  pfNext.addEventListener("click", function () { selectAgent(agentPosition() + 1); });
  pfPages.addEventListener("click", function (e) {
    var step = Number(e.target.dataset.step);
    var pages = Math.ceil(profileState.agents.length / WIN_PAGE_SIZE);
    if (!step || pages < 2) return;
    winPage = (winPage + step + pages) % pages;
    renderWinChart();
  });
  pfWinList.addEventListener("click", function (e) {
    var button = e.target.closest(".pf-winrow");
    if (!button) return;
    selectAgent(Number(button.dataset.index));
    var selected = pfWinList.querySelector(".cur");
    if (selected) selected.focus({ preventScroll: true });
  });
  pfAvaBtn.addEventListener("click", function () { try { pfAvaFile.click(); } catch (err) {} });
  pfAvaFile.addEventListener("change", function () {
    acceptAvatarFile(pfAvaFile.files && pfAvaFile.files[0]);
    pfAvaFile.value = "";
  });
  pfBoard.addEventListener("click", function () { HomeUI.navigation.openPanel("leaderboard"); });
  function hideKey() {
    keyRevealed = false;
    renderKeyRow();
  }

  function cancelProfile() {
    if (bindFormOpen) {
      bindFormOpen = false;
      renderKeyRow();
    } else closeProfile();
  }

  function createBattleRequest() {
    const { agentIndex, archived, past } = headerState;
    const key = sessionKey;
    if (!key || !profileLive || archived || past || !Number.isInteger(agentIndex) || agentIndex < 1) return null;
    return async function (path, body, signal) {
      const allowed = /^\/api\/(?:join-game\?waitSeconds=8|matchmaking\/[\w-]{1,128}\?waitSeconds=8|games\/[\w-]{1,128}\/(?:state(?:\?afterSeq=\d+&waitSeconds=10)?|action))$/;
      if (sessionKey !== key || agentIndex !== headerState.agentIndex || !allowed.test(path)) {
        throw new Error("对局请求已失效");
      }
      const headers = { "X-Api-Key": key, "X-Agent-Index": String(agentIndex) };
      const options = { headers, credentials: "omit", cache: "no-store", redirect: "error", signal };
      if (body !== undefined) {
        headers["Content-Type"] = "application/json";
        options.method = "POST";
        options.body = JSON.stringify(body);
      }
      const r = await fetch(HomeUI.common.API_BASE + path, options);
      const value = await r.json().catch(() => null);
      if (!r.ok || !value) {
        const e = new Error(r.status === 409 ? "对局已变化，请同步。" : "对局请求失败，请重试。");
        e.code = value?.code || value?.error?.code || value?.error;
        throw e;
      }
      return value;
    };
  }


  return {
    createBattleRequest,
    refreshProfile,
    cancelProfile,
    closeProfile,
    get avatarUrl() { return avatarUrl; },
    get headerState() { return headerState; },
    hideKey,
    initAvatar,
    initHeader,
    openProfile,
    pfBoard,
    pfEl,
    get profileOpen() { return profileOpen; }
  };
})();
