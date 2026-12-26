(()=>{
const section=document.createElement('section')
section.id='port'
const goods=[['Tea',4,1700,'#52c6b6'],['Silk',6,2400,'#fc7458'],['Machinery',10,3200,'#ffc24f'],['Ceramics',8,2700,'#77acf5']]
section.innerHTML=`<div class="manifest">
<div class="tag">Trade simulation · Ningbo–Zhoushan</div><h2>What would <br>you export?</h2>
<p>Two slots remain on the ship. Load up to 14 tonnes for the highest profit. All figures are illustrative.</p>
<div class="loads"><div><span>Cargo</span><span>Weight</span><span>Profit</span><span></span></div>${goods.map(([name,w,m,c])=>`<button style="--cargo:${c}"><span>${name}</span><span>${w} t</span><span>¥${m.toLocaleString('en')}</span><span>+</span></button>`).join('')}</div>
<div class="account" aria-live="polite"></div><div class="shipactions"><button class="sail">Set sail →</button><button class="fresh">Reset</button></div>
</div><div class="ocean"><canvas width="1600" height="1056" aria-label="Container ship and working dock. Choose cargo from the adjacent list."></canvas><div class="bill"></div></div>`
document.querySelector('#business').before(section)
const jump=document.createElement('a')
jump.className='port-link';jump.href='#port';jump.innerHTML='Try the port '+icon('down')
document.querySelector('.study-title').append(jump)
const links=document.querySelector('.study-actions')
links.lastElementChild.href='#port';links.lastElementChild.innerHTML='Trade challenge '+icon('down')
const $s=s=>section.querySelector(s),canvas=$s('canvas'),ctx=canvas.getContext('2d'),buttons=[...section.querySelectorAll('.loads button')],sail=$s('.sail'),reset=$s('.fresh'),note=$s('.account'),bill=$s('.bill')
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),images={},slots=[-.14,1.71],source=i=>-2.85+1.9*i
let hold=[null,null],job=null,depart=null,done=false,visible=false,raf,ready=false,time=0,last=0,crane=.6,hover=-1
const total=n=>hold.reduce((sum,i)=>sum+(i==null?0:goods[i][n]),0)
const cash=x=>'¥'+x.toLocaleString('en')
function update(message){
 const filled=hold.filter(i=>i!==null).length,busy=!!job||depart!==null
 buttons.forEach((b,i)=>{
  const on=hold.includes(i)
  b.disabled=busy||done
  b.setAttribute('aria-pressed',on)
  b.lastChild.textContent=on?'−':'+'
 })
 sail.disabled=busy||!filled||done
 reset.textContent=done?'Try again':'Reset'
 note.textContent=message||(done?(total(2)===5100?'Best load. Silk and ceramics earned ¥5,100.':'Earned '+cash(total(2))+'. The best possible load earns ¥5,100.'):`${filled} / 2 loaded · ${total(1)} / 14 t · ${cash(total(2))} profit`)
 bill.textContent=done?'Shipment complete':depart!==null?'Leaving port':job?(job.reverse?'Unloading ':'Loading ')+goods[job.i][0].toLowerCase():filled?'Select a loaded item to unload it':'Choose a container to load'
}
function choose(i){
 if(job||done||depart!==null)return
 const reverse=hold.includes(i),slot=reverse?hold.indexOf(i):hold.indexOf(null)
 if(slot<0)return update('Both slots are full. Unload a container first.')
 if(!reverse&&total(1)+goods[i][1]>14)return update('Over the limit by '+(total(1)+goods[i][1]-14)+' t. Choose a lighter load.')
 job={i,slot,reverse,x:crane,start:performance.now()}
 if(reverse)hold[slot]=null
 update();wake()
}
buttons.forEach((b,i)=>{b.onclick=()=>choose(i);b.onpointerenter=()=>{hover=i;wake()};b.onpointerleave=()=>{hover=-1;wake()}})
sail.onclick=()=>{depart=performance.now();update();wake()}
reset.onclick=()=>{job=null;hold=[null,null];depart=null;done=false;crane=.6;update();wake()}
function project(x,y,z){return [490+74*(.92333*x+.384*y),435+74*(.192*x-.46167*y-.866*z)]}
function sprite(k,x,y,z,w,h){
 const [u,v]=project(x,y,z)
 if(images[k]?.naturalWidth)ctx.drawImage(images[k],u-37*w,v-37*h,74*w,74*h)
}
function box(i,x,y,z){
 const [u,v]=project(x,y,z+.34)
 if(i===hover&&!job){ctx.save();ctx.shadowColor='#ffdb8b';ctx.shadowBlur=24}
 sprite('box'+i,x,y,z+.34,2.04,1.54)
 if(i===hover&&!job)ctx.restore()
}
function line(a,b,c,w=1){
 ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
}
const lerp=(a,b,t)=>a+(b-a)*t
function ramp(t,a,b){const f=Math.min(1,Math.max(0,(t-a)/(b-a)));return f*f*(3-2*f)}
function draw(now){
 raf=0;if(!visible||document.hidden||!ready)return
 if(!reduced.matches)time+=Math.min(.07,(now-last)/1000)
 last=now
 const phase=depart===null?0:reduced.matches?1:Math.min(1,(now-depart)/3100)
 const drift=done?17:phase**1.7*17,bob=job?0:.028*Math.sin(time*1.9)
 if(phase===1){depart=null;done=true;update()}
 ctx.setTransform(1.6,0,0,1.6,0,0);ctx.clearRect(0,0,1000,660)
 for(let j=0;j<195;j++){
  const x=(j*127.1+time*(2+j%4))%1024-24,y=(j*73.7)%660+Math.sin(j+time)*2
  line([x,y],[x+9+j%20,y+2+j%4],'rgba(137,218,230,'+(.09+.055*Math.sin(j+time))+')',1.5)
 }
 ctx.save();ctx.shadowColor='#001221a8';ctx.shadowBlur=26;ctx.shadowOffsetY=18
 sprite('quay',0,1.85,.2,11.8,4.25)
 sprite('ship',drift,-3.39,1.4+bob,11.5,5.6)
 ctx.restore()
 if(phase>0)for(let j=0;j<64;j++){
  const a=project(drift-4.4-(j*1.937+time*3)%9,-3.39+.94*Math.sin(j),0)
  line(a,[a[0]-30,a[1]-6],'#c3faff58',2)
 }
 let cx=crane,cy=-.34,cz=2.96,carried=false
 if(job){
  const {i,slot,reverse,x,start}=job,t=reduced.matches?2.6:(now-start)/1000
  let a=[source(i),1.05,1.105],b=[slots[slot],-3.79,1.56]
  if(reverse)[a,b]=[b,a]
  const p=ramp(t,0,.45),q=ramp(t,1.15,1.84),r=ramp(t,2.23,2.6)
  cx=lerp(lerp(x,a[0],p),b[0],q);cy=lerp(lerp(lerp(-.34,a[1],p),b[1],q),-.34,r)
  cz=2.96+(a[2]-2.96)*(ramp(t,.45,.8)-ramp(t,.8,1.15))+(b[2]-2.96)*(ramp(t,1.84,2.23)-r)
  carried=t>=.8&&t<2.23
  if(!carried&&t<2.6)box(i,...(t<.8?[a[0],a[1],a[2]-.68]:[b[0],b[1],b[2]-.68]))
  if(t>=2.6){crane=cx;if(!reverse)hold[slot]=i;job=null;update();wake()}
 }
 for(let i=0;i<4;i++)if(!hold.includes(i)&&job?.i!==i)box(i,source(i),1.05,.425)
 hold.forEach((i,j)=>{if(i!==null)box(i,slots[j]+drift,-3.79,.88+bob)})
 sprite('gantry',cx,-.65,2.75,6.4,8)
 for(const dx of [-.67,.67])for(const dy of [-.19,.19])line(project(cx+dx,cy+dy,3.63),project(cx+dx,cy+dy,cz+.1),'#152538',1.65)
 line(project(cx-.93,cy,3.63),project(cx+.93,cy,3.63),'#f6ad35',10)
 if(carried)box(job.i,cx,cy,cz-.68)
 sprite('hook',cx,cy,cz,2,.97)
 if(!reduced.matches&&!raf)raf=requestAnimationFrame(draw)
}
function wake(){if(!raf)raf=requestAnimationFrame(draw)}
canvas.onclick=e=>{
 const r=canvas.getBoundingClientRect()
 for(let i=0;i<4;i++){
  const j=hold.indexOf(i),[x,y]=j<0?project(source(i),1.05,.765):project(slots[j],-3.79,1.22)
  if(Math.abs(1000*(e.clientX-r.left)/r.width-x)<64&&Math.abs(660*(e.clientY-r.top)/r.height-y)<44){choose(i);break}
 }
}
update()
new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(section)
document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake)
Promise.all(['quay','ship','gantry','hook','box0','box1','box2','box3'].map(k=>{let img=images[k]=new Image();img.src='workshop/'+k+'.webp';return img.decode()})).then(()=>{ready=true;wake()})
if(location.hash==='#port')requestAnimationFrame(()=>section.scrollIntoView({behavior:'instant'}))
})()
