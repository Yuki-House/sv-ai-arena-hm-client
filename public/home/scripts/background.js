"use strict";

HomeUI.background = (() => {
  const PAGE_SIZE = 6;
  const DEFAULT_ID = "hi_1006";
  const BACKGROUND_KEY = "sva.home.background.v1";
  const spineEl = document.getElementById("hiSpine");
  const bgEl = document.getElementById("hiBg");
  const penBtn = document.getElementById("btnPen");

  const dialogEl = document.getElementById("bgDialog");
  const dgdBackdrop = document.getElementById("dgdBackdrop");
  const dgdClose = document.getElementById("dgdClose");
  const dgdPrev = document.getElementById("dgdPrev");
  const dgdNext = document.getElementById("dgdNext");
  const dgdGrid = document.getElementById("dgdGrid");
  const dgdPageText = document.getElementById("dgdPageText");
  const dgdPreviewImg = document.getElementById("dgdPreviewImg");
  const dgdCaption = document.getElementById("dgdCaption");
  const dgdCancel = document.getElementById("dgdCancel");
  const dgdOk = document.getElementById("dgdOk");

  var audio = new Audio();
  audio.preload = "none";

  var player = null;
  var mountToken = 0;
  var tapNames = [];
  var idleName = "idle";
  var tapIndex = 0;

  var currentId = DEFAULT_ID;
  try {
    const saved = localStorage.getItem(BACKGROUND_KEY);
    if (saved && entryOf(saved)) currentId = saved;
  } catch {}
  var pendingId = currentId;
  var page = 0;
  var dialogOpen = false;
  var lastFocus = null;

  function bgFileOf(id) {
    return id === "hi_105141204" ? "hi_105141202" : id;
  }

  function thumbUrl(id) {
    return HomeUI.common.BASE + "data/home-illustration-picts/" + id + ".png";
  }

  function entryOf(id) {
    for (var i = 0; i < HomeUI.illustrations.length; i += 1) {
      if (HomeUI.illustrations[i][0] !== id) continue;
      var r = HomeUI.illustrations[i];
      var flags = r[7];
      return {
        idx: i,
        id: r[0],
        name: r[1],
        prefabScale: HomeUI.common.toNum(r[2], 0.434),
        layout: { x: HomeUI.common.toNum(r[3], 0), y: HomeUI.common.toNum(r[4], 0), scale_x: HomeUI.common.toNum(r[5], 1), scale_y: HomeUI.common.toNum(r[6], 1) },
        hasSpine: (flags & 1) === 1,
        skel: HomeUI.common.BASE + "data/home-illustration/" + r[0] + "/spine_" + r[0] + ".skel",
        atlas: HomeUI.common.BASE + "data/home-illustration/" + r[0] + "/spine_" + r[0] + ".atlas",
        bg: HomeUI.common.BASE + "data/home-illustration/" + r[0] + "/bg_" + bgFileOf(r[0]) + ".png",
        thumb: thumbUrl(r[0]),
        voices: (flags & 2) === 2
          ? [1, 2, 3, 4].map(function (n) {
              return HomeUI.common.BASE + "data/home-illustration/" + r[0] + "/voice/jpn/Play_dx_home_" + r[0].slice(3) + "_" + n + ".m4a";
            })
          : [],
        tapAnimations: (flags & 3) === 3 ? ["tap_01", "tap_02", "tap_03", "tap_04"] : []
      };
    }
    return null;
  }

  function computeViewport(entry) {
    var layout = entry.layout;
    var scaleX = 0.01 * entry.prefabScale * layout.scale_x;
    var scaleY = 0.01 * entry.prefabScale * layout.scale_y;
    var width = 19.2 / scaleX;
    var height = 10.8 / scaleY;
    var centerX = -layout.x / scaleX;
    var centerY = -layout.y / scaleY;
    return { x: centerX - width / 2, y: centerY - height / 2, width: width, height: height };
  }

  function backgroundImageConfig(vp, url) {
    var pad = 0.1;
    var camW = vp.width * (1 + 2 * pad);
    var camH = vp.height * (1 + 2 * pad);
    var camX = vp.x - vp.width * pad;
    var camY = vp.y - vp.height * pad;
    var bgH = camW;
    return { url: url, x: camX, y: camY - (bgH - camH) / 2, width: camW, height: bgH };
  }

  function clearTracks() {
    var st = player && player.animationState;
    if (!st) return;
    if (typeof st.clearTracks === "function") {
      st.clearTracks();
    } else if (typeof st.clearTrack === "function") {
      for (var i = 0; i < 8; i += 1) st.clearTrack(i);
    }
  }

  function setIdle(animationNames) {
    if (!player || !player.animationState || !idleName) return;
    clearTracks();
    player.animationState.setAnimation(0, idleName, true);
    animationNames
      .filter(function (n) { return /^track_\d+$/.test(n) && n !== idleName; })
      .forEach(function (n, i) { player.animationState.setAnimation(i + 1, n, true); });
  }

  function playVoice(index) {
    if (!HomeUI.settings.SETTINGS.tapVoice) return;
    var entry = entryOf(currentId);
    if (!entry || !entry.voices.length) return;
    audio.src = entry.voices[index % entry.voices.length];
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
  }

  function playTap() {
    if (!HomeUI.settings.SETTINGS.tapVoice) return;
    if (!player || !player.animationState || !tapNames.length) return;
    var name = tapNames[tapIndex % tapNames.length];
    var voiceIndex = tapIndex;
    tapIndex += 1;
    player.animationState.setAnimation(0, name, false);
    player.animationState.addAnimation(0, idleName, true, 0);
    playVoice(voiceIndex);
  }

  var suspended = false, resumeFrame = 0, homeStarted = false, loadingPlayer = false;
  function homeVisible() {
    return !HomeUI.match?.visible && HomeUI.navigation.activeTab === "home" && !document.hidden && !dialogOpen && !HomeUI.navigation.drawerOpen &&
      !HomeUI.navigation.panelOpen && !HomeUI.profile.profileOpen && !HomeUI.leaderboard.lbOpen;
  }

  function syncHome() {
    if (!homeVisible()) {
      audio.pause();
      cancelAnimationFrame(resumeFrame);
      resumeFrame = 0;
      if (player && !suspended) {
        player.stopRendering();
        suspended = true;
      }
      return;
    }
    if (resumeFrame || (homeStarted && !suspended)) return;
    resumeFrame = requestAnimationFrame(function () {
      resumeFrame = 0;
      if (!homeVisible()) return;
      if (!homeStarted) mount(currentId);
      else if (player && suspended) {
        suspended = false;
        player.startRendering();
      }
    });
  }

  function disposeSpine() {
    suspended = false;
    if (player) {
      try { player.dispose(); } catch (err) {}
      player = null;
    }
    if (spineEl) spineEl.innerHTML = "";
    tapNames = [];
    idleName = "idle";
    tapIndex = 0;
  }

  function mount(id) {
    var entry = entryOf(id);
    if (!entry) return;
    homeStarted = true;
    var token = (mountToken += 1);
    currentId = id;
    audio.pause();
    disposeSpine();

    bgEl.src = entry.bg;
    bgEl.style.display = "";

    if (!entry.hasSpine) {
      return;
    }
    var Ctor = window.spine && window.spine.SpinePlayer;
    if (!Ctor) {
      if (loadingPlayer) return;
      loadingPlayer = true;
      var script = document.createElement("script");
      script.integrity = "sha384-MTcBf8JNz7AVgFJxlGCnvlD4AjWrt3YldxO16ske41FZlfzuOAaS9Kk+vJrQv8MB";
      script.crossOrigin = "anonymous";
      script.src = "https://unpkg.com/@esotericsoftware/spine-player@4.2.119/dist/iife/spine-player.js";
      script.onload = script.onerror = function () {
        loadingPlayer = false;
        if (!window.spine || !window.spine.SpinePlayer) {
          return;
        }
        homeStarted = false;
        syncHome();
      };
      document.head.appendChild(script);
      return;
    }

    var vp = computeViewport(entry);
    player = new Ctor(spineEl, {
      skelUrl: entry.skel,
      atlasUrl: entry.atlas,
      animation: "idle",
      skin: "JP",
      backgroundImage: backgroundImageConfig(vp, entry.bg),
      alpha: true,
      showControls: false,
      premultipliedAlpha: true,
      backgroundColor: "#00000000",
      viewport: { x: vp.x, y: vp.y, width: vp.width, height: vp.height },
      success: function (p) {
        if (token !== mountToken) {
          try { p.dispose(); } catch (err) {}
          return;
        }
        player = p;
        if (p.animationState && p.animationState.data) {
          p.animationState.data.defaultMix = 0.2;
        }
        var list = (p.skeleton && p.skeleton.data && p.skeleton.data.animations) || [];
        var animationNames = list.map(function (a) { return a.name; }).filter(Boolean);
        idleName = animationNames.indexOf("idle") >= 0 ? "idle" : (animationNames[0] || "idle");
        tapNames = entry.tapAnimations.filter(function (n) { return animationNames.indexOf(n) >= 0; });
        tapIndex = 0;
        setIdle(animationNames);
        bgEl.style.display = "none";
      },
      error: function () {
        if (token !== mountToken) return;
        disposeSpine();
        bgEl.style.display = "";
      }
    });
  }

  function totalPages() {
    return Math.ceil(HomeUI.illustrations.length / PAGE_SIZE);
  }

  function syncPendingUI() {
    var entry = entryOf(pendingId);
    if (!entry) return;
    dgdPreviewImg.src = entry.thumb;
    dgdPreviewImg.alt = entry.name;
    dgdCaption.textContent = entry.name;
    var btns = dgdGrid.querySelectorAll(".dgd-thumb");
    for (var i = 0; i < btns.length; i += 1) {
      var on = btns[i].getAttribute("data-id") === pendingId;
      btns[i].classList.toggle("sel", on);
      btns[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function renderPage() {
    var start = page * PAGE_SIZE;
    var end = Math.min(start + PAGE_SIZE, HomeUI.illustrations.length);
    var html = "";
    for (var i = start; i < end; i += 1) {
      var r = HomeUI.illustrations[i];
      var sel = r[0] === pendingId;
      html += '<button type="button" class="dgd-thumb' + (sel ? " sel" : "") + '" data-id="' + r[0] +
        '" aria-label="' + HomeUI.common.esc(r[1]) + '" aria-pressed="' + (sel ? "true" : "false") + '">' +
        '<img src="' + thumbUrl(r[0]) + '" alt="' + HomeUI.common.esc(r[1]) + '" draggable="false" referrerpolicy="no-referrer"></button>';
    }
    dgdGrid.innerHTML = html;
    dgdPageText.textContent = (page + 1) + " / " + totalPages() + " 页";
  }

  function setPending(id) {
    if (!entryOf(id)) return;
    pendingId = id;
    syncPendingUI();
  }

  function gotoPage(delta) {
    var n = totalPages();
    page = (page + delta + n) % n;
    renderPage();
  }

  function openDialog() {
    if (dialogOpen) return;
    dialogOpen = true;
    syncHome();
    lastFocus = document.activeElement;
    pendingId = currentId;
    var entry = entryOf(pendingId);
    page = Math.floor((entry ? entry.idx : 0) / PAGE_SIZE);
    syncPendingUI();
    renderPage();
    dialogEl.hidden = false;
    var focusEl = dgdGrid.querySelector(".dgd-thumb.sel") || dgdGrid.querySelector(".dgd-thumb") || dgdClose;
    try { focusEl.focus({ preventScroll: true }); } catch (err) { focusEl.focus(); }
  }

  function closeDialog() {
    if (!dialogOpen) return;
    dialogEl.hidden = true;
    dialogOpen = false;
    syncHome();
    var to = lastFocus && document.contains(lastFocus) ? lastFocus : penBtn;
    try { to.focus({ preventScroll: true }); } catch (err) {}
  }

  function confirmSelection() {
    var target = pendingId;
    closeDialog();
    if (target !== currentId) mount(target);
    try { localStorage.setItem(BACKGROUND_KEY, target); } catch {}
  }

  penBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (HomeUI.navigation.drawerOpen) HomeUI.navigation.closeDrawer();
    openDialog();
  });
  dialogEl.addEventListener("click", function (e) {
    e.stopPropagation();
  });
  dgdBackdrop.addEventListener("click", closeDialog);
  dgdClose.addEventListener("click", closeDialog);
  dgdCancel.addEventListener("click", closeDialog);
  dgdOk.addEventListener("click", confirmSelection);
  dgdPrev.addEventListener("click", function () { gotoPage(-1); });
  dgdNext.addEventListener("click", function () { gotoPage(1); });
  dgdGrid.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest(".dgd-thumb") : null;
    if (btn) setPending(btn.getAttribute("data-id"));
  });
  HomeUI.stage.addEventListener("click", function (event) {
    if (!homeVisible() || suspended || !event.target.matches("#gameWindow, #hiBg, #hiSpine, #hiSpine *")) return;
    playTap();
  });

  return {
    closeDialog,
    dialogEl,
    get dialogOpen() { return dialogOpen; },
    gotoPage,
    openDialog,
    syncHome
  };
})();
