"use strict";

HomeUI.leaderboard = (() => {
  const lbEl = document.getElementById("lbPage");
  const lbBack = document.getElementById("lbBack");
  const lbList = document.getElementById("lbList");
  var lbOpen = false;
  var lbSeq = 0;
  function lbRowHtml(it) {
    var owner = String(it.ownerName || "—").trim() || "—";
    var agent = String(it.name || "—");
    var info = HomeUI.common.classInfo(it.deckClass);
    var corner = '<svg class="lb-corner" viewBox="0 0 48 31" aria-hidden="true"><use href="#lbCorner"/></svg>';
    return '<div role="listitem" class="lb-row" data-place="' + HomeUI.common.esc(it.rank) + '" style="--class-color:' + info[2] + '">' +
      corner.repeat(4) + '<svg class="lb-watermark" viewBox="-500 -500 1000 1000" aria-hidden="true" stroke="currentColor" fill="none">' +
        '<use href="#pfQuarter"/><use href="#pfQuarter" transform="rotate(90)"/><use href="#pfQuarter" transform="rotate(180)"/><use href="#pfQuarter" transform="rotate(270)"/></svg>' +
      '<span class="lb-rank">' + HomeUI.common.esc(it.rank) + '</span>' +
      '<span class="lb-ava" aria-hidden="true">' + HomeUI.common.esc(Array.from(owner)[0]) + '</span>' +
      '<img class="lb-emblem" src="' + HomeUI.common.esc(HomeUI.common.emblem) + '" alt="" referrerpolicy="no-referrer">' +
      '<span class="lb-name" title="' + HomeUI.common.esc(owner) + '">' + HomeUI.common.esc(owner) + '</span>' +
      '<span class="lb-banner" title="' + HomeUI.common.esc(info[1] + " · " + agent) + '" aria-label="' + HomeUI.common.esc(info[1] + " · " + agent) + '">' +
        '<svg class="lb-trim" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><use href="#lbTrim"/></svg>' +
        HomeUI.common.classIcon(info) + '<b>' + HomeUI.common.esc(agent) + '</b></span>' +
      '<span class="lb-score">阶位分数<b>' + HomeUI.common.fmtNum(it.rating) + '</b>分</span></div>';
  }
  var lbPage = 0, lbBusy = false, lbMore = false, lbReturnProfile = false;
  const lbRows = document.getElementById("lbRows");
  const lbState = document.getElementById("lbState");
  function loadLbPage() {
    if (!lbOpen || lbBusy || !lbMore) return;
    var seq = lbSeq, next = lbPage + 1;
    lbBusy = true;
    lbState.hidden = false;
    lbState.textContent = "正在获取排行榜…";
    function append(data) {
      if (seq !== lbSeq) return;
      var items = data.items || [];
      lbRows.insertAdjacentHTML("beforeend", items.map(lbRowHtml).join(""));
      lbPage = next;
      lbMore = items.length > 0 && next < data.totalPages;
      lbBusy = false;
      lbState.hidden = !!lbRows.childElementCount;
      lbState.textContent = lbState.hidden ? "" : "暂无排行榜数据";
    }
    HomeUI.common.apiGet("/api/leaderboard?scope=agents&page=" + next + "&pageSize=20").then(function (data) {
      append(data);
    }, function () {
      if (seq !== lbSeq) return;
      lbBusy = false;
      lbMore = false;
      lbState.innerHTML = '<button type="button">加载失败，点击重试</button>';
    });
  }
  lbState.addEventListener("click", function (e) {
    if (e.target.tagName === "BUTTON") { lbMore = true; loadLbPage(); lbList.focus({preventScroll:true}); }
  });
  lbList.addEventListener("scroll", function () {
    if (lbList.scrollHeight - lbList.scrollTop < lbList.clientHeight * 1.5) loadLbPage();
  });
  function openLb() {
    if (lbOpen) return;
    lbReturnProfile = HomeUI.profile.profileOpen;
    if (HomeUI.navigation.panelOpen) HomeUI.navigation.closePanel(true);
    if (HomeUI.navigation.drawerOpen) HomeUI.navigation.closeDrawer();
    HomeUI.navigation.setActiveTab("home");
    lbOpen = true;
    HomeUI.background.syncHome();
    lbSeq += 1;
    lbEl.hidden = false;
    HomeUI.stage.classList.add("lb-open");
    lbBack.setAttribute("aria-label", lbReturnProfile ? "返回个人信息" : "返回主界面");
    lbRows.replaceChildren();
    lbList.scrollTop = 0;
    lbPage = 0;
    lbMore = true;
    lbBusy = false;
    lbList.focus({preventScroll:true});
    loadLbPage();
  }

  function closeLb(toHome) {
    if (!lbOpen) return;
    lbOpen = false;
    HomeUI.background.syncHome();
    lbSeq += 1;
    lbEl.hidden = true;
    HomeUI.stage.classList.remove("lb-open");
    if (lbReturnProfile && !toHome) {
      HomeUI.profile.openProfile();
      HomeUI.profile.pfBoard.focus({preventScroll:true});
    } else HomeUI.navigation.gridBtn.focus({preventScroll:true});
  }

  lbEl.addEventListener("click", function (e) { e.stopPropagation(); });
  lbBack.addEventListener("click", function () { closeLb(); });

  return {
    closeLb,
    lbEl,
    get lbOpen() { return lbOpen; },
    openLb
  };
})();
