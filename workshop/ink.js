(async()=>{
 const ink=document.createElement('section')
 ink.id='ink'
 ink.innerHTML=`<div class="ink-guide"><div class="tag">The university motto</div><h2>Seeking Truth <br>and Pursuing <br>Innovation</h2>
 <div class="glyphs" role="group" aria-label="Choose a character"></div>
 <p id="ink-help">Start at the red dot and trace the highlighted stroke. Follow the brush to write all four characters.</p>
 <div class="ink-actions"><button class="show">Watch the brush</button><button class="clear">Start over</button></div></div>
 <div class="ink-desk"><div class="ink-square">
 <canvas width="1024" height="1024" tabindex="0" role="button" aria-label="Writing sheet. Press Enter to add the next stroke." aria-describedby="ink-help"></canvas>
 <img class="pen" src="workshop/brush.webp" alt=""><span class="seal" hidden>求是<br>创新</span>
 </div><div class="ink-note"><span aria-live="polite"></span><a href="workshop/license.txt" target="_blank" rel="noopener">Strokes · Make Me a Hanzi</a></div></div>`
 document.querySelector('.history-room').after(ink)
 const shortcut=document.createElement('a')
 shortcut.href='#ink';shortcut.className='ink-link';shortcut.textContent='Write the motto ↓'
 document.querySelector('.time-page').append(shortcut)
 if(location.hash==='#ink')requestAnimationFrame(()=>ink.scrollIntoView({behavior:'instant'}))
 const get=s=>ink.querySelector(s),paper=get('canvas'),ctx=paper.getContext('2d'),pen=get('.pen'),note=get('.ink-note span'),watch=get('.show'),seal=get('.seal'),reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const chars=Array.from('求是创新'),sounds=['Qiú','Shì','Chuàng','Xīn'],counts=[0,0,0,0]
 const data=await (await fetch('workshop/motto.json')).json()
 const paths=data.map(([p])=>p.map(d=>new Path2D(d)))
 let index=0,player=false,frame,drag=null,frac=0,stamp=false
 const tabs=chars.map((c,i)=>{
  const button=document.createElement('button')
  button.setAttribute('aria-label',c+' · '+sounds[i])
  button.innerHTML='<svg viewBox="0 0 1024 1024" aria-hidden="true"><g transform="translate(0 900) scale(1 -1)">'+data[i][0].map(d=>'<path d="'+d+'"/>').join('')+'</g></svg>'
  get('.glyphs').append(button)
  button.onclick=()=>{stop();index=i;render()}
  return button
 })
 function median(){return data[index][1][counts[index]]}
 function sample(line,p){
  const lengths=line.slice(1).map(([x,y],i)=>Math.hypot(x-line[i][0],y-line[i][1]))
  let l=lengths.reduce((a,b)=>a+b)*p,i=0
  while(i<lengths.length-1&&l>lengths[i])l-=lengths[i++]
  return line[i].map((v,k)=>v+(line[i+1][k]-v)*l/(lengths[i]||1))
 }
 function position([x,y]){
  pen.style.left=x/10.24+'%';pen.style.top=(900-y)/10.24+'%'
 }
 function render(){
  const n=counts[index],line=median(),complete=counts.every((c,i)=>c===paths[i].length)
  ctx.setTransform(1,0,0,-1,0,900);ctx.clearRect(0,-124,1024,1024)
  paths[index].forEach((path,i)=>{
   ctx.fillStyle=i<n?'#13202a':i===n?'#ad6551a8':'#413a2e20'
   ctx.fill(path)
  })
  if(line){
   ctx.save();ctx.clip(paths[index][n]);ctx.beginPath()
   for(let j=0;j<=frac*100;j++)ctx.lineTo(...sample(line,j/100))
   ctx.lineWidth=160;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#13202a';ctx.stroke();ctx.restore()
   const point=sample(line,frac)
   position(point)
   if(!player&&!drag){
    ctx.fillStyle='#b83623';ctx.beginPath();ctx.arc(...line[0],19,0,Math.PI*2);ctx.fill()
   }
  }else position([925,25])
  pen.classList.toggle('down',!!drag||player)
  tabs.forEach((b,i)=>{b.setAttribute('aria-pressed',i===index);b.classList.toggle('written',counts[i]===paths[i].length)})
  note.textContent=complete?'求是创新 · Complete':sounds[index]+' · '+(line?'Stroke '+(n+1)+' of '+paths[index].length:'Complete')
  seal.hidden=!complete
  if(complete&&!stamp&&!reduce.matches)seal.animate([{opacity:0,scale:1.7},{opacity:1,scale:1}],{duration:400})
  stamp=complete
 }
 function stop(){cancelAnimationFrame(frame);player=false;watch.textContent=reduce.matches?'Next stroke':'Watch the brush';drag=null;frac=0}
 function finish(){
  if(median())counts[index]++
  frac=0;drag=null
  if(!median()){
   for(let k=1;k<=4;k++){
    let i=(index+k)%4
    if(counts[i]<paths[i].length){index=i;break}
   }
  }
  if(!median())stop()
  render()
 }
 function play(previous){
  if(!player)return
  if(!median()){finish();return}
  const start=performance.now()
  function step(t){
   if(!player)return
   frac=Math.max(0,Math.min(1,(t-start-130)/450))
   render()
   if(previous&&t-start<130){
    const u=Math.max(0,(t-start)/130),end=median()[0]
    position(previous.map((n,i)=>n+(end[i]-n)*u+(i?34*Math.sin(Math.PI*u):0)))
   }
   if(frac<1)frame=requestAnimationFrame(step)
   else{const end=median().at(-1);finish();if(player)play(end)}
  }
  frame=requestAnimationFrame(step)
 }
 watch.onclick=()=>{
  if(player){stop();render();return}
  if(!median()){if(counts.every((c,i)=>c===paths[i].length)){counts.fill(0);index=0}else finish()}
  if(reduce.matches){finish();return}
  player=true;drag=null;watch.textContent='Pause brush';play()
 }
 get('.clear').onclick=()=>{stop();counts.fill(0);index=0;render()}
 const pt=e=>{let r=paper.getBoundingClientRect();return [(e.clientX-r.left)*1024/r.width,900-(e.clientY-r.top)*1024/r.height]}
 function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
 paper.onpointerdown=e=>{
  if(!e.isPrimary||!median())return
  stop();render()
  if(dist(pt(e),median()[0])>145){note.textContent='Begin at the red dot';return}
  paper.setPointerCapture(e.pointerId);drag=e.pointerId;render()
 }
 paper.onpointermove=e=>{
  if(e.pointerId!==drag)return
  const line=median(),p=pt(e)
  let best=150,next=frac
  for(let a=frac;a<=1.001;a+=.02){
   const d=dist(p,sample(line,a));if(d<best){best=d;next=a}
  }
  frac=Math.min(1,next);render()
 }
 paper.onpointerup=e=>{
  if(e.pointerId!==drag)return
  if(frac>=.74||dist(pt(e),median().at(-1))<65)finish()
  else{stop();render();note.textContent='Follow the stroke to its end'}
 }
 paper.onpointercancel=()=>{stop();render()}
 paper.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();stop();finish()}}
 function motion(){stop();render();if(reduce.matches)watch.textContent='Next stroke'}
 reduce.addEventListener('change',motion)
 new IntersectionObserver(([e])=>{if(!e.isIntersecting&&player)motion()}).observe(paper)
 motion()
})()
