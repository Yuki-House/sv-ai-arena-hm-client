const icons={"stats": [23, 24, "M 22.5 9 C 21.7 10.4, 18 30, 18 33.2 C 18 34.6, 18.6 36.1, 19.3 36.3 C 19.9 36.6, 20.1 36.9, 19.5 36.9 C 15.9 37.1, 15.6 35.5, 17 22.6 C 18.3 9.5, 18.1 7.8, 15.2 9.6 C 13.1 11, 12.5 20.1, 13.8 30.8 C 14.4 35.9, 14.3 37.9, 13.6 37.7 C 12.3 37.3, 10.2 24.8, 10.1 17.8 C 10 13.7, 9.7 13, 8 13 C 4 13, 4.3 17.1, 9.1 33.3 C 11.3 40.8, 11.6 41, 20.5 38.6 C 23.3 37.8, 27.9 37.5, 31.1 37.8 C 37.8 38.3, 37.1 39.4, 39.5 23.6 C 41.5 10.8, 41.6 10.8, 31.9 9.2 C 23.9 7.8, 23.3 7.7, 22.5 9"], "deck": [24, 20, "M 14.7 11.2 C 9.9 13.5, 6 15.6, 6 16 C 6 16.8, 17.1 20, 19.8 20 C 20.9 20, 24.8 18.6, 28.5 16.9 C 32.2 15.3, 35.4 14.1, 35.7 14.3 C 36.1 14.8, 34 16, 24.7 20.6 L 19.9 23 12.5 21.1 C 8.4 20.1, 5 19.6, 5 20.1 C 5 20.6, 5.6 21, 6.3 21 C 7.1 21, 7.1 21.3, 6.5 21.8 C 4.7 23, 4.9 27, 6.8 27.1 C 8.2 27.1, 8.1 27.3, 6.5 27.9 C 4.9 28.6, 6 29.2, 11.6 30.9 C 20.6 33.6, 20.6 33.6, 28.1 29.9 C 42.4 23.1, 41.1 24.3, 40.8 17.1 L 40.5 10.6 34.5 8.8 C 26.1 6.3, 24.5 6.5, 14.7 11.2"], "grave": [22, 27, "M 16.6 9.8 C 12.5 12, 12 12.7, 12.5 14.8 C 12.9 16.4, 12.5 17.9, 11.4 19.1 C 10 20.7, 9.9 21.8, 10.8 28.2 C 11.7 33.9, 11.6 35.8, 10.6 37 C 9.9 37.8, 9 39.3, 8.7 40.3 C 8.3 41.2, 7.6 42, 7 42 C 6.5 42, 6 42.7, 6 43.5 C 6 44.8, 8.4 45, 21.5 45 C 34.6 45, 37 44.8, 37 43.5 C 37 42.7, 36.5 42, 36 42 C 35.4 42, 34.7 41.2, 34.3 40.3 C 34 39.3, 33.1 37.8, 32.4 37 C 31.4 35.8, 31.4 34.1, 32.5 28 C 33.7 20.9, 33.7 20.4, 31.8 19 C 30.6 18, 30.1 16.8, 30.6 15.7 C 31.4 13.5, 29.6 11.4, 25 9 C 21.4 7.2, 21.4 7.2, 16.6 9.8 M 17.2 17.2 C 15.2 19.2, 15.8 21, 18.6 21 C 20.6 21, 21.1 20.6, 20.8 18.8 C 20.4 16.2, 18.9 15.5, 17.2 17.2 M 23.1 17.4 C 21.5 19.3, 22.5 21, 25 21 C 27.7 21, 28.2 19.5, 26.1 17.6 C 24.5 16.2, 24.1 16.1, 23.1 17.4 M 16.4 23.1 C 15.3 24.9, 18 26.7, 21.5 26.6 C 25.1 26.4, 27.6 24.8, 26.7 23.2 C 25.9 22, 17.2 21.9, 16.4 23.1"]}

