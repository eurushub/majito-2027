const $=s=>document.querySelector(s), target=Date.parse('2027-01-01T00:00:00-05:00'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const lima=new Intl.DateTimeFormat('es-PE',{timeZone:'America/Lima',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'});
// Cuenta atrás hasta la medianoche peruana. Después se muestra la hora de Lima.
function clock(now){
 const n=Math.ceil((target-now)/1000);
 return n>0?[ [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0')).join(' : '),'Falta para 2027 · Lima, Perú']:[lima.format(now),'Hora de Lima, Perú'];
}
let previous=Date.now(),phase='initial';
function tick(){const now=Date.now(), [value,label]=clock(now);$('#timer').textContent=value;$('#label').textContent=label;if(previous<target&&now>=target)festival(12);previous=now}
function show(id){phase=id;document.querySelectorAll('section').forEach(x=>x.hidden=x.id!==id);$('#'+id+' h1, #'+id+' button')?.focus({preventScroll:true});window.scrollTo(0,0)}
function reveal(){
 if(phase!=='initial')return;phase='lifting';$('.cover').classList.add('go');
 setTimeout(()=>{show('opening');festival(4)},reduced.matches?0:730);
 setTimeout(()=>{show('celebrate');festival(9)},reduced.matches?700:2650);
}
$('#start').onclick=$('.cover').onclick=reveal;
$('#read').onclick=()=>show('letter');
$('#again').onclick=()=>{$('.cover').classList.remove('go');show('initial')};
const canvas=$('canvas'),ctx=canvas.getContext('2d');let parts=[],running=false;
function resize(){let d=Math.min(2,devicePixelRatio);canvas.width=innerWidth*d;canvas.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0)}
resize();addEventListener('resize',resize);
function burst(x,y,size=1){
 if(reduced.matches)return;
 let color=['#ffb3ba','#ffdf87','#fff7e5','#ff715b'][Math.floor(Math.random()*4)];
 for(let i=0;i<54;i++){let a=i*2.4,r=(23+Math.random()*98)*size;parts.push({x,y,v:r*Math.cos(a),w:r*Math.sin(a),t:performance.now(),color:i%3?color:'#fff5c2'})}
 if(!running){running=true;requestAnimationFrame(draw)}
}
function draw(t){ctx.clearRect(0,0,innerWidth,innerHeight);parts=parts.filter(p=>{
 let k=Math.max(0,(t-p.t)/1350);if(k>=1)return false;
 let f=1-(1-k)**3,x=p.x+p.v*f,y=p.y+p.w*f+76*k*k;
 ctx.globalAlpha=(1-k)**1.3;ctx.strokeStyle=p.color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-p.v*.08*(1-k),y-p.w*.08*(1-k)-4*k);ctx.stroke();return true
 });running=parts.length>0;if(running)requestAnimationFrame(draw)}
function festival(n){let origin=phase;for(let i=0;i<n;i++)setTimeout(()=>{if(n!==12&&origin!==phase)return;let b=$('article').getBoundingClientRect();burst(b.left+b.width*(.12+.76*Math.random()),Math.min(innerHeight,b.height)*(.06+Math.random()*.35))},i*360)}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))burst(e.clientX,e.clientY,.4)});
tick();setInterval(tick,250);document.addEventListener('visibilitychange',tick);
