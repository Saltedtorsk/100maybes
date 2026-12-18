// The silhouette is decorative. Only the terminal marks encode results.
let stopBloom=()=>{};
function specimen(ch){
 const canvas=document.getElementById('bloom'),box=canvas.parentElement,ctx=canvas.getContext('2d'),tip=document.getElementById('tip'),legend=document.getElementById('legend');
 const P=Math.PI*2, C=500, dpr=1.5, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let phase=0,mode=0,paused=reduced,near=-1,focus=-1,frame=0,last=0;
 canvas.width=canvas.height=1000*dpr;
 function layer(){
  const el=document.createElement('canvas');el.width=el.height=canvas.width;
  const pen=el.getContext('2d');pen.scale(dpr,dpr);pen.translate(C,C);return pen
 }
 const p=layer(),fanSeeds=[];
 let highlight=null,highlighted=-1;
 let seed=5011+ch*39;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const xy=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r];
 function dot(p,x,y,r,col){p.beginPath();p.arc(x,y,r,0,P);p.fillStyle=col;p.fill()}
 function stroke(p,points,col,w){p.beginPath();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.lineWidth=w;p.strokeStyle=col;p.stroke()}
 const blue='#102b9f',ink='#142065',ice='#f7fbff',red='#f4431a',tips=[],fans=[];
 function spline(a,b,c,d,t){let u=1-t;return [0,1].map(i=>a[i]*u**3+3*b[i]*u*u*t+3*c[i]*u*t*t+d[i]*t**3)}
 function curve(p,a,b,c,d,color,width){p.beginPath();p.moveTo(...a);p.bezierCurveTo(...b,...c,...d);p.lineWidth=width;p.strokeStyle=color;p.stroke()}
 // Reticulate central disc, then ten asymmetric sprays of filaments.
 for(let i=0;i<960;i++){
  let a=P*i/960,r=130+18*Math.sin(a*10)+rnd()*39;
  curve(p,xy(16,a),xy(60,a+.68),xy(r-30,a-.15),xy(r,a+.18),'#223bbb46',rnd()*1.8);
  dot(p,...xy(r,a+.18),rnd()*2.2,blue);
 }
 function paintFan(p,j,fan){
  let a=P*j/10-P/4, turn=.15+.07*Math.sin(j*3.1+ch),root=xy(65,a-.4);
  for(let i=0;i<60;i++){
   let f=(i-29.5)/60,w=rnd(),R=250+w*95;
   curve(p,root,xy(140,a+f*.42-.36),xy(167,a+turn+f*.52),xy(R,a+turn+f*.38),'#193cc958',.6+w*1.35);
  }
  for(let l=0;l<10;l++){
   let t=(l-4.5)/9,ang=a+turn+t*.56+.009*(rnd()-.5),R=425+34*Math.cos(5*t+j*.55)+16*(rnd()-.5)-(l%2)*37;
   let B=xy(179,a-.16+t*.34),E=xy(R,ang),D=xy(300,a+turn+t*.44+.137*Math.sin(j*1.8+ch));
   if(fan){
    const rec={x:E[0],y:E[1],id:j*10+l};fan.push(rec);
    if(!ch||j===ch-1)tips.push(rec);
   }
   for(let z=0;z<8;z++){
    let u=(z-3.5)/4;
    curve(p,root,xy(162+15*u,a-.22+t*.41+.14*u),xy(299,a+turn+t*.44+.137*Math.sin(j*1.8+ch)+.05*u),E,'#143bb541',1.25);
   }
   for(let k=0;k<57;k++){
    let u=.3+.68*k/57, [x,y]=spline(root,B,D,E,u),[x2,y2]=spline(root,B,D,E,u+.005),phi=Math.atan2(y2-y,x2-x),w=(5+Math.sin(k/57*Math.PI)*18)*(.6+rnd()*.65);
    for(let s of [-1,1]){
     let m=phi+s*(.54+.53*rnd()),[qx,qy]=xy(w,m);
     stroke(p,[[x,y],[x+qx,y+qy]],k%3?'#1f47c888':'#0a1e86c0',.85+rnd()*.65);
     dot(p,x+qx,y+qy,.45+1.35*rnd(),k%7?'#1537ac99':'#3767fc');
     if(k%3===0){let a1=xy(w*.4,m+s*.9);stroke(p,[[x+.63*qx,y+.63*qy],[x+.63*qx+a1[0],y+.63*qy+a1[1]]],'#243dbbb5',.9)}
    }
   }
   curve(p,root,B,D,E,ink,2.1);curve(p,root,B,D,E,'#bccdff',.85)
  }
 }
 for(let j=0;j<10;j++){
  fanSeeds.push(seed);
  const fan=[];paintFan(p,j,fan);fans.push(fan)
 }
 for(let i=0;i<3200;i++){
  let a=rnd()*P,r=65+Math.pow(rnd(),.64)*318;
  dot(p,...xy(r,a),rnd()*1.2+.22, i%4?'#223eb75a':'#feffffa0')
 }
 for(let i=0;i<23;i++){
  let pts=[];for(let k=0;k<=400;k++){let a=P*k/400;pts.push(xy(52+i*2.35+9*Math.sin(a*10+i*.16),a+.017*i))}
  stroke(p,pts,i%3?'#d8e3ff9e':'#101b73',1.2);
 }
 dot(p,0,0,49,ink);for(let i=0;i<166;i++){let a=i*2.39996;dot(p,...xy(3.55*Math.sqrt(i),a),1.9,i%6?ice:'#98baff')}
 dot(p,0,0,14,red);dot(p,0,0,5,'#fff6dc');
 const setMode=m=>{
  mode=m;document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.mode===m));
  legend.innerHTML=m?'<i></i>Split peak <i class="navy"></i>Same peak <i class="mute"></i>Outside test':'<i></i>Shared peak <i class="navy"></i>Other peak';
  draw()
 }
 function draw(){
  ctx.setTransform(dpr,0,0,dpr,C*dpr,C*dpr);ctx.clearRect(-C,-C,1000,1000);ctx.rotate(phase);
  const selected=focus>=0?focus:ch-1;
  // Fade the full illustration uniformly. Replay the selected fan's exact
  // strokes once per selection, so curved edges need no angular masks.
  ctx.globalAlpha=selected<0?1:.32;
  ctx.drawImage(p.canvas,-C,-C,1000,1000);
  ctx.globalAlpha=1;
  if(selected>=0){
   if(highlighted!==selected){
    highlight??=layer();highlight.clearRect(-C,-C,1000,1000);
    seed=fanSeeds[selected];paintFan(highlight,selected);
    highlighted=selected;
   }
   ctx.drawImage(highlight.canvas,-C,-C,1000,1000);
  }
  for(let [j,fan] of fans.entries()){
   const hot=selected<0||selected===j;
   for(let t of fan){
    let r=DATA.entries[t.id],active=near===t.id&&(!ch||j===ch-1),col=mode?({split:red,same:ink}[r.state]||'#8694b8'):r.both?red:ink;
    let size=active?17:hot?10:5;
    dot(ctx,t.x,t.y,size+2.7,ice);dot(ctx,t.x,t.y,size,col);dot(ctx,t.x,t.y,size*.36,ice);
    if(active){ctx.beginPath();ctx.arc(t.x,t.y,24,0,P);ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke()}
   }
  }
 }
 function animate(now){if(!paused&&near<0&&focus<0&&now-last>45){phase+=.0015;last=now;draw()}frame=requestAnimationFrame(animate)}
 function point(e){
  const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*1000/b.width-C,y=(e.clientY-b.top)*1000/b.height-C;
  let min=ch?80:47,id=-1;
  for(let t of tips){const d=Math.hypot(x-(t.x*Math.cos(phase)-t.y*Math.sin(phase)),y-(t.y*Math.cos(phase)+t.x*Math.sin(phase)));if(d<min){min=d;id=t.id}}
  near=id;canvas.style.cursor=id<0?'default':'pointer';tip.hidden=id<0;
  if(id>=0){let r=DATA.entries[id];tip.textContent='#'+num(r.id)+'  '+r.a+' / '+r.b+' · '+(mode?states[r.state]:r.both?'Shared peak':'Other peak')}
  draw();return id
 }
 canvas.onpointermove=point;canvas.onpointerleave=()=>{near=-1;tip.hidden=true;draw()};canvas.onclick=e=>{let i=point(e);if(i>=0)location.hash='idea/'+(i+1)};
 document.querySelectorAll('[data-sector]').forEach(el=>{el.onmouseenter=el.onfocus=()=>{if(ch)near=+el.dataset.sector;else focus=+el.dataset.sector;draw()};el.onmouseleave=el.onblur=()=>{near=focus=-1;draw()}});
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(+b.dataset.mode));
 const play=document.getElementById('play');function sync(){play.textContent=paused?'Play':'Pause';play.setAttribute('aria-label',(paused?'Play':'Pause')+' rotation')}play.onclick=()=>{paused=!paused;sync()};sync();
 setMode(0);frame=requestAnimationFrame(animate);stopBloom=()=>cancelAnimationFrame(frame)
}
