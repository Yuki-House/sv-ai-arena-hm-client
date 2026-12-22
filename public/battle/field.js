"use strict"
const catalogue=new Map(cardCatalogueData.cards.map(c=>[+c.id,c]))
const cards={}, ns="http://www.w3.org/2000/svg"
const modal=$('panel'),body=modal.querySelector('section')
let witch=false,outcome,state,own,foe,actions,context,marked=new Set(),folded=false,busy=false
let targeting=null, pendingTargets=[]
const names=['','精灵','皇家护卫','巫师','龙族','梦魇','主教','超越者']
const kinds={Play:'使用',PlayEnhanced:'爆能强化',PlayAsAmulet:'结晶',PlayAsAccelerate:'激奏',Fuse:'融合',Act:'发动',Attack:'攻击',AttackLeader:'攻击主战者',Evolve:'进化',SuperEvolve:'超进化',end_turn:'结束回合',mulligan:'交换手牌'}
const boardMoves=new Set(['Attack','AttackLeader','Evolve','SuperEvolve','Act'])
function artwork(id,x,y,w,h){
 if(!$('art-'+id)){
  const image=document.createElementNS(ns,'image'),hero=String(id).startsWith('hero')
  const file=hero?id.slice(4)+'.webp':id+'.png'
  image.id='art-'+id
  image.setAttribute('width',1);image.setAttribute('height',1)
  image.setAttribute('preserveAspectRatio',hero?'xMidYMid meet':'none')
  image.setAttribute('href',media[id]||'https://sva.hypd.asia/data/'+(hero?'leader-skin-previews/':'textures/')+file)
  $('art').append(image)
 }
 return pic(id,x,y,w,h)
}
function job(p){
 return p.job||p.initialDeck?.map(o=>catalogue.get(+o.cardId)?.job).find(x=>x>0&&x<=7)||0
}
function face(key,x){
 const id=+(x.card?.cardId??x.cardId),d=catalogue.get(id)
 const kind=x.type||({amulet:'amulet',spell:'spell'})[x.card?.form]||['','follower','spell','amulet'][d?.kind]||'follower'
 const cost=x.cost??Math.max(0,Number(d?.cost||0)+Number(x.costModifier||0)+Number(x.tempCostDelta||0))
 return cards[key]={id,name:d?.styles[0].name||String(id),kind,cost,attack:+(d?.atk||0)+Number(x.atkMod||0),life:+(d?.hp||0)+Number(x.defMod||0),
  tier:['','bronze','silver','gold','legend'][d?.rarity]||'bronze',art:id+'0',evo:id+'1'}
}
const mull=()=>state.phase.startsWith('mulligan')
const turn=()=>state.isYourTurn&&state.status==='playing'&&!busy
function hero(p,self){
 const j=job(p),skin=context.leaders?.[j]||1000+(j||1)
 if(outcome&&p.life<=0)return ''
 const x=640,y=self?631:3,r=self?140:119
 const frame=circle(0,0,r,'#182035',G,5)+circle(0,0,r-6,'url(#face)','#72512f',2)+rep(2,i=>at((i?1:-1)*r,0,gem(0,0,10,22,G)+gem(0,0,6,13,'url(#sep)')))
 const port=clip('M-'+r+' 0a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 -'+2*r+' 0',artwork('hero'+skin,-r*1.8,self?-r*1.54:-r*.74,r*3.6,r*3.6))
 const ep=(purple,i)=>{
  const left=Math.max(0,((self?witch:!witch)?4:5)+(purple?2:0)-Number(p.turnCount))
  return evolution(self?561+i*158:554+i*171,self?516:107,left,purple,left?0:+p[purple?'sep':'ep'],!self)
 }
 const low=mull()||folded
 return at(x,y,frame+port)+ep(false,0)+ep(true,1)+shield(self?(low?774:779):754,self?(low?573:531):62,+p.life,+p.maxLife)
}
function legal(zone,i){
 return actions.filter(a=>a.actionType==='move'&&a.moveKind!=='ExtraPp'&&Number(a.index)===i&&boardMoves.has(a.moveKind)===(zone==='u'))
}
function boardX(self,i,n){
 return 640+(self?1:-1)*(i-(n-1)/2)*151
}
function row(p,self){
 const n=p.board.length
 return p.board.map((x,i)=>{
  const key=(self?'u':'o')+i
  const d=face(key,x),life=x.defense??(+x.maxDefense-Number(x.damage)),attack=Number(x.attack)+Number(x.tempAtk||0)
  d.attackNow=attack;d.lifeNow=life
  const selectable=!self&&targeting?.options.has(i)
  const active=!targeting&&self&&legal('u',i).length&&turn(),ward=(Number(x.keywords)&1)||/守護/.test(x.keywords)
  const a=x.isSuperEvolved?'super_evol':x.isEvolved?'evol':null
  const cx=boardX(self,i,n),cy=(self?396:230)-(selectable?14:0)
  const edge=selectable?targetGlow():active?shadow(box(-59,-63,118,129,'none',32,'#45fff9',8),'glow'):''
  const sprite=unit(key,0,0,{evolution:a,attack,life,ward,
   lastWords:!x.lastWordLost&&!x.abilitiesLost&&/谢幕曲/.test(catalogue.get(d.id)?.styles[0].skill),
   countdown:x.countdown,activate:legal('u',i).some(m=>m.moveKind==='Act')&&self,
   buff:attack>d.attack,buffLife:life>d.life,hurt:life<x.maxDefense})
  const content=at(cx,cy,box(-73,-79,146,158,'transparent')+group(edge+sprite,'pointer-events="none"'))
  if(targeting&&!selectable)return content
  return button(selectable?'pick'+i:key,(selectable?'选择目标 · ':'')+d.name,content)
 }).join('')
}
function handCards(){
 const n=own.hand.length,k=folded?.644:Math.min(.96,6/n),step=folded?81.25:Math.min(146,765/Math.max(n-1,1))
 const x=folded?1109-(n-1)*step:595-(n-1)*step/2
 return own.hand.map((v,i)=>{
  const name=face('h'+i,v).name,bend=folded?(i/Math.max(n-1,1))**3:0
  const glow=turn()&&legal('h',i).length?shadow(box(-78,-103,155,210,'none',10,'#05f5ac',10)+circle(-73,-89,21,'none','#05f5ac',10),'glow'):''
  return button('h'+i,name,at(x+i*step+73*k+1.85*bend,(folded?630.5:567)+89*k+bend,
   glow+card('h'+i,0,0,1,true,i===n-1?61:Math.min(61,step/k-93)),k))
 }).join('')
}
function swaps(){
 const side=(self,y)=>box(1057,y,190,116,self?'#0c2034de':'#32161ddd')+frame(1057,y,190,116,'none',14)+
  uiText(1152,y+25,names[job(self?own:foe)]||'主战者',20,180,'#ffdfa5')+
  (self?label('order',1152,623)+label(witch?'second':'first',1152,650,'#ebfdff'):label('op',1152,112)+uiText(1152,137,witch&&turn()?'已交换手牌':'正在选择卡牌',17,180))
 return panel(44,true)+panel(387,false)+box(129,339,900,42,'url(#fade)')+label('tip',577,360)+
 own.hand.map((x,i)=>{
   const up=marked.has(i),d=face('m'+i,x)
   return button('m'+i,d.name,at(272+i*204,up?206:516,card('m'+i,0,0)+(up?exchange(true):'')))
 }).join('')+side(false,44)+side(true,560)+(turn()?button('accept','决定',orb(1152,360,'ok')):orb(1152,360,'dim'))
}
function bindSleeves(selected){
 const pool=window.deckArt?.sleeves||[]
 if(!pool.length)return
 const random=list=>list[Math.floor(Math.random()*list.length)]
 const mine=pool.find(s=>s[0]===selected)||random(pool)
 const theirs=random(pool.filter(s=>s[0]!==mine[0]))
 for(const [side,row] of [['own',mine],['foe',theirs]]){
  if(!row)continue
  const img=document.createElementNS(ns,'image')
  img.id='art-'+side+'Back'
  img.setAttribute('width','1')
  img.setAttribute('height','1')
  img.setAttribute('preserveAspectRatio','none')
  img.setAttribute('href','https://sva.hypd.asia/data/sleeve-thumbs/'+row[0]+'.webp'+(row[3]?'?'+row[3]:''))
  img.addEventListener('error',()=>img.remove(),{once:true})
  $('art').append(img)
 }
}
function backs(count){
 const width=88,height=118,step=Math.min(70,318/Math.max(1,count-1))
 function back(self,x,y,w,h){
  const id=self?'ownBack':'foeBack'
  const printed=media[id]||$('art-'+id)?pic(id,x,y,w,h):''
  return pic('back',x,y,w,h)+printed
 }
 const hand=rep(count,i=>at(115+i*step,-30,back(false,0,0,width,height)))
 const piles=[false,true].map(self=>at(1245,self?551:200,rot(self?105:80,
  rep(4,i=>box(-54+(3-i)*1.3,-88,108,176,'#ddc483',1,'#ab875f',.4))+back(self,-54,-88,108,176)))).join('')
 return hand+piles
}
function board(){
 const bg=pic('grass',0,0,1280,720)+backs(+foe.handCount)+
  (targeting?box(0,0,1280,720,'#0708158c'):'')+
  hero(foe,false)+hero(own,true)
 if(mull())return bg+swaps()
 const counters=(x,y,p)=>stats(x,y,p.handCount,p.deckCount,p.graveyardCount)
 const p=witch?own:foe
 const crown=(p,x,y)=>rep(5,i=>{
  const c=p.crests?.[i],id=c?.definition?.cardId||c?.cardId
  return at(x+69*(i%3)+(i>2?34:0),y+(i>2?(x<640?-55:55):0),circle(0,0,25,'#12172b72')+(id?clip('M-24 0a24 24 0 1 0 48 0a24 24 0 1 0 -48 0',artwork(id+'0',-25,-28,50,62))+circle(0,0,24,'none',G,2):''))
 })
 const units=row(foe,false)+row(own,true)
 const hand=handCards(),table=units+hand
 if(outcome)return bg+table
 const hud=bg+counters(1064,31,foe)+counters(28,667,own)+smallPP(foe.pp,foe.maxPp)+crown(foe,885,48)+crown(own,53,622)
 const ready=turn()&&!targeting&&!actions.some(a=>a.actionType==='move'&&a.moveKind!=='ExtraPp')
 const rail=ppRail({second:witch,pp:+own.pp,max:+own.maxPp,enemy:+foe.pp,cap:+foe.maxPp,
  player:p,ready,turn:targeting||busy?'dim':turn()?'endturn':'other'})
 if(targeting)return hud+group(rail,'pointer-events="none" inert=""')+units+
  group(hand,'pointer-events="none" inert=""')+targetPanel(cards['u'+targeting.index])+
  button('cancel-target','取消选择',at(58,56,box(-32,-32,64,64,'transparent')+
   path('M17 -15L-13 0L17 15M-14 0H24','none',W,4)))
 return hud+table+rail+
  button('menu','对战菜单',box(17,22,83,66,'transparent')+shadow(rep(3,i=>box(46,43+11*i,38,4,G,2)+circle(40,45+i*11,2,W))))+
  button('log','对战记录',at(58,359,box(-31,-31,62,62,'url(#darkBtn)',9,G,2)+box(-13,-18,26,36,'none',1,G,2)+rep(3,i=>box(-8,-10+8*i,16,2,G))))+
  button('fold','收放手牌',at(282,684,box(-48,-19,96,38,'url(#darkBtn)',5,G,1.4)+uiText(0,0,folded?'展开':'收起',21,89)))
}
function render(){
 serial=0
 const overlay=confirming?confirmEnd(actions.some(a=>a.moveKind?.startsWith('Play'))):''
 $('scene').innerHTML=group(board(),overlay||outcome?'inert="" pointer-events="none"':'')+overlay+(outcome?endScene():'')
 if(targeting)for(const b of document.querySelectorAll('#scene [data-act^="h"],#scene [data-act=extra]'))b.setAttribute('tabindex',-1)
 if(confirming)for(const b of document.querySelectorAll('#scene [data-act]:not([data-act="yes"],[data-act="close"])'))b.setAttribute('tabindex',-1)
 if(outcome)for(const b of document.querySelectorAll('#scene [data-act]:not([data-act="settle"])'))b.setAttribute('tabindex',-1)
}
function update(s){
 const fresh=state?.seq!==s.seq||state?.status!==s.status
 state=s;witch=Number(s.yourSeat)===1;own=witch?s.battle.second:s.battle.first;foe=witch?s.battle.first:s.battle.second
 actions=s.legalActions||[];outcome=s.status==='finished'?{won:s.battle.winner!=null&&Number(s.battle.winner)===Number(s.yourSeat)}:null
 const effects=pendingTargets
 pendingTargets=[];targeting=null
 if(fresh){confirming=false;marked.clear();folded=!s.isYourTurn;modal.close()}
 busy=false;$('notice').hidden=true;render()
 if(fresh)for(const effect of effects){
  const remaining=foe.board.filter(c=>cardId(c)===effect.id).length
  if(remaining<effect.before)$('scene').insertAdjacentHTML('beforeend',destruction(effect.x,230))
 }
}
$('defs').innerHTML=defs()
bindSleeves(Number(new URLSearchParams(location.search).get('sleeve')))
window.openField=options=>{context=options;update(options.state)}

