"use strict"

function enemyFollowers(board){
 const eligible=[]
 board.forEach((card,index)=>{
  const bits=Number(card.keywords)||0
  if(card.type!=='follower'||card.tempStealth||(bits&(128|512))||/灵气|潜行|オーラ|潜伏/.test(card.keywords))return
  eligible.push({index,forced:!!(bits&65536)})
 })
 const forced=eligible.some(x=>x.forced)
 return eligible.filter(x=>!forced||x.forced).map(x=>x.index)
}

function superTargets(skill,board,moves){
 const effect=skill.split('<sev>')[1]?.split('</sev>')[0].replace(/<[^>]+>/g,'')
 const count=Number(effect?.match(/选择对手的战场上的([12])个随从/)?.[1])
 if(!count||!moves.length)return null
 const options=new Map()
 const ids=enemyFollowers(board)
 if(!ids.length)return null
 for(const a of moves){
  if(a.target!=null){
   if(count>1)return null
   const i=Number(a.target)
   const card=board[i]
   if(!ids.includes(i)||options.has(i)||a.choices?.length||
      (a.targetCardId!=null&&+a.targetCardId!==+(card.card?.cardId??card.cardId)))return null
   options.set(i,{action:a,choices:[]})
  }else if(moves.length===1){
   if(!a.choices?.length){
    if(ids.length!==1)return null
    options.set(ids[0],{action:a,choices:[]})
   }else{
    if(count===2&&ids.length!==a.choices.length)return null
    for(const raw of a.choices){
     const n=Number(raw),i=ids[n]
     if(i===undefined||options.has(i))return null
     const pick={action:a,choices:[n]}
     if(count===2&&ids.length>1){
      const remaining=ids.filter(j=>j!==i)
      pick.next=new Map(remaining.map((j,k)=>[j,{
       action:a,choices:remaining.length===1?[n]:[n,k]
      }]))
     }
     options.set(i,pick)
    }
   }
  }else return null
 }
 return options.size?options:null
}

function targetGlow(){
 const d='M-65 68V-11A65 62 0 1 1 65 -11V68L48 76L0 71L-48 76Z'
 return shadow(path(d,'#f97300aa','#ff6b00',11),'glow')+path(d,'#ff7d15','#ff921a',7)+path(d,'none','#ffd265',2)
}

function targetPanel(card){
 const skill=catalogue.get(card.id)?.styles[0].skill||''
 const rows=skill.split('<hr>').map(part=>{
  const text=escText(part.replace(/<[^>]+>/g,'')).replace(/【(.*?)】|『(.*?)』/g,'<b>$&</b>')
  return '<div'+(part.includes('<sev>')?' class="sev"':'')+'>'+text+'</div>'
 }).join('')
 return box(25,330,253,366,'#111827ec')+box(25,330,253,39,'url(#title)')+
  frame(25,330,253,366,'none',12)+uiText(151,349,card.name,20,236)+
  '<foreignObject x="30" y="373" width="244" height="318"><div xmlns="http://www.w3.org/1999/xhtml" class="card-info effect-text">'+rows+'</div></foreignObject>'
}

function destruction(x,y){
 const rays=rep(12,i=>rot(30*i,group(path('M-2 -12L0 -38L2 -12Z','#bcffff')+circle(0,-47,2,'#eeffff'),'class="ray"')))
 return at(x,y,group(circle(0,0,55,'url(#aura)')+oval(0,0,52,2,'#ddffff')+
  path('M0 -30L6 -6L32 0L6 6L0 30L-6 6L-32 0L-6 -6Z','white')+rays,'class="shatter" pointer-events="none"'))
}