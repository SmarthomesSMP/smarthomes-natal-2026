// SMARTHOMES Christmas 2026 — lightweight, dependency-free interaction.
const $=s=>document.querySelector(s), screens=["#welcome","#videoScreen","#finalScreen"];
const initialLang = new URLSearchParams(location.search).get("lang");
let english=initialLang === "en", selected=false, soundOn=false, audioCtx=null, musicTimer=null, musicStep=0, musicGain=null, videoReady=false;
function show(id){screens.forEach(s=>$(s).classList.toggle("active",s===id));window.scrollTo({top:0,behavior:"smooth"});}
function flakes(){const root=$("#snow");for(let i=0;i<42;i++){let f=document.createElement("span");f.className="flake";f.textContent=Math.random()>.5?"✦":"•";f.style.left=Math.random()*100+"%";f.style.animationDuration=(7+Math.random()*12)+"s";f.style.animationDelay=(-Math.random()*18)+"s";f.style.fontSize=(5+Math.random()*9)+"px";root.appendChild(f)}}
flakes();
function getAudio(){audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();return audioCtx;}
function tone(freq=660,duration=.12){if(!soundOn)return;try{const ctx=getAudio();let o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";o.frequency.value=freq;g.gain.setValueAtTime(.035,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+duration)}catch(e){}}
// Original synthesized Christmas ambience: soft bell-like notes, generated in-browser (no third-party recording).

const melody=[
  783.99,659.25,783.99,1046.50,
  987.77,880,783.99,659.25,
  698.46,880,1046.50,1174.66,
  1046.50,880,783.99,659.25,
  587.33,698.46,880,783.99,
  659.25,587.33,523.25,659.25,
  783.99,880,987.77,1046.50,
  987.77,880,783.99,523.25
];

function playMusicNote(freq,when,duration=.48,volume=.012,wave="sine"){
  const ctx=getAudio(),osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type=wave;osc.frequency.setValueAtTime(freq,when);
  gain.gain.setValueAtTime(.0001,when);gain.gain.exponentialRampToValueAtTime(volume,when+.035);gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
  osc.connect(gain);gain.connect(musicGain||ctx.destination);osc.start(when);osc.stop(when+duration+.03);
}
function musicTick(){if(!soundOn||!audioCtx)return;const ctx=audioCtx,now=ctx.currentTime+.04;const note=melody[musicStep%melody.length];playMusicNote(note,now,.42,.010,"sine");playMusicNote(note*2,now+.025,.30,.0035,"sine");if(musicStep%4===0){const bass=[130.81,174.61,146.83,196][Math.floor(musicStep/4)%4];playMusicNote(bass,now,.9,.008,"triangle");}musicStep++;}
async function startMusic(){try{const ctx=getAudio();await ctx.resume();if(musicTimer)clearInterval(musicTimer);musicGain=ctx.createGain();musicGain.gain.value=.72;musicGain.connect(ctx.destination);musicStep=0;musicTick();musicTimer=setInterval(musicTick,470);}catch(e){}}
function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null;}if(musicGain&&audioCtx){const g=musicGain;g.gain.setTargetAtTime(.0001,audioCtx.currentTime,.08);setTimeout(()=>{try{g.disconnect()}catch(e){}},500);musicGain=null;}}
function updateSoundLabel(){$("#soundBtn").textContent=english?(soundOn?"♪ Music: on":"♪ Music: off"):(soundOn?"♪ Música: ligada":"♪ Música: desligada");}
$("#soundBtn").onclick=async()=>{soundOn=!soundOn;updateSoundLabel();if(soundOn){await startMusic();tone(740)}else stopMusic();};

