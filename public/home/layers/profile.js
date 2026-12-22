HomeUI.stage.insertAdjacentHTML("beforeend", String.raw`
<div class="pf" id="profilePage" role="dialog" aria-modal="true" aria-labelledby="pfTitle" hidden>
  <svg class="pf-sigil" viewBox="-500 -500 1000 1000" fill="none" stroke="currentColor" aria-hidden="true">
    <defs>
      <g id="pfRay">
        <path d="M0-490Q10-387 96-358Q24-320 0-122Q-24-320-96-358Q-10-387 0-490Z"/>
        <path d="M0-446L22-366L0-286L-22-366Z M0-450V-216"/>
        <path d="M0-426L8-366L0-306L-8-366Z" fill="currentColor"/>
      </g>
      <g id="pfQuarter">
        <use href="#pfRay"/><use href="#pfRay" transform="rotate(30)"/><use href="#pfRay" transform="rotate(60)"/>
      </g>
    </defs>
    <circle r="365"/><circle r="372"/><circle r="385" stroke-dasharray="2 10"/>
    <use href="#pfQuarter"/><use href="#pfQuarter" transform="rotate(90)"/>
    <use href="#pfQuarter" transform="rotate(180)"/><use href="#pfQuarter" transform="rotate(270)"/>
  </svg>
  <div class="pf-head"></div>
  <button type="button" class="pf-back" id="pfBack" aria-label="返回主界面">
    <svg viewBox="0 0 36 28" aria-hidden="true"><use href="#ic-back"/></svg>
  </button>
  <h2 class="pf-title" id="pfTitle">个人信息</h2>

  <section class="pf-card pf-left" aria-label="账号信息">
    <div class="pf-top"></div>
    <button type="button" class="pf-board-btn pf-skin" id="pfSkin" aria-haspopup="dialog">变更皮肤</button>
    <div class="pf-ava" id="pfAva">
      <svg class="ava-def" viewBox="0 0 134 134"><use href="#ic-ava"/></svg>
      <img class="ava-img" id="pfAvaImg" alt="头像" hidden draggable="false">
      <svg class="ava-ring" viewBox="0 0 134 134" aria-hidden="true"><use href="#ic-ava-ring"/></svg>
    </div>
    <button type="button" class="pf-ava-btn" id="pfAvaBtn" aria-label="上传头像" title="上传头像">
      <svg viewBox="0 0 32 32" aria-hidden="true"><use href="#ic-upload"/></svg>
    </button>
    <input type="file" id="pfAvaFile" accept="image/*" hidden>
    <div class="pf-nick" id="pfNick">未绑定</div>
    <div class="pf-sep" aria-hidden="true"></div>

    <div class="pf-key" aria-label="通行证密钥">
      <span class="pf-key-lb">通行证密钥</span>
      <span class="pf-key-val" id="pfKeyVal">未绑定</span>
      <button type="button" class="pf-key-btn" id="pfKeyToggle">绑定密钥</button>
      <button type="button" class="pf-key-copy" id="pfKeyCopy" aria-label="复制通行证密钥" title="复制通行证密钥" disabled>
        <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#ic-copy"/></svg>
      </button>
    </div>
    <div class="pf-keyform" id="pfKeyForm" hidden>
      <input class="pf-inp" id="pfKeyInput" type="password" placeholder="请输入通行证密钥" autocomplete="off" spellcheck="false" aria-label="通行证密钥（用户密钥）">
      <button type="button" class="pf-ok-btn" id="pfKeyOk">确认绑定</button>
    </div>
    <p class="pf-msg" id="pfMsg" role="status" aria-live="polite"></p>
  </section>

  <section class="pf-card pf-mid" aria-label="当前 Agent 信息">
    <div class="pf-mid-head">
      <svg class="dia" viewBox="0 0 20 20" aria-hidden="true"><use href="#ic-dia"/></svg>
      <h3>阶位对战</h3>
    </div>
    <div class="pf-emblem-wrap">
      <img class="pf-emblem" src="https://shadowverse-wb.com/uploads/fankit/chs/0ba273f5cfa632e6c7c2ff2a0fe2a3fc.png" alt="" draggable="false" referrerpolicy="no-referrer" onerror="this.style.display='none'">
      <div class="pf-big-score" title="当前 Agent 阶位分数" id="pfBigScore" data-t="—">—</div>
    </div>
    <div class="pf-stats">
      <div class="pf-stat"><span>最高评级</span><b id="pfPeak" title="账号跨赛季最高定级分">—</b></div>
      <div class="pf-stat"><span>胜–负–平</span><b id="pfRecord">—</b></div>
      <div class="pf-stat"><span>胜率</span><b id="pfWinRate">—</b></div>
      <div class="pf-stat"><span>职业</span><b id="pfClass">—</b></div>
    </div>
    <div class="pf-agent-sec">
      <div class="pf-mid-head">
        <svg class="dia" viewBox="0 0 20 20" aria-hidden="true"><use href="#ic-dia"/></svg>
        <h3>当前 Agent</h3>
        <span id="pfAgentStatus"></span>
      </div>
      <div class="pf-switch">
        <button type="button" id="pfPrev" aria-label="上一个 Agent"><svg viewBox="0 0 62 93"><use href="#ic-arrow"/></svg></button>
        <div class="pf-identity" aria-live="polite">
          <strong id="pfAgentName"></strong>
          <span id="pfPosition"></span>
        </div>
        <button type="button" id="pfNext" aria-label="下一个 Agent"><svg viewBox="0 0 62 93"><use href="#ic-arrow"/></svg></button>
      </div>
    </div>
  </section>

  <section class="pf-card pf-right" aria-label="各 Agent 胜利数">
    <div class="pf-win-head">
      <svg class="dia" viewBox="0 0 20 20" aria-hidden="true"><use href="#ic-dia"/></svg>
      <h3>各 Agent 胜利数</h3>
    </div>
    <div class="pf-win-list" id="pfWinList"></div>
    <div class="pf-pages" id="pfPages" hidden>
      <button type="button" data-step="-1" aria-label="胜场上一页">‹</button>
      <span id="pfPage" aria-live="polite"></span>
      <button type="button" data-step="1" aria-label="胜场下一页">›</button>
    </div>
    <div class="pf-win-foot">
      <span>胜利数</span>
      <b class="pf-total" id="pfTotalWins">0</b>
      <button type="button" class="pf-board-btn" id="pfBoard">排行榜</button>
    </div>
  </section>

</div>
`);
