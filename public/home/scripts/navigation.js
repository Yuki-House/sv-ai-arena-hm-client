"use strict";

HomeUI.navigation = (() => {
  const gridBtn = document.getElementById("btnGrid");
  const drawerEl = document.getElementById("drawer");
  const drvScrim = document.getElementById("drvScrim");
  const drvClose = document.getElementById("drvClose");
  const drvGrid = document.getElementById("drvGrid");
  const pgModal = document.getElementById("pgModal");
  const pgBackdrop = document.getElementById("pgBackdrop");
  const pgClose = document.getElementById("pgClose");
  const pgTitle = document.getElementById("pgTitle");
  var navTabs = Array.prototype.slice.call(document.querySelectorAll(".nav-tab"));
  var drawerOpen = false;
  var panelOpen = false;
  var panelSeq = 0;
  var lastFocusDrawer = null;
  var lastFocusPanel = null;
  var activeTab = "home";
  function openDrawer() {
    if (drawerOpen || HomeUI.background.dialogOpen) return;
    drawerOpen = true;
    HomeUI.background.syncHome();
    lastFocusDrawer = document.activeElement;
    drawerEl.hidden = false;
    HomeUI.stage.classList.add("drawer-open");
    var target = drvGrid.querySelector(".drv-cell:not(.off)") || drvClose;
    try { target.focus({ preventScroll: true }); } catch (err) {}
  }

  function closeDrawer() {
    if (!drawerOpen) return;
    if (panelOpen) closePanel(true);
    drawerEl.hidden = true;
    drawerOpen = false;
    HomeUI.background.syncHome();
    HomeUI.stage.classList.remove("drawer-open");
    var to = lastFocusDrawer && document.contains(lastFocusDrawer) ? lastFocusDrawer : gridBtn;
    try { to.focus({ preventScroll: true }); } catch (err) {}
  }

  function openPanel(kind) {
    if (kind === "profile") { HomeUI.profile.openProfile(); return; }
    if (kind === "leaderboard") { HomeUI.leaderboard.openLb(); return; }
    if (!Object.hasOwn(PANELS, kind)) return;
    var replay = kind === "replay";
    if (replay) closeDrawer();
    else if (!drawerOpen && !HomeUI.profile.profileOpen) openDrawer();
    pgModal.classList.toggle("rp", replay);
    HomeUI.stage.classList.toggle("replaying", replay);
    HomeUI.replay.rpFooter.hidden = !replay;
    panelOpen = true;
    HomeUI.background.syncHome();
    panelSeq += 1;
    lastFocusPanel = replay ? gridBtn : document.activeElement;
    pgTitle.textContent = PANELS[kind].title;
    HomeUI.common.panel.sub.innerHTML = "";
    pgModal.hidden = false;
    try { pgClose.focus({ preventScroll: true }); } catch (err) {}
    PANELS[kind].draw(panelSeq);
  }

  function closePanel(silent) {
    if (!panelOpen) return;
    panelOpen = false;
    HomeUI.background.syncHome();
    panelSeq += 1;
    pgModal.hidden = true;
    HomeUI.stage.classList.remove("replaying");
    HomeUI.common.panel.body.innerHTML = "";
    HomeUI.common.panel.sub.innerHTML = "";
    if (silent === true) return;
    var to = lastFocusPanel && document.contains(lastFocusPanel) ? lastFocusPanel : (HomeUI.profile.profileOpen && HomeUI.profile.pfBoard ? HomeUI.profile.pfBoard : (drvClose || gridBtn));
    try { to.focus({ preventScroll: true }); } catch (err) {}
  }

  var PANELS = {
    replay: { title: "回放", draw: HomeUI.replay.drawReplay },
    settings: { title: "设置", draw: HomeUI.settings.drawSettings }
  };

  for (const button of document.querySelectorAll(".rank-btn, #randomMatch")) {
    button.addEventListener("click", () => HomeUI.match.open());
  }
  document.querySelector("#randomMatch img").src = HomeUI.common.emblem;
  function setActiveTab(tab) {
    if (!navTabs.some(button => button.dataset.tab === tab)) return;
    navTabs.forEach(button => {
      const selected = button.dataset.tab === tab;
      button.classList.toggle("on", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    if (tab !== activeTab) document.getElementById("decks").hidden = true;
    activeTab = tab;
    HomeUI.background.syncHome();
    HomeUI.stage.classList.toggle("cards-open", tab === "cards");
    HomeUI.stage.classList.toggle("battle-open", tab === "battle");
    if (HomeUI.leaderboard.lbOpen) HomeUI.leaderboard.closeLb(true);
    if (HomeUI.profile.profileOpen) HomeUI.profile.closeProfile();
  }
  gridBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (drawerOpen) closeDrawer();
    else openDrawer();
  });
  drvScrim.addEventListener("click", function (e) {
    e.stopPropagation();
    closeDrawer();
  });
  drawerEl.addEventListener("click", function (e) { e.stopPropagation(); });
  drvClose.addEventListener("click", closeDrawer);
  drvGrid.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest(".drv-cell") : null;
    if (!btn || btn.disabled || btn.classList.contains("off")) return;
    if (!btn.href) openPanel(btn.getAttribute("data-act"));
  });
  pgModal.addEventListener("click", function (e) { e.stopPropagation(); });
  pgBackdrop.addEventListener("click", function () { closePanel(); });
  pgClose.addEventListener("click", function () { closePanel(); });

  navTabs.forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      setActiveTab(b.getAttribute("data-tab"));
    });
  });

  return {
    get activeTab() { return activeTab; },
    closeDrawer,
    closePanel,
    drawerEl,
    get drawerOpen() { return drawerOpen; },
    gridBtn,
    openDrawer,
    openPanel,
    get panelOpen() { return panelOpen; },
    get panelSeq() { return panelSeq; },
    pgModal,
    setActiveTab
  };
})();
