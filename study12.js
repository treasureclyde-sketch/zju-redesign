(()=>{
 const stack=document.querySelector('.study-stack')
 if(!stack)return
 const cards=[...stack.querySelectorAll('.study-panel')]
 const keys=['','heart','rotor','brush','chip']
 const tones=['','87,36,57','40,87,120','123,84,46','24,98,105']
 const slots=cards.map((card,i)=>{
   if(!i)return null
   const bg=document.createElement('span'),slot=document.createElement('span')
   bg.className='art-bg'
   bg.style.setProperty('--tone',tones[i])
   slot.className='artifact'
   slot.style.setProperty('--poster','url(models/'+keys[i]+'.webp)')
   card.querySelector('.study-num').before(bg,slot)
   return slot
 })
 const small=matchMedia('(max-width:840px)'),still=matchMedia('(prefers-reduced-motion:reduce)')
 let visible=false,active=-1,engine,boot,timer,frame,x=0,y=0,failed=false
 function stop(){
   clearTimeout(timer);cancelAnimationFrame(frame)
   if(slots[active])slots[active].classList.remove('live')
   engine?.canvas.remove()
   active=-1;x=y=0
 }
 async function show(i){
   try{
     boot??=import('./engine.js').then(({studio})=>{
       engine=studio(small.matches?480:680)
       engine.canvas.addEventListener('webglcontextlost',()=>{failed=true;stop()})
       return engine
     })
     const s=await boot
     if(active!==i)return
     const model=await s.load(keys[i])
     if(active!==i)return
     let last=0,t=0,a=0,b=0,slow=0,frames=0
     function animate(now){
       if(active!==i)return
       if(now-last>=30||!last){
         if(++frames>3){
           slow=now-last>100?slow+1:Math.max(0,slow-1)
           if(slow>=5){failed=true;stop();return}
         }
         t+=last?Math.min(.07,(now-last)/1000):0;last=now
         a+=(x-a)*.15;b+=(y-b)*.15
         s.draw(keys[i],model,t,a,b)
       }
       frame=requestAnimationFrame(animate)
     }
     animate(performance.now())
     slots[i].append(s.canvas);slots[i].classList.add('live')
   }catch(e){if(active===i)stop()}
 }
 function update(){
   if(!visible||document.hidden||still.matches||navigator.connection?.saveData||failed)return stop()
   const dist=c=>Math.abs(c.getBoundingClientRect().left+c.offsetWidth/2-innerWidth/2)
   const i=small.matches?cards.indexOf(cards.reduce((a,b)=>dist(a)<dist(b)?a:b)):cards.findIndex(c=>c.classList.contains('unfolded'))
   if(i===active)return
   stop();active=i
   if(i>0)timer=setTimeout(()=>show(i),180)
 }
 stack.addEventListener('pointermove',e=>{
   if(active<1||e.pointerType!=='mouse')return
   const r=cards[active].getBoundingClientRect()
   x=Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1));y=2*(e.clientY-r.top)/r.height-1
 })
 stack.addEventListener('pointerleave',()=>{x=y=0})
 const observer=new MutationObserver(update)
 cards.forEach(c=>observer.observe(c,{attributeFilter:['class']}))
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(stack)
 stack.addEventListener('scroll',update,{passive:true})
 window.addEventListener('resize',update)
 document.addEventListener('visibilitychange',update)
 still.addEventListener('change',update)
})()
