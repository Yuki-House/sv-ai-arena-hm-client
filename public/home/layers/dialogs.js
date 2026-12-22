HomeUI.stage.insertAdjacentHTML("beforeend", String.raw`
<div class="bg-dialog" id="bgDialog" role="dialog" aria-modal="true" aria-labelledby="dgdTitle" aria-describedby="dgdLead" hidden>
  <div class="dgd-backdrop" id="dgdBackdrop"></div>
  <div class="dgd-panel">
    <svg class="dgd-orn o1" viewBox="0 0 90 90" aria-hidden="true"><use href="#orn-c"/></svg>
    <svg class="dgd-orn o2" viewBox="0 0 90 90" aria-hidden="true"><use href="#orn-c"/></svg>
    <svg class="dgd-orn o3" viewBox="0 0 90 90" aria-hidden="true"><use href="#orn-c"/></svg>
    <svg class="dgd-orn o4" viewBox="0 0 90 90" aria-hidden="true"><use href="#orn-c"/></svg>
    <div class="dgd-head"><h2 class="dgd-title" id="dgdTitle">选择主界面背景</h2></div>
  </div>
  <button type="button" class="dgd-close" id="dgdClose" aria-label="关闭">
    <svg viewBox="0 0 59 59" aria-hidden="true"><use href="#ic-x"/></svg>
  </button>
  <p class="dgd-lead" id="dgdLead">请选择想要设置的主界面背景。</p>
  <div class="dgd-box">
    <button type="button" class="dgd-arrow dgd-prev" id="dgdPrev" aria-label="上一页">
      <svg viewBox="0 0 62 93" aria-hidden="true"><use href="#ic-arrow"/></svg>
    </button>
    <div class="dgd-grid" id="dgdGrid" role="group" aria-label="主界面背景列表"></div>
    <button type="button" class="dgd-arrow dgd-next" id="dgdNext" aria-label="下一页">
      <svg viewBox="0 0 62 93" aria-hidden="true"><use href="#ic-arrow"/></svg>
    </button>
    <div class="dgd-page" aria-live="polite"><i></i><span id="dgdPageText">1 / 10 页</span><i></i></div>
  </div>
  <div class="dgd-preview">
    <img id="dgdPreviewImg" src="" alt="" draggable="false" referrerpolicy="no-referrer">
  </div>
  <div class="dgd-caption" id="dgdCaption"></div>
  <button type="button" class="dgd-btn dgd-cancel" id="dgdCancel"><span>取消</span></button>
  <button type="button" class="dgd-btn dgd-ok" id="dgdOk"><span>决定</span></button>
</div>

<div class="bg-dialog" id="skinDialog" role="dialog" aria-modal="true" aria-labelledby="skinTitle" hidden>
  <div class="dgd-backdrop" id="skinBackdrop"></div>
  <div class="dgd-panel">
    <svg class="dgd-orn o1" viewBox="0 0 90 90" aria-hidden="true"><use href="#orn-c"/></svg>
    <svg class="dgd-orn o2" viewBox="0 0 90 90" aria-hidden="true"><use href="#orn-c"/></svg>
    <svg class="dgd-orn o3" viewBox="0 0 90 90" aria-hidden="true"><use href="#orn-c"/></svg>
    <svg class="dgd-orn o4" viewBox="0 0 90 90" aria-hidden="true"><use href="#orn-c"/></svg>
    <div class="dgd-head"><h2 class="dgd-title" id="skinTitle">变更主战者皮肤</h2></div>
  </div>
  <button type="button" class="dgd-close" id="skinX" aria-label="关闭">
    <svg viewBox="0 0 59 59" aria-hidden="true"><use href="#ic-x"/></svg>
  </button>
  <div class="sk-classes" id="skinClasses"></div>
  <button type="button" class="dgd-btn dgd-cancel" id="skinClose"><span>关闭</span></button>
  <div id="skinPicker" hidden>
    <div class="sk-list" id="skinList"></div>
    <button type="button" class="dgd-arrow dgd-prev" id="skinPrev" aria-label="上一页"><svg viewBox="0 0 62 93"><use href="#ic-arrow"/></svg></button>
    <button type="button" class="dgd-arrow dgd-next" id="skinNext" aria-label="下一页"><svg viewBox="0 0 62 93"><use href="#ic-arrow"/></svg></button>
    <div class="dgd-page" aria-live="polite"><i></i><span id="skinPage"></span><i></i></div>
    <button type="button" class="dgd-btn dgd-cancel" id="skinCancel"><span>取消</span></button>
    <button type="button" class="dgd-btn dgd-ok" id="skinSave"><span>决定</span></button>
  </div>
  <div id="skinMessage" role="status"></div>
</div>
`);
