const playDraw=(()=>{
const sky=document.querySelector('#sky'),orb=document.querySelector('#orb'),c=orb.getContext('2d')
function gradient(g,...colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function circle(ctx,x,y,r,fill,stroke,width=1){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function landscape(){
 const s=sky.getContext('2d'),w=sky.clientWidth,h=sky.clientHeight
 sky.width=w*2;sky.height=h*2;s.scale(2,2)
 let seed=101
 const ran=()=>((seed=seed*16807%2147483647)/2147483647)
 s.fillStyle=gradient(s.createLinearGradient(0,0,0,h),'#090e30','#212468','#7850ad','#e7879b','#191947','#0b1029');s.fillRect(0,0,w,h)
 for(let i=0;i<w*.35;i++){
 const x=ran()*w,y=ran()*h*.65,r=ran()**4*1.6+.3
 circle(s,x,y,r,'#fff9eaad')
 if(r>1.7){s.fillStyle='#fffde999';s.fillRect(x-.5,y-6,1,12);s.fillRect(x-5,y-.5,10,1)}
 }
 for(let j=0;j<3;j++){
 s.save();s.translate(w*[.16,.78,.93][j],h*[.13,.29,.15][j]);s.rotate(-.48)
 s.fillStyle=gradient(s.createLinearGradient(0,0,140,0),'#fff','#ffffff00');s.fillRect(0,0,140,1.5);s.restore()
 }
 function planet(x,y,r){
 s.save();s.translate(x,y);s.rotate(-.36)
 s.shadowColor='#ff95c7';s.shadowBlur=45
 circle(s,0,0,r,gradient(s.createLinearGradient(0,-r,0,r),'#fff0ba','#ffa88c','#b35ba8','#482d86'))
 s.shadowBlur=0;s.strokeStyle='#ffcdab';s.lineWidth=r*.095
 s.beginPath();s.ellipse(0,0,r*1.75,r*.32,0,-.97,Math.PI+.97);s.stroke()
 s.restore()
 }
 planet(w*.155,h*.265,Math.min(w*.046,62))
 circle(s,w*.86,h*.36,Math.min(25,w*.03),gradient(s.createLinearGradient(w*.85,h*.33,w*.87,h*.38),'#c7eaff','#8473dd','#3c3886'))
 for(let j=0;j<4;j++){
 const color=['#514190','#372f73','#212257','#101537'][j]
 s.fillStyle=color;s.beginPath();s.moveTo(0,h)
 for(let x=0;x<=w+6;x+=5){
 const y=h*(.54+j*.075)-Math.abs(x/w-.5)*h*.27+Math.sin(x*.013+j*2)*29+Math.sin(x*.036+j)*9+ran()*6
 s.lineTo(x,y)
 if(j>1&&ran()<.65){
 const t=ran()*75+15
 for(let k=0;k<4;k++){s.lineTo(x-t*(4-k)*.04,y-t*k*.19);s.lineTo(x,y-t*(.5+k*.18));s.lineTo(x+t*(4-k)*.04,y-t*k*.19)}
 s.lineTo(x,y)
 }
 }
 s.lineTo(w,h);s.fill()
 }
 s.fillStyle=gradient(s.createLinearGradient(0,h*.7,0,h),'#0b102900','#0b1029');s.fillRect(0,h*.7,w,h*.3)
}
landscape();window.addEventListener('resize',landscape)
c.scale(2,2)
const gold=['#fff8ba','#ffc13c','#ed741c','#ffca48'],metal=['#808ed7','#384686','#111943','#384277']
function bar(x,y,w,h,r,colors){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=gradient(c.createLinearGradient(0,y,0,y+h),...colors);c.fill()
 c.strokeStyle='#121a48';c.lineWidth=3;c.stroke()
}
const balls=[]
for(let i=0;i<47;i++){
 const a=i*2.4,r=18*Math.sqrt(i)
 balls.push({x:250+Math.cos(a)*r,y:186+Math.sin(a)*r,vx:Math.sin(i)*2,vy:Math.cos(i)*3,n:i%35+1,blue:i>=35})
}
function step(active){
 for(const b of balls){
 b.vx=b.vx*.993+(active?(Math.random()-.5)*2.2:0)
 b.vy=b.vy*.993+(active?(Math.random()-.5)*2.2:.28)
 if(active&&b.y>267)b.vy-=1.2
 b.x+=b.vx;b.y+=b.vy
 }
 for(let i=0;i<balls.length;i++){
 const a=balls[i]
 for(let j=0;j<i;j++){
 const b=balls[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||.001
 if(d>=35)continue
 const x=dx/d,y=dy/d,p=(35-d)/2,v=Math.min(0,(a.vx-b.vx)*x+(a.vy-b.vy)*y)*(active?.98:.65)
 a.x+=x*p;a.y+=y*p;b.x-=x*p;b.y-=y*p;a.vx-=x*v;a.vy-=y*v;b.vx+=x*v;b.vy+=y*v
 }
 const dx=a.x-250,dy=a.y-185,d=Math.hypot(dx,dy)
 if(d>132){
 const x=dx/d,y=dy/d,v=Math.max(0,a.vx*x+a.vy*y)*(active?2:1.5)
 a.x=250+x*132;a.y=185+y*132;a.vx-=v*x;a.vy-=v*y
 }
 }
}
function paint(){
 c.clearRect(0,0,500,400)
 c.shadowColor='#72daff';c.shadowBlur=35
 circle(c,250,185,159,'#202863','#92eaff',4);c.shadowBlur=0
 circle(c,250,185,153,gradient(c.createRadialGradient(250,196,40,250,185,154),'#342872','#35468d','#53b6e8'),'#e2faff',2)
 for(const b of balls){
 const {x,y,blue,n}=b
 circle(c,x,y,18,gradient(c.createRadialGradient(x-6,y-10,1,x,y,19),...(blue?['#edffff','#75faff','#22b8ff','#2343ad']:['#fffddc','#ffe568','#ffb127','#db571b'])),'#18105366')
 c.save();c.translate(x,y);c.rotate((x-250)*.012+Math.sin(n)*.65)
 c.font='900 15px Arial';c.textAlign='center';c.fillStyle=blue?'#103376':'#6e320d';c.fillText(String(n).padStart(2,'0'),0,5);c.restore()
 }
 circle(c,250,185,151,gradient(c.createLinearGradient(0,35,0,300),'#cefaff45','#ffffff00','#394fc01a'))
 for(const [start,end,r,line] of [[3.52,4.28,137,12],[4.36,4.5,137,12],[5.36,6.44,144,4],[2.58,3.31,146,3]]){
 c.beginPath();c.arc(250,185,r,start,end);c.lineCap='round';c.lineWidth=line;c.strokeStyle='#fffB';c.stroke()
 }
 bar(200,14,100,22,11,metal);bar(184,25,132,18,9,gold)
 bar(125,308,250,40,19,gold);bar(98,326,304,60,25,metal);bar(78,378,344,29,13,gold)
 bar(143,337,214,40,15,['#0c1239','#242e65'])
 for(const x of [118,382])for(const y of [344,356,368])circle(c,x,y,4,'#83faff','#4672ae',1)
}
for(let i=0;i<90;i++)step(false)
paint()
const sound=document.getElementById('sound')
let audio,enabled=false
function tone(hz){
 if(!enabled)return
 const o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=hz;g.gain.value=.075;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.25)
 o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.26)
}
sound.onclick=()=>{audio??=new AudioContext();audio.resume();enabled=!enabled;sound.textContent=enabled?'♫ 音效开':'♫ 音效关';tone(660)}
return async function(numbers,locks){
 const list=[...document.querySelectorAll('.ball')],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(reduced)return
 const queue=[]
 for(let i=0;i<7;i++){
 const z=+(i>=5),el=list[i]
 el.classList.remove('locked')
 if(locks[z].has(numbers[i])){el.textContent=String(numbers[i]).padStart(2,'0');el.classList.add('locked')}
 else{el.classList.add('hiddenBall');queue.push(i)}
 }
 for(const b of balls){b.vx=Math.random()*16-8;b.vy=-Math.random()*13}
 const start=performance.now()
 let k=0
 await new Promise(done=>{
 function tick(now){
 const t=now-start
 step(t<650+queue.length*280);paint()
 while(k<queue.length&&t>=650+k*280){
 const j=queue[k++],el=list[j]
 el.textContent=String(numbers[j]).padStart(2,'0');el.className='ball reveal'
 tone([392,440,494,523,587,659,784][j])
 }
 if(t<1050+queue.length*280)requestAnimationFrame(tick)
 else{for(let i=0;i<65;i++)step(false);paint();done()}
 }
 requestAnimationFrame(tick)
 })
}
})()
