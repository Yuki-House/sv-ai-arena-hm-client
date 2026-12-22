HomeUI.stage.insertAdjacentHTML("beforeend", String.raw`
<div class="drv" id="drawer" hidden>
  <div class="drv-scrim" id="drvScrim" aria-hidden="true"></div>
  <aside class="drv-panel" role="dialog" aria-modal="true" aria-label="个人菜单">
    <div class="drv-ava" id="drvAva" aria-hidden="true">
      <svg class="ava-def" viewBox="0 0 134 134"><use href="#ic-ava"/></svg>
      <img class="ava-img" id="drvAvaImg" alt="" hidden draggable="false">
      <svg class="ava-ring" viewBox="0 0 134 134"><use href="#ic-ava-ring"/></svg>
    </div>
    <div class="drv-name" id="drvName">未绑定</div>
    <div class="drv-rank" id="drvRank"><span>分数</span><b id="drvScore">—</b></div>
    <svg class="drv-div" viewBox="0 0 502 13" aria-hidden="true"><use href="#ic-div"/></svg>
    <div class="drv-grid" id="drvGrid" role="group" aria-label="菜单入口">
      <button type="button" class="drv-cell" data-act="profile"><svg class="drv-fr" viewBox="0 0 142 142" aria-hidden="true"><use href="#drv-frame-s"/></svg><svg class="drv-ic" viewBox="0 0 73 62" style="width:calc(56.9*var(--px));height:calc(48.4*var(--px))" aria-hidden="true"><use href="#ic-d-idcard"/></svg><span class="drv-lb">个人信息</span></button>
      <button type="button" class="drv-cell" data-act="leaderboard"><svg class="drv-fr" viewBox="0 0 142 142" aria-hidden="true"><use href="#drv-frame-s"/></svg><svg class="drv-ic" viewBox="0 0 75 63" style="width:calc(58.5*var(--px));height:calc(49.1*var(--px))" aria-hidden="true"><use href="#ic-d-star"/></svg><span class="drv-lb">排行榜</span></button>
      <button type="button" class="drv-cell" data-act="replay"><svg class="drv-fr" viewBox="0 0 142 142" aria-hidden="true"><use href="#drv-frame-s"/></svg><svg class="drv-ic" viewBox="0 0 60 61" style="width:calc(46.8*var(--px));height:calc(47.6*var(--px))" aria-hidden="true"><use href="#ic-d-replay"/></svg><span class="drv-lb">回放</span></button>
      <a class="drv-cell" data-act="user" href="https://sv-ai-arena.dev/my" target="_blank" rel="noopener noreferrer" aria-label="用户中心（新标签页）"><svg class="drv-fr" viewBox="0 0 142 142" aria-hidden="true"><use href="#drv-frame-s"/></svg><svg class="drv-ic" viewBox="0 0 63 58" style="width:calc(49.1*var(--px));height:calc(45.2*var(--px))" aria-hidden="true"><use href="#ic-d-uc"/></svg><span class="drv-lb">用户中心</span></a>
      <button type="button" class="drv-cell" data-act="settings"><svg class="drv-fr" viewBox="0 0 142 142" aria-hidden="true"><use href="#drv-frame-s"/></svg><svg class="drv-ic" viewBox="0 0 65 65" style="width:calc(50.7*var(--px));height:calc(50.7*var(--px))" aria-hidden="true"><use href="#ic-d-gear"/></svg><span class="drv-lb">设置</span></button>
    </div>
  </aside>
  <div class="drv-rail">
    <button type="button" class="drv-x" id="drvClose" aria-label="关闭菜单">
      <svg viewBox="0 0 59 59" aria-hidden="true"><use href="#ic-x"/></svg>
    </button>
  </div>
</div>

<div class="lb" id="lbPage" role="dialog" aria-modal="true" aria-labelledby="lbTitle" hidden>
  <div class="pf-head"></div>
  <button type="button" class="pf-back" id="lbBack" aria-label="返回主界面">
    <svg viewBox="0 0 36 28" aria-hidden="true"><use href="#ic-back"/></svg>
  </button>
  <h2 class="pf-title" id="lbTitle">排行榜</h2>
  <div class="lb-list" id="lbList" tabindex="0" role="region" aria-label="阶位对战排行榜">
    <div id="lbRows" role="list"></div>
    <div class="lb-load" id="lbState" role="status"></div>
  </div>
</div>

<div class="pg" id="pgModal" role="dialog" aria-modal="true" aria-labelledby="pgTitle" hidden>
  <div class="pg-backdrop" id="pgBackdrop"></div>
  <div class="pg-panel">
    <svg class="pg-orn o1" viewBox="0 0 90 90" aria-hidden="true"><use href="#orn-c"/></svg>
    <svg class="pg-orn o2" viewBox="0 0 90 90" aria-hidden="true"><use href="#orn-c"/></svg>
    <svg class="pg-orn o3" viewBox="0 0 90 90" aria-hidden="true"><use href="#orn-c"/></svg>
    <svg class="pg-orn o4" viewBox="0 0 90 90" aria-hidden="true"><use href="#orn-c"/></svg>
    <div class="pg-head"><h2 class="pg-title" id="pgTitle"></h2></div>
    <button type="button" class="pg-close" id="pgClose" aria-label="关闭页面">
      <svg viewBox="0 0 59 59" aria-hidden="true"><use href="#ic-x"/></svg>
    </button>
    <div class="pg-sub" id="pgSub"></div>
    <div class="pg-body" id="pgBody"></div>
    <div class="rp-footer" id="rpFooter" hidden>
      <div class="rp-status" role="status" id="rpStatus"></div>
      <button type="button" class="dgd-btn dgd-cancel" id="rpClose"><span>关闭</span></button>
    </div>
  </div>
</div>
`);
