(()=>{
 if(document.querySelector('.place-intro h1')?.textContent!=='Hangzhou')return
 const section=document.createElement('section')
 section.id='west-lake'
 const info=archive['city-boat']
 section.innerHTML=frame('city-boat',info.alt,'100vw')+`<div class="lake-title"><span lang="zh">西湖</span><h2>West Lake</h2></div>
 <div class="shore"><span>West Lake · Hangzhou, Zhejiang</span><a href="${info.source}" target="_blank" rel="noopener">${info.credit}</a></div>`
 document.querySelector('.field-notes').before(section)
 const img=section.querySelector('img'),canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let visible=false,af,last=0,horizon=0,rings=[],lastRing=0
 function start(){
  cancelAnimationFrame(af)
  if(!visible||document.hidden||!img.naturalWidth||reduce.matches){canvas.remove();return}
  const {clientWidth:w,clientHeight:h}=section
  const scale=Math.min(2,devicePixelRatio,2200/w)
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
  const k=Math.max(canvas.width/img.naturalWidth,canvas.height/img.naturalHeight)
  const W=k*img.naturalWidth,H=k*img.naturalHeight
  const x=(canvas.width-W)*(matchMedia('(max-width:760px)').matches?.8:.5),y=(canvas.height-H)*.72
  horizon=Math.floor(H*.704+y)
  const water=document.createElement('canvas')
  water.width=canvas.width;water.height=canvas.height-horizon
  water.getContext('2d').drawImage(img,x,y-horizon,W,H)
  canvas.setAttribute('aria-hidden','true');img.after(canvas)
  function draw(now){
   af=requestAnimationFrame(draw)
   if(now-last<40)return
   last=now
   const t=now*.001
   rings=rings.filter(r=>t-r.t<2.3)
   for(let j=0;j<water.height;j+=2){
    const f=Math.min(1,j/water.height*1.6)
    const dx=scale*f*(Math.sin(j*.093/scale+t*1.9)*4.5+Math.sin(j*.24/scale-t*2.5)*3.1)
    const dy=scale*f*(Math.sin(j*.054/scale-t*1.45)*2.1+Math.sin(j*.145/scale+t)*1.2)
    c.drawImage(water,0,Math.max(0,Math.min(water.height-2,j+dy)),water.width,2,dx-18*f,horizon+j,water.width+36*f,2)
   }
   c.save();c.beginPath();c.rect(0,horizon,canvas.width,water.height);c.clip()
   for(const r of rings)for(let i=0;i<3;i++){
    const age=t-r.t-i*.22
    if(age<0||age>1.8)continue
    const radius=scale*(10+age*74)
    c.beginPath();c.ellipse(r.x,r.y,radius,radius*.24,0,0,Math.PI*2)
    c.lineWidth=scale*(1.4-age*.5)
    c.strokeStyle='rgba(241,251,245,'+(.8*(1-age/1.8)**2)+')';c.stroke()
   }
   c.restore()
  }
  af=requestAnimationFrame(draw)
 }
 function ripple(e){
  const t=performance.now()/1000
  if(reduce.matches||e.type==='pointermove'&&(e.pointerType!=='mouse'||t-lastRing<.5))return
  const rect=section.getBoundingClientRect(),x=(e.clientX-rect.left)*canvas.width/rect.width,y=(e.clientY-rect.top)*canvas.height/rect.height
  if(y<=horizon)return
  lastRing=t;rings.push({x,y,t})
 }
 section.addEventListener('pointerdown',ripple);section.addEventListener('pointermove',ripple)
 new ResizeObserver(start).observe(section)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;start()}).observe(section)
 img.addEventListener('load',start);document.addEventListener('visibilitychange',start);reduce.addEventListener('change',start)
})()
