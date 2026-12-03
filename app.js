const $ = id => document.getElementById(id);
const canvas = $('particles'), ctx = canvas.getContext('2d');
const art = document.createElement('canvas'); art.width=400; art.height=340;
const a=art.getContext('2d',{willReadFrequently:true});
const photo=new Image(); photo.src='assets/memory.jpg';
let particles=[], mode='idle', raf=0, timer=0, width=800, height=360;
const music=$('music'); music.volume=.55;
const togetherMessage='呆子要天天一起开心，有痛苦一起扛，顶不住了不要焦虑，来给我一🦶🏻( •︠ˍ•︡ )';
const albumPhotos=[...document.querySelectorAll('#album img')];
const albumLines=['呆子','要天天一起开心','有痛苦一起扛','顶不住了不要焦虑','来给我一🦶🏻( •︠ˍ•︡ )'];
const albumReady=Promise.all(albumPhotos.map(img=>img.decode().catch(()=>{})));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand=(a,b)=>a+Math.random()*(b-a), ease=t=>t*t*(3-2*t);
function poly(points,color){a.fillStyle=color;a.beginPath();points.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.closePath();a.fill()}
function cake(){
 a.clearRect(0,0,400,340);
 poly([[76,170],[200,121],[324,170],[200,223]],'#fff0c8');
 poly([[76,170],[200,223],[200,290],[76,237]],'#a96343');
 poly([[200,223],[324,170],[324,237],[200,290]],'#79452f');
 poly([[76,170],[200,223],[200,246],[176,235],[176,250],[151,239],[151,226],[126,215],[126,228],[102,217],[102,202],[76,191]],'#f9e7bf');
 poly([[200,223],[324,170],[324,192],[299,203],[299,216],[275,226],[275,212],[250,223],[250,239],[226,249],[226,235],[200,246]],'#dcc79e');
 poly([[76,218],[200,271],[200,280],[76,227]],'#d48c5b');
 poly([[200,271],[324,218],[324,227],[200,280]],'#af724e');
 [[117,170],[164,151],[225,151],[271,172],[220,198],[168,187]].forEach(([x,y])=>{a.fillStyle='#b64e42';a.fillRect(x,y,13,8);a.fillStyle='#ef8266';a.fillRect(x,y,7,4)});
 [[165,140],[231,155],[202,113]].forEach(([x,y],i)=>{a.fillStyle='#e7b16d';a.fillRect(x,y-41,9,44);a.fillStyle='#ffdf9d';a.fillRect(x,y-41,3,44);a.fillStyle='#fff1b0';a.fillRect(x,y-58,9,12);a.fillStyle='#eeb75a';a.fillRect(x+3,y-63,4,7)});
}
function rose(){
 a.clearRect(0,0,400,340);
 const rows=['       rrrr       ','     rrRRRRrr     ','    rRRppRRRRr    ','   rRRpPPpRppRr   ','   rRpPRRppPpRr   ','   rRpRrrRpPpRr   ','    rRRrRRpRRr    ','     rRRppRRr     ','      rrRRrr      ','        gg        ','        gg   gg   ','   gg   gggggg    ','    gggggggg      ','     ggggg        ','        gg        ','        gg        ','       gg         ','       gg         '];
 const colors={r:'#8c273e',R:'#d34a61',p:'#f0838c',P:'#ffb0a5',g:'#72a66c'};
 rows.forEach((row,y)=>[...row].forEach((c,x)=>{if(colors[c]){a.fillStyle=colors[c];a.fillRect(91+x*12,55+y*12,12,12)}}));
}
function points(type){
 if(type==='cake')cake(); else if(type==='rose')rose(); else {a.clearRect(0,0,400,340);a.drawImage(photo,20,25,360,270)}
 const data=a.getImageData(0,0,400,340).data, out=[];const step=type==='photo'?5:4;
 for(let y=0;y<340;y+=step)for(let x=0;x<400;x+=step){const i=(y*400+x)*4;if(data[i+3]>100)out.push({x:x-200,y:y-170,r:data[i],g:data[i+1],b:data[i+2],size:step})}
 // Stable shuffle makes the whole silhouette dissolve instead of wiping in rows.
 for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out;
}
let targets={};
function morph(type,instant=false){
 particles.forEach(p=>Object.assign(p,{x:p.tx,y:p.ty,r:p.tr,g:p.tg,b:p.tb,size:p.ts}));
 const next=targets[type], count=Math.max(particles.length,next.length);
 particles=Array.from({length:count},(_,i)=>{
  const old=particles[i%Math.max(1,particles.length)], dest=next[i%next.length];
  return {x:old?.x??rand(-300,300),y:old?.y??rand(-180,180),r:old?.r??dest.r,g:old?.g??dest.g,b:old?.b??dest.b,size:old?.size??4,tx:dest.x,ty:dest.y,tr:dest.r,tg:dest.g,tb:dest.b,ts:dest.size,ox:rand(-180,180),oy:rand(-150,150),delay:Math.random()*.15,visible:i<next.length};
 });
 if(instant)particles.forEach(p=>Object.assign(p,{x:p.tx,y:p.ty,r:p.tr,g:p.tg,b:p.tb,size:p.ts}));
 transitionAt=performance.now(); transitionDuration=instant?0:2400;
}
let transitionAt=0,transitionDuration=0;
function resize(){
 const rect=canvas.getBoundingClientRect();width=rect.width;height=rect.height;
 const dpr=Math.min(devicePixelRatio||1,2);canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);landscape();
 if(mode==='finished')draw(performance.now());
}
function draw(now){
 ctx.clearRect(0,0,width,height);const scale=Math.min(width/430,(height-16)/340,1.12), elapsed=now-transitionAt;
 const float=mode==='idle'?Math.sin(now/1100)*4:0;
 for(const p of particles){
  const t=transitionDuration?Math.min(1,Math.max(0,(elapsed/transitionDuration-p.delay)/(1-p.delay))):1;
  const e=ease(t), arc=Math.sin(t*Math.PI);
  const x=p.x+(p.tx-p.x)*e+p.ox*arc,y=p.y+(p.ty-p.y)*e+p.oy*arc;
  const r=Math.round(p.r+(p.tr-p.r)*e),g=Math.round(p.g+(p.tg-p.g)*e),b=Math.round(p.b+(p.tb-p.b)*e);
  ctx.globalAlpha=p.visible?1:1-e;ctx.fillStyle=`rgb(${r},${g},${b})`;
  const s=(p.size+(p.ts-p.size)*e)*scale+.4;ctx.fillRect(width/2+x*scale,height/2+y*scale+float,s,s);
 }ctx.globalAlpha=1;
 if(mode!=='finished')raf=requestAnimationFrame(draw);
}
function chapter(n){document.querySelectorAll('.chapters span').forEach((el,i)=>el.classList.toggle('active',i===n))}
function copy(heading,sub,kicker){$('title').textContent=heading;$('subtitle').textContent=sub;$('eyebrow').textContent=kicker}
function finish(){$('together-note').textContent=togetherMessage;$('together-note').hidden=false;mode='finished';document.body.classList.add('finished');chapter(2);copy('生日快乐','愿你的每一天，都有我在(爱你版)','HAPPY BIRTHDAY TO YOU');$('hint').textContent='我们的故事会继续，今年就留在这里。';canvas.style.opacity='0';cancelAnimationFrame(raf)}
function play(){
 if(mode==='playing')return;
 clearTimeout(timer);cancelAnimationFrame(raf);document.body.classList.remove('finished');canvas.style.opacity='1';mode='playing';chapter(0);
 morph('cake',true);copy('先许一个小小的愿望','然后一步步实现','MAKE A WISH');$('hint').textContent='愿望准备好了，就一起出发！';
 raf=requestAnimationFrame(draw);
 if(reduced){startMemories();return}
 timer=setTimeout(()=>{chapter(1);copy('Happy Brithday Nora','。','A ROSE, JUST FOR YOU');morph('rose');
  timer=setTimeout(startMemories,6500);
 },5500);
}
async function startMemories(){
 await albumReady;
 mode='album';chapter(2);cancelAnimationFrame(raf);
 canvas.style.opacity='0';
 document.body.classList.add('album-playing');
 $('album').setAttribute('aria-hidden','false');
 $('hint').textContent='把日常的小事，都变成我们的回忆。';
 let index=0;
 function show(){
  albumPhotos.forEach((img,i)=>{img.classList.toggle('visible',i===index);img.setAttribute('aria-hidden',String(i!==index))});
  copy(albumLines[index],'每一年，都一起走。','OUR LITTLE MOMENTS');
  $('album-caption').textContent=albumLines[index];
  index++;
  timer=setTimeout(index<albumPhotos.length?show:closeAlbum,4500);
 }
 show();
}
function closeAlbum(){
 document.body.classList.remove('album-playing');
 $('album').setAttribute('aria-hidden','true');
 copy('希望你越来越好，一切顺利','身体健康，幸福开心。','Enjoy our MEMORY');
 if(reduced){morph('photo',true);finish();return}
 mode='playing';canvas.style.opacity='1';morph('photo');
 raf=requestAnimationFrame(draw);
 timer=setTimeout(finish,5000);
}
function soundState(playing,label){
 $('sound').textContent=label|| (playing?'暂停音乐 · Snow on the Beach':'开启音乐 · Snow on the Beach');
 $('sound').setAttribute('aria-pressed',String(playing));
}
async function startMusic(){
 try{await music.play();soundState(true)}
 catch(error){soundState(false,error.name==='NotAllowedError'?'开启音乐 · Snow on the Beach':'音乐暂时无法播放')}
}
$('sound').onclick=()=>{if(music.paused)startMusic();else {music.pause();soundState(false)}};
music.addEventListener('ended',()=>soundState(false,'音乐已结束 · Snow on the Beach'));
music.addEventListener('error',()=>soundState(false,'音乐待添加 · Snow on the Beach'));
// Call play() directly inside the click gesture so mobile browsers allow sound.
$('enter').onclick=()=>{
 if(mode!=='opening')return;
 $('enter').disabled=true;
 startMusic();
 document.body.classList.remove('opening');
 $('opening').classList.add('leaving');
 play();
 setTimeout(()=>{$('opening').hidden=true},reduced?0:1200);
};
function landscape(){
 const c=$('landscape'),dpr=Math.min(devicePixelRatio||1,2),w=innerWidth,h=innerHeight;c.width=w*dpr;c.height=h*dpr;const b=c.getContext('2d');b.scale(dpr,dpr);
 const sky=b.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#101c2c');sky.addColorStop(.65,'#20373b');sky.addColorStop(1,'#415545');b.fillStyle=sky;b.fillRect(0,0,w,h);
 let seed=520520;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<90;i++){const x=rng()*w,y=rng()*h*.72,s=rng()>.9?3:2;b.fillStyle=`rgba(220,232,195,${rng()*.5+.15})`;b.fillRect(x,y,s,s)}
 b.fillStyle='#f6e9bb';b.fillRect(w*.86,95,35,35);b.fillStyle='#172735';b.fillRect(w*.86-7,88,30,31);
 function hills(base,color,block,max){b.fillStyle=color;for(let x=0;x<w;x+=block){const top=Math.floor((base-rng()*max)/block)*block;b.fillRect(x,top,block,h-top)}}
 hills(h*.88,'#263d3e',60,100);hills(h*.96,'#203b37',45,100);
 const size=32;for(let x=0;x<w;x+=size){const top=h-32-Math.floor(rng()*2)*size;b.fillStyle='#496447';b.fillRect(x,top,size,8);b.fillStyle='#334930';b.fillRect(x,top+8,size,24);b.fillStyle='#352f29';b.fillRect(x,top+32,size,80);b.fillStyle='#ffffff06';b.fillRect(x+4,top+12,10,7)}
}
window.addEventListener('resize',resize);
async function begin(){
 resize();
 try{await photo.decode()}
 catch{$('hint').textContent='照片加载失败，请刷新重试。';$('opening').hidden=true;document.body.classList.remove('opening');return}
 try{await $('starlight').decode()}catch{/* Keep the opening caption on the night sky if its image fails. */}
 targets={cake:points('cake'),rose:points('rose'),photo:points('photo')};
 mode='opening';
 $('enter').disabled=false;
 $('enter').setAttribute('aria-busy','false');
}
begin();
