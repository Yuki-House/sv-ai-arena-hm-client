"use strict";

(() => {
  document.addEventListener("DOMContentLoaded", function () {
    window.initDecks(HomeUI.leaders, HomeUI.classes, HomeUI.common.leaderUrl);
  });
  document.addEventListener("keydown", function (e) {
    if (!document.getElementById("catalogue").hidden || (!document.getElementById("decks").hidden && !HomeUI.navigation.drawerOpen && !HomeUI.navigation.panelOpen)) return;
    if (!HomeUI.skins.skinDialog.hidden) {
      if (e.key === "Tab") HomeUI.common.trayFocus(HomeUI.skins.skinDialog, e);
      else if (e.key === "Escape") {
        e.preventDefault();
        if (HomeUI.skins.skinPicker.hidden) HomeUI.skins.exitSkins(); else HomeUI.skins.showClasses();
      } else if (!HomeUI.skins.skinPicker.hidden && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        e.preventDefault();
        HomeUI.skins.drawSkins(e.key === "ArrowLeft" ? -1 : 1);
      }
      return;
    }
    if (!HomeUI.background.dialogOpen) {
      if (HomeUI.navigation.panelOpen) {
        if (e.key === "Escape") { e.preventDefault(); HomeUI.navigation.closePanel(); }
        else if (e.key === "Tab") HomeUI.common.trayFocus(HomeUI.navigation.pgModal, e);
      } else if (HomeUI.leaderboard.lbOpen) {
        if (e.key === "Escape") { e.preventDefault(); HomeUI.leaderboard.closeLb(); }
        else if (e.key === "Tab") HomeUI.common.trayFocus(HomeUI.leaderboard.lbEl, e);
      } else if (HomeUI.profile.profileOpen) {
        if (e.key === "Escape") {
          e.preventDefault();
          HomeUI.profile.cancelProfile();
        } else if (e.key === "Tab") HomeUI.common.trayFocus(HomeUI.profile.pfEl, e);
      } else if (HomeUI.navigation.drawerOpen) {
        if (e.key === "Escape") { e.preventDefault(); HomeUI.navigation.closeDrawer(); }
        else if (e.key === "Tab") HomeUI.common.trayFocus(HomeUI.navigation.drawerEl, e);
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      HomeUI.background.closeDialog();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      HomeUI.background.gotoPage(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      HomeUI.background.gotoPage(1);
    } else if (e.key === "Tab") HomeUI.common.trayFocus(HomeUI.background.dialogEl, e);
  });
  HomeUI.profile.initHeader();
  HomeUI.profile.initAvatar();
  const params = new URLSearchParams(location.search);
  const page = params.get("page");
  const tab = params.get("tab");
  HomeUI.settings.applySettings();
  if (page === "catalogue" || page === "decks") HomeUI.navigation.setActiveTab("cards");
  else {
    if (page === "match") document.addEventListener("DOMContentLoaded", async () => {
      await HomeUI.match.open();
    });
    else if (page) HomeUI.navigation.openPanel(page);
    if (tab) HomeUI.navigation.setActiveTab(tab);
  }
  document.addEventListener("visibilitychange", HomeUI.background.syncHome);
  HomeUI.background.syncHome();
})();
