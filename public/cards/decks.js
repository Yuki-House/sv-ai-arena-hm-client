(() => {
'use strict';
const alphabet =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";
function decodeDeck(text) {
  let hash = text.replace(/#[^#\r\n]*#/g, ' ').trim();
  if (/^https?:/i.test(hash)) {
    const url = new URL(hash);
    const nested = url.hostname === "sv.163.com"
      ? decodeURIComponent(url.search).match(/^\?code(?:=)?(https?:\/\/ma68sv2\.game\.163\.com\/[^\s]+)$/i)
      : null;
    hash = url.searchParams.get("hash") || (nested ? new URL(nested[1]).searchParams.get("hash") : "") || "";
  }
  const pieces = hash.split(".");
  if (pieces.length===42 && (!/^[1-4]$/.test(pieces[0]) || !/^[1-7]$/.test(pieces[1])))
    throw Error('无法识别牌组形式或职业');
  const ids =
    pieces.length === 42
      ? pieces
          .slice(2)
          .map((code) =>
            /^[\w-]{4,5}$/.test(code)
              ? [...code].reduce((n, c) => n * 64 + alphabet.indexOf(c), 0)
              : NaN,
          )
      : hash.split(/[\s,，]+/).map(Number);
  if (
    ids.length !== 40 ||
    ids.some(
      (id) => !/^\d{8}$/.test(id) || ids.filter((n) => n === id).length > 3,
    )
  )
    throw Error("需要 40 张卡，每种最多 3 张。请检查二维码、链接或卡牌 ID。");
  return {ids, format:pieces.length===42?Number(pieces[0]):0, job:pieces.length===42?Number(pieces[1]):0};
}

function encode(deck) {
  return [deck.format,deck.job,...deck.ids.map(id=>{
    let code='';
    for(let n=id;n;n=Math.floor(n/64)) code=alphabet[n%64]+code;
    return code;
  })].join('.');
}
async function decodeDeckImage(blob) {
  if(!blob||!blob.size)throw Error("图片为空");
  if(blob.size>30*1024*1024)throw Error("图片过大，请裁切二维码区域后重试");
  const img=await createImageBitmap(blob);
  try{
    const c=document.createElement("canvas"),ctx=c.getContext("2d",{willReadFrequently:true});
    for(const limit of [2600,4096]){
      const s=Math.min(1,limit/Math.max(img.width,img.height));
      c.width=Math.max(1,Math.round(img.width*s));c.height=Math.max(1,Math.round(img.height*s));
      ctx.drawImage(img,0,0,c.width,c.height);
      const result=jsQR(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height);
      if(result)return result.data;
      if(s===1)break;
    }
    throw Error("没有识别到二维码，请使用清晰截图");
  }finally{img.close();}
}

const deps = {
  jsQR:['https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js','b5Ya4Bq3qCyz39m2ISh+4DxjAIljdeFwK/BsXLuj9gugaNwAcj/ia15fxNZL9Nlx'],
  qrcode:['https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js','8FWZA6BGMXhsfO+BLtrJK0We6gg5o1JyO8xQm6peWDEUs17ACA5ziE/NIAkl9z2k'],
  deckArt:['./cards/data/deck-art.js'],cardCatalogueData:['./cards/data/catalogue-data.js']
};
const scripts=new Map();
function load(key){
  if(window[key]) return Promise.resolve();
  if(!scripts.has(key)) scripts.set(key,new Promise((resolve,reject)=>{
    const el=document.createElement('script'),[src,hash]=deps[key];
    el.src=src;
    if(hash){ el.crossOrigin='anonymous'; el.integrity='sha384-'+hash; }
    el.onload=resolve;
    el.onerror=()=>{scripts.delete(key);reject(Error('资源加载失败，请检查网络后重试'));};
    document.head.append(el);
  }));
  return scripts.get(key);
}
window.initDecks=function(groups,jobs,leaderUrl){
  const root=document.querySelector('#decks'),entry=document.querySelector('#openDecks');
  const $=s=>root.querySelector(s);
  const storage='sva.decks.v1', formats=['','指定系列','无限制','基础系列','无禁止'];
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const btn=(a,label,cls='')=>`<button type="button" data-d="${a}" class="dk-btn ${cls}"><span>${label}</span></button>`;
  const builder='<a class="dk-btn light" href="https://shadowverse-wb.com/chs/deck/build/" target="_blank" rel="noopener noreferrer"><span>新卡组</span></a>';
  const arrow='<svg viewBox="0 0 62 93"><use href="#ic-arrow"/></svg>';
  const closeBtn='<button data-d="close" class="dk-x" aria-label="关闭"><svg viewBox="0 0 59 59"><use href="#ic-x"/></svg></button>';
  let decks=[],cards,sleeves,deck,format=1,page=0,view='',revision=0,editing=null,merged=true,part=0,category='';
  const jobName=d=>jobs[d.job-1][1];
  const jobIcon=d=>`<span class="dk-class-icon"><img src="https://shadowverse-wb.com/assets/images/common/common/class/class_${jobs[d.job-1][0]}.svg" alt="${jobName(d)}"></span>`;
  const art=c=>'https://shadowverse-wb.com/uploads/card_image/chs/card/'+c.styles[0].image+'.png';
  const sleeve=id=>'https://sva.hypd.asia/data/sleeve-thumbs/'+id+'.webp'+(sleeves.get(id)?.[3]?'?'+sleeves.get(id)[3]:'');
  let draftLeader, preferences={}, randomPicks=new Map();
  function resolveLeader(d){
    const group=groups[d.job-1];
    const id=d.leader==='inherit'?preferences[d.job]:d.leader;
    if(id==='random'){
      if(!randomPicks.has(d.job))randomPicks.set(d.job,group[Math.floor(Math.random()*group.length)][0]);
      return randomPicks.get(d.job);
    }
    return group.find(row=>row[0]===id)?.[0] || group[0][0];
  }
  const formatIcons=[
    '<path d="M20 2L36 11V29L20 38L4 29V11Z"/><path stroke-linecap="round" stroke-width="3.6" d="M20 9h0M11 14h0M29 14h0M11 26h0M29 26h0M20 31h0"/>',
    '<circle cx="20" cy="20" r="17"/><path d="M20 20C6 4 6 36 20 20S34 36 20 20Z"/>',
    '<path d="M20 2L38 20L20 38L2 20ZM20 7L33 20L20 33L7 20Z"/><circle cx="20" cy="20" r="6"/><path d="M3 20H37"/>'
  ];
  const portrait=d=>`<img class="dk-portrait" style="--crop:${window.deckArt.colors[d.leader]?.[3]||0}%" src="${leaderUrl(d.leader)}" alt="">`;
  const subset=()=>decks.filter(d=>d.format===format);
  const savedCode=d=>['#'+d.name+'#','#'+formats[d.format]+'#','#'+jobName(d)+'#',encode(d)].join('\n');

  function parse(raw){
    const d=decodeDeck(raw),tags=Array.from(raw.matchAll(/#([^#\r\n]*)#/g),m=>m[1].trim());
    const list=d.ids.map(id=>cards.get(id));
    if(list.some(c=>!c||c.token)) throw Error('包含未知卡牌或附属卡牌，无法导入');
    const classes=new Set(list.map(c=>c.job).filter(Boolean));
    if(!d.job) d.job=[...classes][0] || jobs.findIndex(j=>tags.includes(j[1]))+1;
    if(!jobs[d.job-1] || [...classes].some(j=>j!==d.job)) throw Error('牌组职业与卡牌不符');
    if(!d.format) d.format=format;
    if(!formats[d.format] || d.format===4) throw Error('不支持此牌组形式');
    d.name=(tags[0]||jobName(d)).slice(0,32);
    d.leader='inherit';
    d.sleeve=200000001;
    return d;
  }
  function save(next){
    try{
      if((localStorage.getItem(storage)||'[]')!==JSON.stringify(decks))throw Error('stale');
      localStorage.setItem(storage,JSON.stringify(next));
    }
    catch(err){
      if(err.message==='stale')throw Error('其他标签页已修改牌组，请重新进入牌组编辑');
      throw Error('牌组保存失败，请检查存储权限');
    }
    decks=next;
  }
  function update(changes){
    const next={...deck,...changes};
    save(decks.map(d=>d===deck?next:d));
    deck=next;
    format=deck.format;
    page=Math.floor(subset().indexOf(deck)/9);
    list(); edit();
  }
  function insert(raw,replace=false){
    const d=parse(raw);
    if((!replace||d.format!==deck.format)&&decks.filter(x=>x.format===d.format).length>=36)
      throw Error('该系列已满 36 副牌组，请先删除牌组');
    if(replace){
      if(d.job!==deck.job) throw Error('更换职业请导入新牌组');
      update({format:d.format,ids:d.ids}); return;
    }
    save([...decks,d]); deck=d; format=d.format; page=Math.floor((subset().length-1)/9);
    list(); edit();
  }
  function paint(canvas){
    const [dark,accent,light]=window.deckArt.colors[canvas.dataset.leader] || ['#1c2837','#3e596c','#d7cdaa'];
    const ctx=canvas.getContext('2d'),g=ctx.createLinearGradient(0,0,360,108);
    g.addColorStop(0,dark);g.addColorStop(.42,accent);g.addColorStop(.68,light);g.addColorStop(1,dark);
    ctx.fillStyle=g;ctx.fillRect(0,0,360,108);
    const glow=ctx.createRadialGradient(92,18,0,92,18,128);
    glow.addColorStop(0,light+'ad');glow.addColorStop(1,dark+'00');
    ctx.fillStyle=glow;ctx.fillRect(0,0,360,108);
    for(let i=0;i<24;i++){
      const x=i*17-18,y=54+Math.sin(i*3.7)*22;
      const haze=ctx.createRadialGradient(x,y+21,0,x,y+21,58);
      haze.addColorStop(0,dark+'75');haze.addColorStop(1,dark+'00');
      ctx.fillStyle=haze;ctx.fillRect(x-58,y-37,116,116);
      ctx.fillStyle=light+'80';
      ctx.beginPath();ctx.arc(x,y-11,1+i%3*.5,0,Math.PI*2);ctx.fill();
    }
  }
  const deckFace=d=>`<canvas width="360" height="108" data-leader="${d.leader}"></canvas>
        ${portrait(d)}<img class="dk-back" src="${sleeve(Number(d.sleeve)||200000001)}" alt="">
        <span>${esc(d.name)}</span>`;
  HomeUI.matchDecks=async function(){
    await load('deckArt');
    sleeves=new Map(window.deckArt.sleeves.map(s=>[s[0],s]));
    try{preferences=JSON.parse(localStorage.getItem('sva.home.leaders.v2'))||{};}catch{preferences={};}
    randomPicks.clear();
    const saved=JSON.parse(localStorage.getItem(storage)||'[]');
    const choices=saved.filter(d=>d?.format===1&&groups[d.job-1]&&Array.isArray(d.ids)&&d.ids.length===40);
    const fallback={job:6,leader:'inherit',name:'未选择牌组',sleeve:200000001};
    return (choices.length?choices:[fallback]).map(item=>{
      const d={...item,leader:resolveLeader(item)};
      return {
        name:d.name, job:d.job, leader:d.leader, sleeve:item===fallback?null:Number(d.sleeve), key:JSON.stringify(item), empty:item===fallback,
        async review(isCurrent){
          if(item===fallback)return;
          await load('cardCatalogueData');
          if(!isCurrent())return;
          cards??=new Map(window.cardCatalogueData.cards.map(c=>[c.id,c]));
          if(d.ids.some(id=>!cards.has(id)))throw Error('当前牌组含未知卡牌');
          reviewFromMatch(d);
        },
        show(hero,button){
          hero.src=leaderUrl(d.leader);
          hero.style.setProperty('--crop',(window.deckArt.colors[d.leader]?.[3]||0)+'%');
          button.innerHTML=deckFace(d);
          paint(button.querySelector('canvas'));
        }
      };
    });
  };
  function manage(mode){
    editing=mode?{mode,order:subset(),selected:new Set(),from:null}:null;
    list();
  }
  function move(from,to){
    const order=editing.order;
    if(from!==to)order.splice(to,0,order.splice(from,1)[0]);
    editing.from=null;
    list();
  }
  function commitOrder(){
    let n=0;
    save(decks.map(d=>d.format===format?editing.order[n++]:d));
    manage(null);
  }
  function controls(){
    const del=editing.mode==='erase';
    return `<div class="dk-manage">
      <div class="dk-title">编辑列表</div>${closeBtn}
      <div class="dk-modes">
        <button data-d="order" aria-pressed="${!del}">排序模式</button>
        <button data-d="erase" aria-pressed="${del}">删除模式</button>
        <span>${del?'请选择想要删除的牌组，然后点击删除按钮。':'可以滑动牌组调整排序。'}</span>
      </div>
      <div class="dk-foot">${btn('close','取消')}${del?btn('bulk','删除','red'):btn('commit','变更排序','light')}</div>
    </div>`;
  }
  let drag;
  root.addEventListener('pointerdown',e=>{
    const b=e.target.closest('[data-d=slot]');
    if(!b||view!=='list'||editing?.mode!=='order'||e.button!==0||!e.isPrimary)return;
    b.setPointerCapture(e.pointerId);
    drag={b,x:e.clientX,y:e.clientY,id:e.pointerId};
  });
  root.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(x,y)<6)return;
    drag.moved=true;
    drag.b.classList.add('dk-drag');
    drag.b.style.transform='translate('+x+'px,'+y+'px)';
  });
  root.addEventListener('lostpointercapture',()=>{drag=null;});
  root.addEventListener('pointercancel',()=>{if(drag)list();});
  root.addEventListener('pointerup',e=>{
    if(!drag?.moved||drag.id!==e.pointerId)return;
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-d=slot]');
    if(target&&root.contains(target))move(+drag.b.dataset.dkIndex,+target.dataset.dkIndex);
    else list();
  });
  function list(){
    drag=null;
    revision++;view='list';
    const all=editing?.order||subset(),pages=Math.max(4,Math.ceil(all.length/9));
    const deleting=editing?.mode==='erase';
    page=Math.max(0,Math.min(page,pages-1));
    const slots=all.slice(page*9,page*9+9).map((item,i)=>{
      const d={...item,leader:resolveLeader(item)};
      const index=page*9+i;
      const marked=editing&&(deleting?editing.selected.has(item):editing.from===index);
      return `<div class="dk-slot"><button ${editing?'aria-pressed="'+Boolean(marked)+'"':''} data-d="slot" data-dk-index="${index}">
        ${deckFace(d)}</button></div>`;
    });
    if(!editing&&all.length<36&&page===Math.floor(all.length/9))
      slots.push('<div class="dk-slot"><button data-d="new">新牌组</button></div>');
    while(slots.length<9)slots.push('<div class="dk-slot dk-empty" aria-hidden="true"></div>');
    root.innerHTML=`<div class="dk-page ${editing?editing.mode:''}"><button ${editing?'inert':''} class="dk-heading" data-d="back">${arrow}编辑牌组</button>
      ${editing?controls():btn('sort','编辑列表','dk-sort')}
      <div class="dk-tabs" ${editing?'inert':''}>${formats.slice(1).map((name,i)=>`<button data-d="tab" data-dk-index="${i+1}" aria-pressed="${format===i+1}" ${i===3?'disabled':''}><svg viewBox="0 0 40 40" aria-hidden="true">${formatIcons[i]||formatIcons[1]}</svg> ${name}</button>`).join('')}</div>
      <div class="dk-slots">${slots.join('')}</div>
      ${page?'<button class="dk-prev" data-d="prev" aria-label="上一页">'+arrow+'</button>':''}
      ${page+1<pages?'<button class="dk-next" data-d="next" aria-label="下一页">'+arrow+'</button>':''}
      <div class="dk-dots">${Array.from({length:4},(_,j)=>j+Math.max(0,page-3)).map(i=>`<button data-d="page" data-dk-index="${i}" aria-label="第${i+1}页" aria-pressed="${page===i}"></button>`).join('')}</div>
      <output role="status"></output></div><div class="dk-layer" hidden></div>`;
    if(deleting)$('[data-d=bulk]').disabled=!editing.selected.size;
    if(editing)$('.dk-modes [aria-pressed=true]').focus({preventScroll:true});
    else $('.dk-dots [aria-pressed=true]').focus({preventScroll:true});
    root.querySelectorAll('canvas').forEach(paint);
  }
  function modal(mode,title,body,footer='',cls=''){
    view=mode;revision++;
    $('.dk-page').inert=true;
    const layer=$('.dk-layer'); layer.hidden=false;
    layer.innerHTML=`<section class="dk-panel ${cls}" role="dialog" aria-modal="true" aria-label="${title}">
      ${[0,1,2,3].map(i=>`<svg class="dk-corner c${i}" viewBox="0 0 90 90"><use href="#orn-c"/></svg>`).join('')}
      <h2>${title}</h2>${closeBtn}<div class="dk-body">${body}</div>
      <output role="status"></output><div class="dk-foot">${footer}</div></section>`;
    (layer.querySelector('textarea,input:not([type=file])')||$('.dk-x')).focus({preventScroll:true});
  }
  function create(){
    modal('new','创建新牌组',`<p>请选择创建牌组的方法。</p><div class="dk-methods">${builder}${btn('code','牌组代码','light')}${btn('paste','扫描二维码（剪贴板）')}${btn('file','扫描二维码（图片）')}</div>
      <input type="file" accept="image/*" hidden>`,btn('close','关闭'));
  }
  function code(mode){
    const replace=mode==='replace', sharing=mode==='export';
    modal(mode,sharing?'生成牌组代码':'牌组代码',`<p>${sharing?'复制完整牌组代码。':replace?'粘贴新代码替换当前牌组。':'请输入牌组代码。'}</p>
      <textarea aria-label="牌组代码" placeholder="输入代码　✎" spellcheck="false" maxlength="12000" ${sharing?'readonly':''}>${sharing?esc(savedCode(deck)):''}</textarea>`,
      btn('close',sharing?'关闭':'取消')+(sharing?btn('copy','复制代码','light'):btn('submit','决定','light')));
    if(!sharing) $('[data-d=submit]').disabled=true;
    else $('textarea').select();
  }
  function curve(){
    const counts=Array(11).fill(0);
    for(const id of deck.ids)counts[Math.min(10,cards.get(id).cost)]++;
    return `<div class="dk-curve">${counts.map((n,i)=>`<div><strong>${n}</strong><i style="--h:${100*n/Math.max(...counts)}%"></i>
      <img src="https://shadowverse-wb.com/assets/images/common/common/deck/cost/cost_${i===10?'10plus':i}.png" alt="${i===10?'10+':i}"></div>`).join('')}</div>`;
  }
  function edit(){
    const leader=resolveLeader(deck);
    modal('edit','牌组编辑',`<div class="dk-tools">${btn('name',esc(deck.name)+'　✎','dk-name')}${btn('export','生成牌组代码')}${btn('confirm','确认牌组')}</div>
      <div class="dk-hero">${portrait({leader})}</div>
      <div class="dk-stats"><div>${jobIcon(deck)} ${jobName(deck)}</div>${curve()}</div>
      <div class="dk-custom"><div>主战者皮肤 ${btn('leader','变更')}</div>
      ${shield(leader)}
      <div>卡背 ${btn('sleeve','变更')}</div>
      <div class="dk-fan">${[0,1,2].map(()=>`<img src="${sleeve(deck.sleeve)}" alt="">`).join('')}</div></div>`,
      btn('delete','删除','red')+btn('replace','编辑','light'),'tall');
  }
  function shield(id){
    const empty=typeof id!=='number';
    const crop={1005:[-118,-12,360],1203:[-82,-25,375],1314:[-98,-42,400],1401:[-49,5,275],1403:[-66,-42,340]};
    const [x,y,size]=crop[id]||[-84,-30,368];
    const trim={1204:'#a1cef3',1214:'#c36b4d',1224:'#e45873'}[id];
    return `<svg class="dk-shield" viewBox="0 0 200 192" aria-hidden="true">
      <use href="#skShield" fill="${empty?'#111214':jobs[deck.job-1][2]}"/>
      ${empty?'':`<use href="#skShield" fill="url(#skShade)"/>
      <image href="${leaderUrl(id)}" x="${x}" y="${y}" width="${size}" height="${size}" clip-path="url(#skClip)"/>`}
      <use class="dk-rim" href="#skShield" fill="none" stroke="${empty?'#53565c':'url(#skGold)'}" stroke-width="${empty?1.5:3}"/>
      ${empty?'':'<use href="#skFiligree" stroke="url(#skGold)" fill="none" stroke-width="1.6"/>'}
      ${id===1203?'<use href="#skJewel"/>':''}
      ${trim?`<g fill="${trim}" stroke="url(#skGold)" stroke-width="1.1">
        <path d="M5 115Q30 159 83 171L63 171Q27 159 5 115M195 115Q170 159 117 171L137 171Q173 159 195 115M90 7L100 0L110 7L100 15ZM93 185L100 176L107 185L100 192Z"/>
        <path d="M22 38L33 38L38 27L42 38L53 38L42 43L38 54L33 43ZM147 38L158 38L162 27L167 38L178 38L167 43L162 54L158 43Z"/></g>`:''}
      ${id==='random'?'<path transform="translate(66 47) scale(.85)" fill="currentColor" d="M0 5Q18 5 31 20L24 28Q15 16 0 16ZM0 41C32 41 30 5 61 5V0L80 11 61 22V16C39 16 40 52 0 52ZM48 29Q55 41 61 41V35L80 46 61 56V51Q48 51 41 37Z"/>':''}
    </svg>`;
  }
  function leaderChoices(step=0){
    const rows=[['inherit','不设置','显示在个人信息中设置的皮肤。'],['random','随机','随机显示该职业的皮肤。'],...groups[deck.job-1]];
    const pages=Math.ceil(rows.length/4);
    part=(part+step+pages)%pages;
    const options=rows.slice(part*4,part*4+4).map(([id,name,hint])=>
      `<button data-d="skin" data-skin="${id}" aria-label="${esc(name)}" aria-pressed="${draftLeader===id}">
        ${shield(id)}${hint?`<span class="dk-policy">${name}</span>`:''}
        <span class="${hint?'dk-hint':'dk-label'}">${esc(hint||name)}</span></button>`);
    modal('leader','变更主战者皮肤',`<button class="dk-prev" data-d="less" aria-label="上一页">${arrow}</button>
      <div class="dk-leaders">${options.join('')}</div>
      <button class="dk-next" data-d="more" aria-label="下一页">${arrow}</button>
      <div class="dk-pager" aria-live="polite">${part+1}　/　${pages}　页</div>`,
      btn('close','取消')+btn('saveSkin','决定','light'),'tall dk-picker');
    ($('[data-d=skin][aria-pressed=true]')||$('[data-d=skin]')).focus({preventScroll:true});
  }
  function chooseSleeve(){
    const rows=[...sleeves.values()].filter(s=>!category||category===s[1]);
    const pages=Math.ceil(rows.length/12);
    const options=rows.slice(part*12,part*12+12).map(([id,label,name])=>
      `<button data-d="pick" data-dk-index="${id}" aria-pressed="${deck.sleeve===id}" title="${esc(name||label)}"><img src="${sleeve(id)}" alt=""><span>${esc(name||label)}</span></button>`);
    modal('sleeve','卡背',`<select aria-label="分类"><option value="">全部卡背</option>${[...new Set([...sleeves.values()].map(s=>s[1]))].map(c=>`<option ${category===c?'selected':''}>${esc(c)}</option>`).join('')}</select>
      <div class="dk-options">${options.join('')}</div>`,
      (part?btn('less','上一页'):'')+`<span>${part+1} / ${pages}</span>`+(part+1<pages?btn('more','下一页'):''),'tall');
  }
  let exitReview;
  function reviewFromMatch(selected){
    const catalogue=document.getElementById('catalogue');
    const host=document.createElement('dialog');
    host.className='dk-match-review';
    host.setAttribute('aria-label','确认牌组');
    root.before(host);
    host.append(root,catalogue);
    exitReview=()=>{
      revision++;view='';exitReview=null;
      root.hidden=true;
      root.replaceChildren();
      host.close();
      host.replaceWith(root,catalogue);
    };
    host.oncancel=e=>{
      e.preventDefault();
      if(catalogue.hidden)close();
      else catalogue.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    };
    deck=selected;
    merged=true;
    root.innerHTML='<div class="dk-page" hidden></div><div class="dk-layer"></div>';
    root.hidden=false;
    try{host.showModal();confirmDeck();}
    catch(err){exitReview();throw err;}
  }
  function confirmDeck(){
    view='confirm';revision++;
    const ids=deck.ids.slice().sort((a,b)=>cards.get(a).cost-cards.get(b).cost||cards.get(a).job-cards.get(b).job||a-b);
    const counts=new Map();
    for(const id of ids) counts.set(id,(counts.get(id)||0)+1);
    const items=merged?[...counts.keys()]:ids;
    const layer=$('.dk-layer');
    layer.innerHTML=`<section class="dk-review" role="dialog" aria-label="确认牌组" aria-modal="true">
    <div class="dk-summary"><div><strong>${esc(deck.name)}</strong>${btn('share','分享','light')}</div>
    ${curve()}<div class="dk-totals">${['随从','法术','护符'].map((s,i)=>`<div>${s}<b>${ids.filter(id=>cards.get(id).kind===i+1).length}</b></div>`).join('')}
    <div>40 / 40　${jobIcon(deck)} ${formats[deck.format]}</div></div>
    <div>${btn('qr','显示二维码','light')}<label>合并显示同名卡牌 <input type="checkbox" ${merged?'checked':''}></label></div>${closeBtn}</div>
    <div class="dk-cards">${items.map(id=>`<button data-d="inspect" data-dk-index="${id}" aria-label="${esc(cards.get(id).styles[0].name)}">
      <img src="${art(cards.get(id))}" alt="" decoding="async">${merged?`<b>×${counts.get(id)}</b>`:''}</button>`).join('')}</div><output role="status"></output></section>`;
    $('.dk-x').focus({preventScroll:true});
  }
  const url=()=> 'https://shadowverse-wb.com/chs/deck/detail/?hash='+encode(deck);
  function report(msg){const out=$('.dk-layer:not([hidden]) output')||$('.dk-page output');if(out)out.textContent=msg;}
  async function copy(text){
    const token=revision;
    try{await navigator.clipboard.writeText(text);if(token!==revision)return;report('已复制');}
    catch{if(token!==revision)return;if(view==='export'){$('textarea').select();report('请按 Ctrl+C 复制');return;}modal('manual','分享','<textarea readonly aria-label="复制内容">'+esc(text)+'</textarea>',btn('close','返回'));$('textarea').select();}
  }
  async function showQr(){
    const token=revision;
    report('正在生成二维码…');
    await load('qrcode');
    if(token!==revision || root.hidden)return;
    const qr=window.qrcode(0,'M');qr.addData(url());qr.make();
    modal('qr','牌组二维码',`<img class="dk-qr" alt="牌组二维码" src="${qr.createDataURL(6,24)}">`,btn('close','返回'));
  }
  function close(){
    if(view==='confirm'&&exitReview){exitReview();return;}
    if(view==='bulk'){list();return;}
    if(view==='list'&&editing){manage(null);return;}
    if(view==='list'){ root.hidden=true;root.replaceChildren();revision++;entry.focus(); }
    else if(view==='new'||view==='edit'){list();$('[data-d=new], [data-d=slot]')?.focus();}
    else if(view==='code')create();
    else if(view==='qr'||view==='manual')confirmDeck();
    else edit();
  }
  async function read(source){
    const token=++revision;
    report('识别中…');
    try{
      const data=await source;
      let text=data;
      if(typeof data!=='string'){
        await load('jsQR');
        text=await decodeDeckImage(data);
      }
      if(token!==revision||root.hidden)return;
      if(view==='code'||view==='replace'){
        $('textarea').value=text;
        $('[data-d=submit]').disabled=!text.trim();report('');
      }else insert(text);
    }catch(err){if(token===revision)report(HomeUI.common.message(err, "操作失败，请重试。"));}
  }
  async function clipboard(){
    try{
      for(const item of await navigator.clipboard.read()){
        const img=item.types.find(t=>t.startsWith('image/'));
        if(img)return await item.getType(img);
        if(item.types.includes('text/plain'))return await (await item.getType('text/plain')).text();
      }
    }catch{}
    throw Error('无法读取剪贴板，请按 Ctrl+V 粘贴截图或代码');
  }
  async function open(){
    root.hidden=false;editing=null;
    const token=++revision;
    view='list';
    root.innerHTML='<div class="dk-page">'+btn('back','返回','dk-sort')+'<output>正在读取牌组…</output></div>';
    try{
      await Promise.all([load('deckArt'),load('cardCatalogueData')]);
      if(token!==revision||root.hidden)return;
      cards=new Map(window.cardCatalogueData.cards.map(c=>[c.id,c]));
      sleeves=new Map(window.deckArt.sleeves.map(s=>[s[0],s]));
      const stored=JSON.parse(localStorage.getItem(storage)||'[]');
      if(!Array.isArray(stored)||stored.some(d=>!jobs[d.job-1]||!Array.isArray(d.ids)||d.ids.length!==40||d.ids.some(id=>!cards.has(id))))throw Error('无法读取牌组，请检查牌组数据');
      try{preferences=JSON.parse(localStorage.getItem('sva.home.leaders.v2'))||{};}catch{preferences={};}
      randomPicks.clear();
      decks=stored;
      list();$('.dk-heading').focus({preventScroll:true});
    }catch(err){if(token===revision)report(HomeUI.common.message(err, "操作失败，请重试。"));}
  }
  entry.addEventListener('click',open);
  document.querySelectorAll('.nav-tab').forEach(tab=>tab.addEventListener('click',()=>{if(!root.hidden)close();}));
  document.addEventListener('paste',e=>{
    if(root.hidden||!['new','code','replace'].includes(view))return;
    const img=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'));
    if(!img&&view!=='new')return;
    e.preventDefault();read(img||e.clipboardData.getData('text/plain'));
  });
  root.addEventListener('input',e=>{
    if(view==='code'||view==='replace'||view==='name')$('[data-d=submit]').disabled=!e.target.value.trim();
  });
  root.addEventListener('change',e=>{
    const el=e.target;
    if(el.type==='file'&&el.files.length){read(el.files[0]);el.value='';}
    if(el.type==='checkbox'){merged=el.checked;confirmDeck();}
    if(el.tagName==='SELECT'){category=el.value;part=0;chooseSleeve();}
  });
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}
    if(e.key==='Enter'&&(e.target.matches('input[type=text]')||e.ctrlKey))$('[data-d=submit]')?.click();
    if(view==='list'&&e.key==='ArrowRight')$('.dk-next')?.click();
    if(view==='leader'&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();leaderChoices(e.key==='ArrowLeft'?-1:1);return;
    }
    if(view==='list'&&e.key==='ArrowLeft')$('.dk-prev')?.click();
    if(e.key==='Tab'&&view!=='list'){
      const focusable=[...$('.dk-layer').querySelectorAll('button:enabled,a,textarea,input,select')].filter(el=>el.offsetWidth);
      if(e.target===(e.shiftKey?focusable[0]:focusable.at(-1))){e.preventDefault();(e.shiftKey?focusable.at(-1):focusable[0]).focus();}
    }
  });
  root.addEventListener('click',async e=>{
    const b=e.target.closest('[data-d]');
    if(!b){if(e.target===$('.dk-layer'))close();return;}
    const act=b.dataset.d,i=Number(b.dataset.dkIndex);
    try{
      switch(act){
        case 'back':case 'close':close();break;
        case 'sort':manage('order');break;
        case 'order':case 'erase':if(editing.mode!==act)manage(act);break;
        case 'commit':commitOrder();break;
        case 'bulk':
          modal('bulk','删除牌组','确认删除选中的 '+editing.selected.size+' 副牌组？',btn('close','取消')+btn('removeSelected','删除','red'));
          break;
        case 'removeSelected':
          save(decks.filter(d=>!editing.selected.has(d)));
          manage(null);break;
        case 'tab':format=i;page=0;list();break;
        case 'page':page=i;list();break;
        case 'prev':case 'next':page+=act==='next'?1:-1;list();break;
        case 'slot':
          if(!editing){deck=subset()[i];edit();break;}
          if(editing.mode==='erase'){
            const set=editing.selected,item=editing.order[i];
            if(set.has(item))set.delete(item);else set.add(item);
            b.setAttribute('aria-pressed',set.has(item));
            $('[data-d=bulk]').disabled=!set.size;
          }else if(editing.from===null){
            editing.from=i;b.setAttribute('aria-pressed','true');
          }else move(editing.from,i);
          break;
        case 'new':create();break;
        case 'file':$('input[type=file]').click();break;
        case 'paste':read(clipboard());break;
        case 'replace':case 'export':case 'code':code(act);break;
        case 'name':modal('name','牌组名称','<input type="text" maxlength="32" aria-label="牌组名称" value="'+esc(deck.name)+'">',btn('close','取消')+btn('submit','决定','light'));break;
        case 'submit':
          if(view==='name'){
            const name=$('input').value.trim();
            if(!name||name.includes('#'))throw Error('请输入不含 # 的名称');
            update({name});
          }else insert($('textarea').value,view==='replace');
          break;
        case 'copy':await copy(savedCode(deck));break;
        case 'share':await copy(url());break;
        case 'delete':modal('delete','删除牌组','确认删除「'+esc(deck.name)+'」？',btn('close','取消')+btn('remove','删除','red'));break;
        case 'remove':save(decks.filter(x=>x!==deck));list();break;
        case 'leader':
          draftLeader=deck.leader;
          part=Math.floor((groups[deck.job-1].findIndex(row=>row[0]===draftLeader)+2)/4);
          leaderChoices();break;
        case 'skin':
          draftLeader=Number(b.dataset.skin)||b.dataset.skin;
          root.querySelectorAll('[data-d=skin]').forEach(el=>el.setAttribute('aria-pressed',el===b));
          break;
        case 'saveSkin':update({leader:draftLeader});break;
        case 'sleeve':part=0;category='';chooseSleeve();break;
        case 'pick':update({[view]:i});break;
        case 'less':case 'more':{
          const step=act==='less'?-1:1;
          if(view==='leader')leaderChoices(step);
          else{part+=step;chooseSleeve();}
          break;
        }
        case 'confirm':merged=true;confirmDeck();break;
        case 'qr':await showQr();break;
        case 'inspect':window.showDeckCard(i,b);break;
      }
    }catch(err){report(HomeUI.common.message(err, "操作失败，请重试。"));}
  });
  if(new URLSearchParams(location.search).get('page')==='decks')open();
};
})();
