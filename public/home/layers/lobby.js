HomeUI.stage.insertAdjacentHTML("beforeend", String.raw`
<img id="hiBg" class="layer hi-bg"
     referrerpolicy="no-referrer" alt="" aria-hidden="true">
<div id="hiSpine" class="layer hi-spine"></div>
<div class="plate" id="plate" aria-label="玩家铭牌">
    <div class="drv-ava" id="plateAva" aria-hidden="true">
      <svg class="ava-def" viewBox="0 0 134 134"><use href="#ic-ava"/></svg>
      <img class="ava-img" id="plateImg" alt="" hidden draggable="false">
      <svg class="ava-ring" viewBox="0 0 134 134"><use href="#ic-ava-ring"/></svg>
    </div>
  <div class="plate-owner" id="plateOwner"></div>
  <div class="plate-agent">
    <div class="plate-info"><span>当前 Agent</span><b id="plateAgent"></b></div>
    <div class="plate-id" id="plateId"></div>
  </div>
</div>
<div class="ui-layer" aria-label="主界面工具">
  <button type="button" class="ui-btn ui-grid" id="btnGrid" aria-label="菜单" aria-haspopup="dialog">
    <svg viewBox="0 0 59 59" aria-hidden="true"><use href="#ic-grid"/></svg>
  </button>
  <button type="button" class="ui-btn ui-pen" id="btnPen" aria-label="编辑主界面背景" aria-haspopup="dialog">
    <svg viewBox="0 0 89 75" aria-hidden="true"><use href="#ic-pen"/></svg>
  </button>
</div>

<div class="rank-layer" aria-label="阶位对战">
  <button class="rank-btn" type="button" aria-label="阶位对战">
    <span class="rank-glow" aria-hidden="true"></span>
    <svg class="rank-base" viewBox="0 0 336 488" aria-hidden="true"><use href="#rank-base-art"/></svg>
    <svg class="rank-blade" viewBox="0 0 352 372" aria-hidden="true"><use href="#rank-blade-art"/></svg>
    <img class="rank-emblem" src="https://shadowverse-wb.com/uploads/fankit/chs/0ba273f5cfa632e6c7c2ff2a0fe2a3fc.png" alt="" draggable="false" referrerpolicy="no-referrer" onerror="this.style.display='none'">

    <span class="rank-tier" data-t="—">—</span>
    <span class="rank-title">阶位对战</span>
  </button>
</div>

<nav class="nav-layer" aria-label="主导航">
  <button type="button" class="nav-tab" data-tab="battle" aria-pressed="false" style="left:calc(645.0*var(--px))"><span class="nav-hit" aria-hidden="true"></span><svg class="nav-ic nav-off" viewBox="0 0 87 71" style="width:calc(73.1*var(--px));height:calc(59.6*var(--px))" aria-hidden="true"><use href="#ic-battleoff"/></svg><svg class="nav-ic nav-on" viewBox="0 0 88 72" style="width:calc(75.7*var(--px));height:calc(61.9*var(--px))" aria-hidden="true"><use href="#ic-battleon"/></svg><span class="nav-lb">对战</span></button>
  <button type="button" class="nav-tab on" data-tab="home" aria-pressed="true" style="left:calc(800.0*var(--px))"><span class="nav-hit" aria-hidden="true"></span><svg class="nav-ic nav-off" viewBox="0 0 89 88" style="width:calc(74.8*var(--px));height:calc(73.9*var(--px))" aria-hidden="true"><use href="#ic-homeoff"/></svg><svg class="nav-ic nav-on" viewBox="0 0 91 90" style="width:calc(78.3*var(--px));height:calc(77.4*var(--px))" aria-hidden="true"><use href="#ic-homeon"/></svg><span class="nav-lb">主界面</span></button>
  <button type="button" class="nav-tab" data-tab="cards" aria-pressed="false" style="left:calc(954.0*var(--px))"><span class="nav-hit" aria-hidden="true"></span><svg class="nav-ic nav-off" viewBox="0 0 94 70" style="width:calc(79.0*var(--px));height:calc(58.8*var(--px))" aria-hidden="true"><use href="#ic-cardsoff"/></svg><svg class="nav-ic nav-on" viewBox="0 0 94 70" style="width:calc(80.8*var(--px));height:calc(60.2*var(--px))" aria-hidden="true"><use href="#ic-cardson"/></svg><span class="nav-lb">卡牌</span></button>
</nav>
`);
