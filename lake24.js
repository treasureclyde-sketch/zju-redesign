(()=>{
 if(document.querySelector('.place-intro h1')?.textContent!=='Hangzhou')return
 const lake=document.createElement('section')
 lake.id='west-lake'
 lake.setAttribute('aria-label','West Lake in verse')
 lake.innerHTML=`<img class="scroll-art" src="assets/xihu.webp" alt="Ink and watercolour illustration of West Lake in Hangzhou" loading="lazy">
 <canvas aria-hidden="true"></canvas>
 <div class="lake-poem">
 <div class="inscription" lang="zh">西湖<span>杭州</span></div>
 <h2>West Lake</h2>
 <blockquote>In sunlight, ripples shimmer.<br>In rain, the hills dissolve in mist.</blockquote>
 <cite>After Su Shi · 11th century</cite></div>
 <button type="button" aria-label="Pause animation"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2h2.5v12H4zm5.5 0H12v12H9.5z"/></svg></button>`
 document.querySelector('.field-notes').before(lake)
 const canvas=lake.querySelector('canvas'),ctx=canvas.getContext('2d'),btn=lake.querySelector('button'),motion=matchMedia('(prefers-reduced-motion:reduce)')
 let playing=!motion.matches,visible=false,af,prev,time=0,w,h
 const ink='#182f31',tau=Math.PI*2
 function path(d,fill=ink,line=0){
  const p=new Path2D(d)
  if(line){ctx.strokeStyle=fill;ctx.lineWidth=line;ctx.stroke(p)}
  else{ctx.fillStyle=fill;ctx.fill(p)}
 }
 function sampan(t){
  const oar=Math.sin(t*2.6)
  ctx.save();ctx.rotate(.012*Math.sin(t*2.5))
  path('M-86 -9Q-54 1 48 -5Q75 -6 88 -14L69 0Q-27 8 -71 1Z')
  path('M-79 -5Q-8 4 75 -9','#bd8d56',1.4)
  path('M-32 -6C-32 -33 -22 -34 -9 -34L27 -34Q47 -32 46 -6Z','#92623c')
  for(let i=0;i<6;i++)path('M'+(-31+i*10)+' -6 q2 -26 14 -27',ink,1.7)
  path('M24 -6Q26 -32 36 -32Q47 -30 46 -6Z')
  path('M-59 -6l2 -16 -2 -12 4 -5 5 1 4 13 7 6 -2 2 -10 -4 -2 14Z')
  path('M-65 -36L-55 -43L-45 -37Z')
  ctx.save();ctx.translate(-48,-23);ctx.rotate(.48+.34*oar)
  path('M0 -10L0 68',ink,1.8);ctx.restore()
  ctx.restore()
 }
 function draw(){
  ctx.clearRect(0,0,w,h)
  const t=time,unit=Math.max(0.58,Math.min(w/1230,h/560))
  for(let i=0;i<4;i++){
   ctx.save()
   ctx.translate(w*(.52+.115*i+.086*Math.sin(.32*t+i)),h*((w<760?.58:.34)+.062*i))
   ctx.scale(w*.19,h*.052)
   const mist=ctx.createRadialGradient(0,0,0,0,0,1)
   mist.addColorStop(0,'rgba(255,240,212,.36)');mist.addColorStop(1,'rgba(255,240,212,0)')
   ctx.fillStyle=mist;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  for(let i=0;i<8;i++){
   const x=((.51+i*.027+t*.035)%1.25-.1)*w
   const y=h*((w<760?.44:.12)+.024*Math.sin(t*.72+i*.56)+.013*Math.abs(i-4)+.008*Math.cos(i*39))
   ctx.save();ctx.translate(x,y);ctx.scale(unit*(.47+i%3*.14),unit*(.47+i%3*.14))
   const wing=Math.sin(t*5.3+i*2.6)*9
   ctx.globalAlpha=.68*Math.min(1,Math.max(0,(x/w-(w<760?.02:.33))*12))
   path(`M-14 ${wing}Q-5 ${wing-3} 0 0Q6 ${wing-6} 14 ${wing-2}Q6 ${wing-3} 0 3Q-7 ${wing} -14 ${wing}Z`)
   ctx.restore()
  }
  const u=(.51+t*.022)%1.32-.16,x=w*u,y=h*(.84+.009*Math.sin(t*.68))
  ctx.save();ctx.translate(x,y);ctx.scale(unit,unit)
  for(let i=0;i<36;i++){
   const n=i*1.75,xx=-120+(i*73%210)+Math.sin(i+t*2)*7,yy=2+n*.56
   ctx.globalAlpha=.32*(1-i/36)
   path(`M${xx} ${yy}q${12+i%22} -1 35 0q-15 1 -35 0`)
  }
  ctx.globalAlpha=1;sampan(t)
  ctx.save();ctx.scale(1,-.73);ctx.globalAlpha=.17
  for(let i=0;i<10;i++){
   ctx.save();ctx.beginPath();ctx.rect(-100,-5*i-5,200,3.4);ctx.clip();ctx.translate(Math.sin(t*3+i*5)*i,0);sampan(t);ctx.restore()
  }
  ctx.restore();ctx.restore()
 }
 function tick(now){
  if(!prev||now-prev>=30){time+=prev?Math.min(.08,(now-prev)/1000):0;prev=now;draw()}
  af=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(af);prev=0
  btn.setAttribute('aria-label',playing?'Pause animation':'Play animation')
  btn.querySelector('path').setAttribute('d',playing?'M4 2h2.5v12H4zm5.5 0H12v12H9.5z':'M4 2l10 6-10 6z')
  lake.classList.toggle('moving',playing&&visible&&!document.hidden)
  if(visible&&playing&&!document.hidden)af=requestAnimationFrame(tick)
 }
 new ResizeObserver(()=>{
  w=lake.clientWidth;h=lake.clientHeight
  const d=Math.min(2,devicePixelRatio)
  canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw()
 }).observe(lake)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(lake)
 document.addEventListener('visibilitychange',sync)
 motion.addEventListener('change',()=>{playing=!motion.matches;sync()})
 btn.onclick=()=>{playing=!playing;sync()}
})()
