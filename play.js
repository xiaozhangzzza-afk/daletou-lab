function readStore(key,fallback){
 try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}
}
function saveStore(key,value){
 try{localStorage.setItem(key,JSON.stringify(value))}
 catch{if(dialog.open)$('body').insertAdjacentHTML('afterbegin','<p>无法保存到浏览器，仅本次有效。</p>');else toast('当前浏览器无法保存，仅本次有效')}
}
const favorites=readStore('dlt-stars',[])
const score=readStore('dlt-score',{rounds:0,best:0})
function updateHint(){
 const k=locks[0].size+locks[1].size
 $('hint').textContent=k===7?'已全部锁定，只生成 1 注。点球解锁后可继续随机摇奖。':k?'已锁定 '+k+' 个号码 · 点球解锁，或在自选中清空':'点球锁定号码，或在「自选号码」中挑选'
 $('count').disabled=k===7
 if(k===7)$('count').value='1'
}
function bindStar(button,a,compact=false,refresh){
 const index=favorites.findIndex(row=>format(row)===format(a))
 button.classList.add('star')
 button.setAttribute('aria-pressed',index>=0)
 button.setAttribute('aria-label',(index<0?'收藏 ':'取消收藏 ')+format(a))
 button.textContent=(index<0?'☆':'★')+(compact?'':index<0?' 收藏':' 已收藏')
 button.onclick=()=>{
  const idx=favorites.findIndex(row=>format(row)===format(a))
  if(idx<0)favorites.unshift(a.slice())
  else favorites.splice(idx,1)
  saveStore('dlt-stars',favorites)
  decorateResults()
  if(refresh)refresh()
  else bindStar(button,a,compact)
 }
}
function decorateResults(){
 if(!current.length)return
 bindStar($('star'),current[0])
 document.querySelectorAll('#batch .ticket').forEach((row,i)=>{
  const btn=row.querySelector('button')||document.createElement('button')
  bindStar(btn,current[i],true)
  row.append(btn)
 })
}
const zones=a=>[a.slice(0,5),a.slice(5)]
function compare(a,b){
 return zones(a).map((list,z)=>list.filter(n=>zones(b)[z].includes(n)))
}
function comparison(a,hits){
 return '<div class="comparison">'+a.map((n,i)=>'<span class="'+(hits[+(i>=5)].includes(n)?'match':'')+'">'+pad(n)+'</span>').join('')+'</div>'
}
function scoreboard(){
 if(score.rounds)$('score').textContent='已玩 '+score.rounds+' 局 · 最佳命中 '+score.best+' 球'
}
scoreboard()
let lastIndex=-1
function challenge(){
 const size=isUniform()?0:+$('period').value
 const available=data.length-(size===99999?100:size)
 let index
 do{index=crypto.getRandomValues(new Uint32Array(1))[0]%available}while(index===lastIndex&&available>1)
 lastIndex=index
 // Newest first: the first eligible reference is the draw immediately before the target.
 const past=data.slice(index+1,index+1+size)
 openBoard({draw:data[index],past,mode:$('mode').value})
}
$('challenge').onclick=challenge
$('choose').onclick=()=>openBoard()
function openBoard(round){
 const sets=round?[new Set(),new Set()]:locks.map(set=>new Set(set))
 const intro=round?'已抽取一期历史开奖。自己选满 7 个号，或按「'+round.mode+'」补齐。'+(round.past.length?'只参考该期之前的 '+round.past.length+' 期。':'各号码等权，不参考历史。'):'选中的号码会锁定到每一注，留空的位置由摇奖机补齐。'
 modal(round?'往期猜号挑战':'自选号码','<p class="introText">'+intro+'</p><div id="boards"></div><div class="pickerActions"><button id="reset">清空</button><button id="fill">补齐号码</button><button class="primary" id="confirm"></button></div>')
 const boards=[]
 ;[35,12].forEach((max,z)=>{
  const area=document.createElement('div'),name=z?'后区':'前区'
  area.className='area '+(z?'blue':'gold')
  area.innerHTML='<h3>'+name+' <span></span></h3><div class="numberGrid"></div>'
  for(let n=1;n<=max;n++){
   const button=document.createElement('button')
   button.textContent=pad(n);button.setAttribute('aria-label',name+pad(n))
   button.onclick=()=>{if(sets[z].has(n))sets[z].delete(n);else sets[z].add(n);sync()}
   area.lastChild.append(button)
  }
  boards.push(area);$('boards').append(area)
 })
 function sync(){
  boards.forEach((area,z)=>{
   const limit=z?2:5
   area.querySelector('span').textContent=sets[z].size+' / '+limit
   area.querySelectorAll('button').forEach((button,i)=>{
    const on=sets[z].has(i+1)
    button.setAttribute('aria-pressed',on);button.disabled=!on&&sets[z].size===limit
   })
  })
  const count=sets[0].size+sets[1].size
  $('confirm').disabled=!!round&&count!==7
  $('confirm').textContent=round?'揭晓答案':count?'锁定 '+count+' 个号码':'全部解锁'
  $('fill').disabled=count===7
  $('reset').disabled=count===0
 }
 $('reset').onclick=()=>{sets.forEach(s=>s.clear());sync()}
 $('fill').onclick=()=>{
  let weights
  if(round)weights=round.past.length?calculateWeights(round.past,round.mode):uniformPool
  const a=pick(sets,weights)
  a.forEach((n,i)=>sets[+(i>=5)].add(n));sync()
 }
 $('confirm').onclick=()=>{
  if(round)return reveal(round.draw,sets.flatMap(s=>[...s].sort((a,b)=>a-b)))
  locks.splice(0,2,...sets);preview();dialog.close()
 }
 sync()
}
function reveal([id,date,...answer],guess){
 const hits=compare(guess,answer),total=hits.flat().length
 const details=hits.map((nums,z)=>{
  const summary=(z?'后区 ':'前区 ')+nums.length+(z?'/2':'/5')
  const text=nums.length?'命中 '+nums.map(pad).join('、'):'未命中'
  return '<p>'+summary+'<span>'+text+'</span></p>'
 }).join('')
 score.rounds++;score.best=Math.max(total,score.best)
 scoreboard()
 modal('第 '+id+' 期 · '+date,
 '<div class="revealPanel"><div class="tally">命中 <strong>'+total+'</strong> / 7</div>'+
 '<div class="hitDetails">'+details+'</div></div>'+
 '<p>你的号码</p>'+comparison(guess,hits)+'<p>历史开奖</p>'+comparison(answer,hits)+
 '<p>同一区内猜中的球会亮起。成绩只计入往期挑战。</p>'+
 '<div class="pickerActions"><button id="saveGuess"></button><button class="primary" id="again">再猜一期</button></div>')
 bindStar($('saveGuess'),guess)
 $('again').onclick=challenge
 saveStore('dlt-score',score)
}
$('log').onclick=()=>records(false)
function records(stars){
 const list=stars?favorites.map(a=>({a})):saved
 modal('我的记录','<div class="recordTabs"><button id="recent" aria-pressed="'+!stars+'">摇奖记录</button><button id="stars" aria-pressed="'+stars+'">★ 收藏 '+favorites.length+'</button><button id="download">↓ 导出</button></div><p class="introText">'+
 (stars?'收藏保存在当前浏览器，点实心星取消收藏。':'保存最近 200 注。按生成时档案的下一期核对，仅作历史对照。')+'</p><div id="entries"></div>')
 $('recent').onclick=()=>records(false);$('stars').onclick=()=>records(true)
 $('download').disabled=!list.length
 if(!list.length)$('entries').textContent=stars?'点号码旁的 ☆ 即可收藏。':'暂无记录，摇奖后自动保存。'
 const lines=[]
 for(const {label,a,issue} of list){
  const row=document.createElement('div')
  row.className='ticket entry'
  const box=document.createElement('div'),line=document.createElement('div'),star=document.createElement('button')
  box.textContent=label||''
  let note='',hits=[[],[]]
  if(!stars&&data){
   const id=issue||label.match(/截至 (\d{5})$/)?.[1]
   const idx=data.findIndex(d=>d[0]===id)
   if(idx>0){
    const [next,,...answer]=data[idx-1]
    hits=compare(a,answer)
    note='对照第 '+next+' 期 · 前区中 '+hits[0].length+' 个，后区中 '+hits[1].length+' 个'
   }else if(idx===0)note='待收录下一期'
  }
  box.insertAdjacentHTML('beforeend',comparison(a,hits))
  line.textContent=note;box.append(line)
  lines.push([label,format(a),note].filter(Boolean).join('  '))
  bindStar(star,a,true,()=>{
   const top=dialog.scrollTop
   records(stars)
   dialog.scrollTop=top
  })
  row.append(box,star);$('entries').append(row)
 }
 $('download').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\n')],{type:'text/plain;charset=utf-8'}))
  link.download=stars?'星球乐透收藏.txt':'星球乐透记录.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }
}
start()
