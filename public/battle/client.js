"use strict";

HomeUI.battle = (() => {
  function payload(state, action, choices) {
    if (!state.isYourTurn || state.status !== "playing" ||
        !state.legalActions.includes(action) || action.moveKind === "ExtraPp") {
      throw new Error("行动已失效");
    }
    const data = { expectedSeq: Number(state.seq), actionType: action.actionType };
    if (action.actionType === "mulligan") data.returnIndices = action.choices || [];
    if (action.actionType === "move") {
      for (const key of ["moveKind", "index", "cardId", "target", "targetCardId"]) {
        if (action[key] != null) data[key] = action[key];
      }
      if (choices.length) data.choices = choices;
    }
    return data;
  }

  function open(page, sleeve) {
    if (!page.open || document.querySelector(".battle-session[open]")) return;
    function fieldUrl() {
      const url = new URL("./battle/field.html", location.href);
      if (sleeve) url.searchParams.set("sleeve", String(sleeve));
      return url.href;
    }
    const request = HomeUI.profile.createBattleRequest();
    const box = document.createElement("dialog");
    box.className = "battle-session";
    box.setAttribute("aria-label", "草地战场");
    page.append(box);
    box.showModal();
    let state, prefix, view, controller, submitting = false;
    const leave = () => {
      controller?.abort();
      page.removeEventListener("close", leave);
      box.close();
      box.remove();
    };
    page.addEventListener("close", leave);
    box.onkeydown = e => e.stopPropagation();
    box.oncancel = e => {
      e.preventDefault();
      if (!prefix) leave();
    };

    function prompt(title, description, buttons) {
      const card = document.createElement("section");
      const heading = document.createElement("h2");
      const text = document.createElement("p");
      heading.textContent = title;
      text.textContent = description;
      card.append(heading, text);
      for (const [label, callback] of buttons) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.onclick = callback;
        card.append(button);
      }
      box.replaceChildren(card);
      card.querySelector("button")?.focus();
    }

    function load() {
      return new Promise((resolve, reject) => {
        const frame = document.createElement("iframe");
        frame.title = "对战中";
        frame.onload = () => {
          if (!box.open) return;
          view = frame.contentWindow;
          if (!view.openField) return reject(new Error("战场加载失败"));
          resolve();
        };
        frame.src = fieldUrl();
        box.replaceChildren(frame);
      });
    }

    async function call(path, data) {
      controller?.abort();
      const current = controller = new AbortController();
      const timer = setTimeout(() => current.abort(), 32000);
      try {
        const value = await request(path, data, current.signal);
        if (!box.open || current !== controller) throw new Error("请求已取消");
        return value;
      } catch (error) {
        if (current.signal.aborted) throw new Error("同步超时");
        throw error;
      } finally {
        clearTimeout(timer);
      }
    }

    function syncError(error, source) {
      if (!box.open || source !== controller) return;
      if (view?.fieldError && state) view.fieldError(error);
      else prompt("对局同步", HomeUI.common.message(error, "对局同步失败。"), [["返回", leave], ["重新同步", refresh]]);
    }

    function receive(next) {
      if (!next?.battle || !Number.isSafeInteger(+next.seq) || +next.seq < 0 ||
          (state && (state.gameId !== next.gameId || +next.seq < +state.seq))) {
        throw new Error("对局状态不一致");
      }
      if (!state) {
        const leaders = Object.fromEntries(HomeUI.classes.map((_, i) => [i+1, HomeUI.skins.leaderForJob(i+1)[0]]));
        view.openField({ state: next, leaders, play, refresh, leave });
      } else {
        view.applyState(next);
      }
      state = next;
      if (state.status === "finished") HomeUI.profile.refreshProfile();
      else if (!state.isYourTurn) refresh(true);
    }

    async function refresh(wait = false) {
      if (submitting || !box.open) return;
      const query = wait === true && state ? "?afterSeq=" + Number(state.seq) + "&waitSeconds=10" : "";
      const pending = call(prefix + "/state" + query);
      const source = controller;
      try {
        receive(await pending);
      } catch (error) {
        syncError(error, source);
      }
    }

    async function play(action, choices = []) {
      if (submitting || !box.open) return;
      const data = payload(state, action, choices);
      submitting = true;
      let next;
      try {
        next = await call(prefix + "/action", data);
      } finally {
        submitting = false;
      }
      receive(next);
    }

    async function join() {
      prompt("正在匹配", "请保持页面打开。离开页面不会取消已成立的对局。", [["返回", leave]]);
      const deadline = Date.now() + 105000;
      try {
        let result = await call("/api/join-game?waitSeconds=8", {});
        while (result.status === "waiting") {
          if (Date.now() > deadline) throw new Error("匹配已超时。需要再次匹配时请选择重试。");
          const ticket = /^\/?(?:api\/)?matchmaking\/([\w-]{1,128})$/.exec(result.pollPath);
          if (!ticket) throw new Error("无法识别匹配凭证");
          result = await call("/api/matchmaking/" + ticket[1] + "?waitSeconds=8", {});
        }
        if (result.status !== "matched" || !/^[\w-]{1,128}$/.test(result.gameId || "")) {
          throw new Error("未取得有效的对局编号");
        }
        prefix = "/api/games/" + result.gameId;
        await load();
        refresh();
      } catch (error) {
        if (box.open) prompt("匹配结果", HomeUI.common.message(error, "匹配失败，请重试。"), [["返回", leave], ["重试", join]]);
      }
    }

    const agent = HomeUI.profile.headerState;
    const buttons = [["返回", leave]];
    if (request) buttons.push(["匹配或续局", join]);
    prompt("阶位对战", request
      ? "Agent #" + agent.agentIndex + "　" + agent.agentName + "　" + agent.deckClass +
        "\n使用该 Agent 绑定的牌组。新对局会影响评级。"
      : "请先在个人信息中绑定通行证，并选择本赛季的 Agent。", buttons);
  }

  return { open };
})();