const $=id=>document.getElementById(id)
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const G='url(#gold)',B='#15172a',W='#fff8ea',C='#e6c281',D='#202337'
const group=(s,a='')=>'<g '+a+'>'+s+'</g>'
const at=(x,y,s,k=1,a='')=>group(s,'transform="translate('+x+' '+y+') scale('+k+')" '+a)
const rot=(d,s)=>group(s,'transform="rotate('+d+')"')
const fade=(a,s)=>group(s,'opacity="'+a+'"')
const use=(id,x=0,y=0,k=1)=>'<use href="#'+id+'" transform="translate('+x+' '+y+') scale('+k+')"/>'
const pic=(id,x,y,w,h)=>'<use href="#art-'+id+'" transform="translate('+x+' '+y+') scale('+w+' '+h+')"/>'
const path=(d,fill='none',line='none',w=1,a='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+line+'" stroke-width="'+w+'" '+a+'/>'
const box=(x,y,w,h,c,r=0,l='none',sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+l+'" stroke-width="'+sw+'"/>'
const circle=(x,y,r,c,l='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+l+'" stroke-width="'+w+'"/>'
const oval=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>'
const gem=(x,y,w,h,c,l='none',sw=1)=>at(x,y,path('M0 -'+h+'L'+w+' 0 0 '+h+' -'+w+' 0Z',c,l,sw))
const shadow=(s,f='shadow')=>group(s,'filter="url(#'+f+')"')
const uiCopy={
 swap:['交换',20,135,'heading'],keep:['保留',20,135,'heading'],
 tip:['请将想要交换的卡牌拖动至上方框内。',22,520],
 op:['对手',18,162],order:['您的行动顺序',17,162],
 first:['先手',23,162,'heading'],second:['后手',23,162,'heading'],
 confirm:['结束回合',26,175,'heading'],
 question:['还有可以使用的卡牌，\n确定结束回合吗？',22,415,'multiline'],
 cancel:['取消',23,178],end:['结束',23,178],

}
const escText=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const uiText=(x,y,v,z,w,c=W,cls='',stroke='none',sw=1)=>{
 const h=Math.ceil(z*(cls==='multiline'?3.2:1.76))
 return '<foreignObject class="hud-html" x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" pointer-events="none">'+
 '<div xmlns="http://www.w3.org/1999/xhtml" class="hud-copy '+cls+'" style="font-size:'+z+'px;color:'+(c===G?'#f3d598':c)+(stroke==='none'?'':';-webkit-text-stroke:'+sw+'px '+stroke)+'">'+escText(v)+'</div></foreignObject>'
}
const titleText=(x,y,s,z,c=W,spacing=0)=>'<text class="display" x="'+x+'" y="'+y+'" fill="'+c+'" style="font-size:'+z+'px;letter-spacing:'+spacing+'px" dx="'+spacing/2+'">'+escText(s)+'</text>'
const label=(id,x,y,c=W,k=1)=>{
 const ui=uiCopy[id]
 if(ui)return at(x,y,uiText(0,0,ui[0],ui[1],ui[2],c,ui[3]),k)
 if(['stats','deck','grave'].includes(id))return at(x,y,use('icon-'+id),k,'fill="'+c+'" class="label"')
 if(id==='ok')return titleText(x,y,'决定',32,c,3)
 if(id==='other'||id==='endturn')return at(x,y,titleText(0,-17,id==='other'?'对手':'结束',32,c,1.6)+titleText(0,18,'回合',32,c,1.6))
 throw Error('Missing label '+id)
}
function num(x,y,v,z,c=W,l='none',sw=1){
 const s=String(v)
 if(!/^[0-9+×/ ]+$/.test(s))return uiText(x,y,s,z,Math.max(z*2,Math.ceil(s.length*z*1.15+8)),c,z<14?'card-copy':'',l,sw)
 return '<text x="'+x+'" y="'+y+'" class="amount'+(s.startsWith('+')?' add':'')+'" fill="'+c+'" stroke="'+l+'" stroke-width="'+sw+'" style="font-size:'+(z*(s.startsWith('/')?.84:.93))+'px">'+s+'</text>'
}
const button=(id,name,s)=>group(s,'class="btn" role="button" tabindex="0" data-act="'+id+'" aria-label="'+escText(name)+'"')
let serial=0
function clip(d,s){const id='clip'+serial++;return '<clipPath id="'+id+'">'+path(d,'white')+'</clipPath>'+group(s,'clip-path="url(#'+id+')"')}
function grad(id,stops,axis='x2="0" y2="1"'){
 const tag=axis.startsWith('r ')?'radialGradient':'linearGradient'
 return '<'+tag+' id="'+id+'" '+axis.replace(/^r /,'')+'>'+stops.split(' ').map((s,i,a)=>{
 let [c,p,o]=s.split(':');return '<stop offset="'+(p||i/(a.length-1))+'" stop-color="#'+c+'" stop-opacity="'+(o||1)+'"/>'
 }).join('')+'</'+tag+'>'
}
function palette(){
 return grad('gold','fff5cd:0 d3aa64:.26 f8e5ae:.45 f1d09a:.71 ad8245:1')+
 grad('panel','171921:0 1d212a:.5 293d4a:1')+grad('hud','397c55:0 15513c:.25 163337:.66 071d38:1')+
 grad('bottom','0c2940:0 133e3e:.36 1f513a:.76 40905e:1')+
 grad('exhausted','898985:0 645f60:.12 535258:.66 797671:1')+
 grad('amber','ffb03c:0 ce5402:.1 c34f00:.52 e67907:.76 f6c36b:1')+
 grad('light','ffffda:0 c1ff9d:.23 60d35b:.55 26853b:.81 063c18:1','r cx=".36" cy=".27" r=".76"')+
 grad('coin','fffdaa:0 ffb22b:.34 e56700:.74 7b3002:1','r cx=".4" cy=".4" r=".7"')+
 grad('blue','091142:0 051b80:.12 013ceb:.29 0062ff:.49 008afa:.65 07ccff:.83 8bfcff:1')+
 grad('ruby','c44a40:0 982025:.42 70101e:.85 510c1c:1')+
 grad('glass','071020:0:0 020c57:.80:.03 000c5c:.95:.47 030534:1','r cx=".5" cy=".53" r=".515"')+
 grad('aura','ffffff:0 40fcff:.26:.87 0488fc:.6:.48 0488ff:1:0','r cx=".5" cy=".5" r=".5"')+
 grad('blueGlint','56bcff:0:.94 359aff:.52:.66 247fff:1:0','r cx=".5" cy=".5" r=".5"')+
 grad('shine','ffffff:0:1 adf9ff:.32:.61 1aafff:1:0','r cx=".5" cy=".5" r=".5"')+
 grad('title','1a202e:0 1d3951:.5 1b202d:1','')+grad('fade','181d29:0:0 141b27:.065:.9 141b27:.93:.9 181d29:1:0','')+
 grad('face','142432:0 1b2d39:.33 335266:1')+grad('cream','fffef2:0 ffe8c0:.48 ddbc90:1')+
 grad('ep','545257:0 272a36:1','r cx=".5" cy=".61" r=".74"')+grad('sep','fff4fe:0 9678eb:.25 4b368a:.52 d2bdff:.78 59284c:1')+
 grad('life','ca6054:0 a53532:.44 72191a:1')+grad('atk','1e76c9:0 123c92:.53 174c99:1')+
 grad('green','d2fa68:0 67bd23:.45 34861b:.83 194808:1','r cx=".34" cy=".23" r=".8"')+
 grad('select','363aff:0 1b52cb:.52 93b5ff:1')+grad('darkBtn','24465b:0 152d3d:.52 1b4664:1')+
 grad('hotBtn','025b9d:0 0082bf:.48 1fd6ee:1')+grad('redBtn','74333d:0 692633:.45 c44a62:1')+
 grad('foil','d6a181:0 e9b6ff:.15 a580ff:.34 8fdcfc:.5 f0f8ff:.68 f0a1c5:.85 f9df93:1','x2="1" y2=".45"')+
 grad('status','254574:0:0 6edfff:.46:.92 a0fcff:.52 1a74e5:1:0','')+
 Object.entries({shadow:[1.7,1.5,.7],soft:[.9,.65,.85],glow:[5,0,.95],blur:[12,0,.75]}).map(([id,[r,y,o]])=>
 '<filter id="'+id+'" x="-60%" y="-60%" width="220%" height="220%">'+(id==='blur'||id==='glow'?'<feGaussianBlur stdDeviation="'+r+'"/>':'<feDropShadow dx="0" dy="'+y+'" stdDeviation="'+r+'" flood-opacity="'+o+'"/>')+'</filter>').join('')
}
function defs(){
 return palette()+resultDefs()+hudDefs()+Object.entries(icons).map(([id,[w,h,d]])=>'<path id="icon-'+id+'" transform="translate('+-w/2+' '+-h/2+') scale(.5)" fill-rule="evenodd" d="'+d+'"/>').join('')+
 Object.entries(media).filter(([id,s])=>!id.startsWith('ref')&&s.startsWith('data:image')).map(([id,s])=>'<image id="art-'+id+'" width="1" height="1" preserveAspectRatio="none" href="'+s+'"/>').join('')+
 '<g id="filigree">'+ornament()+'</g><g id="runes">'+runes()+'</g>'
}
function ornament(){
 const quarter=path('M-34 -74Q-17 -82 0 -82Q17 -82 34 -74L36 -71Q46 -72 56 -62L62 -60L70 -70L65 -59L64 -54Q70 -46 71 -35L75 -33',B,G,2)+
 path('M-33 -73Q-28 -78 -23 -78 M23 -78Q28 -78 33 -73','none',G,1.6)+
 path('M34 -72Q43 -71 52 -60Q41 -61 34 -72ZM71 -35Q68 -48 60 -51Q61 -40 71 -35ZM52 -62L63 -63L62 -52L54 -54Z',B,G,1.6)+
 path('M56 -58L63 -64L72 -72L64 -61L58 -56Z',G)+path('M55 -60H60V-55H55Z',B)
 return rep(4,i=>rot(i*90,quarter))
}
function runes(){
 return [21,44,46,54,56].map(r=>circle(0,0,r,'none','#afffff',.65)).join('')+
 rep(12,i=>rot(i*30,path('M0 -51L-4 -46L0 -44L4 -46ZM-1 -51L0 -55L1 -51M-11 -45L-8 -48L-5 -47M-5 -42L0 -36L5 -42','none','#afffff',.64)+circle(0,-31,5,'none','#afffff',.6)+path('M0 -38V-14L-6 -10L0 -7L6 -10Z','none','#afffff',.53)))+
 path('M0 -46L40 23H-40ZM0 46L-40 -23H40Z','none','#a0dfff',.9)+circle(0,0,7,'#64e9fc')
}
function orb(x,y,kind){
 const red=kind==='other',normal=kind==='endturn',dark=kind==='dim'
 const ring=kind==='ok'&&witch?226:0
 const face=circle(0,0,65,'url(#'+(red?'ruby':'blue')+')',G,1.45)+
 (red?'':circle(0,0,65,'url(#glass)')+clip('M-62 0A62 62 0 1 0 62 0A62 62 0 1 0 -62 0',oval(0,-58,70,25,'url(#blueGlint)')+fade(.73,oval(0,59,67,19,'url(#shine)'))))+
 fade(red?.32:.15,red?group(use('runes'),'style="filter:brightness(.23)"'):use('runes'))+
 rep(4,i=>rot(i*90,path('M-8 -65Q-1 -65 0 -62Q2 -65 8 -65L0 -66Z',G)))+
 (dark?circle(0,0,65,'#07132aba')+fade(.25,circle(0,0,50,'url(#shine)')):label(kind,0,0,red?'#f1dfd5':'#fff9e8'))
 const bezel=shadow(circle(0,0,82,B,'#c9a169',3.6),'shadow')+use('filigree')+
 (red?'':circle(0,0,72,'#08102a','#061434',7)+
 '<circle r="72" fill="none" stroke="'+(normal?'#2ed2dc':'#24daff')+'" stroke-width="5.7" stroke-dasharray="'+(360-ring)*Math.PI*.4+' 460" transform="rotate('+(-90+ring)+')"/>'+
 (dark?'':rot(ring,oval(0,-71,19,12,'url(#aura)')+path('M-9 -72L-2 -73L0 -81L2 -73L9 -72L2 -71L0 -62L-2 -71Z','#efffff'))))
 return at(x,y,(normal?shadow(circle(0,0,83,'none','#abfffe',6),'glow'):'')+bezel+face)
}
function diamondTrim(y){
 const side=path('M-92 10L-84 2H84L92 10V39L64 68H42Q0 48 -42 68H-64L-92 40Z','url(#hud)','#ead196',1.3)+
 path('M-90 11L-83 4H83L90 11M-91 38L-60 68M91 38L60 68M-50 68Q0 41 50 68M-58 68L-55 71L-52 68M58 68L55 71L52 68','none','#d3b384',1.4)+gem(0,57,7,4,G)+gem(0,57,3.8,2,'#163453')
 return at(0,y,side)
}
function extra(x,y,player){
 const spent=player.extraPpLateUsed
 const wait=player.extraPpEarlyUsed&&!spent?Math.max(0,6-Number(player.turnCount)):0
 const d='M-85 -29H85L92 -22V22L85 29H-85L-92 22V-22Z'
 const rim=spent?'#888279':G
 const base=shadow(path(d,spent?'url(#exhausted)':'url(#amber)','#211a21',4))+
  path(d,'none',rim,2)+at(0,0,path(d,'none',spent?'#474343':'#853000',1),'.968 .90')+
  path('M88 -4L84 0L88 4','none',spent?'#ada8a5':'#ffc16d',1.3)+
  circle(-91,0,14.5,'#0b0e17',rim,1.2)+circle(-91,0,8,spent?'#555':'url(#coin)','#302326')+
  oval(-91,1,7,3,spent?'#998c8155':'#fffbb968')
 const title=titleText(-13,wait?-11:0,'能量点',21,spent?'#c3bdb3':'#ffefdf',1)+
  ppValue(36,wait?-11:0,'+1',26,spent?'#c3bdb3':'#fff4da')
 const message=wait?box(-72,3,157,21,'#311605e8',4)+
  uiText(6.5,13,wait+'回合后可再次使用',16.2,158,'#fff1d7','recharge'):''
 const content=at(x,y,base+title+message)
 return spent?group(content,'aria-disabled="true" class="spent-pp"'):
  button('extra','查看额外能量点',content)
}
function ppValue(x,y,n,z,color='#fffbe8'){
 return '<text class="pp-value" x="'+x+'" y="'+y+'" font-size="'+z+'" stroke="'+color+'" fill="'+color+'">'+n+'</text>'
}
function ppReadout(y,n,max){
 return titleText(-34,y,'能量点',20.5,'#9dd94b',.6)+ppValue(23,y-2,n,34)+ppValue(57,y+1,'/'+max,23)
}
function ppRail({second,pp,max,enemy,cap,turn,player,ready}){
 const upper=fade(.86,diamondTrim(0))+ppReadout(36,enemy,cap)
 const lower=fade(.93,path('M-92 29L-63 0H-44Q0 20 44 0H63L92 29V79L85 86H-85L-92 79Z','url(#bottom)','#dfc28b',1.6))+
 path('M-92 35L-57 0M92 35L57 0M-90 32V77L-83 84H83L90 77V32','none','#c6ab76',1.2)+gem(0,13,7,4,G)+gem(0,13,3.5,2,'#24403c')+
 ppReadout(36,pp,max)+
 rep(10,i=>at(-78+17.28*i,64,circle(0,0,7.9,'#191725','#e9c27b',1.1)+circle(0,0,6.8,i<pp?'url(#light)':i<max?'#666f70':'#191925')+(i<pp?oval(-1,-2,2.6,1.35,'#ffffff66'):'') ))
 const aura=ready?at(1164,318,shadow(circle(0,0,87,'none','#12ff4a',12),'glow')+circle(0,0,88,'none','#afffac',2)):''
 return at(1164,170,upper)+at(1164,397,lower)+extra(1164,second?516:139,player)+aura+
 (turn==='endturn'?button('end','结束回合',orb(1164,318,turn)):orb(1164,318,turn))
}
function frame(x,y,w,h,fill,r=28,line=G){
 const corner=path('M0 0H'+(r+12)+'Q'+(r+7)+' 0 '+(r+5)+' 4Q'+r+' 0 '+(r-4)+' 1Q6 1 1 '+r+'L0 '+(r+4)+'Z',line)+path('M2 2H'+r*.5+'Q6 5 5 10L2 8ZM2 10L4 13L2 '+r*.6+'Z','#171b26')
 return at(x,y,box(0,0,w,h,fill,0,'#201723',3)+box(0,0,w,h,'none',0,line,1.55)+at(0,0,corner)+at(w,0,corner,'-1 1')+at(w,h,corner,'-1 -1')+at(0,h,corner,'1 -1'))
}
function panel(y,upper){
 const bar=upper?45:639, line=upper?80:639
 return fade(.886,box(130,y,898,289,'url(#panel)'))+box(131,bar,896,35,'url(#title)')+
 clip('M131 '+bar+'h896v35H131Z',fade(.85,oval(579,line,131,49,'url(#aura)'))+box(397,line-1,364,2,'url(#status)'))+
 path(upper?'M573 81L579 84L585 81L579 88Z':'M573 638L579 635L585 638L579 631Z','none','#a9d8df',1.2)+
 label(upper?'swap':'keep',579,upper?64:657,'#e3c28c')+frame(130,y,898,289,'none',46)+
 rep(4,i=>at(273+i*203.5,upper?211:520,box(-74,-97,148,194,'#0a0b0d45',12,'#ffffff12')+box(-73,-96,146,192,'#0a0b0d13',11,'#00000031')+(upper?fade(.15,exchange(false)):'')))
}
function exchange(active){
 const a=path('M-44 -20A49 49 0 0 1 48 -10L60 -14L43 8L26 -14L36 -10A38 38 0 0 0 -36 -10Z',active?'url(#select)':'#eeebe4',active?'#cfdbff':'none',1.15)
 return a+rot(180,a)
}
function stats(x,y,h,d,g){
 return at(x,y,box(0,0,190,31,'#12212ac7',0,'#98855f99')+path('M130 0H167L190 31H159Z','#12244155')+
 label('stats',18,16,'#ffe7b6')+num(42,15,h,26,h>=8?'#f5ca39':W)+label('deck',75,15,'#ffe7b6')+num(104,15,d,26)+label('grave',140,15,'#ffe7b6')+num(166,15,g,26))
}
function cardFace(base, state) {
 const {zone,mode,evolution,attack,life,countdown,lastWords,cost}=state
 const field=zone==='field'
 const crystal=field && mode==='crystallize'
 const kind=crystal?'amulet':base.kind
 const follower=kind==='follower'
 const evo=field && follower && evolution
 return {
   kind, art:evo && base.evo || base.art,
   frame:(field?'field_':'')+kind+(evo?'_'+evolution:'')+'_'+base.tier,
   cost:field?null:cost??base.cost,
   attack:follower?attack??base.attack:null, life:follower?life??base.life:null,
   countdown:field && kind==='amulet'?countdown:null,
   lastWords:field && lastWords
 }
}
function points(x,y,n,life=false,enhanced=false){
 return num(x,y,n,n>9?28:35,enhanced?'#c5ff43':'#fffbe2',life?'#551119':'#102657',2.3)
}
function statPair(face){
 return [face.attack,face.life].map((v,i)=>at(-73,-10+i*39,
   clip('M-26 -25H26V25H-26Z',pic('atk_life',-26,i?-75:-31,50,100))+
   points(0,0,v,!!i))).join('')
}
function costIcon(value){
 const key='cost_'+value
 if(media[key])return pic(key,-22,-22,44,44)
 return circle(0,0,21,'url(#green)',G,2)+num(0,0,value,26,W,'#26451a',1.5)
}
function card(id,x,y,k=1,hand=false,visibleRight=63){
 const base=cards[id],face=cardFace(base,{zone:hand?'hand':'deck',cost:hand?base.currentCost:null})
 const center=hand?(visibleRight-49)/2:1,width=hand?visibleRight+49:102
 const title=uiText(center,-89,base.name,Math.min(11.8,(width-3)/base.name.length),width,'#ffe2a1','card-copy')
 const art=artwork(face.art,-73,-79,146,175)
 const frame=clip('M-96 -65L-74 -72V-105L-56 -111V-125H96V125H-96Z',pic(face.frame,-96,-125,192,250))
 const cost=at(-73,-89,costIcon(face.cost),hand?.916:.91)+
   (hand && base.extraCost!=null?at(-73,-51,costIcon(base.extraCost)+circle(0,0,18,'#00180844'),.72):'')
 const stats=face.attack==null?'':hand?statPair(face):points(-71,96,face.attack)+points(71,96,face.life,true)
 return at(x,y,art+frame+title+cost+stats,hand?k:k*.952,'data-card="'+base.id+'" data-kind="'+face.kind+'"')
}
function activationSeal(){
 return at(0,62,circle(0,0,20,'#25252cdd',G,1.5)+rep(4,i=>rot(90*i,
   path('M0 -17L4 -3L0 1L-4 -3Z','#d5ae61','#554730',.8)))+gem(0,0,3,3,W),1,'aria-label="启动"')
}
function wardShield(){
 const d='M0 -65Q22 -49 52 -47C51 8 29 41 0 63C-29 41 -51 8 -52 -47Q-22 -49 0 -65Z'
 return shadow(path(d,'none','#cdff13',5),'glow')+path(d,'#e2ff221a','#ffffbb',2)+at(0,0,path(d,'none','#ddfc49',1.8),.88)
}
function lastWordsSeal(){
 return at(0,62,shadow(circle(0,0,21,'#251e2aee',G,1.6)+circle(0,0,19,'none','#7a482d',.8)+
   path('M-12 -11H12Q15 -11 14 -6L13 -4H10V9Q10 12 13 12H-9Q-13 12 -13 7H-10V-6H-14Q-15 -11 -12 -11Z','#ba754c','#4a2724',.8)+
   path('M-13 -6H-10M11 -6H14M-10 7H9M-7 -3H-4L-3 -5L-1 -1L2 -4L4 -2H7M-5 1H2L1 4H6','none','#3d2324',1.25),'soft'))
}
function unit(id,x,y,state={}){
 const base=cards[id],face=cardFace(base,{...state,zone:'field'})
 const amulet=face.kind==='amulet',wide=!amulet && state.evolution==='super_evol'
 const mask=amulet?'M-56 -68L0 -77L56 -68V68L0 78L-56 68Z':
   wide?'M-81 -55L0 -69L81 -55L69 58L0 68L-69 58Z':'M-56 57V-14A56 53 0 0 1 56 -14V57L0 68Z'
 const [cx,cy,zoom]=base.crop||[.5,.5,1]
 const size=(wide?168:amulet?134:115)*zoom
 const height=size*1.2075
 const art=clip(mask,artwork(face.art,-Math.min(size-(wide?82:56),cx*size),-Math.max(amulet?77:70,cy*height),size,height))
 const frame=pic(face.frame,-106,-104,212,208)
 const dx=wide?59.5:47
 const stats=amulet?'':points(-dx,52,face.attack,false,state.buff)+(state.hurt?num(dx,52,face.life,35,'#93241e','#ffccb3',1.9):points(dx,52,face.life,true,state.buffLife))
 const timer=face.countdown==null?'':num(54,42,face.countdown,61,'#c5fff0','#346253',3)
 return at(x,y,shadow(art+frame,'shadow')+(state.ward?wardShield():'')+stats+timer+(state.activate?activationSeal():face.lastWords?lastWordsSeal():''),
   1,'data-field="'+base.id+'" data-kind="'+face.kind+'"')
}

function smallPP(n,max){
 return at(496,78,shadow(path('M-26 -44L0 -54L26 -44V47L19 54H-19L-26 47Z','url(#hud)',G,2),'soft')+
 path('M-24 -41L0 -50L24 -41V45L18 51H-18L-24 45Z','none','#96805b')+gem(0,-51,7,4,'#61441c',G,2)+path('M-18 5L18 -2','none','#edffff',1.4)+num(0,-17,n,27)+num(0,22,max,27))
}
function hudDefs(){
 return grad('hpFace','ba493f:0 a62b2d:.53 832020:1')+
 grad('hpEdge','ffe8b8:0 c59858:.18 fae7ac:.56 bc924f:.85 f8de9a:1')+
 grad('epIdle','bebbc2:0 736f75:.58 313039:1','r cx=".5" cy=".96" r=".94"')+
 grad('epPip','fffaef:0 bda46e:.53 4b3921:1')+grad('sepPip','fcfcff:0 cdbee5:.5 5a4e78:1')
}
function shield(x,y,n,max=20){
 const contour='M0 -34L24 -24.5L26.5 3Q27 16 0 34Q-27 16 -26.5 3L-24 -24.5Z'
 const hurt=n<max
 const mark=path(contour,'url(#hpEdge)','#906b46',.85)+
  at(0,0,path(contour,'none','#ae8448',.95),.946)+
  at(0,0,path(contour,'url(#hpFace)','#ffdc99',1.05),.846)
 const width=n>99?42:n>9?36:18
 const digits='<text class="amount" style="font-size:37px;letter-spacing:-1px;text-shadow:0 0 2px #ffe9a568" textLength="'+width+'" lengthAdjust="spacingAndGlyphs" x="0" y="-1" fill="'+(hurt?'#a32d30':'#fff1b6')+'" stroke="'+(hurt?'#ffd1bc':'#d2774e')+'" stroke-width="'+(hurt?2.15:.95)+'">'+n+'</text>'
 return at(x,y,shadow(mark,'soft')+digits,1,'data-hp="'+n+'"')
}
function evolution(x,y,n,purple,count,small=false){
 const rim=purple?'url(#sep)':'url(#hpEdge)',r=small?21.8:26
 const active=count===2, face=active?(purple?'url(#sep)':'url(#coin)'):'url(#epIdle)'
 const detail=fade(active?.52:.17,rep(3,i=>gem(0,0,6+5*i,8+5*i,'none',active?'#fffaac':'#313040',1.2)))
 const pips=rep(2,i=>at((i?1:-1)*10.5,14,
   gem(0,0,9.2,11.5,i<count?(purple?'url(#sep)':'url(#coin)'):n?(purple?'url(#sepPip)':'url(#epPip)'):'#282834','#282030',1.65)+
   gem(0,0,8,10,'none',rim,1.2)))
 return at(x,y,circle(0,0,r+1.1,rim,'#4e362a',.6)+circle(0,0,r-1.2,face,'#fff0c7',.85)+
   at(0,0,detail+(n?num(0,-6,n,33,'#fff9e7','#35313a',1.2):'')+pips,small?.87:1))
}
function cta(id,w=240,h=47,fill='darkBtn'){
 const a=w/2,b=h/2,d='M'+(8-a)+' '+-b+'H'+(a-8)+'L'+a+' '+(8-b)+'V'+(b-8)+'L'+(a-8)+' '+b+'H'+(8-a)+'L'+-a+' '+(b-8)+'V'+(8-b)+'Z'
 return shadow(path(d,'#0c1e2d','#101321',4))+path(d,'url(#'+fill+')',G,2)+
 at(0,0,path(d,'none',fill==='hotBtn'?'#a8f4ff':'#65bddc',1.2),((w-9)/w)+' '+((h-8)/h))+
 fade(.37,oval(0,b-8,a-8,9,'url(#shine)'))+rep(2,i=>at(0,0,path('M'+(a-4)+' -6l-5 6l5 6','none','#bacfda95'),i?'-1 1':1))+
 label(id,0,0)
}
const shade=box(0,0,1280,720,'#000008ad')
const closeBtn=(x,y)=>button('close','关闭',at(x,y,box(-23,-23,46,46,'transparent')+path('M-10 -10L10 10M-10 10L10 -10','none',W,4)))
function confirmEnd(canPlay){
 return shade+fade(.94,box(197,120,886,480,'url(#panel)'))+box(198,121,884,58,'url(#title)')+
 fade(.16,oval(630,516,347,8,'url(#shine)'))+frame(197,120,886,480,'none',44)+
 label('confirm',640,150,G)+(canPlay?label('question',640,347):uiText(640,347,'确定结束回合吗？',23,415))+closeBtn(1042,150)+
 button('close','取消',at(512,558,cta('cancel')))+button('yes','结束',at(768,558,cta('end',240,47,'hotBtn')))
}
function resultDefs(){
 return grad('victoryMetal','ffffff:0 fffde1:.21 fff499:.44 ffd050:.64 bf7724:.94 ffd379:1')+
 grad('endMetal','fffde8:0 fff2bc:.41 f8d091:.66 b27843:1')+
 grad('endLight','fffbc0:0:1 ffd570:.18:.86 e68421:.49:.45 b6661d:1:0','r cx=".5" cy=".5" r=".5"')+
 grad('endStar','ffffff:0 ffe899:.15:.95 ffb133:.44:.45 ffa411:1:0','r cx=".5" cy=".5" r=".5"')+
 grad('endVeil','201405:0:.66 211504:.4:.65 0e0c0a:1:.69','r cx=".5" cy=".5" r=".5"')+
 grad('endPanel','0f131c:0:.1 151622:.19:.65 161622:.89:.64 131420:1:0','')+
 grad('endRule','f6d08c:0:0 fed599:.28:.7 fff5c5:.5:1 fed599:.72:.7 f6d08c:1:0','')+
 grad('endMist','0b101e:0:0 0d1122:.34:.72 0b141f:1:.85')+
 grad('portraitFade','ffffff:0 ffffff:.7 ffffff:.88:.8 ffffff:1:0')+
 '<mask id="poseFade"><rect width="700" height="550" fill="url(#portraitFade)"/></mask>'+
 '<filter id="defocus"><feGaussianBlur stdDeviation="5"/></filter>'+
 '<filter id="cast" x="-55%" y="-90%" width="210%" height="280%"><feGaussianBlur stdDeviation="19"/></filter>'
}
function star(x,y,k){
 return at(x,y,oval(0,0,68,10,'url(#endStar)')+circle(0,0,24,'url(#endStar)')+
  path('M-42 0Q-2 -1 0 -15Q1 -1 42 0Q2 1 0 15Q-1 1 -42 0','#ffffee'),k)
}
function motes(count){
 return rep(count,i=>{
  const x=(73+i*543)%1279,y=(39+i*i*471)%719,size=.46+.46*Math.sin(i*9)
  return at(x,y,group(circle(0,0,9,'url(#endStar)')+rot(i*53,oval(0,0,1.4,2.65,W)),
   'class="dust" style="animation-delay:-'+i*.37+'s"'),size+.19)
 })
}
function endTitle(win,summary=false){
 const text=summary?'对战结果':win?'胜利':'对战结束'
 const size=summary?66:win?247:135, width=summary?282:win?493:560
 const letters=(color,stroke,w)=>'<text class="verdict" y="0" x="0" textLength="'+width+'" lengthAdjust="spacingAndGlyphs" style="font-size:'+size+'px" fill="'+color+'" stroke="'+stroke+'" stroke-width="'+w+'">'+text+'</text>'
 const a=win&&!summary
 const glow=shadow(letters('#ffad38','#ffb72d',7),'cast')
 return at(640,summary?68:357,
  fade(a?.98:.12,glow)+at(0,3,letters('#653511','#422615',a?4:2))+
  (a?shadow(letters('#fff6a1','#fff7a2',3),'glow'):'')+
  letters(a?'url(#victoryMetal)':'url(#endMetal)',a?'#fff5ae':'#ffdfab',a?2.4:1.25)+
  (a?star(-167,-61,1.2)+star(193,91,.71)+star(211,-80,.54):''))
}
function endScene(){
 const win=outcome.won
 const flash=win?fade(.28,oval(640,360,580,162,'url(#endLight)'))+
   group(circle(640,360,330,'none','#ffe18d',4)+circle(640,360,326,'none','#fffde2',1),'class="pulse"')+
   fade(.35,rep(4,i=>at(640,361,rot(i*4-6,oval(0,0,510,6,'url(#endLight)'))))):''
 return button('settle','查看对战结果',box(0,0,1280,720,'url(#endVeil)')+flash+motes(win?110:21)+group(endTitle(win),'class="reveal"'))
}
