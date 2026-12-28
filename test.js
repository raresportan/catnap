function test(){
 let checked=0
 function check(ok){if(!ok)throw Error('Failed in '+data.level+' at '+checked)}
 const at=(x,y)=>({clientX:x*scale+dx,clientY:y*scale+dy})
 for(let i=0;i<24;i++){
  start(i);buttons=[]
  let answer=solve();check(answer)
  for(let o of answer){
   let a=cats[o.i],[x,y,s]=place(a),[hx,hy]=shape(a.i,a.r)[0]
   onpointerdown(at(x+(hx+.5)*s,y+(hy+.5)*s))
   check(drag?.a===a)
   while(a.r!==o.r)turn()
   let end=at(X+u*o.x+drag.ox,Y+u*o.y+drag.oy)
   onpointermove(end);onpointerup(end)
   check(a.x===o.x&&a.y===o.y);checked++
  }
  check(win&&taken()===(1<<(n*n))-1)
  undo();check(!win);help();check(hint);help();check(win)
  reset();check(cats.every(a=>a.x===null))
 }
 data.done=[];start(0)
 const out=document.createElement('canvas');out.width=out.height=1024
 const old=c;c=out.getContext('2d')
 c.lineJoin=c.lineCap='round'
 rect(85,85,854,854,196,green)
 c.save();c.beginPath();c.roundRect(85,85,854,854,196);c.clip()
 oval(512,770,400,320,'#ffaa44',ink,28);c.restore()
 cat(cats[0],2000,2000,100,false,true)
 c=old
 return 'Passed '+checked+' placements '+out.toDataURL()
}
