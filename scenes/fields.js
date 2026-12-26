(()=>{
const ramp=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const lerp=(a,b,f)=>a+(b-a)*f
const images={}
async function load(keys){
 await Promise.all(keys.map(k=>{
  if(!images[k]){const im=images[k]=new Image();im.src='workshop/'+k+'.webp'}
  return images[k].decode()
 }))
}
function harbour(c,seconds){
 const t=seconds%11.8,px=(x,y,z)=>[490+74*(.92333*x+.384*y),435+74*(.192*x-.46167*y-.866*z)]
 function sprite(k,x,y,z,w,h){
  const [u,v]=px(x,y,z)
  c.drawImage(images[k],u-37*w,v-37*h,74*w,74*h)
 }
 function line(a,b,color,width){
  c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 const drift=-13*(1-ramp(t,0,2.2))+17*ramp(t,8.65,11.8),bob=.027*Math.sin(seconds*2.4)
 const box=(i,x,y,z)=>sprite('box'+i,x,y,z+.34,2.04,1.54)
 c.save();c.translate(150,0)
 for(let i=0;i<130;i++){
  const x=(i*77+seconds*12)%1250-125,y=300+(i*123.7)%340
  line([x,y],[x+23,y+4],'#a3eeff32',2)
 }
 c.save();c.shadowColor='#00141e98';c.shadowBlur=20;c.shadowOffsetY=13
 sprite('quay',0,1.85,.2,11.8,4.25);sprite('ship',drift,-3.39,1.4+bob,11.5,5.6)
 c.restore()
 const active=t<5.09?0:1,dt=t-2.03-active*3.06
 const origin=active?2.85:-.95,dest=active?1.71:-.14
 const p=ramp(dt,0,.43),q=ramp(dt,1.16,1.98),r=ramp(dt,2.4,2.96)
 const x=lerp(lerp(lerp(active?-.14:.72,origin,p),dest,q),.72,ramp(t,8.3,10.2)),y=lerp(lerp(lerp(-.34,1.05,p),-3.79,q),-.34,r)
 const z=2.96-1.855*(ramp(dt,.43,.79)-ramp(dt,.79,1.16))-(1.4-bob)*(ramp(dt,1.98,2.4)-r)
 box(0,-2.85,1.05,.425);box(2,.95,1.05,.425)
 for(let i=0;i<2;i++){
  const d=t-2.03-i*3.06
  if(d<.79||t>9.7){c.save();c.globalAlpha=d<.79?1:ramp(t,9.7,11.6);box(i*2+1,i?2.85:-.95,1.05,.425);c.restore()}
  else if(d>=2.4)box(i*2+1,(i?1.71:-.14)+drift,-3.79,.88+bob)
 }
 sprite('gantry',x,-.65,2.75,6.4,8)
 for(const a of [-.67,.67])for(const b of [-.18,.18])line(px(x+a,y+b,3.63),px(x+a,y+b,z+.1),'#00192e',2.5)
 line(px(x-.93,y,3.63),px(x+.93,y,3.63),'#f5ad35',10)
 if(dt>=.79&&dt<2.4)box(active*2+1,x,y,z-.68)
 sprite('hook',x,y,z,2,.97)
 c.restore()
}
let glyphs
function writing(c,t){
 const u=t%10
 const strokes=glyphs.flatMap(([shapes,lines],i)=>lines.map((line,j)=>({i,line,shape:shapes[j]})))
 let tip
 function coord(i,[x,y]){return [126+i*249+x*.25,420-y*.25]}
 for(const [n,{i,line,shape}] of strokes.entries()){
  const f=Math.min(1,Math.max(0,(u-n*.21)/.158))
  if(!f&&n>0)break
  c.save();c.translate(126+i*249,420);c.scale(.25,-.25);c.fillStyle='#ffe4a5'
  if(f===1)c.fill(shape)
  else{
   c.clip(shape);c.beginPath();c.moveTo(...line[0])
   const s=f*(line.length-1),j=Math.floor(s)
   for(let k=1;k<=j;k++)c.lineTo(...line[k])
   const v=line[j].map((x,k)=>lerp(x,line[j+1][k],s-j))
   c.lineTo(...v);c.strokeStyle='#ffe4a5';c.lineWidth=168;c.lineCap=c.lineJoin='round';c.stroke()
   tip=coord(i,v)
  }
  c.restore()
  if(f===1){
   tip=coord(i,line.at(-1))
   const next=strokes[n+1],goal=next?coord(next.i,next.line[0]):[1164,386]
   tip=tip.map((x,k)=>lerp(x,goal[k],ramp(u,n*.21+.158,n*.21+.21)))
  }
 }
 if(u>7.4){c.save();c.translate(1132,357);c.scale(.7,.7);c.translate(-1020,-408)
  c.fillStyle='#d54931';c.fillRect(1020,408,90,90);c.strokeStyle='#ffdcaa';c.lineWidth=3;c.strokeRect(1027,415,76,76)
  for(let i=0;i<2;i++){c.save();c.translate(1029+i*36,471);c.scale(.036,-.036);c.fillStyle='#fff1cf';for(const path of glyphs[i][0])c.fill(path);c.restore()}c.restore()
 }
 c.save();c.textAlign='center';c.font='36px Georgia';c.fillStyle='#f8edd4';c.fillText('Seeking Truth and Pursuing Innovation',635,524);c.restore()
 c.save();c.translate(...tip);c.rotate(.47+.08*Math.sin(u*5));c.globalAlpha=1-ramp(u,7.24,7.55);c.shadowBlur=15;c.shadowColor='#0009';c.drawImage(images.brush,-37,-779,74,790);c.restore()
}
function circuit(c,t){
 const u=t%7.5,seat=ramp(u,.12,1.04),lift=158*(1-seat),pulse=Math.max(0,u-1)
 c.save();c.translate(650,361);c.scale(1,.74);c.rotate(-.24)
 for(let side=0;side<4;side++){
  c.rotate(Math.PI/2)
  for(let j=-5;j<=5;j++){
   const y=j*26,b=202+12*(5-Math.abs(j)),d=Math.sign(j)*((j%2?105:67)+Math.abs(j)*13)
   const len=side%2?530+60*Math.cos(j*4):364+28*Math.cos(j*5)
   const end=Math.max(b+Math.abs(d)+34,len)
   c.beginPath();c.moveTo(135,y);c.lineTo(b,y);c.lineTo(b+Math.abs(d),y+d);c.lineTo(end,y+d)
   c.lineWidth=6;c.strokeStyle='#467ba3';c.stroke()
   const k=(pulse*.68+(j+5)*.089+side*.19)%1
   if(pulse>0){
    c.save();c.setLineDash([70,1200]);c.lineDashOffset=74-k*565;c.shadowBlur=17;c.shadowColor='#1adfff';c.strokeStyle='#98f8ff';c.lineWidth=5;c.stroke();c.restore()
   }
   c.beginPath();c.arc(end,y+d,10,0,Math.PI*2);c.lineWidth=5;c.strokeStyle=pulse&&k>.73?'#b4ffff':'#689ac4';c.stroke()
   c.fillStyle='#82b9d2';c.fillRect(137,y-7,38,14)
  }
 }
 c.restore();c.save();c.translate(650,361-lift);c.scale(1,.74);c.rotate(-.24)
 function plate(r,y,col){c.beginPath();c.roundRect(-r,y-r,r*2,r*2,26);c.fillStyle=col;c.fill()}
 c.shadowColor=pulse?'#18dfff':'#000';c.shadowBlur=20+25*Math.exp(-pulse*3);plate(157,0,'#082135');c.shadowBlur=0
 for(let side=0;side<4;side++){c.rotate(Math.PI/2);for(let j=-5;j<=5;j++){c.fillStyle='#dbb97a';c.fillRect(138,j*26-7,28,14)}}
 plate(146,-12,'#7aa4bb');plate(140,-16,'#0c2543')
 const g=c.createLinearGradient(-115,-130,100,120);['#9cbfd5','#27587c','#102640','#5483a1'].forEach((col,i)=>g.addColorStop(i/3,col))
 plate(121,-16,g);plate(112,-16,'#102343')
 for(let y=-4;y<4;y++)for(let x=-4;x<4;x++){c.fillStyle='rgba(78,173,221,'+(.18+.15*Math.sin(x+y+t*2))+')';c.fillRect(x*25+2,y*25-14,21,21)}
 plate(61,-16,g);plate(56,-16,'#122e50')
 c.fillStyle='#f3fafc';c.font='bold 42px sans-serif';c.textAlign='center';c.fillText('ZJU',0,-1)
 c.restore()
}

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
   if(!key||!visible||document.hidden)return
   const paint={ship:harbour,brush:writing,chip:circuit}[key]
   if(paint){
    if(key==='ship')await load(['ship','quay','gantry','hook','box0','box1','box2','box3'])
    if(key==='brush'){
     await load(['brush'])
     if(!glyphs)glyphs=(await (await fetch('workshop/motto.json')).json()).map(([paths,lines])=>[paths.map(d=>new Path2D(d)),lines])
    }
    if(id!==version)return
    const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
    canvas.width=1300;canvas.height=660
    art.append(canvas);art.classList.add('playing')
    const start=performance.now()
    let last=-100
    function loop(now){
     if(id!==version)return
     if(now-last>=32){
      last=now;c.clearRect(0,0,1300,660)
      const t=reduced.matches?8.36:(now-start)/1000
      c.save();if(key!=="ship")c.globalAlpha=1-ramp(t%({ship:11.8,chip:7.5,brush:10}[key]),({ship:11.2,chip:7,brush:9.4}[key]),({ship:11.8,chip:7.5,brush:10}[key]))
      paint(c,key==='chip'&&reduced.matches?2.5:t);c.restore()
     }
     if(!reduced.matches)frame=requestAnimationFrame(loop)
    }
    loop(start);return
   }
   if(failed||navigator.connection?.saveData||reduced.matches)return
   try{
    renderer??=import('../engine27.js').then(m=>m.studio(660))
    const studio=await renderer
    if(id!==version)return
    const mesh=await studio.load(key)
    if(id!==version)return
    let x=0,y=0,t=0,last=0,slow=0
    let trace
    if(key==='heart'){
     const strip=document.createElement('canvas')
     strip.width=1200;strip.height=260;strip.className='trace'
     art.append(strip)
     const ctx=strip.getContext('2d')
     const path=new Path2D()
     for(let i=0;i<1800;i++){
      const phase=(i%400)/400
      const bump=(at,w)=>Math.exp(-(((phase-at)/w)**2))
      path.lineTo(i,130-14*bump(.105,.037)+14*bump(.227,.014)-94*bump(.26,.012)+39*bump(.298,.019)-27*bump(.55,.085))
     }
     trace=t=>{
       ctx.clearRect(0,0,1200,260)
       ctx.save();ctx.translate(-400*(t*1.2%1),0)
       ctx.shadowBlur=12;ctx.shadowColor='#76ffe5';ctx.lineWidth=3;ctx.strokeStyle='#90f9e2'
       ctx.stroke(path);ctx.restore()
     }
    }
    function draw(now){
     if(id!==version)return
     if(!last||now-last>=30){
      if(last&&now-last>130)slow++
      else slow=Math.max(0,slow-1)
      if(slow>=6){
       if(key==='turbine'||key==='heart'){studio.compact();slow=0}
       else {failed=true;stop();return}
      }
      if(last)t+=Math.min(.08,(now-last)/1000)
      last=now
      x+=(dx-x)*.14;y+=(dy-y)*.14
      studio.draw(key,mesh,t,x,y);trace?.(t)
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
   if(key==='ship')art.style.backgroundImage='none'
   if(key!=='ship')art.style.backgroundImage=['heart','turbine'].includes(key)?'url(models/'+(key==='turbine'?'assembly':key)+'.webp?v=14)':''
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
  const requested=new URLSearchParams(location.search).get('field')
  if(Object.hasOwn(fields,requested)){
   field.value=requested
   field.dispatchEvent(new Event('input',{bubbles:true}))
   requestAnimationFrame(()=>document.querySelector('#finder').scrollIntoView({behavior:'instant'}))
  }else refresh()
  return
 }
})()
