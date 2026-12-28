const canvas=document.querySelector('canvas');let c=canvas.getContext('2d'),pi=Math.PI,
ink='#542d27',cream='#fff1cb',green='#276965',red='#cb5034'
const coats=[
 ['#ffa438','#ce5927','#fff1ce'],['#596078','#34334a','#fff2dd'],
 ['#ffedcd','#ac6137','#fff9ec'],['#c08561','#74443c','#ffe1b9'],
 ['#aabbcf','#67758f','#fff4dc'],['#ffce87','#dd7741','#fff7db']]
let pillows=[]
let data=window.saved||{level:0,done:[],mute:false},cats,n,toys,u,X,Y,historyStack,drag,hint,menu=false,win=false,buttons=[],t=0,mx=0,my=0,scale,dx,dy,ac,wonAt,notice='',expires=0
function save(){
 data.state=snapshot()
 window.webkit?.messageHandlers.save.postMessage(JSON.stringify(data))
}
function sound(freq,dur=.24,delay=0,volume=.07){
 if(data.mute||!ac)return
 let o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+delay
 o.type='sine';o.frequency.value=freq;o.connect(g);g.connect(ac.destination)
 g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(volume,a+.018);g.gain.exponentialRampToValueAtTime(.0001,a+dur)
 o.start(a);o.stop(a+dur)
}
let beat=0
setInterval(()=>{
 if(!ac||document.hidden||data.mute)return
 let bass=[130.81,110,87.31,98][(beat>>3)%4]
 if(beat%4===0){sound(bass,2,0,.035);sound(bass*1.5,1.8,.12,.021)}
 let note=[0,392,523,0,659,0,587,523,440,0,330,392,0,0,330,0,349,440,523,0,0,659,587,0,392,0,294,330,392,0,0,0][beat++%32]
 if(note)sound(note,1.1,0,.018)
},410)
function resize(){
 let d=Math.min(devicePixelRatio,2)
 canvas.width=innerWidth*d;canvas.height=innerHeight*d
 canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px'
 scale=Math.min(innerWidth/1440,innerHeight/900)
 dx=(innerWidth-1440*scale)/2;dy=(innerHeight-900*scale)/2
 c.setTransform(scale*d,0,0,scale*d,dx*d,dy*d)
 c.lineJoin=c.lineCap='round'
}
onresize=resize;resize()
function shape(i,r){
 let a=levels[data.level][2][i].map(([x,y])=>{
  for(let k=0;k<r;k++) [x,y]=[-y,x]
  return [x,y]
 })
 let l=Math.min(...a.map(p=>p[0])),b=Math.min(...a.map(p=>p[1]))
 return a.map(([x,y])=>[x-l,y-b])
}
const extent=(a,k)=>1+Math.max(...a.map(p=>p[k]))
function start(level,state){
 data.level=level;[n,toys]=levels[level];u=528/n;X=456;Y=180
 pillows=levels[level][2].slice(0,level<12?0:1+Math.floor((level-12)/3)).map(p=>p[0])
 cats=levels[level][2].map((p,i)=>{
  let r=initial(i)
  return {i,r,x:null,y:null,color:(i+level)%6}
 })
 historyStack=[];menu=win=false;drag=hint=null;notice=''
 if(state)restore(state)
 win=cats.every(a=>a.x!==null);wonAt=-10
}
const snapshot=()=>cats.map(({x,y,r})=>[x,y,r])
function restore(state){cats.forEach((a,i)=>[a.x,a.y,a.r]=state[i]);win=false;hint=null}
start(data.level,data.state)
function mask(a,x,y){
 let m=0
 for(let [i,j] of a){
  i+=x;j+=y
  if(i<0||j<0||i>=n||j>=n)return -1
  m|=1<<(j*n+i)
 }
 return m
}
function fits(p,x,y){
 let m=mask(p,x,y)
 if(m<0)return -1
 let head=1<<((p[0][1]+y)*n+p[0][0]+x)
 return (mask(pillows,0,0)&m&~head)?-1:m
}
function taken(skip){
 return cats.reduce((m,a)=>a===skip||a.x===null?m:m|mask(shape(a.i,a.r),a.x,a.y),mask(toys,0,0))
}
function solve(){
 let sets=cats.filter(a=>a.x===null).map(a=>{
  let options=new Map()
  for(let k=0;k<4;k++){
   let r=(a.r+k)%4,p=shape(a.i,r)
   for(let x=0;x<n;x++)for(let y=0;y<n;y++){
    let m=fits(p,x,y)
    if(m>0&&!options.has(m))options.set(m,{i:a.i,x,y,r,m})
   }
  }
  return [...options.values()]
 })
 function search(left,bits){
  if(!left.length)return []
  let valid=left.map(set=>set.filter(o=>!(o.m&bits))).sort((a,b)=>a.length-b.length)
  for(let o of valid[0]){
   let rest=search(valid.slice(1),bits|o.m)
   if(rest)return [o,...rest]
  }
 }
 return search(sets,taken())
}
function help(){
 if(hint){let a=cats[hint.i];historyStack.push(snapshot());Object.assign(a,{x:hint.x,y:hint.y,r:hint.r});finish();return}
 hint=solve()?.[0]
 say(hint?'Hint again to tuck this cat in':'No fit left. Take a cat out or undo.')
}
function say(s){notice=s;expires=t+4}
function finish(){
 hint=null;notice='';win=cats.every(a=>a.x!==null)
 if(win){
  wonAt=t
  if(!data.done.includes(data.level))data.done.push(data.level)
  ;[392,494,587,784,988].forEach((v,i)=>sound(v,.8,i*.115))
 }else sound(440)
 save()
}
function place(a){
 let p=shape(a.i,a.r),w=extent(p,0),h=extent(p,1)
 if(drag?.a===a)return [mx-drag.ox,my-drag.oy,u]
 if(a.x!==null)return [X+a.x*u,Y+a.y*u,u]
 let s=Math.min(u,337/w,(n===4?275:201)/h)
 return [(a.i%2?1222:218)-s*w/2,(n===4?304+301*(a.i>>1):237+217*(a.i>>1))-s*h/2,s]
}
function path(fill,stroke,width=2){
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function rect(x,y,w,h,r,f,b,l){c.beginPath();c.roundRect(x,y,w,h,r);path(f,b,l)}
function oval(x,y,w,h,f,b,l,rot=0){c.beginPath();c.ellipse(x,y,w,h,rot,0,2*pi);path(f,b,l)}
function line(points,b,l){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));path(null,b,l)
}
function arc(x,y,r,a,b,color,w){c.beginPath();c.arc(x,y,r,a,b);path(null,color,w)}
function label(str,x,y,size,color=ink,bold=700,font='Avenir Next'){
 c.font=bold+' '+size+'px "'+font+'",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(str,x,y)
}
function shadow(v){c.shadowColor=v?'#49201666':'transparent';c.shadowBlur=v*scale*devicePixelRatio;c.shadowOffsetY=v*.65*scale*devicePixelRatio}
function paw(x,y,s,color){
 c.save();c.translate(x,y);c.scale(s,s)
 oval(0,5,8,6,color)
 for(let i=-1;i<=1;i++)oval(i*8,-5+Math.abs(i)*3,3.3,4.7,color,null,0,i*.42)
 c.restore()
}
function cat(a,xx,yy,s,active=false,icon=false){
 let p=shape(a.i,a.r).map(([x,y])=>[50+x*100,50+y*100]),[base,dark,white]=coats[a.color]
 c.save();c.translate(xx,yy);c.scale(s/100,s/100)
 let border=a.color===1?'#302536':'#60352b'
 // A continuous contour shared by the coat, the edge light and the stripes.
 let cells=new Set(p.map(([x,y])=>[x-50,y-50]+''))
 let edges=new Map()
 for(let [x,y] of p){
  x-=50;y-=50
  let corners=[[x,y],[x+100,y],[x+100,y+100],[x,y+100]]
  ;[[0,-100],[100,0],[0,100],[-100,0]].forEach(([i,j],k)=>{
   if(!cells.has([x+i,y+j]+''))edges.set(corners[k]+'',corners[(k+1)%4])
  })
 }
 let q=[],v=edges.values().next().value
 do{q.push(v);v=edges.get(v+'')}while(v!==q[0]&&q.length<30)
 let outline=new Path2D()
 for(let i=0;i<q.length;i++){
  let [x,y]=q[i], [b,d]=q[(i+1)%q.length],[e,f]=q[(i+2)%q.length]
  if(!i)outline.moveTo((x+b)/2,(y+d)/2)
  outline.arcTo(b,d,e,f,(b-x)*(f-d)-(d-y)*(e-b)>0?41:14)
 }
 outline.closePath()
 shadow(active?24:9);c.fillStyle=base;c.fill(outline);shadow(0)
 c.save();c.clip(outline)
 c.lineWidth=24;c.strokeStyle='#7c362733';c.stroke(outline)
 c.translate(0,6);c.lineWidth=16;c.strokeStyle='#fffbda55';c.stroke(outline);c.translate(0,-6)
 for(let j=1;j<p.length;j++){
  let [x,y]=p[j], [b,d]=p[j-1]
  c.save();c.translate(x,y);c.rotate(Math.atan2(y-d,x-b))
  if(a.color===2||a.color===3){
   oval(-7,-41,41,26,dark);oval(26,43,33,23,a.color===2?'#484050':white)
  }else for(let k=-1;k<=1;k++){
   oval(k*19,-49,7,30-8*Math.abs(k),dark,null,0,k*.22)
   oval(k*18,50,6,23-6*Math.abs(k),dark,null,0,-k*.22)
  }
  for(let k=0;k<4;k++)line([[k*8-27,5+k%2*4],[k*8-24,2+k%2*4]],'#fff9cd77',2)
  c.restore()
 }
 let sheen=c.createLinearGradient(0,0,65,extent(shape(a.i,a.r),1)*100)
 sheen.addColorStop(0,'#fff2bf55');sheen.addColorStop(.5,'#ffdea800');sheen.addColorStop(1,'#69153030')
 c.fillStyle=sheen;c.fill(outline)
 c.restore();c.lineWidth=4;c.strokeStyle=border;c.stroke(outline)
 let [tx,ty]=p.at(-1),[bx,by]=p.at(-2)
 c.save();c.translate(tx,ty);c.rotate(Math.atan2(ty-by,tx-bx))
 for(let [w,col] of [[25,border],[19,dark]]){
  c.beginPath();c.moveTo(-44,28);c.bezierCurveTo(22,51,48,-17,9,-20);c.bezierCurveTo(-15,-22,-25,-4,-18,5+3*Math.sin(t*2+a.i));path(null,col,w)
 }
 oval(-17,4+3*Math.sin(t*2+a.i),9.5,11,white)
 c.restore()
 let [x,y]=p[0]
 if(icon){c.restore();c.save();c.translate(512,525);c.scale(8.7,8.7)}else c.translate(x,y+1.6*Math.sin(t*2+a.i));c.rotate(.085*Math.sin(2+a.i*9))
 for(let k of [-1,1]){
  oval(k*22,34,16,12,white,border,3)
  for(let i of [-1,1])line([[k*22+i*4,40],[k*22+i*4,45]],border,1.6)
 }
 c.beginPath();c.moveTo(-43,-9)
 c.bezierCurveTo(-48,-55,-42,-57,-18,-34);c.quadraticCurveTo(0,-39,18,-34)
 c.bezierCurveTo(42,-57,48,-55,43,-9);c.bezierCurveTo(56,44,-56,44,-43,-9)
 c.closePath();path(base,border,3.6)
 c.save();c.clip()
 oval(0,22,32,17,white)
 for(let k=-1;k<=1;k++)oval(k*11,-36,4,19-Math.abs(k)*5,dark,null,0,k*.17)
 c.restore()
 for(let k of [-1,1]){
  line([[k*27,-29],[k*37,-37],[k*37,-23],[k*27,-29]],'#ed8974',4)
  oval(k*27,8,9,5,'#ff887baf')
  if(active){oval(k*18,-4,8,10,'#311f26');oval(k*18-2,-7,3,3,'white')}
  else arc(k*18,-6,8,.35,pi-.35,a.color===1?cream:'#39212a',3.6)
  arc(k*5,9,5,0,pi,ink,2)
  for(let j=0;j<2;j++)line([[k*35,9+j*5],[k*51,6+j*11]],border,1.8)
 }
 oval(0,7,4.5,3.2,'#ac5046')
 c.restore()
}
function box(){
 shadow(24);rect(427,151,586,598,20,'#965033',ink,4);shadow(0)
 rect(426,146,588,590,18,'#e6a054',ink,4)
 rect(433,152,574,577,15,'#ffcb7d','#ffe8a6',4)
 rect(448,170,544,546,11,'#974d2e','#87442a',4)
 rect(451,186,538,526,8,'#c58148')
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  let x=X+i*u,y=Y+j*u
  rect(x+3,y+3,u-6,u-6,13,'#edb974','#a05a35',2)
  rect(x+5,y+7,u-10,u-12,11,'#eab16d')
  paw(x+u/2,y+u/2,1.3,'#b7774480')
 }
 for(let x of [440,1000])for(let y of [159,723])line([[x,y],[x+(x<720?10:-10),y+(y<400?12:-12)]],'#b87440',3)
 for(let x of [493,879]){
  c.save();c.translate(x,727);c.rotate(-.07)
  rect(0,-14,68,35,1,'#ffedafbb');c.restore()
 }
 for(let [i,j] of pillows){
  c.save();c.translate(X+(i+.5)*u,Y+(j+.5)*u);c.rotate(-.08)
  shadow(5);rect(-46,-36,92,72,16,'#3b998f',green,3);shadow(0)
  c.setLineDash([5,4]);rect(-40,-30,80,60,12,null,cream,2);c.setLineDash([])
  label('Zz',0,0,28,cream);c.restore()
 }
 for(let [i,j] of toys){
  let x=X+(i+.5)*u,y=Y+(j+.5)*u
  shadow(7);oval(x,y,42,42,red,ink,3);shadow(0)
  c.save();c.translate(x,y)
  for(let k=0;k<3;k++){
   c.rotate(2*pi/3)
   for(let j=0;j<4;j++)arc(0,40,44+j*6,4.05,5.25,'#ff9970',3)
  }
  c.restore()
 }
}
function target(){
 let a=drag.a,[x,y]=place(a)
 return {i:a.i,r:a.r,x:Math.round((x-X)/u),y:Math.round((y-Y)/u)}
}
function legal(o){
 let m=fits(shape(o.i,o.r),o.x,o.y)
 return m>0&&!(taken(cats[o.i])&m)
}
function button(x,y,w,h,str,fn,col=cream,size=22){
 let hover=Math.abs(mx-x)<w/2&&Math.abs(my-y)<h/2
 buttons.push({x,y,w,h,fn})
 rect(x-w/2,y-h/2+5,w,h,h/2,'#733e2d',ink,3)
 if(hover)y-=3
 rect(x-w/2,y-h/2,w,h,h/2,col,ink,3)
 label(str,x,y+1,size,col===cream?ink:cream)
}
function undo(){
 if(historyStack.length){restore(historyStack.pop());sound(330);save()}
 else say('Nothing to undo yet')
}
function reset(){
 historyStack.push(snapshot());cats.forEach((a,i)=>{a.x=a.y=null;a.r=initial(i)})
 finish()
}
function initial(i){
 let r=(data.level*3+i*3+1)%4
 if(n===5&&extent(shape(i,r),1)>2&&extent(shape(i,r),0)<=2)r=(r+1)%4
 return r
}
function go(l){start(l);save()}
function audioToggle(){data.mute=!data.mute;save();sound(660)}
function draw(time){
 t=time/1000;buttons=[]
 c.clearRect(-dx/scale,-dy/scale,innerWidth/scale,innerHeight/scale)
 box()
 c.save();c.translate(720,75);c.rotate(-.035)
 c.font='800 96px "Avenir Next"';c.textAlign='center';c.textBaseline='middle'
 for(let [width,col,off] of [[17,ink,6],[14,ink,0],[1,cream,0]]){
  c.strokeStyle=col;c.lineWidth=width;c.strokeText('Catnap',0,off)
 }
 c.fillStyle=cream;c.fillText('Catnap',0,0)
 for(let k of [-1,1]){
  c.save();c.translate(216*k,5);c.rotate(k*.47);paw(0,0,2.4,ink);paw(0,0,1.95,cream);c.restore()
 }
 c.restore()
 for(let a of cats)if(a!==drag?.a)cat(a,...place(a))
 let ghost=drag?target():hint
 if(ghost){
  let good=legal(ghost)
  for(let [x,y] of shape(ghost.i,ghost.r)){
   x+=ghost.x;y+=ghost.y
   if(x>=0&&y>=0&&x<n&&y<n)rect(X+x*u+5,Y+y*u+5,u-10,u-10,15,good?'#84ddacaa':'#ff584877',good?green:red,4)
  }
  if(!drag){
   let a=cats[ghost.i],[x,y,s]=place(a),p=shape(a.i,a.r)
   label('▼',x+extent(p,0)*s/2,y-22+5*Math.sin(t*5),31,green)
  }
 }
 if(!menu&&!win){
  let msg=t<expires?notice:pillows.length?'Put a head on every pillow   •   Click to turn   •   Drag to place':'Drag cats into the box    •    Click to turn    •    Space while holding'
  rect(369,758,702,38,19,'#fff0cddd')
  label(msg,720,778,19)
  button(440,840,180,56,'☰   Box '+(data.level+1)+' / 24',()=>menu=true,green,20)
  button(606,840,126,56,'Undo',undo)
  button(746,840,126,56,'Reset',reset)
  button(886,840,126,56,hint?'Tuck in':'Hint',help,red)
  button(1026,840,126,56,data.mute?'♪  Off':'♫  On',audioToggle)
 }
 if(drag)cat(drag.a,...place(drag.a),true)
 for(let i=1;i<=38;i++){
  let x=(i*313+t*6)%1440,y=(i*153+900-t*(3+i%5)%900)%900
  oval(x+12*Math.sin(i+t),y,2,2,'#fffbd387')
 }
 if(menu){
  rect(-1000,-1000,4000,4000,0,'#351c1fb0')
  rect(337,142,766,616,40,cream,ink,5)
  label('Choose a box',720,214,44)
  label(data.done.length+' of 24 packed',720,266,21,green)
  levels.forEach((_,i)=>button(448+i%6*109,345+84*Math.floor(i/6),84,60,''+(i+1),()=>go(i),data.done.includes(i)?green:i===data.level?red:'#fff1cb'))
  button(720,690,196,54,'Back',()=>menu=false)
 }else if(win){
  for(let a of cats){
   let [x,y]=shape(a.i,a.r)[0]
   label('z',X+(x+.85)*u,Y+(y+.13)*u+7*Math.sin(t*2+a.i),28,cream)
  }
  let next=levels.findIndex((_,i)=>!data.done.includes((i+data.level+1)%24))
  button(491,828,145,60,'Boxes',()=>menu=true)
  button(665,828,167,60,'Replay',()=>go(data.level))
  button(911,828,292,60,next<0?'All 24 packed!':'Next box   →',()=>next<0?menu=true:go((data.level+1+next)%24),green)
  if(t-wonAt<3)for(let i=0;i<80;i++){
   let f=t-wonAt
   rect(720+Math.sin(i*17)*f*400,450-(300+i%19*28)*f+390*f*f,9,16,3,[cream,green,red][i%3])
  }
 }
 canvas.style.cursor=drag?'grabbing':hitButton()?'pointer':!menu&&!win&&hitCat()?'grab':'default'
 requestAnimationFrame(draw)
}
const hitButton=()=>buttons.find(b=>Math.abs(mx-b.x)<b.w/2&&Math.abs(my-b.y)<b.h/2)
const hitCat=()=>cats.find(a=>{
 let [x,y,s]=place(a)
 return shape(a.i,a.r).some(([i,j])=>Math.floor((mx-x)/s)===i&&Math.floor((my-y)/s)===j)
})
function pointer(e){mx=(e.clientX-dx)/scale;my=(e.clientY-dy)/scale}
function wake(){ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}
onpointerdown=e=>{
 wake();pointer(e)
 if(drag)return
 let b=hitButton()
 if(b){buttons=[];sound(550,.12);b.fn();return}
 if(win||menu)return
 let a=hitCat()
 if(!a)return
 let [x,y,s]=place(a)
 hint=null;notice=''
 drag={a,ox:(mx-x)*u/s,oy:(my-y)*u/s,x:mx,y:my,before:snapshot(),turned:false}
 sound(294,.16)
}
onpointermove=pointer
function turn(){
 let a=drag.a,h=extent(shape(a.i,a.r),1)
 ;[drag.ox,drag.oy]=[h*u-drag.oy,drag.ox]
 a.r=(a.r+1)%4;drag.turned=true;sound(523,.16)
}
onpointerup=e=>{
 if(!drag)return
 pointer(e)
 let {a,x,y,before,turned}=drag
 if(Math.hypot(mx-x,my-y)<6&&!turned){
  turn()
  if(a.x!==null&&!legal(a)){restore(before);drag=null;say('Lift the cat out to turn it');return}
 }else{
  let o=target()
  if(legal(o)){a.x=o.x;a.y=o.y}
  else if(mx<X||my<Y||mx>X+528||my>Y+528)a.x=a.y=null
  else {restore(before);drag=null;sound(155);return}
 }
 historyStack.push(before);drag=null;finish()
}
onblur=onpointercancel=()=>{if(drag){restore(drag.before);drag=null}}
onkeydown=e=>{
 if(e.repeat)return
 wake()
 if(drag){if(e.code==='Space'||e.key==='r')turn();if(e.key==='Escape')onblur();return}
 if(e.key==='Escape')menu=!menu
 else if(e.key==='m')audioToggle()
 else if(!menu){
  if(e.key==='z')undo()
  if(e.key==='r')reset()
  if(e.key==='h'&&!win)help()
 }
}
requestAnimationFrame(draw)
