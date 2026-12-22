"use strict";

HomeUI.replay = (() => {
  var replayState;
  var favoritesKey = "sva.home.replays.v1";
  const rpFooter = document.getElementById("rpFooter");
  const rpStatus = document.getElementById("rpStatus");
  function readFavorites() {
    try {
      var list = JSON.parse(localStorage.getItem(favoritesKey) || "[]");
      return Array.isArray(list) ? list.filter(function (g) { return g && typeof g.id === "string"; }) : [];
    } catch (err) { return []; }
  }

  function replaySummary(g, agentId, deck) {
    var mine = agentId && (g.firstAgentId === agentId || g.secondAgentId === agentId);
    var seat = mine && g.secondAgentId === agentId ? 1 : 0;
    var result = g.winnerSeat == null ? "平局" : mine ? (g.winnerSeat === seat ? "获胜" : "落败") :
      (g.winnerSeat === 0 ? "先攻胜" : "后攻胜");
    return {
      id: g.gameId, name: seat ? g.firstAgentName : g.secondAgentName,
      rating: seat ? g.firstAgentRating : g.secondAgentRating,
      other: seat ? g.secondAgentName : g.firstAgentName,
      seat: seat, deck: mine ? deck : "", result: result,
      time: g.finishedAt, rated: g.isRated, turns: g.turnCount
    };
  }

  function replayDate(value) {
    var d = new Date(value);
    if (!Number.isFinite(d.getTime())) return "—";
    function pad(n) { return String(n).padStart(2, "0"); }
    return d.getFullYear() + "/" + pad(d.getMonth()+1) + "/" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function replayRow(g, i, saved) {
    var info = HomeUI.common.classInfo(g.deck);
    var name = String(g.name || "—");
    var seat = g.seat ? "先攻" : "后攻";
    var matchup = g.deck ? "以" + HomeUI.common.classIcon(info) + "<em>" + HomeUI.common.esc(info[1]) + "</em> 对战" :
      "先攻　<em>" + HomeUI.common.esc(g.other || "—") + "</em>";
    return '<div class="rp-row" style="--accent:' + info[2] + '">' +
      '<button class="rp-star" type="button" data-favorite="' + i + '" aria-label="收藏与 ' + HomeUI.common.esc(name) + ' 的对局" aria-pressed="' + saved.has(g.id) + '">' +
        '<svg viewBox="0 0 32 36" aria-hidden="true"><path fill="currentColor" d="M3 2H29V34L16 27 3 34Z"/><path fill="#102737" d="M16 6L19 12 26 13 21 18 22 25 16 21 10 25 11 18 6 13 13 12Z"/></svg></button>' +
      '<span class="rp-seal" aria-hidden="true">' + HomeUI.common.esc(Array.from(name)[0]) + '</span>' +
      '<div class="rp-player"><b title="' + HomeUI.common.esc(name) + '">' + HomeUI.common.esc(name) + '</b><small>' + seat + '　·　' +
        (g.rating == null ? "未定级" : HomeUI.common.fmtNum(g.rating) + " 分") + '</small></div>' +
      '<div class="rp-match"><div><time>' + replayDate(g.time) + '</time>' + (g.rated ? "阶位对战" : "非阶位对战") + '</div>' +
        '<div title="' + HomeUI.common.esc(g.other || "") + '">' + matchup + '　' + HomeUI.common.fmtNum(g.turns) + ' 回合</div></div>' +
      '<span class="rp-result' + (g.result === "获胜" ? " win" : "") + '">' + HomeUI.common.esc(g.result) + '</span>' +
      '<a class="rp-play pf-board-btn" target="_blank" rel="noopener noreferrer" href="https://sv-ai-arena.dev/games/' +
        encodeURIComponent(g.id) + '?seq=0" aria-label="回放 ' + HomeUI.common.esc(name) + ' 的对局（新标签页）">回放</a></div>';
  }

  function renderReplays() {
    var state = replayState, favorites = readFavorites();
    var saved = new Set(favorites.map(function (g) { return g.id; }));
    var rows = state.favorites ? favorites : state.games;
    state.visible = rows;
    rpStatus.textContent = state.favorites ? "我的收藏　·　" + favorites.length + " 场" : state.note;
    var html = rows.map(function (g, i) { return replayRow(g, i, saved); }).join("");
    if (!rows.length) {
      var hint = state.favorites ? "尚无收藏，点击对局左侧的星标即可收藏。" :
        state.loading ? "正在读取对局回放…" : state.error ? "读取对局失败。" : "暂无已结束的对局。";
      html = '<p class="rp-state">' + hint + '</p>';
    }
    if (!state.favorites && (state.more || state.error)) {
      html += '<button type="button" class="rp-more pf-board-btn"' + (state.loading ? ' disabled' : '') + '>' +
        (state.loading ? "读取中…" : state.error ? "重试" : "加载更多") + '</button>';
    }
    HomeUI.common.panel.body.innerHTML = html;
  }

  function fetchReplays() {
    var state = replayState;
    if (state.loading) return;
    state.loading = true;
    state.error = false;
    renderReplays();
    var path = state.agent ? "/api/agents/" + encodeURIComponent(state.agent) +
      "/games?status=finished&pageSize=50&page=" + state.page : "/api/games?status=finished";
    HomeUI.common.apiGet(path).then(function (d) {
      if (state.seq !== HomeUI.navigation.panelSeq) return;
      var rows = Array.isArray(d) ? d : d.games || d.items || [];
      var seen = new Set(state.games.map(function (g) { return g.id; }));
      rows.forEach(function (g) {
        if (!g.gameId || seen.has(g.gameId)) return;
        seen.add(g.gameId);
        state.games.push(replaySummary(g, state.agent, (d.agent && d.agent.deckClass) || state.deck));
      });
      state.more = !!state.agent && state.page < d.totalPages;
      state.page++;
      state.loading = false;
      if (!state.favorites) renderReplays();
    }, function () {
      if (state.seq !== HomeUI.navigation.panelSeq) return;
      state.loading = false;
      state.error = true;
      if (!state.favorites) renderReplays();
    });
  }

  function drawReplay(seq) {
    HomeUI.common.panel.sub.innerHTML = '<button class="rp-tab" type="button" aria-pressed="true">对局回放</button>' +
      '<button class="rp-tab" type="button" aria-pressed="false">我的收藏</button>';
    replayState = {seq:seq, favorites:false, games:[], page:1, loading:false};
    const header = HomeUI.profile.headerState;
    replayState.agent = header.agentId;
    replayState.deck = header.deckClass;
    replayState.note = header.agentId ? "Agent　" + header.agentName : "公开对局";
    fetchReplays();
  }
  HomeUI.common.panel.sub.addEventListener("click", function (e) {
    if (!e.target.matches(".rp-tab")) return;
    replayState.favorites = e.target === HomeUI.common.panel.sub.lastElementChild;
    Array.from(HomeUI.common.panel.sub.children).forEach(function (tab) { tab.setAttribute("aria-pressed", tab === e.target); });
    renderReplays();
    HomeUI.common.panel.body.scrollTop = 0;
  });
  HomeUI.common.panel.body.addEventListener("click", function (e) {
    if (e.target.closest(".rp-more")) { fetchReplays(); return; }
    var button = e.target.closest(".rp-star");
    if (!button) return;
    var i = Number(button.dataset.favorite);
    var game = replayState.visible[i];
    var list = readFavorites();
    var added = button.getAttribute("aria-pressed") !== "true";
    list = list.filter(function (g) { return g.id !== game.id; });
    if (added) list.unshift(game);
    try { localStorage.setItem(favoritesKey, JSON.stringify(list)); }
    catch (err) { rpStatus.textContent = "收藏保存失败。"; return; }
    button.setAttribute("aria-pressed", String(added));
    if (replayState.favorites) {
      renderReplays();
      var stars = HomeUI.common.panel.body.querySelectorAll(".rp-star");
      (stars[i] || stars[i-1] || HomeUI.common.panel.sub.lastElementChild).focus({preventScroll:true});
    }
  });
  document.getElementById("rpClose").addEventListener("click", function () { HomeUI.navigation.closePanel(); });

  return {
    drawReplay,
    rpFooter
  };
})();
