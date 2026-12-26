(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const field=document.querySelector('#field')
 if(field){
  const fields={Business:'ship',Medicine:'heart',Engineering:'turbine',Humanities:'brush',Computing:'chip'}
  const header=document.querySelector('.study-title'),heading=header.querySelector('h2')
  const art=document.createElement('div')
  art.className='field-art'
  art.setAttribute('aria-hidden','true')
  header.append(art)
  let renderer,visible=false,frame,version=0,dx=0,dy=0,failed=false
  function stop(){
   version++
   cancelAnimationFrame(frame)
   art.replaceChildren()
   art.classList.remove('playing')
  }
  async function run(){
   stop()
   const id=version,key=fields[field.value]
   if(key==='ship'||!key||!visible||document.hidden||failed||navigator.connection?.saveData||reduced.matches)return
   try{
    renderer??=import('../engine14.js').then(m=>m.studio(660))
    const studio=await renderer
    if(id!==version)return
    const mesh=await studio.load(key)
    if(id!==version)return
    let x=0,y=0,t=0,last=0,slow=0
    function draw(now){
     if(id!==version)return
     if(!last||now-last>=30){
      if(last&&now-last>130)slow++
      else slow=Math.max(0,slow-1)
      if(slow>=6){failed=true;stop();return}
      if(last)t+=Math.min(.08,(now-last)/1000)
      last=now
      x+=(dx-x)*.14;y+=(dy-y)*.14
      studio.draw(key,mesh,t,x,y)
     }
     frame=requestAnimationFrame(draw)
    }
    draw(performance.now())
    art.append(studio.canvas)
    art.classList.add('playing')
   }catch{if(id===version)stop()}
  }
  function refresh(){
   const key=fields[field.value]
   header.classList.toggle('chosen',!!key)
   heading.textContent=key?field.value:'Program index'
   art.dataset.model=key||''
   if(key==='ship')art.style.backgroundImage='url(workshop/ship.webp)'
   if(key!=='ship')art.style.backgroundImage=key?'url(models/'+key+'.webp?v=14)':''
   dx=dy=0
   if(key&&!reduced.matches)art.animate([{opacity:0,translate:'16px 0'},{opacity:1,translate:'0 0'}],{duration:540,easing:'ease-out'})
   run()
  }
  header.addEventListener('pointermove',e=>{
   const r=header.getBoundingClientRect()
   dx=(e.clientX-r.left)/r.width*2-1
   dy=(e.clientY-r.top)/r.height*2-1
  })
  header.addEventListener('pointerleave',()=>{dx=dy=0})
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe(header)
  field.addEventListener('input',refresh)
  document.querySelector('#reset').addEventListener('click',refresh)
  document.addEventListener('visibilitychange',run)
  reduced.addEventListener('change',run)
  refresh()
  return
 }
})()