// Start background music on the visitor's first interaction.
function autoStartMusic(){
  document.removeEventListener("pointerdown",autoStartMusic);
  document.removeEventListener("keydown",autoStartMusic);
  if(!soundOn){
    soundOn=true;
    updateSoundLabel();
    startMusic();
  }
}
document.addEventListener("pointerdown",autoStartMusic,{once:true});
document.addEventListener("keydown",autoStartMusic,{once:true});
function setLanguage(lang, updateUrl=true){
  english = lang === "en";
  document.documentElement.lang = english ? "en" : "pt-PT";
  $("#app").classList.toggle("english", english);
  $("#langBtn").textContent = english ? "PT" : "EN";
  $("#langBtn").setAttribute("aria-label", english ? "Switch to Portuguese" : "Switch to English");
  updateSoundLabel();
  if(updateUrl){ const url = new URL(location.href); url.searchParams.set("lang", english ? "en" : "pt"); history.replaceState({}, "", url); }
}
setLanguage(english ? "en" : "pt", false);
$("#langBtn").onclick=()=>setLanguage(english ? "pt" : "en");
const star=$("#star"), target=$("#target"), scene=$("#scene");let drag=false,offset={x:0,y:0};
function point(e){return{x:e.clientX,y:e.clientY}}
function start(e){if(selected)return;drag=true;star.classList.add("dragging");const r=star.getBoundingClientRect();offset={x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};star.setPointerCapture?.(e.pointerId);e.preventDefault()}
function move(e){if(!drag)return;const x=e.clientX-offset.x,y=e.clientY-offset.y;star.style.left=(x-scene.getBoundingClientRect().left-31)+"px";star.style.top=(y-scene.getBoundingClientRect().top-31)+"px";star.style.transform="none";target.classList.add("ready")}
function end(e){if(!drag)return;drag=false;star.classList.remove("dragging");const a=star.getBoundingClientRect(),b=target.getBoundingClientRect();const cx=a.left+a.width/2,cy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2;if(Math.hypot(cx-tx,cy-ty)<115){win()}else{star.style.left="calc(50% + 174px)";star.style.top="42%";star.style.transform="";target.classList.remove("ready");$("#hint").textContent=english?"Almost! Bring the star a little closer to the top.":"Quase! Aproxima um pouco mais a estrela do topo."}}
star.addEventListener("pointerdown",start);window.addEventListener("pointermove",move);window.addEventListener("pointerup",end);
$("#tapStar").onclick=()=>{if(!selected)win()};
function win(){if(selected)return;selected=true;star.classList.add("used");target.textContent="★";target.classList.add("ready");$("#tree").classList.add("tree-lit");$("#success").classList.add("show");$("#hint").textContent=english?"The star has found its place!":"A estrela encontrou o seu lugar!";tone(880,.2);setTimeout(()=>tone(1100,.3),170);burst();}
function burst(){const root=$("#confetti");for(let i=0;i<34;i++){let p=document.createElement("span");p.className="particle";p.textContent=["✦","★","✧","•"][i%4];p.style.setProperty("--x",(Math.random()*560-280)+"px");p.style.setProperty("--y",(Math.random()*-430-30)+"px");p.style.color=["#f6d88e","#fff0c8","#dce8f4"][i%3];root.appendChild(p);setTimeout(()=>p.remove(),1900)}}
$("#toVideo").onclick=()=>show("#videoScreen");$("#toFinal").onclick=()=>show("#finalScreen");$("#backGame").onclick=()=>show("#welcome");
$("#replayBtn").onclick=()=>{if(videoReady){const v=$("#christmasVideo");v.currentTime=0;v.play().catch(()=>{});show("#videoScreen")}else show("#videoScreen")};
$("#shareBtn").onclick=async()=>{const shareData={title:"SMARTHOMES — A Magia de Natal 2026",text:english?"A little Christmas surprise from SMARTHOMES!":"Uma pequena surpresa de Natal da SMARTHOMES!",url:(()=>{const u=new URL(location.href);u.searchParams.set("lang",english?"en":"pt");return u.href})()};try{if(navigator.share)await navigator.share(shareData);else{await navigator.clipboard.writeText(shareData.text+" "+shareData.url);alert(english?"Link copied — share it with your friends!":"Link copiado — partilha-o com quem mais gostas!")}}catch(e){if(e.name!=="AbortError")window.open("https://wa.me/?text="+encodeURIComponent(shareData.text+" "+shareData.url),"_blank")}};
// Official video: the MP4 is stored beside index.html and app.js in the repository root.
const v=$("#christmasVideo");
v.src="./video-natal.mp4";
v.addEventListener("error",()=>{
  v.hidden=true;
  $("#videoPlaceholder").hidden=false;
  videoReady=false;
});
v.addEventListener("loadedmetadata",()=>{
  v.hidden=false;
  $("#videoPlaceholder").hidden=true;
  videoReady=true;
});
// Background music is synthesized locally with the Web Audio API after the visitor enables sound.
