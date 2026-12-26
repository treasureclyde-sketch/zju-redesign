(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const lab=document.querySelector('#r-lab')
 if(!lab)return
 const stage=document.createElement('section')
 stage.id='robot'
 stage.innerHTML=`<div class="arm-story"><div class="tag">Robotics · Interactive illustration</div>
 <h2>Within reach</h2>
 <p>Choose a point and watch the gripper reach it. The controller works backwards from your target to find the angles for the shoulder and elbow.</p>
 <p>For underwater work, a team at Zhejiang University and partner institutions tested a different design. Cables bent five joints to guide the gripper and pick up objects under water.</p>
 <a class="action" href="https://doi.org/10.3390/app9061142" target="_blank" rel="noopener">Read the 2019 study ${icon("ext")}</a></div>
 <button class="reach" type="button" aria-label="Interactive arm illustration. Click or tap a point to reach it. Use arrow keys to position a target and Enter to reach.">
 <svg class="sketch" viewBox="0 0 420 336" aria-hidden="true">
 <path fill="#738ba2" d="M164 324h92l-15-59h-62Z"/>
 <path class="joint" stroke="#c5d9e8" fill="none" stroke-width="29" stroke-linejoin="round"/>
 <path class="joint" stroke="#193452" fill="none" stroke-width="6"/>
 <g fill="#184574" stroke="white" stroke-width="6"><circle r="21" cx="210" cy="254"/><circle class="elbow" r="17"/><circle class="wrist" r="12"/></g>
 <path class="jaws" fill="none" stroke="#ebf4fc" stroke-width="7"/></svg>
 <span class="target"></span><span class="cue">Tap to reach</span></button>`
 document.querySelector('#business').before(stage)
 const pad=stage.querySelector('.reach'),mark=pad.querySelector('.target')
 const svg=pad.querySelector('svg'),lines=svg.querySelectorAll('.joint'),el=svg.querySelector('.elbow'),wr=svg.querySelector('.wrist'),jaws=svg.querySelector('.jaws')
 let model,visible=false,loading=false,raf=0,clock=0,last=0,start=-1,origin,goal,tip={x:-1.24,y:1.6},cursor={x:0,y:1.4}
 const mix=(a,b,t)=>a+(b-a)*t
 const ease=t=>t*t*(3-2*t)
 function pose(x,y,punch){
  const ox=x*.205,oy=(y-1.85)*.31,oz=Math.sqrt(.755**2-ox*ox-oy*oy)
  const wx=x-ox,wy=y-oy,wz=1.12+punch*.48
  const radial=Math.hypot(wx,wz),h=wy-.7,yaw=Math.atan2(wz,wx)
  const b=-Math.acos(Math.max(-1,Math.min(1,(radial**2+h*h-1.68**2-1.49**2)/(2*1.68*1.49))))
  const a=Math.atan2(h,radial)-Math.atan2(1.49*Math.sin(b),1.68+1.49*Math.cos(b))
  const gap=.176+.044*Math.sin(clock*2.6)-punch*.067
  if(model)return model.draw({yaw,a,b,ox,oy,oz,gap})
  const ex=210+168*Math.cos(a)*Math.cos(yaw),ey=254-168*Math.sin(a),u=210+100*wx,v=324-100*wy
  lines.forEach(l=>l.setAttribute('d',`M210 254L${ex} ${ey}L${u} ${v}`))
  el.setAttribute('cx',ex);el.setAttribute('cy',ey);wr.setAttribute('cx',u);wr.setAttribute('cy',v)
  const X=210+x*100,Y=324-y*100,g=gap*100
  jaws.setAttribute('d',`M${u} ${v}L${X} ${Y-15}h${g}v19h-6M${X} ${Y-15}h${-g}v19h6`)
 }
 function idle(){return {x:-.94-.52*Math.cos(clock*1.19),y:1.34+.51*Math.sin(clock*1.57)}}
 function frame(now){
  raf=0
  if(!visible||document.hidden)return
  if(!reduced.matches)clock+=Math.min(.048,(now-last)/1000)
  last=now
  let home=idle(),punch=0
  if(start>=0){
   const d=(now-start)/1000
   const t=d<.34?ease(1-(1-d/.34)**2):d<.56?1:1-ease(Math.min(1,(d-.56)/.92))
   const from=d<.34?origin:home
   tip={x:mix(from.x,goal.x,t),y:mix(from.y,goal.y,t)}
   punch=t
   if(d>=1.48){start=-1;mark.className='target'}
  }else if(!reduced.matches)tip=home
  pose(tip.x,tip.y,punch)
  if(!reduced.matches)raf=requestAnimationFrame(frame)
 }
 function sync(){
  cancelAnimationFrame(raf);last=performance.now()
  if(visible&&!document.hidden){
   frame(last)
   if(!loading&&!navigator.connection?.saveData){
    loading=true
    import('./reach16.js').then(m=>m.studio(Math.min(1080,Math.round(pad.clientWidth*devicePixelRatio)))).then(s=>{
     model=s;sync();pad.prepend(s.canvas);svg.style.visibility='hidden'
     s.canvas.addEventListener('webglcontextlost',()=>{s.canvas.remove();model=null;svg.style.visibility='';sync()})
    }).catch(()=>{model=null;sync()})
   }
  }
 }
 function aim(x,y,fire){
  mark.getAnimations().forEach(a=>a.cancel())
  cursor={x:Math.min(1.97,Math.max(-1.97,x)),y:Math.max(.105,Math.min(3.11,y))}
  mark.style.left=((cursor.x+2.1)/4.2*100)+'%';mark.style.top=((3.24-cursor.y)/3.36*100)+'%'
  mark.className='target shown'
  if(!fire){start=-1;return}
  origin={...tip};goal={...cursor}
  if(reduced.matches){tip=goal;start=-1;sync();return}
  start=performance.now()
  mark.animate([{scale:.85,opacity:.9},{scale:1,opacity:1,offset:.35},{scale:2.3,opacity:0}],{duration:850,fill:'forwards'})
 }
 pad.onclick=e=>{
  const r=pad.getBoundingClientRect()
  if(!e.detail)return aim(cursor.x,cursor.y,true)
  aim(4.2*(e.clientX-r.left)/r.width-2.1,3.24-3.36*(e.clientY-r.top)/r.height,true)
 }
 pad.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  aim(cursor.x+.22*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),cursor.y+.22*((e.key==='ArrowUp')-(e.key==='ArrowDown')),false)
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(pad)
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',()=>{start=-1;sync()})
})()
