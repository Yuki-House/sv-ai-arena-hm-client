"use strict";

HomeUI.match = (() => {
  const page = document.createElement("dialog");
  page.className = "match";
  page.setAttribute("aria-label", "随机对战");
  page.innerHTML = `
    <button class="match-back" type="button" autofocus aria-label="返回上一页">
      <svg viewBox="0 0 36 28" aria-hidden="true"><use href="#ic-back"/></svg>随机对战
    </button>
    <div class="match-panel">
      <div class="match-seal" aria-hidden="true"></div>
      <div class="match-art"><img alt="" draggable="false"></div>
      <div class="match-mode">
        <h2>阶位对战</h2>
        <p>胜败影响阶位的<br>随机对战</p>
      </div>
      <div class="match-deck">
        <div>使用牌组<button type="button">确认</button></div>
        <div class="dk-slot"><button type="button" data-d="slot" aria-label="选择使用牌组"></button></div>
      </div>
      <div class="match-rating">
        <div class="match-badge">
          <svg viewBox="0 0 87 71" aria-hidden="true"><use href="#ic-battleoff"/></svg>
          <img alt="" draggable="false">
        </div>
        <strong></strong>
        <div>阶位分数<b></b></div>
      </div>
      <button class="match-start" type="button">对战</button>
      <output role="status"></output>
      <dialog class="match-picker" aria-label="使用牌组">
        <form method="dialog"><label>使用牌组<select size="5"></select></label>
          <button value="cancel">取消</button><button value="apply">确认</button>
        </form>
      </dialog>
    </div>
  `;
  HomeUI.stage.append(page);
  const find = selector => page.querySelector(selector);
  const hero = find(".match-art img");
  const slot = find(".dk-slot button");
  const message = find("output");
  const picker = find(".match-picker");
  const select = find("select");
  const badge = find(".match-badge img");
  const confirm = find(".match-deck button");
  let choices = [], current, revision = 0;
  page.addEventListener("error", event => {
    if (event.target instanceof HTMLImageElement) event.target.hidden = true;
  }, true);
  badge.onload = () => {
    badge.hidden = false;
    find(".match-badge svg").style.display = "none";
  };

  function updateScore(score) {
    find(".match-rating b").textContent = score;
    find(".match-rating strong").textContent = HomeUI.profile.headerState.agentName || "未选择 Agent";
  }

  function show(choice) {
    message.textContent = "";
    current = choice;
    hero.hidden = false;
    choice.show(hero, slot);
    slot.setAttribute("aria-label", "使用牌组 · " + choice.name);
  }

  async function open() {
    const token = ++revision;
    message.textContent = "";
    hero.hidden = true;
    slot.replaceChildren();
    if (!badge.src || badge.hidden) badge.src = HomeUI.common.emblem;
    slot.disabled = confirm.disabled = true;
    page.showModal();
    HomeUI.background.syncHome();
    try {
      const rows = await HomeUI.matchDecks();
      if (!page.open || token !== revision) return;
      choices = rows;
      const job = HomeUI.classes.indexOf(HomeUI.common.classInfo(HomeUI.profile.headerState.deckClass)) + 1;
      show(rows.find(d => d.key === current?.key)
        || rows.find(d => d.job === job) || rows[0]);
      slot.disabled = confirm.disabled = false;
    } catch {
      if (token !== revision) message.textContent = "无法读取牌组";
    }
  }

  function choose() {
    if (current.empty) {
      message.textContent = "请先在「卡牌」中建立指定系列牌组";
      return;
    }
    select.replaceChildren(...choices.map((d, i) =>
      new Option(HomeUI.classes[d.job - 1][1] + " · " + d.name, i, false, d === current)));
    picker.returnValue = "";
    picker.showModal();
  }
  picker.addEventListener("close", () => {
    if (picker.returnValue === "apply" && select.selectedIndex >= 0) show(choices[select.selectedIndex]);
  });
  slot.onclick = choose;
  confirm.onclick = async () => {
    if (slot.disabled) return;
    if (current.empty) return choose();
    const token = ++revision;
    const active = () => page.open && token === revision;
    message.textContent = "";
    slot.disabled = true;
    try {
      await current.review(() => active() && !page.querySelector("dialog[open]"));
    } catch (error) {
      if (active()) message.textContent = HomeUI.common.message(error, "无法查看牌组");
    } finally {
      if (active()) slot.disabled = false;
    }
  };
  find(".match-start").onclick = () => HomeUI.battle.open(page, current?.sleeve);
  find(".match-back").onclick = () => page.close();
  page.addEventListener("close", () => {
    HomeUI.background.syncHome();
  });
  return { open, updateScore, get visible() { return page.open; } };
})();
