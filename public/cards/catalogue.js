(() => {
  'use strict';
  const root = document.getElementById('catalogue');
  const trigger = document.getElementById('openCatalogue');
  const $ = selector => root.querySelector(selector);
  const jobs = ['中立','精灵','皇家护卫','巫师','龙族','梦魇','主教','超越者'];
  const icons = ['neutral','elf','royal','witch','dragon','nightmare','bishop','nemesis'];
  const kinds = ['', '随从','法术','护符'];
  const rarities = ['', '铜卡','银卡','金卡','虹卡'];
  const size = 14;
  const image = hash => 'https://shadowverse-wb.com/uploads/card_image/chs/card/' + hash + '.png';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  const icon = id => `<svg aria-hidden="true" viewBox="0 0 62 93"><use href="#${id}"/></svg>`;
  const arrow = (act, title, right=false) =>
    `<button type="button" class="cl-arrow ${right?'cl-right':''}" data-do="${act}" aria-label="${title}">${icon('ic-arrow')}</button>`;
  const reset = name => `<button type="button" data-reset="${name}" class="cl-reset">重置 ×</button>`;
  const check = (name,label,value=1) => `<label><input type="checkbox" name="${name}" value="${value}">${label}</label>`;
  const entries = (values,fn) => Object.entries(values).filter(([k,v])=>+k && v).map(fn).join('');
  const checks = (name,values) => entries(values, ([k,v])=>check(name,esc(v),k));
  const select = (name,title,options) => `<select name="${name}" aria-label="${title}"><option value="">不选择</option>${options}</select>`;
  const values = list => list.map(v=>`<option>${esc(v)}</option>`).join('');
  const stat = (name,title) => {
    const options = values([...new Set(db.cards.filter(c=>c.kind===1).map(c=>c[name]))].sort((a,b)=>a-b));
    return `<div class="cl-stat"><b>${title}</b>${select(name+'Min',title+'下限',options)} ～ ${select(name+'Max',title+'上限',options)}</div>`;
  };
  let db, results, page=0, index=0, style=0, pending=0, evolved=false, book=false;
  const chosen = new Map();
  let player, cursor=0;
  let loading;
  let deckContext;
  function prepare() {
    if(db)return;
    db=window.cardCatalogueData;
    byId=new Map(db.cards.map(c=>[c.id,c]));
    init();
  }
  window.showDeckCard=(id,button)=>{
    prepare();
    deckContext={button,results,page,index};
    results=[byId.get(id)];
    root.hidden=false;
    root.classList.add('deck-inspect');
    move(0);
  };
  function open() {
    root.hidden=false;
    if(window.cardCatalogueData)prepare();
    if (db) { $('[data-do=back]').focus(); return; }
    root.innerHTML='<button data-do="back" class="cl-back">‹ 卡牌一览</button><div class="cl-empty" role="status">正在读取卡牌…</div>';
    $('[data-do=back]').focus();
    if (loading) return;
    loading=document.createElement('script');
    loading.src='./cards/data/catalogue-data.js';
    loading.onload=()=>{
      prepare();
      if (!root.hidden) $('[data-do=back]').focus();
    };
    loading.onerror=()=>{
      loading.remove(); loading=null;
      $('.cl-empty').innerHTML='无法读取卡库。<button data-do="retry">重试</button>';
    };
    document.head.append(loading);
  }
  function init() {
    const jobButtons=jobs.map((job,i)=>check('job',`<img alt="${job}" title="${job}" src="https://shadowverse-wb.com/assets/images/common/common/class/class_${icons[i]}.svg">`,i)).join('');
    const costs=Array.from({length:11},(_,i)=>check('cost',`<span>${i}${i===10?'<sup>+</sup>':''}</span>`,i)).join('');
    const packs=Object.entries(db.packs).reverse().map(([id,name])=>check('pack',esc(name),id)).join('');
    const tribes=entries(db.tribes,([id,name])=>`<option value="${id}">${esc(name)}</option>`);
    root.innerHTML=`
      <div class="cl-main">
        <button class="cl-back" data-do="back">${icon('ic-arrow')} 卡牌一览</button>
        <small class="cl-total"></small>
        <form class="cl-search">
          <div class="cl-bar">
            <input name="keyword" type="search" placeholder="请输入关键词" aria-label="搜索卡名、编号或能力" autocomplete="off">
            <b>职业</b><div class="cl-jobs">${jobButtons}</div>${reset('job')}
            <button type="button" data-do="reset">全部重置</button><button type="submit">搜索</button>
          </div>
          <div class="cl-filters" id="clFilters" hidden>
            <div><div class="cl-pack-title"><b>卡包</b>${reset('pack')}</div>
              <div class="cl-packs">${packs}</div>${stat('atk','攻击力')}${stat('hp','生命值')}
            </div>
            <div class="cl-fields">
              <div><b>形式</b>${select('format','形式',values(['指定系列','无限制']))}</div>
              <div><b>费用</b><div class="cl-costs">${costs}</div>${reset('cost')}</div>
              <div><b>种类</b>${checks('kind',kinds)}${reset('kind')}</div>
              <div><b>稀有度</b>${checks('rarity',rarities)}${reset('rarity')}</div>
              <aside>${check('token','包含附属卡牌')}${check('styles','仅显示拥有卡牌风格的卡牌')}${check('qa','仅显示含有卡牌Q&A的卡牌')}</aside>
              <div><b>类型</b>${select('tribe','类型',tribes)}</div>
              <div><b>能力关键词</b>${select('skill','能力关键词',values(db.skills))}</div>
            </div>
          </div>
          <button type="button" class="cl-toggle" data-do="filters" aria-controls="clFilters" aria-expanded="false">详细搜索</button>
        </form>
        <div class="cl-grid"></div>
        ${arrow('prev','上一页')}${arrow('next','下一页',true)}
        <div class="cl-pages" aria-live="polite"></div>
      </div>
      <div class="cl-overlay" hidden>
        <div class="cl-detail" role="dialog" aria-modal="true" aria-label="卡牌详情"></div>
        <div class="cl-tip" role="dialog" aria-modal="true" aria-labelledby="cl-key" hidden></div>
        <div class="cl-picker" role="dialog" aria-modal="true" aria-label="选择卡牌风格" hidden></div>
      </div>`;
    $('form').onsubmit=e=>{ e.preventDefault(); search(); };
    search();
  }
  function expand(show) {
    $('#clFilters').hidden=!show;
    $('.cl-toggle').setAttribute('aria-expanded',show);
    $('.cl-search').classList.toggle('expanded',show);
    $('.cl-grid').inert=show;
    root.querySelectorAll('.cl-main>.cl-arrow').forEach(b=>b.inert=show);
  }
  function search() {
    expand(false);
    const f=new FormData($('form'));
    const keys=f.get('keyword').toLowerCase().trim().split(/\s+/);
    const filters=['job','cost','kind','rarity','pack'].map(name=>[name,f.getAll(name).map(Number)]);
    const bounds=['atk','hp'].map(key=>[key, f.get(key+'Min'), f.get(key+'Max')]);
    results=db.cards.filter(c=>{
      if (c.token && !f.has('token')) return false;
      if (f.get('format')==='指定系列' && !c.rotation) return false;
      if (f.has('styles') && c.styles.length===1 || f.has('qa') && !c.qa.length) return false;
      if (f.get('tribe') && !c.tribes.includes(+f.get('tribe'))) return false;
      if (bounds.some(([k,min,max])=>(min||max) && (c.kind!==1 || min && c[k]<+min || max && c[k]>+max))) return false;
      if (filters.some(([k,set])=>set.length && !set.includes(k==='cost'?Math.min(c.cost,10):c[k]))) return false;
      const ability=[c.evoSkill,...c.styles.map(s=>s.skill),...(c.effects||[]).map(e=>['','纹章','结晶','激奏','信仰'][e.kind]+e.text)].join(' ').replace(/<[^>]*>/g,'');
      if (f.get('skill') && !ability.includes(f.get('skill').replace('魔力增幅时','魔力增幅'))) return false;
      const text=[c.id,ability,...c.styles.map(s=>s.name)].join(' ').toLowerCase();
      return keys.every(key=>text.includes(key));
    });
    page=0;
    grid();
  }
  function grid() {
    const pages=Math.ceil(results.length/size);
    $('.cl-total').textContent=results.length+' 张';
    $('.cl-pages').textContent=pages ? (page+1)+'　/　'+pages+'　页' : '';
    root.querySelectorAll('.cl-main>.cl-arrow').forEach(b=>b.hidden=pages<2);
    $('.cl-grid').innerHTML=results.slice(page*size,(page+1)*size).map((c,i)=>{
      const s=c.styles[chosen.get(c.id)||0];
      return `<button data-index="${page*size+i}" title="${esc(s.name)}" aria-label="${esc(s.name)}">
        <img src="${image(s.image)}" alt="${esc(s.name)}" referrerpolicy="no-referrer" decoding="async"></button>`;
    }).join('') || '<div class="cl-empty">没有符合条件的卡牌</div>';
  }
  function stopAudio() {
    if (player) { player.pause(); player.onerror=null; player=null; }
    cursor=0;
  }
  function clips(s) {
    return (s.audio||[]).filter(url=>/\/(super_)?evolve\.mp3$/.test(url)===evolved);
  }
  function play() {
    const list=clips(current().styles[style]);
    if (!list.length) return;
    if (player) player.pause();
    const audio=new Audio('https://sva.hypd.asia/data/audio/jpn/'+list[cursor]);
    player=audio;
    cursor=(cursor+1)%list.length;
    $('.cl-audio').textContent='';
    audio.play().catch(()=>{ if (audio===player) $('.cl-audio').textContent='语音加载失败'; });
  }
  function move(i) {
    index=(i+results.length)%results.length;
    page=Math.floor(index/size);
    evolved=book=false;
    style=chosen.get(current().id)||0;
    $('.cl-main').inert=true;
    $('.cl-overlay').hidden=false;
    detail();
  }
  const parents=[];
  let byId, tipTrigger;
  function current() { return parents.length ? byId.get(parents.at(-1).ids[parents.at(-1).pos]) : results[index]; }
  function related(pos, button) {
    const c=current();
    if (!c.related?.length || !c.related[pos]) return;
    const target=c.related[pos];
    if (parents.length) {
      if (c.id===target) return;
      const ancestor=parents.findIndex(p=>p.id===target);
      if (ancestor>=0) {
        parents.length=ancestor+1;
        restore();
        return;
      }
    }
    parents.push({id:c.id, name:c.styles[style].name, ids:c.related, pos,
      style, evolved, book, scroll:$('.cl-info').scrollTop,
      button:[...$('.cl-detail').querySelectorAll('button')].indexOf(button)});
    showRelated(pos);
  }
  function showRelated(pos) {
    const p=parents.at(-1);
    p.pos=(pos+p.ids.length)%p.ids.length;
    style=chosen.get(current().id)||0;
    evolved=book=false;
    detail();
  }
  function restore() {
    const p=parents.pop();
    ({style,evolved,book}=p);
    detail();
    $('.cl-info').scrollTop=p.scroll;
    $('.cl-detail').querySelectorAll('button')[p.button]?.focus({preventScroll:true});
  }
  function keyword(name) {
    return `<button type="button" class="cl-term" data-keyword="${esc(name)}" aria-haspopup="dialog">${esc(name)}</button>`;
  }
  function prose(text) {
    const c=current();
    const clean=(text||'—').replace(/<(?!\/?color|hr)[^>]*>/g,'');
    return esc(clean).replace(/&lt;color=Keyword&gt;([\s\S]*?)&lt;\/color&gt;/g,(_,label)=>{
      const pos=c.related?.findIndex(id=>byId.get(id).styles.some(s=>esc(s.name)===label)) ?? -1;
      if (pos>=0 && parents.length && c.related[pos]===c.id) return `<strong>${label}</strong>`;
      if (pos>=0) return `<button type="button" class="cl-term" data-related="${pos}">${label}</button>`;
      return Object.hasOwn(db.tips,label) ? keyword(label) : `<strong>${label}</strong>`;
    }).replace(/\n?&lt;hr&gt;/g,'<hr>');
  }
  function effects(c) {
    return (c.effects||[]).map(effect=>{
      const name=['','纹章','结晶','激奏','信仰'][effect.kind];
      const symbol=effect.kind===1?'crest':effect.kind===4?'faith':'';
      const badge=symbol?`<img alt="" src="https://shadowverse-wb.com/assets/images/common/common/deck/skill/icon_${symbol}.png">`:
        `<span>${effect.cost}</span>`;
      return `<section class="cl-effect"><header>${badge}${keyword(name)}</header><div>${prose(effect.text)}</div></section>`;
    }).join('');
  }
  function packBanner(c) {
    const pack=db.banners[c.pack];
    if (!pack) return '';
    return `<section id="card-pack-render" aria-label="收录卡包">
      <a href="https://shadowverse-wb.com/chs/cards/pack/${pack.slug}/" target="_blank" rel="noopener noreferrer">
        <img referrerpolicy="no-referrer" alt="${esc(db.packs[c.pack])}" src="https://shadowverse-wb.com/assets/images/cards/chs/${pack.slug}/slide_past.webp">
        <span><small>收录卡包　·　${esc(pack.tag)}</small>${esc(pack.title)}</span>
      </a></section>`;
  }
  function showTip(button) {
    const key=button.dataset.keyword;
    tipTrigger=button;
    $('.cl-detail').inert=true;
    const pane=$('.cl-tip');
    pane.innerHTML=`<article><h2 id="cl-key">${esc(key)}</h2><p>${esc(db.tips[key])}</p><button data-do="tipClose">关闭</button></article>`;
    pane.hidden=false;
    pane.querySelector('button').focus();
  }
  function hideTip() {
    $('.cl-tip').hidden=true;
    $('.cl-detail').inert=false;
    tipTrigger.focus({preventScroll:true});
    tipTrigger=null;
  }
  const flip=`<svg viewBox="0 0 48 60" aria-hidden="true">
    <path fill="currentColor" fill-rule="evenodd" d="M4 3H44V57H4ZM7 6V11L12 6ZM41 6H36L41 11ZM7 54H12L7 49ZM41 54V49L36 54Z
      M10 14V27H23L18 22A11 11 0 0 1 35 29L40 28A16 16 0 0 0 14 18Z
      M38 46V33H25L30 38A11 11 0 0 1 13 31L8 32A16 16 0 0 0 34 42Z"/>
    </svg>`;
  const chain=`<svg viewBox="0 0 60 60" aria-hidden="true">
    <path d="M20 6H54V55H15V50" fill="none" stroke="currentColor" stroke-width="3"/>
    <g transform="rotate(-8 26 29)"><rect x="6" y="4" width="39" height="48" rx="2" fill="currentColor"/>
      <path d="M19 30Q15 26 20 21L25 16A6 6 0 0 1 34 25L31 28M31 27Q35 31 30 36L25 41A6 6 0 0 1 16 32L19 29M21 33L29 24" stroke="#162839" stroke-linecap="round" stroke-width="3.4" fill="none"/>
      <path d="M9 7H13L9 11ZM42 7H38L42 11ZM9 49H13L9 45ZM42 49H38L42 45Z" fill="#162839"/></g></svg>`;
  const speaker=`<svg viewBox="0 0 60 60" aria-hidden="true">
    <path fill="currentColor" d="M4 24Q4 21 7 21H12L31 12Q34 11 34 14V46Q34 49 31 48L12 39H7Q4 39 4 36Z"/>
    <path d="M39 20A12 12 0 0 1 39 40M44 12A21 21 0 0 1 44 48" stroke="currentColor" stroke-width="3.2" fill="none" stroke-linecap="round"/></svg>`;
  const journal=`<svg viewBox="0 0 60 60" aria-hidden="true">
    <g transform="rotate(16 30 30)" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
      <path d="M14 10H47V54H16Q12 54 12 50V14Z" fill="none"/>
      <path d="M12 50Q12 46 16 46H44V6H16Q12 6 12 10Z" fill="currentColor"/>
      <path d="M15 49H43" opacity=".45"/></g></svg>`;
  function detail(focus='close') {
    if (focus!=='book') stopAudio();
    const c=current(), s=c.styles[style];
    const parent=parents.at(-1);
    const firstRelated=c.related?.findIndex(id=>!parent || id!==c.id) ?? -1;
    const title=parent ? parent.name+' 关联卡牌　('+(parent.pos+1)+'/'+parent.ids.length+')' : '卡牌详情';
    const tribe=c.tribes.map(id=>db.tribes[id]).join(' · ');
    $('.cl-detail').innerHTML=`
      ${[0,1,2,3].map(i=>`<svg class="cl-corner c${i}" viewBox="0 0 90 90"><use href="#orn-c"/></svg>`).join('')}
      <h2 style="font-size:${Math.min(2,67/title.length)}cqw">${esc(title)}</h2><button data-do="close" aria-label="关闭卡牌详情">×</button>
      <img class="cl-large" alt="${esc(s.name)}" referrerpolicy="no-referrer" src="${image(evolved?s.evolved:s.image)}">
      <h3 style="font-size:${Math.min(2,40/(s.name.length+2))}cqw"><small>名称</small>${esc(s.name)}</h3>
      <div class="cl-info">
        <div class="cl-meta">${c.kind===1?`<span class="cl-stats"><b aria-label="攻击力 ${c.atk}">${c.atk}</b><b aria-label="生命值 ${c.hp}">${c.hp}</b></span>`:''}职业　　 ${jobs[c.job]}<br>类型　　 ${esc(tribe)}</div>
        ${book?`<div class="cl-story">${esc((evolved?s.evoText:s.text)||s.text||'—')}</div>
          <div class="cl-credit">声优　${esc(s.cv||'—')}<br>卡包　${esc(db.packs[c.pack]||'附属卡牌')}</div>`:
          `<div class="cl-skill">${prose(evolved?c.evoSkill||s.skill:s.skill)}</div>${effects(c)}`}
        ${c.qa.length?`<details><summary>卡牌 Q&A</summary>${c.qa.map(q=>`<p>${esc(q.question)}</p>${esc(q.answer)}`).join('')}</details>`:''}
      </div>
      ${packBanner(c)}
      ${firstRelated>=0?`<button data-do="related" data-related="${firstRelated}" title="关联卡牌" aria-label="关联卡牌">${chain}</button>`:''}
      ${c.styles.length>1?`<button data-do="style" title="选择卡牌风格" aria-label="选择卡牌风格">${flip}</button>`:''}
      ${s.evolved?`<button data-do="evolve">${evolved?'返回':'进化'}</button>`:''}
      <button data-do="speak" ${clips(s).length?'title="播放日语配音"':'disabled title="暂无配音"'} aria-label="播放日语配音">${speaker}</button>
      <span class="cl-audio" role="status"></span>
      <button data-do="book" aria-label="切换卡牌文本" title="切换卡牌文本" aria-pressed="${book}">${journal}</button>
      ${(parent?parent.ids:results).length>1?arrow('older','上一张')+arrow('newer','下一张',true):''}`;
    $('[data-do='+focus+']').focus({preventScroll:true});
  }
  function picker() {
    stopAudio();
    pending=style;
    $('.cl-detail').inert=true;
    $('.cl-picker').hidden=false;
    $('.cl-picker').innerHTML=`<h2>选择卡牌风格</h2><div>${current().styles.map((s,i)=>
      `<button data-style="${i}" aria-pressed="${i===style}" aria-label="${i?'异画 '+i:'原画'}"><img referrerpolicy="no-referrer" src="${image(evolved?s.evolved:s.image)}" alt="${esc(s.name)}"></button>`).join('')}</div>
      <div class="cl-actions"><button data-do="cancel">取消</button><button data-do="apply">变更</button></div>`;
    $('[data-style="'+pending+'"]').focus();
  }
  root.addEventListener('error',event=>{
    const el=event.target;
    if (el.matches('img') && el.closest('.cl-jobs')) el.replaceWith(el.alt);
  }, true);
  function dismiss() {
    if (tipTrigger) { hideTip(); return; }
    if (db && !$('.cl-picker').hidden) {
      $('.cl-picker').hidden=true;
      $('.cl-detail').inert=false;
      $('[data-do=style]').focus();
    } else if (parents.length) {
      restore();
    } else if (db && !$('.cl-overlay').hidden) {
      stopAudio();
      $('.cl-overlay').hidden=true;
      $('.cl-main').inert=false;
      if(deckContext){
        root.hidden=true;
        root.classList.remove('deck-inspect');
        ({results,page,index}=deckContext);
        deckContext.button.focus({preventScroll:true});
        deckContext=null;
        return;
      }
      if (!$('[data-index="'+index+'"]')) grid();
      $('[data-index="'+index+'"]').focus();
    } else if (db && !$('#clFilters').hidden) {
      expand(false);
      $('.cl-toggle').focus();
    } else {
      root.hidden=true;
      trigger.focus();
    }
  }
  root.addEventListener('click',event=>{
    event.stopPropagation();
    if (event.target.classList.contains('cl-tip')) { hideTip(); return; }
    const b=event.target.closest('button');
    if (!b) return;
    if (b.dataset.keyword) { showTip(b); return; }
    if (b.dataset.related!==undefined) { related(+b.dataset.related,b); return; }
    const {do:action,reset:group,index:cardIndex,style:variant}=b.dataset;
    if (group) root.querySelectorAll('input[name="'+group+'"]').forEach(el=>el.checked=false);
    if (cardIndex!==undefined) move(+cardIndex);
    if (variant!==undefined) {
      pending=+variant;
      root.querySelectorAll('[data-style]').forEach(el=>el.setAttribute('aria-pressed',el===b));
    }
    switch(action) {
      case 'reset': $('form').reset(); search(); break;
      case 'retry': open(); break;
      case 'back': if (db) expand(false); dismiss(); break;
      case 'close': case 'cancel': dismiss(); break;
      case 'filters': expand($('#clFilters').hidden); break;
      case 'prev': case 'next': {
        const pages=Math.ceil(results.length/size);
        page=(page+(action==='next'?1:-1)+pages)%pages;
        grid(); break;
      }
      case 'tipClose': hideTip(); break;
      case 'older': case 'newer': {
        const step=action==='newer'?1:-1;
        if (parents.length) showRelated(parents.at(-1).pos+step);
        else move(index+step);
        break;
      }
      case 'style': picker(); break;
      case 'apply':
        style=pending;
        chosen.set(current().id,style);
        const tile=$('[data-index="'+index+'"]');
        if (!deckContext && tile && current()===results[index]) {
          const art=current().styles[style];
          tile.title=tile.ariaLabel=tile.firstElementChild.alt=art.name;
          tile.firstElementChild.src=image(art.image);
        }
        dismiss(); detail('style'); break;
      case 'speak': play(); break;
      case 'book': book=!book; detail('book'); break;
      case 'evolve': evolved=!evolved; detail('evolve'); break;
    }
  });
  root.addEventListener('keydown',e=>{
    if (e.key==='Escape') { e.preventDefault(); e.stopPropagation(); dismiss(); return; }
    if (e.key==='Tab') {
      const els=[...root.querySelectorAll('button,input,select,a,summary')].filter(el=>el.offsetWidth && !el.disabled && !el.closest('[inert]'));
      if (e.target===els[e.shiftKey?0:els.length-1]) {
        e.preventDefault();
        els[e.shiftKey?els.length-1:0].focus();
      }
    }
    if (!db || tipTrigger || !$('.cl-picker').hidden || !$('#clFilters').hidden || e.target.matches('input,select')) return;
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
      const left=e.key==='ArrowLeft';
      const act=$('.cl-overlay').hidden?(left?'prev':'next'):(left?'older':'newer');
      const btn=$('[data-do='+act+']');
      if (btn && !btn.hidden) btn.click();
    }
  });
  trigger.addEventListener('click',open);
  if (new URLSearchParams(location.search).get('page')==='catalogue') open();
})();
