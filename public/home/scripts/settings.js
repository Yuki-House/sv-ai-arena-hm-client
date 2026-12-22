"use strict";

HomeUI.settings = (() => {
  const SETTINGS_KEY = "sva.home.settings.v1";
  const SETTINGS = { tapVoice: true, reduceMotion: false };
  try {
    var savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    if (savedSettings && typeof savedSettings === "object") {
      if (typeof savedSettings.tapVoice === "boolean") SETTINGS.tapVoice = savedSettings.tapVoice;
      if (typeof savedSettings.reduceMotion === "boolean") SETTINGS.reduceMotion = savedSettings.reduceMotion;
    }
  } catch (err) {}

  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(SETTINGS)); } catch (err) {}
  }

  function applySettings() {
    HomeUI.stage.classList.toggle("reduce-motion", SETTINGS.reduceMotion);
  }

  function drawSettings() {
    HomeUI.common.panel.sub.innerHTML = '<span>偏好设置</span>';
    HomeUI.common.panel.body.innerHTML =
      '<label class="pg-sw"><input type="checkbox" id="stVoice"><span class="tx">主界面互动</span></label>' +
      '<label class="pg-sw"><input type="checkbox" id="stMotion"><span class="tx">减弱界面动效</span></label>';
    var v = document.getElementById("stVoice"), m = document.getElementById("stMotion");
    v.checked = SETTINGS.tapVoice;
    m.checked = SETTINGS.reduceMotion;
    v.addEventListener("change", function () { SETTINGS.tapVoice = v.checked; saveSettings(); });
    m.addEventListener("change", function () { SETTINGS.reduceMotion = m.checked; saveSettings(); applySettings(); });
  }

  return {
    SETTINGS,
    applySettings,
    drawSettings
  };
})();
