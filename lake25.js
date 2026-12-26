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
`
 document.querySelector('.field-notes').before(lake)
 const canvas=lake.querySelector('canvas'),ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion:reduce)')
 let playing=!motion.matches,visible=false,af,prev,time=0,w,h
 const ink='#182f31',tau=Math.PI*2
 function path(d,fill=ink,line=0){
  const p=new Path2D(d)
  if(line){ctx.strokeStyle=fill;ctx.lineWidth=line;ctx.stroke(p)}
  else{ctx.fillStyle=fill;ctx.fill(p)}
 }
 const atlas=new Image()
 atlas.onload=()=>{if(w)draw()}
 atlas.src='assets/sampan25.webp'
 function sampan(t){
  if(!atlas.naturalWidth)return
  const phase=t*20%48,n=Math.floor(phase)
  const width=Math.min(w*.41,Math.max(166,Math.min(w*.26,h*.58)))
  const p=((t/36+.37)%1)
  const theta=phase*tau/48
  const x=(w+width)*p-width/2+width*.009*Math.sin(theta)
  const y=h*(w<=760?.87:.86)+width*.004*Math.cos(theta)
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(width/576,width/576)
  const sx=n%6*576,sy=Math.floor(n/6)*216
  ctx.rotate(.008*Math.cos(theta))
  ctx.save()
  ctx.beginPath();ctx.rect(-288,-200,576,201);ctx.clip()
  ctx.drawImage(atlas,sx,sy,576,216,-288,-154,576,216)
  ctx.restore()
  for(let j=0;j<85;j+=3){
   ctx.globalAlpha=.36*(1-j/85)
   const dx=Math.sin(j*.45+t*3.4)*(1+j*.14)+Math.cos(j*.17-t*2)*4
   ctx.drawImage(atlas,sx,sy+149-j*1.62,576,5,-288+dx,j,576,3)
  }
  for(let i=0;i<33;i++){
   const u=(t*.36+i*.453)%1
   const xx=163-510*u,yy=(i%2?1:-1)*(4+u*13)+Math.cos(43*i)*7
   ctx.globalAlpha=.44*Math.sin(Math.PI*u)
   path(`M${xx} ${yy}q22 -2 64 0q-30 2 -64 0`,i%3?'#fff1c0':'#203839')
  }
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
  sampan(t)
 }
 function tick(now){
  if(!prev||now-prev>=30){time+=prev?Math.min(.08,(now-prev)/1000):0;prev=now;draw()}
  af=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(af);prev=0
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
})()