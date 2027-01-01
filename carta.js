const $=s=>document.querySelector(s), target=Date.parse('2027-01-01T00:00:00-05:00'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const lima=new Intl.DateTimeFormat('es-PE',{timeZone:'America/Lima',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'});
// Cuenta atrás hasta la medianoche peruana. Después se muestra la hora de Lima.
function clock(now){
 const n=Math.ceil((target-now)/1000);
 return n>0?[ [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0')).join(' : '),'Falta para 2027 · Lima, Perú']:[lima.format(now),'Hora de Lima, Perú'];
}
let previous = Date.now(), phase = 'initial';
const rand = (a,b) => a + Math.random() * (b-a);
const pick = colors => colors[Math.floor(Math.random()*colors.length)];
const gold = ['#ffb865','#ffd68f','#fff9db'];
const rose = ['#ff789d','#ffafaf','#ffe6bc','#fff7e0'];
const tau = 2 * Math.PI;

function tick() {
  const now = Date.now(), [value,label] = clock(now);
  if ($('#timer').textContent !== value) $('#timer').textContent = value;
  if ($('#label').textContent !== label) $('#label').textContent = label;
  if (previous < target && now >= target) festival(true);
  previous = now;
}

// Luces y pétalos en los márgenes. No pasan por encima de la carta.
function decorate() {
  const narrow = innerWidth < 650;
  for (let i=0; i<(narrow?28:96); i++) {
    const el = document.createElement('i');
    const size = i%4 ? rand(1,4) : rand(10,68);
    const color = pick(['#ffc27d','#ffdfb5','#f6979e']);
    el.style.cssText = `left:${rand(0,100)}%;top:${rand(0,100)}%;width:${size}px;height:${size}px;
      --speed:${rand(3,8)}s;--delay:${-rand(0,10)}s;
      background:${color}${size>5?'33':'ab'};box-shadow:0 0 12px ${color}66;
      filter:blur(${size>5?size*.14:.6}px)`;
    $('#lights').append(el);
  }
  for (let i=0; i<(narrow?9:24); i++) {
    const el = document.createElement('i');
    el.style.cssText = `left:${rand(0,100)}%;--size:${rand(6,16)}px;
      --speed:${rand(9,18)}s;--delay:${-rand(0,19)}s;filter:blur(${i%3?0:1.7}px)`;
    $('#petals').append(el);
  }
  const highlights={
    cover:[[13,7],[74,6],[90,16],[21,67],[82,79],[9,91],[59,75],[91,90],[41,9]],
    open:[[31,12],[73,9],[85,26],[29,44],[65,40],[47,55],[83,88]],
    party:[[17,9],[80,12],[12,29],[88,24],[32,33],[65,31],[12,74],[88,75]],
    head:[[15,28],[57,43],[83,23]],feet:[[11,28],[73,33],[80,22]]
  };
  for(const [name,points] of Object.entries(highlights)){
    points.forEach(([x,y],i)=>{
      const el = document.createElement('i');
      el.className = 'glint';
      el.style.cssText = `left:${x}%;top:${y}%;width:${i%3?3:4.6}cqw;aspect-ratio:1;
        animation-delay:${-i*.76}s;animation-duration:${3+i*.24}s`;
      $('.'+name).append(el);
    });
  }
}
decorate();

// Un solo lienzo para las estelas, las estrellas y los corazones.
const canvas = $('canvas'), ctx = canvas.getContext('2d');
let particles = [], frame = 0;
function resize(){
  const d = Math.min(2,devicePixelRatio||1);
  canvas.width = innerWidth*d;
  canvas.height = innerHeight*d;
  ctx.setTransform(d,0,0,d,0,0);
}
resize();
addEventListener('resize',resize);
function add(p) {
  if (reduced.matches || particles.length >= 480 || document.hidden) return;
  particles.push({start:performance.now(),life:1300,gravity:65,size:1.6,delay:0,...p});
  if (!frame) frame=requestAnimationFrame(draw);
}
const heart = new Path2D('M0 7 C-17 -4 -5 -12 0 -5 C5 -12 17 -4 0 7 Z');
function draw(t) {
  ctx.clearRect(0,0,innerWidth,innerHeight);
  particles = particles.filter(p=>{
    const k=(t-p.start-p.delay)/p.life;
    if(k<0) return true;
    if(k>=1) return false;
    const f=1-Math.pow(1-k,3), tail=1-Math.pow(1-Math.max(0,k-.04),3);
    const x=p.x+p.dx*f, y=p.y+p.dy*f+p.gravity*k*k;
    ctx.globalAlpha=Math.min(1,(1-k)*1.7);
    ctx.fillStyle=ctx.strokeStyle=p.color;
    if (p.heart) {
      ctx.save();
      ctx.translate(x+9*Math.sin(8*k+p.dx),y);
      ctx.rotate(.34*Math.cos(6*k+p.dx));
      const scale=p.size*Math.min(1,k*8)*Math.sqrt(1-k);
      ctx.scale(scale,scale);
      ctx.fill(heart);
      ctx.restore();
    } else {
      ctx.lineWidth=p.size*(1-.6*k);
      ctx.beginPath();
      ctx.moveTo(p.x+p.dx*tail,p.y+p.dy*tail+p.gravity*Math.pow(Math.max(0,k-.04),2));
      ctx.lineTo(x,y);
      ctx.stroke();
      ctx.globalAlpha*=.7+.3*Math.sin(k*34+p.dx);
      ctx.beginPath();
      ctx.arc(x,y,p.size*(1-k*.6),0,tau);
      ctx.fill();
    }
    return true;
  });
  ctx.globalAlpha=1;
  frame = particles.length?requestAnimationFrame(draw):0;
}

function burst(x,y,radius,palette=gold,delay=0,outline=false) {
  const count=radius<45?16:54;
  for(let i=0;i<count;i++) {
    const a=tau*i/count;
    const r=radius*(i%3?rand(.83,1):rand(.35,.63));
    const dx=outline?radius*Math.pow(Math.sin(a),3):r*Math.cos(a);
    const dy=outline?-radius*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16:r*Math.sin(a);
    add({x,y,dx,dy,color:pick(palette),size:rand(1,2.3),
      delay:delay+rand(0,45),life:radius<45?730:rand(1350,1700),gravity:radius*.42});
  }
}
function festival(midnight=false) {
  if(reduced.matches) return;
  const b=$('article').getBoundingClientRect(), w=b.width;
  const outside=b.left>110;
  const top=Math.max(0,b.top);
  const r=Math.min(112,w*.16);
  const left=outside?b.left*.53:b.left+w*.14;
  const right=innerWidth-left;
  const y=top+w*.19;
  burst(left,y,r,gold,0);
  burst(right,y*.88,r,rose,360);
  burst(left,y+r*.92,r*.74,rose,1130,true);
  burst(right,y+r*.75,r*.82,gold,1660,true);
  if (midnight || outside) {
    burst(left*.88,y+r*1.8,r*1.2,gold,2490);
    burst(innerWidth-left*.88,y+r*1.65,r*1.2,rose,2800);
  }
}
function hearts(x,y,n) {
  for(let i=0;i<n;i++){
    add({x,y,heart:true,color:pick(['#f3627b','#d72849','#ffaa99','#ffc070']),
      size:rand(.48,1.35),dx:rand(-105,105),dy:rand(-185,-55),gravity:-48,
      life:rand(1450,2240),delay:i*34});
  }
}
function show(id) {
  phase=id;
  particles=[];
  document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==id);
  $('#'+id+' h1, #'+id+' button')?.focus({preventScroll:true});
  window.scrollTo(0,0);
}
// Una sola pista para todas las escenas. El primer toque habilita el audio.
const music = $('#music'), sound = $('#sound');
let fadeId, musicStarted = false;
function updateSound(){
  const active = !music.paused && !music.error;
  sound.classList.toggle('on',active);
  sound.title = active ? 'Pausar música' : 'Reproducir música';
  sound.setAttribute('aria-label',sound.title);
  if (!active) cancelAnimationFrame(fadeId);
}
function playMusic(){
  sound.hidden=false;
  if (music.error) music.load();
  music.volume = 0.04;
  music.play().then(()=>{
    cancelAnimationFrame(fadeId);
    const begin = performance.now();
    function fade(t){
      if(music.paused) return;
      const progress = Math.min(1, Math.max(0,(t-begin)/1800));
      music.volume = 0.04 + 0.29*progress;
      if(progress<1) fadeId=requestAnimationFrame(fade);
    }
    fadeId=requestAnimationFrame(fade);
  }).catch(updateSound);
}
for (const event of ['play','pause','error']) music.addEventListener(event,updateSound);
sound.onclick=()=> music.paused || music.error ? playMusic() : music.pause();

function reveal() {
  if(phase!=='initial')return;
  phase='lifting';
  if (!musicStarted) { musicStarted = true; playMusic(); }
  $('.cover').classList.add('go');
  const b=$('.cover').getBoundingClientRect();
  burst(b.left+b.width*.5,b.top+b.height*.78,55,rose,30,true);
  setTimeout(()=>{
    show('opening');
    const box=$('.open').getBoundingClientRect();
    for(let i=0;i<70;i++) {
      add({x:box.left+box.width*rand(.39,.61),y:box.top+box.height*.54,
        dx:box.width*rand(-.3,.3),dy:-box.height*rand(.15,.51),gravity:18,
        life:rand(1100,1800),color:pick(gold),delay:rand(0,670)});
    }
  },reduced.matches?0:780);
  setTimeout(()=>{show('celebrate');festival()},reduced.matches?450:3030);
}
$('#start').onclick=$('.cover').onclick=reveal;
$('#read').onclick=()=>show('letter');
$('#again').onclick=()=>{$('.cover').classList.remove('go');show('initial')};
$('#wish').onclick=()=>{
  const el=$('#wish'), b=el.getBoundingClientRect();
  el.textContent='♥';
  hearts(b.left+b.width/2,b.top,20);
  setTimeout(()=>el.textContent='♡',2350);
};
document.addEventListener('click',e=>{
  if(e.target.closest('button,.cover,.paper'))return;
  burst(e.clientX,e.clientY,32,rose);
});
reduced.addEventListener('change',()=>{particles=[]});
tick();
setInterval(tick,500);
document.addEventListener('visibilitychange',tick);
