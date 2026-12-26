(()=>{
const city=document.querySelector('.place-intro h1')?.textContent
const views={
 Hangzhou:['west-lake','city-jixian.webp','西湖','West Lake','Across the water, the lights of<br>Jixian Pavilion ripple in the dark.','Hyory Liu · Unsplash','https://unsplash.com/photos/n4018exJ9kw',''],
 Haining:['xiashi','huiyuan.webp','硖石灯彩','Huiyuan<br> Bridge','Beneath the rafters, a lantern<br>within a circle of lanterns.','Cangminzho','https://commons.wikimedia.org/wiki/File:灯映会源0527.jpg','4.0'],
 Zhoushan:['east-sea','huaniao.jpg','东海','Huaniao<br> Lighthouse','On the island of Huaniao, a light<br>guides ships through the archipelago.','Fayhoo','https://commons.wikimedia.org/wiki/File:North_Saddle_Island_Light.jpg','3.0']
}
if(!views[city])return
const [id,file,zh,name,desc,credit,link,cc]=views[city]
const s=document.createElement('section')
s.id=id;s.className='portrait27'
s.innerHTML=`<div class="words"><div class="ink" lang="zh">${zh}</div><h2>${name}</h2><p>${desc}</p></div><div class="photo27"><img src="assets/${file}" alt="${name.replace('<br>','')} · ${city}" loading="lazy"><canvas aria-hidden="true"></canvas></div><div class="byline">Animated photograph · <a href="${link}" target="_blank" rel="noopener">${credit}</a>${cc?' · <a href="https://creativecommons.org/licenses/by-sa/'+cc+'/">CC BY-SA '+cc+'</a>':''}</div>`
document.querySelector('.field-notes').before(s)
const pic=s.querySelector('img'),c=s.querySelector('canvas'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
const effect={
 Hangzhou:`
 float d=uv.y-.74;
 float edge=abs(uv.x-.5)-.055-.44*d;
 float mask=smoothstep(.0,.04,d)*smoothstep(.0,.02,edge);
 float f=uv.y*430.+sin(uv.x*45.+t*1.6)*1.7;
 float w=sin(f+t*3.)+.56*sin(1.8*f-t*2.1+uv.x*34.)+.27*sin(f*3.2+t);
 vec2 q=uv+mask*vec2(.0028*w,.014*w+.006*cos(f*.43+t*2.));
 vec3 col=texture2D(tex,q).rgb;
 col+=mask*vec3(.95,.76,.56)*pow(max(0.,w*.52),5.)*.24;
 `,
 Haining:`
 vec2 p=uv-vec2(.476,.355);
 float m=(1.-smoothstep(.17,.26,abs(p.x)))*smoothstep(.005,.078,p.y)*(1.-smoothstep(.44,.54,p.y));
 float a=m*(.032*sin(t*1.46)+.009*sin(t*2.92+.3));
 vec2 q=uv+(mat2(cos(a),sin(a),-sin(a),cos(a))*p-p)*vec2(.666,1.5);
 vec3 col=texture2D(tex,q).rgb;
 float glow=exp(-14.*length((q-vec2(.53,.603))*vec2(1.,.76)));
 col+=vec3(1.,.42,.095)*glow*(.34+.18*sin(t*2.25)+.065*sin(t*3.8));
 `,
 Zhoushan:`
 vec2 p=(uv-vec2(.479,.448))*vec2(1.,1.4);
 float sky=(1.-smoothstep(.59,.66,uv.y))*max(smoothstep(.155,.26,abs(p.x)),1.-smoothstep(.21,.32,uv.y));
 vec3 col=texture2D(tex,uv+vec2(.038*sin(t*.28)*sky,0.)).rgb;
 col=mix(col,vec3(dot(col,vec3(.3,.6,.1))),.46)*vec3(.48,.6,.72);
 float angle=sin(t*1.07);
 float power=pow(max(0.,cos(t*1.07)),24.);
 float beam=exp(-abs(p.y-angle*p.x*.08)/(.008+.12*abs(p.x)))*smoothstep(0.,.12,p.x*angle);
 col+=vec3(1.,.88,.6)*(.23*beam+.8*exp(-length(p)*9.)*power+exp(-length(p)*44.)*(.78+2.8*power));
 `
}
let visible=false,raf,last=0,clock=0,draw
function setup(){
 const gl=c.getContext('webgl',{alpha:false,antialias:false})
 if(!gl)return
 const prog=gl.createProgram()
 function shader(type,source){
  const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(prog,sh)
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 pos;varying vec2 v;void main(){v=pos*vec2(.5,-.5);gl_Position=vec4(pos,0.,1.);}')
 shader(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D tex; uniform vec2 crop; uniform float t;void main(){vec2 uv=v*crop+.5;${effect[city]}gl_FragColor=vec4(col,1.);}`)
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog)
 const attr=gl.getAttribLocation(prog,'pos')
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,pic)
 const time=gl.getUniformLocation(prog,'t'),crop=gl.getUniformLocation(prog,'crop')
 const resize=()=>{
  const scale=Math.min(devicePixelRatio,1920/c.clientWidth,2)
  c.width=c.clientWidth*scale;c.height=c.clientHeight*scale
  const ratio=c.width/c.height*pic.naturalHeight/pic.naturalWidth
  gl.viewport(0,0,c.width,c.height);gl.uniform2f(crop,Math.min(1,ratio),Math.min(1,1/ratio))
 }
 resize();new ResizeObserver(resize).observe(c)
 return t=>{gl.uniform1f(time,t);gl.drawArrays(gl.TRIANGLES,0,3)}
}
function frame(now){
 if(now-last>=32){clock+=Math.min(.08,(now-last)/1000);last=now;draw(clock)}
 raf=requestAnimationFrame(frame)
}
function update(){
 cancelAnimationFrame(raf);c.style.visibility='hidden'
 if(!visible||document.hidden||reduce.matches||!pic.naturalWidth)return
 draw??=setup()
 if(draw){last=performance.now();draw(clock);c.style.visibility='visible';raf=requestAnimationFrame(frame)}
}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(s)
pic.onload=update;document.addEventListener('visibilitychange',update);reduce.onchange=update
c.onwebglcontextlost=e=>{e.preventDefault();cancelAnimationFrame(raf);c.style.visibility='hidden'}
c.onwebglcontextrestored=()=>{draw=null;update()}
})()
