(()=>{
 const city=document.querySelector('.place-intro h1')?.textContent
 if(!['Haining','Zhoushan'].includes(city))return
 const festival=city==='Haining',section=document.createElement('section')
 const [id,file,zh,seal,title,copy,alt]=festival?
 ['xiashi','xiashi','硖石灯彩','海宁','Xiashi lanterns','By day, bamboo and paper.<br>By night, a pattern of light.','Paper-cut illustration of a canal in Haining at night']:
 ['east-sea','isles','东海','舟山','East China Sea','From the islands of Zhoushan,<br>a beacon sweeps the strait.','Illustrated lighthouse above the waves of the East China Sea']
 section.id=id;section.className='city-art '+(festival?'festival':'beacon')
 section.innerHTML=`<img src="assets/${file}.webp" loading="lazy" alt="${alt}"><canvas aria-hidden="true"></canvas><div class="verse"><div class="ink-name" lang="zh">${zh}<small>${seal}</small></div><h2>${title}</h2><p>${copy}</p></div>`
 document.querySelector('.field-notes').before(section)
 const canvas=section.querySelector('canvas'),c=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const {sin,cos,PI}=Math
 function shine(x,y,r,rgb,power){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'rgba('+rgb+','+power+')');g.addColorStop(1,'rgba('+rgb+',0)')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function stroke(d,col,width){c.strokeStyle=col;c.lineWidth=width;c.stroke(new Path2D(d))}
 function ellipse(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()}
 function lantern(x,y,size,phase,t){
  const wind=.068*sin(t*1.66+phase)+.025*cos(t*2.4+phase)
  c.save();c.translate(x,0);c.rotate(wind)
  stroke('M0 -8V'+y,'#f1ae52',1.4)
  c.translate(0,y);c.scale(size,size)
  shine(0,0,225,'255,106,18',.47+.12*sin(t*2.7+phase))
  const grad=c.createRadialGradient(-10,2,1,0,0,108)
  for(const [p,col] of [[0,'#fff5ab'],[.48,'#ffae2a'],[.81,'#eb4511'],[1,'#8b1608']])grad.addColorStop(p,col)
  ellipse(0,0,106,91,grad)
  for(let i=-4;i<=4;i++){
   const a=i*8,b=i*32
   stroke(`M${a} -82 C${b} -68 ${b} 68 ${a} 82`,'#94230c99',1.6)
  }
  for(const d of [-1,1]){
   c.save();c.scale(1,d)
   stroke('M-69 68 Q0 53 69 68 M-74 62 Q0 47 74 62','#9a290e',2)
   c.fillStyle='#772012';c.fillRect(-38,81,76,16)
   c.fillStyle='#ffc15a';c.fillRect(-40,84,80,3);c.fillRect(-35,94,70,3)
   for(let i=-4;i<=4;i++)ellipse(i*13,72+i*i*.36,3,4,'#9a290e')
   c.restore()
  }
  for(let i=0;i<10;i++){
   c.save();c.rotate(i*PI/5);stroke('M0 0Q-17 -24 0 -40Q17 -24 0 0','#ad3617',2.5);c.restore()
  }
  ellipse(0,0,10,10,'#b43410');ellipse(0,0,6,6,'#ffdf71')
  c.translate(0,97);c.rotate(wind*1.8+.06*sin(phase+t*2))
  stroke('M0 0V26','#fcb745',3);ellipse(0,14,6,7,'#ffad38')
  for(let j=-6;j<=6;j++)stroke(`M${j} 23Q${j} 51 ${j*1.8+wind*95} ${93+4*cos(j*4)}`,j%3?'#dc4018':'#ff9329',2)
  c.restore()
 }
 let w,h,small,t=0,last,af,visible=false
 function lights(){
  if(small){
   c.save();c.translate(0,h*.35);c.scale(w/670,w/670)
   stroke('M-10 -30 Q336 30 680 -32','#b96c37',3)
   stroke('M142 -12V0 M543 -12V0','#efb056',1.4)
   lantern(142,151,.57,1,t);lantern(344,210,.79,2,t);lantern(543,140,.48,4,t);c.restore()
  }else{
   c.save();c.scale(w/1984,h/794)
   lantern(990,182,.62,1,t);lantern(1220,292,1.04,2,t);lantern(1460,213,.75,3,t);lantern(1660,148,.49,4,t)
   c.restore()
  }
  for(let i=0;i<49;i++){
   const x=(.34+.64*((i*13.73)%1)+.023*sin(t+i))*w,y=(1-(t*.056+i*.81)%1)*h
   const a=.45+.42*sin(i+t*1.7)
   ellipse(x,y,1.4,1.4,'rgba(255,201,105,'+a+')')
  }
 }
 function sea(){
  const H=small?.64*h:h,W=small?Math.max(w,H*2.5):w
  const x=(w-W)*.81+W*.773,y=h-H+H*.26
  const angle=t*.86+.55,span=cos(angle)*W*.88
  c.save();c.translate(x,y)
  const b=c.createLinearGradient(0,0,span||1,0)
  b.addColorStop(0,'#fff0bcb0');b.addColorStop(1,'#ffe6a000')
  c.fillStyle=b;c.beginPath();c.moveTo(0,-.014*H);c.lineTo(span,H*(.18*sin(angle)-.132));c.lineTo(span,H*(.18*sin(angle)+.132));c.lineTo(0,.014*H);c.fill()
  shine(0,0,H*(.14+.12*sin(angle)),'255,223,129',.72)
  shine(0,0,H*.043,'255,248,179',1);c.restore()
  for(let i=0;i<85;i++){
   const offset=(i*.61803399+t*.028)%1
   const y=h-H*(.178+.069*((i*13.51)%1)),x=(offset*.51-.06)*w
   const a=.36*Math.max(0,sin(t*2+i))*sin(PI*offset)
   ellipse(x,y,H*.024,.82,'rgba(255,233,185,'+a+')')
  }
  for(let i=0;i<90;i++){
   const p=(t*.61+i*.282)%1
   const x=w*(small?.49:.69)+H*(.074*(sin(i*87)-.65)+p*.075)
   const y=h-H*(.139+.016*cos(i)+.1*4*p*(1-p)*(.55+.42*sin(i)))
   ellipse(x,y,1.4,1.4,'rgba(255,255,255,'+(.71*sin(p*PI))+')')
  }
 }
 function draw(){c.clearRect(0,0,w,h);festival?lights():sea()}
 function tick(now){
  if(now-last>=32){t+=Math.min(.07,(now-last)/1000);last=now;draw()}
  af=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(af);last=performance.now()
  if(!visible||document.hidden)return
  w=section.clientWidth;h=section.clientHeight;small=matchMedia('(max-width:760px)').matches
  const d=Math.min(devicePixelRatio,2)
  canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0)
  draw();if(!motion.matches)af=requestAnimationFrame(tick)
 }
 new ResizeObserver(sync).observe(section)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(section)
 document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync)
})()