let confirming=false
function notify(t){
 $('notice').textContent=t;$('notice').hidden=!t
}
function show(title){
 body.replaceChildren()
 modal.querySelector('h2').textContent=title
 if(!modal.open)modal.showModal()
 $('close').hidden=false
}
function add(tag,text,css=''){
 const el=document.createElement(tag);el.className=css;el.textContent=text;body.append(el);return el
}
function option(title,run,css=''){
 const b=add('button',title,css);b.onclick=run;return b
}
$('close').onclick=()=>modal.close()
function historyPanel(){
 show('对战记录')
 for(const x of [...(state.actionHistory||[])].reverse()){
  const mine=Number(x.seat)===Number(state.yourSeat)
  const key=x.card?.cardId, target=x.targetCard?.cardId
  const name=id=>catalogue.get(+id)?.styles[0].name||id
  const move=kinds[x.moveKind||x.actionType]||x.description
  add('div',(mine?'我方':'对手')+' · '+(+x.seq+1)+'　'+move+(key?'　'+name(key):'')+(target?' → '+name(target):''),'row'+(mine?'':' other'))
 }
 if(!body.childElementCount)add('p','暂无行动')
}
function cardId(c){return Number(c.card?.cardId??c.cardId)}
function beginTarget(index,options){
 modal.close()
 targeting={index,options,prevFold:folded}
 folded=true
 render()
}
function cancelTarget(){
 pendingTargets=[]
 folded=targeting.prevFold
 targeting=null
 render()
}
function trackRemoval(i){
 const id=cardId(foe.board[i])
 const before=foe.board.filter(c=>cardId(c)===id).length-pendingTargets.filter(t=>t.id===id).length
 pendingTargets.push({id,before,x:boardX(false,i,foe.board.length)})
}
function chooseTarget(i){
 const pick=targeting.options.get(i)
 if(!pick)return
 trackRemoval(i)
 if(pick.next){
  targeting.options=pick.next
  render()
  return
 }
 folded=targeting.prevFold
 targeting=null
 return submit(pick.action,pick.choices)
}
function cardInfo(key){
 const d=cards[key],item=catalogue.get(d.id)
 show(d.name)
 add('p',d.cost+' 费　'+(d.kind==='follower'?(d.attackNow??d.attack)+' / '+(d.lifeNow??d.life):d.kind==='amulet'?'护符':'法术'),'muted')
 add('p',(item?.styles[0].skill||'').replace(/<[^>]+>/g,''),'desc')
 const zone=key[0],i=+key.slice(1)
 if(!turn()||zone==='o')return
 const moves=legal(zone,i)
 const supers=moves.filter(a=>a.moveKind==='SuperEvolve')
 const options=superTargets(item?.styles[0].skill||'',foe.board,supers)
 if(!moves.length)add('p','此牌当前没有可用操作。','muted')
 for(const a of moves){
  if(a.moveKind==='SuperEvolve'&&options){
   if(a===supers[0])option('超进化',()=>beginTarget(i,options),'primary')
   continue
  }
  let label=kinds[a.moveKind]||a.moveKind
  if(a.moveKind==='Attack')label+='　'+(cards['o'+a.target]?.name||'对方随从')+'（从左数第 '+(foe.board.length-a.target)+' 张）'
  if(a.moveKind==='Fuse'&&a.target!=null)label+='　'+(cards['h'+a.target]?.name||'手牌')
  if(a.target!=null&&!['Attack','Fuse'].includes(a.moveKind))label+='　'+(a.targetCardName||'目标 '+a.target)
  option(label,()=>a.choices?.length?selectMove(a):submit(a,[]),'primary')
 }
}
function selectMove(a,reason){
 show(kinds[a.moveKind]||'选择效果')
 add('p',reason||'选择效果目标。多段效果按结算顺序填写。')
 add('p',a.label||a.cardName||'','muted')
 const c=add('input','')
 c.placeholder='选择序号，以逗号分隔';c.setAttribute('aria-label','效果选择序号')
 for(const n of a.choices||[])option('选项 '+(+n+1)+'　·　序号 '+n,()=>{c.value=String(n)})
 option('决定',()=>{
  const v=c.value.trim()
  if(!/^\d+(?:[，,\s]+\d+)*$/.test(v)){c.focus();return}
  submit(a,v.split(/[，,\s]+/).map(Number))
 },'primary')
}
async function submit(a,choices){
 if(!turn()||busy||!a)return
 if(a.moveKind==='Attack'&&a.target!=null&&foe.board[a.target])trackRemoval(Number(a.target))
 busy=true;modal.close();render();notify('正在提交…')
 try{await context.play(a,choices)}
 catch(e){
  pendingTargets=[];busy=false;notify('');render()
  if(e.code==='invalid_choices')return selectMove(a,'此效果还需指定选项，请核对顺序。')
  networkError(e)
 }
}
function networkError(e){
 busy=true;notify('');render();show('对局同步')
 add('p',/^[\u4e00-\u9fff]/.test(e?.message)?e.message:'连接中断')
 add('p','请同步对局后再操作。','muted')
 option('同步对局',()=>{modal.close();context.refresh()},'primary')
 option('返回准备页',context.leave)
}
function settle(){
 show('对战结果')
 const b=state.battle
 add('h2',b.isBothLose?'双方败北':b.isDraw?'平局':outcome.won?'胜利':'失败')
 add('p',(witch?'后手':'先手')+'　·　第 '+Math.max(own.turnCount,foe.turnCount)+' 回合')
 add('p','我方体力　'+own.life+'　　　对手体力　'+foe.life)
 option('对战记录',historyPanel)
 option('返回准备页',context.leave,'primary')
}
function act(a){
 if(!a)return
 if(outcome)return settle()
 if(targeting){
  if(a==='cancel-target'||a==='menu')return cancelTarget()
  if(a.startsWith('pick'))return chooseTarget(Number(a.slice(4)))
  return
 }
 if(confirming){
  confirming=false
  if(a==='yes')return submit(actions.find(a=>a.actionType==='end_turn'))
  render();return
 }
 if(busy&&state.isYourTurn&&a!=='menu')return
 if(a==='menu'){
  show('对战菜单')
  option('对战记录',historyPanel)
  option('同步对局',()=>{modal.close();context.refresh()})
  option('返回准备页',context.leave)
  add('p','返回不会投降。轮到我方后持续 5 分钟无操作将被判负。','muted')
  return
 }
 if(a==='log')return historyPanel()
 if(a==='fold'){folded=!folded;render();return}
 if(a==='extra'){
  const p=witch?own:foe
  show('能量点 +1')
  add('p',(witch?'我方':'对手')+'为后手。额外能量点自动结算。')
  add('p','前段　'+(p.extraPpEarlyUsed?'已使用':'未使用')+'　　　后段　'+(p.extraPpLateUsed?'已使用':'未使用'))
  return
 }
 if(/^m\d+$/.test(a)&&turn()){
  const n=+a.slice(1)
  if(marked.has(n))marked.delete(n);else marked.add(n)
  render();return
 }
 if(a==='accept'){
  const selection=[...marked].sort((x,y)=>x-y)
  const exchange=actions.find(x=>x.actionType==='mulligan'&&String(x.choices||[])===String(selection))
  if(!exchange)return notify('此换牌组合不可用，请重新选择。')
  return submit(exchange)
 }
 if(a==='end'&&turn()){
  if(!actions.some(a=>a.actionType==='end_turn'))return
  confirming=true;render();document.querySelector('[data-act=close]')?.focus();return

 }
 if(/^[uoh]\d+$/.test(a))return cardInfo(a)
}
const hit=t=>t?.closest?.('[data-act]')?.dataset.act
let down
$('game').onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 down={id:hit(e.target),y:e.clientY,x:e.clientX,seq:state.seq}
 $('game').setPointerCapture(e.pointerId)
}
$('game').onpointercancel=()=>down=null
$('game').onpointerup=e=>{
 if(!down||!e.isPrimary)return
 const {id,y,x,seq}=down;down=null
 if(seq!==state.seq||!id)return
 const target=hit(document.elementFromPoint(e.clientX,e.clientY))
 if(/^m\d+$/.test(id)&&Math.abs(e.clientY-y)>16){
  if(marked.has(+id.slice(1))===(e.clientY>y))act(id)
 }else if(id===target&&Math.hypot(x-e.clientX,y-e.clientY)<20)act(id)
}
document.onkeydown=e=>{
 if(modal.open||e.target.tagName==='SELECT')return
 if(e.key==='Escape')act('menu')
 if((e.key==='Enter'||e.key===' ')&&hit(e.target)){e.preventDefault();act(hit(e.target))}
}
window.applyState=update
window.fieldError=networkError
