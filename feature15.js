(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const field=document.querySelector('#field')
 if(field){
  const fields={Business:'hand',Medicine:'heart',Engineering:'turbine',Humanities:'brush',Computing:'chip'}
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
   if(!key||!visible||document.hidden||failed||navigator.connection?.saveData||reduced.matches)return
   try{
    renderer??=import('./engine14.js').then(m=>m.studio(660))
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
   art.style.backgroundImage=key?'url(models/'+key+'.webp?v=14)':''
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
 const lab=document.querySelector('#r-lab')
 if(!lab)return
 const stage=document.createElement('section')
 stage.id='robot'
 stage.innerHTML=`<div class="arm-shot">
 <video muted playsinline loop preload="metadata" poster="models/transfer.webp" aria-label="A robot arm transfers an amber block between two platforms."></video>
 <div class="transport"><button aria-label="Play animation" type="button">Play</button><input type="range" min="0" max="7.95" step=".01" value="0" aria-label="Animation position in seconds"></div></div>
 <div class="arm-story"><div class="tag">Robotics · Motion study</div><h2>How does a robot keep its grip?</h2>
 <p>Watch the yellow block as the arm swings. The wrist turns against the base so the block keeps facing the same way.</p>
 <div class="stages" role="group" aria-label="Inspect a movement"><button>Grip</button><button>Transfer</button><button>Release</button></div>
 <p class="phase"></p></div>`
 document.querySelector('#business').before(stage)
 const v=stage.querySelector('video'),bar=stage.querySelector('input'),control=stage.querySelector('.transport button'),steps=[...stage.querySelectorAll('.stages button')]
 const phrases=['The jaws close on opposite sides of the block before the arm lifts.','The shoulder lifts, the elbow extends and the base turns. The wrist keeps the jaws level.','The arm lowers the block onto the platform before the jaws open.']
 let manual=false,inView=false,phase=-1
 function render(){
  bar.value=v.currentTime
  const time=v.currentTime%4
  const i=time<.93?0:time<3.26?1:2
  if(phase!==i){
   phase=i
   steps.forEach((s,n)=>s.setAttribute('aria-pressed',i===n))
   stage.querySelector('.phase').textContent=phrases[i]
  }
 }
 function playback(){
  control.textContent=v.paused?'Play':'Pause'
  control.setAttribute('aria-label',control.textContent+' animation')
 }
 let source
 function ready(){
  source??=fetch('models/transfer.mp4').then(r=>{
   if(!r.ok)throw Error('Motion unavailable')
   return r.blob()
  }).then(blob=>new Promise(resolve=>{
   v.addEventListener('loadedmetadata',resolve,{once:true})
   v.src=URL.createObjectURL(blob)
  })).catch(()=>{v.src='models/transfer.mp4'})
  return source
 }
 function play(){ready().then(()=>{if(inView&&!manual&&!document.hidden)v.play().catch(playback)})}
 function seek(t){manual=true;v.pause();ready().then(()=>{v.currentTime=t;render()})}
 v.muted=true
 steps.forEach((s,i)=>s.onclick=()=>seek([.91,1.61,3.64][i]))
 control.onclick=()=>{manual=!v.paused;if(manual)v.pause();else play()}
 bar.oninput=()=>seek(+bar.value)
 v.ontimeupdate=render;v.onplay=v.onpause=playback
 function sync(){if(!inView||document.hidden||reduced.matches)v.pause();else if(!manual)play()}
 new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()},{threshold:.25}).observe(v)
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',sync)
 render()
})()
