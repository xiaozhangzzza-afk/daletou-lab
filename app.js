const $=id=>document.getElementById(id), dialog=document.querySelector('dialog')
const pad=n=>String(n).padStart(2,'0'), mini=a=>a.map(n=>'<b>'+pad(n)+'</b>').join('')
const format=a=>a.map(pad).join(' ').replace(/^(.{14}) /,'$1 + ')
let data,stats,zone=0,current=[],saved=[],timer
const locks=[new Set(),new Set()]
try{saved=JSON.parse(localStorage.dlt||'[]')}catch{}
function toast(msg){$('toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2000)}
function analyze(){
 const rows=data.slice(0,+$('period').value)
 stats=[35,12].map((max,z)=>{
 const sets=rows.map(r=>z?r.slice(7):r.slice(2,7))
 return Array.from({length:max},(_,i)=>{
 const n=i+1,hits=sets.map(a=>a.includes(n)),first=hits.indexOf(true)
 const count=hits.filter(Boolean).length,gap=first<0?rows.length:first
 const hot=(count+2)/(rows.length*(z?2:5)/max+2)
 const recent=(hits.slice(0,10).filter(Boolean).length+2)/(10*(z?2:5)/max+2)
 const cold=1+Math.min(20,gap)/10
 return {n,count,gap,w:[.55*hot+.3*recent+.15*cold,hot,cold,1][$('mode').selectedIndex]}
 })
 })
 $('range').textContent=rows.at(-1)[0]+' – '+rows[0][0]+' 期　·　共 '+rows.length+' 期　·　出现次数'
 chart()
 preview()
}
function chart(){
 $('front').classList.toggle('on',!zone);$('back').classList.toggle('on',!!zone)
 const a=stats[zone],max=Math.max(...a.map(x=>x.count))
 $('chart').replaceChildren()
 for(const x of a){
 const el=document.createElement('button')
 el.innerHTML=x.count+'<i style="height:'+Math.max(2,Math.round(92*x.count/max))+'px;background:var(--'+(zone?'orange':'green')+')"></i>'+pad(x.n)
 el.onclick=()=>{document.querySelector('.selected')?.classList.remove('selected');el.classList.add('selected')
 $('detail').textContent=pad(x.n)+' 号　出现 '+x.count+' 次　遗漏 '+(x.count?'':'≥ ')+x.gap+' 期　选号权重 '+x.w.toFixed(2)}
 $('chart').append(el)
 }
 $('chart').children[a.findIndex(x=>x.count===max)].click()
}
function pick(){
 return stats.flatMap((a,z)=>{
 const out=[...locks[z]],pool=a.filter(x=>!locks[z].has(x.n))
 while(out.length<(z?2:5)){
 let v=crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*pool.reduce((s,x)=>s+x.w,0)
 const j=pool.findIndex(x=>(v-=x.w)<0)
 out.push(pool.splice(j,1)[0].n)
 }
 return out.sort((a,b)=>a-b)
 })
}
function show(){
 $('balls').replaceChildren()
 current[0].forEach((n,i)=>{
 const el=document.createElement('button'),set=locks[+(i>=5)]
 el.className='ball';el.textContent=pad(n)
 function mark(){el.classList.toggle('locked',set.has(n));el.setAttribute('aria-pressed',set.has(n));el.setAttribute('aria-label',(i<5?'前区':'后区')+pad(n)+' 锁定')}
 el.onclick=()=>{if(set.has(n))set.delete(n);else set.add(n);mark()
 const k=locks[0].size+locks[1].size
 $('hint').textContent=k?'已锁定 '+k+' 个号码，点击可解锁':'点击球号锁定，再次摇奖时保留'}
 mark();$('balls').append(el)
 })
 $('batch').innerHTML=current.length>1?current.map((a,i)=>ticket('第 '+(i+1)+' 注',a)).join(''):''
}
function ticket(label,a){return '<div class="ticket"><span>'+label+'</span><div>'+mini(a)+'</div></div>'}
function preview(){current=[pick()];show();$('status').textContent='●　'+$('mode').value+'预览'}
$('go').onclick=async()=>{
 const controls=document.querySelectorAll('button,select')
 controls.forEach(e=>e.disabled=true)
 $('go').textContent='摇奖中…'
 const group=Array.from({length:+$('count').value},pick)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 $('balls').classList.add('rolling')
 const id=setInterval(()=>document.querySelectorAll('.ball:not(.locked)').forEach(e=>e.textContent=pad(1+Math.floor(Math.random()*(e.matches(':nth-child(n+6)')?12:35)))),65)
 await new Promise(r=>setTimeout(r,950));clearInterval(id);$('balls').classList.remove('rolling')
 }
 current=group;show()
 const label=new Date().toLocaleString('zh-CN')+' · '+$('mode').value+' · '+$('period').selectedOptions[0].text+' 截至 '+data[0][0]
 saved=group.map(a=>({label,a})).concat(saved).slice(0,200)
 try{localStorage.dlt=JSON.stringify(saved)}catch{toast('记录仅本次有效')}
 $('status').textContent='●　'+$('mode').value+' · 已生成 '+group.length+' 注'
 controls.forEach(e=>e.disabled=false);$('go').textContent='再摇一次'
}
$('period').onchange=$('mode').onchange=analyze
$('front').onclick=()=>{zone=0;chart()};$('back').onclick=()=>{zone=1;chart()}
$('copy').onclick=async()=>{const s=current.map(format).join('\n');try{await navigator.clipboard.writeText(s);toast('已复制 '+current.length+' 注')}catch{prompt('请复制号码',s)}}
function modal(title,html){$('title').textContent=title;$('body').innerHTML=html;dialog.showModal();dialog.scrollTop=0}
$('close').onclick=()=>dialog.close()
$('log').onclick=()=>{
 modal('我的记录',saved.length?'<button id="download">↓ 导出全部记录</button><p>当前浏览器保留最近 200 注</p>':'暂无记录，摇奖后自动保存。')
 if(!saved.length)return
 for(const {label,a} of saved){
 const row=document.createElement('div');row.className='ticket'
 const text=document.createElement('span'),nums=document.createElement('div')
 text.textContent=label;nums.textContent=format(a);nums.style.whiteSpace='nowrap';row.append(text,nums);$('body').append(row)
 }
 $('download').onclick=()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([saved.map(r=>r.label+'  '+format(r.a)).join('\n')]));link.download='乐透记录.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)}
}
$('archive').onclick=()=>{
 modal('历史开奖','<input id="query" placeholder="搜索期号或日期" style="padding:10px;margin-bottom:15px"><div id="results"></div><button id="more">加载更多</button>')
 let list,pos
 $('more').onclick=()=>{$('results').insertAdjacentHTML('beforeend',list.slice(pos,pos+50).map(([id,d,...n])=>ticket(id+' 期 · '+d,n)).join(''));pos+=50;$('more').hidden=pos>=list.length}
 $('query').oninput=()=>{list=data.filter(r=>r.slice(0,2).join(' ').includes($('query').value.trim()));pos=0;$('results').textContent=list.length?'':'未找到对应开奖';$('more').click()}
 $('query').oninput()
}
$('about').onclick=()=>modal('模型说明','前区从 01–35 选 5 个，后区从 01–12 选 2 个。各区按权重逐个随机抽取，区内不重复。锁定的号码直接保留，各注独立生成，可能重复。<p>综合加权取 55% 窗口热度、30% 近 10 期热度和 15% 遗漏权重。比例为经验设定，未经预测效果验证。</p><p>热度为（出现次数 + 2）除以（理论平均出现次数 + 2）。遗漏权重为 1 加上连续未出现期数除以 10，最高为 3。遗漏只统计所选窗口。</p><p>热号优先和遗漏优先分别单用对应权重。均匀随机将所有权重设为 1。权重只影响本站模拟抽取，无法改变实际开奖概率。</p>')
for(const id of ['mode','period','archive','front','back','copy'])$(id).disabled=true
fetch('draws.json').then(r=>r.json()).then(rows=>{
 data=rows.reverse()
 const [id,d,...n]=data[0]
 $('last').textContent='最近收录　第 '+id+' 期　'+d
 $('previous').innerHTML=mini(n)
 $('source').innerHTML='收录 '+data.length+' 期　·　数据来源　<a href="https://github.com/yanboishere/dlt-lottery-analysis">历史档案</a> / <a href="https://datachart.500.com/dlt/history/history.shtml">500 开奖数据</a>　·　非官方网站'
 analyze()
 document.querySelectorAll('button,select').forEach(e=>e.disabled=false)
}).catch(()=>{$('last').textContent='历史数据加载失败，请刷新重试'})
