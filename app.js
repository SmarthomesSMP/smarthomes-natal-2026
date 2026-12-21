
// SMARTHOMES Christmas 2026
// Interactive Christmas experience

const $ = s => document.querySelector(s);
const screens = ["#welcome", "#videoScreen", "#finalScreen"];

const initialLang = new URLSearchParams(location.search).get("lang");

let english = initialLang === "en";
let selected = false;
let soundOn = false;
let audioCtx = null;
let musicTimer = null;
let musicStep = 0;
let musicGain = null;
let videoReady = false;

// Screen navigation
function show(id) {
  screens.forEach(s => $(s).classList.toggle("active", s === id));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Snow
function flakes() {
  const root = $("#snow");

  for (let i = 0; i < 42; i++) {
    let f = document.createElement("span");
    f.className = "flake";
    f.textContent = Math.random() > .5 ? "✦" : "•";
    f.style.left = Math.random() * 100 + "%";
    f.style.animationDuration = (7 + Math.random() * 12) + "s";
    f.style.animationDelay = (-Math.random() * 18) + "s";
    f.style.fontSize = (5 + Math.random() * 9) + "px";
    root.appendChild(f);
  }
}

flakes();

// AUDIO
function getAudio() {
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function tone(freq = 660, duration = .12) {
  if (!soundOn) return;

  try {
    const ctx = getAudio();
    let o = ctx.createOscillator();
    let g = ctx.createGain();

    o.type = "sine";
    o.frequency.value = freq;

    g.gain.setValueAtTime(.035, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + duration);

    o.connect(g);
    g.connect(ctx.destination);

    o.start();
    o.stop(ctx.currentTime + duration);
  } catch (e) {}
}

// Melodic Christmas music
const melody = [
  392.00, 493.88, 587.33,
  783.99, 698.46, 587.33,
  493.88, 440.00, 523.25,
  659.25, 783.99, 698.46
];

const chords = [
  [196.00, 246.94, 293.66],
  [146.83, 185.00, 220.00],
  [164.81, 196.00, 246.94],
  [130.81, 164.81, 196.00]
];

function playMusicNote(freq, when, duration = .65, volume = .009, wave = "sine") {
  const ctx = getAudio();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = wave;
  osc.frequency.setValueAtTime(freq, when);

  gain.gain.setValueAtTime(.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + .06);
  gain.gain.exponentialRampToValueAtTime(.0001, when + duration);

  osc.connect(gain);
  gain.connect(musicGain || ctx.destination);

  osc.start(when);
  osc.stop(when + duration + .04);
}

function musicTick() {
  if (!soundOn || !audioCtx) return;

  const ctx = audioCtx;
  const now = ctx.currentTime + .04;
  const note = melody[musicStep % melody.length];

  // Main melody
  playMusicNote(note, now, .62, .010, "sine");
  playMusicNote(note * 2, now + .025, .42, .0018, "sine");

  // Soft harmony
  if (musicStep % 3 === 0) {
    const chord = chords[Math.floor(musicStep / 3) % chords.length];

    chord.forEach(freq => {
      playMusicNote(freq, now, 1.45, .0018, "triangle");
    });

    playMusicNote(chord[0] / 2, now, 1.5, .003, "sine");
  }

  musicStep++;
}

async function startMusic() {
  try {
    const ctx = getAudio();
    await ctx.resume();

    if (musicTimer) clearInterval(musicTimer);

    musicGain = ctx.createGain();
    musicGain.gain.value = .72;
    musicGain.connect(ctx.destination);

    musicStep = 0;
    musicTick();

    musicTimer = setInterval(musicTick, 560);
  } catch (e) {}
}

function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }

  if (musicGain && audioCtx) {
    const g = musicGain;
    g.gain.setTargetAtTime(.0001, audioCtx.currentTime, .08);

    setTimeout(() => {
      try { g.disconnect(); } catch (e) {}
    }, 500);

    musicGain = null;
  }
}

function updateSoundLabel() {
  $("#soundBtn").textContent = english
    ? (soundOn ? "♪ Music: on" : "♪ Music: off")
    : (soundOn ? "♪ Música: ligada" : "♪ Música: desligada");
}

$("#soundBtn").onclick = async () => {
  soundOn = !soundOn;
  updateSoundLabel();

  if (soundOn) {
    await startMusic();
    tone(740);
  } else {
    stopMusic();
  }
};

// LANGUAGES
function setLanguage(lang, updateUrl = true) {
  english = lang === "en";

  document.documentElement.lang = english ? "en" : "pt-PT";
  $("#app").classList.toggle("english", english);

  $("#langBtn").textContent = english ? "PT" : "EN";

  $("#langBtn").setAttribute(
    "aria-label",
    english ? "Switch to Portuguese" : "Switch to English"
  );

  updateSoundLabel();

  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set("lang", english ? "en" : "pt");
    history.replaceState({}, "", url);
  }
}

setLanguage(english ? "en" : "pt", false);

$("#langBtn").onclick = () => {
  setLanguage(english ? "pt" : "en");
};

// CHRISTMAS TREE GAME
const star = $("#star");
const target = $("#target");
const scene = $("#scene");

let drag = false;
let offset = { x: 0, y: 0 };

function start(e) {
  if (selected) return;

  drag = true;
  star.classList.add("dragging");

  const r = star.getBoundingClientRect();

  offset = {
    x: e.clientX - r.left - r.width / 2,
    y: e.clientY - r.top - r.height / 2
  };

  star.setPointerCapture?.(e.pointerId);
  e.preventDefault();
}

function move(e) {
  if (!drag) return;

  const x = e.clientX - offset.x;
  const y = e.clientY - offset.y;

  star.style.left = (x - scene.getBoundingClientRect().left - 31) + "px";
  star.style.top = (y - scene.getBoundingClientRect().top - 31) + "px";
  star.style.transform = "none";

  target.classList.add("ready");
}

function end(e) {
  if (!drag) return;

  drag = false;
  star.classList.remove("dragging");

  const a = star.getBoundingClientRect();
  const b = target.getBoundingClientRect();

  const cx = a.left + a.width / 2;
  const cy = a.top + a.height / 2;
  const tx = b.left + b.width / 2;
  const ty = b.top + b.height / 2;

  if (Math.hypot(cx - tx, cy - ty) < 115) {
    win();
  } else {
    star.style.left = "calc(50% + 174px)";
    star.style.top = "42%";
    star.style.transform = "";

    target.classList.remove("ready");

    $("#hint").textContent = english
      ? "Almost! Bring the star a little closer to the top."
      : "Quase! Aproxima um pouco mais a estrela do topo.";
  }
}

star.addEventListener("pointerdown", start);
window.addEventListener("pointermove", move);
window.addEventListener("pointerup", end);

$("#tapStar").onclick = () => {
  if (!selected) win();
};

function win() {
  if (selected) return;

  selected = true;
  if (!soundOn) {
  soundOn = true;
  updateSoundLabel();
  startMusic();
}

  star.classList.add("used");
  target.textContent = "★";
  target.classList.add("ready");

  $("#tree").classList.add("tree-lit");
  $("#success").classList.add("show");

  $("#hint").textContent = english
    ? "The star has found its place!"
    : "A estrela encontrou o seu lugar!";

  tone(880, .2);
  setTimeout(() => tone(1100, .3), 170);

  burst();
}

function burst() {
  const root = $("#confetti");

  for (let i = 0; i < 34; i++) {
    let p = document.createElement("span");

    p.className = "particle";
    p.textContent = ["✦", "★", "✧", "•"][i % 4];

    p.style.setProperty("--x", (Math.random() * 560 - 280) + "px");
    p.style.setProperty("--y", (Math.random() * -430 - 30) + "px");

    p.style.color = ["#f6d88e", "#fff0c8", "#dce8f4"][i % 3];

    root.appendChild(p);
    setTimeout(() => p.remove(), 1900);
  }
}

// VIDEO
const christmasVideo = $("#christmasVideo");

if (christmasVideo) {
  christmasVideo.src = "./video-natal.mp4";

  christmasVideo.addEventListener("error", () => {
    christmasVideo.hidden = true;
    $("#videoPlaceholder").hidden = false;
    videoReady = false;
  });

  christmasVideo.addEventListener("loadedmetadata", () => {
    christmasVideo.hidden = false;
    $("#videoPlaceholder").hidden = true;
    videoReady = true;

    // Loop the video
    christmasVideo.loop = true;
  });
}

// NAVIGATION
$("#toVideo").onclick = () => show("#videoScreen");
$("#toFinal").onclick = () => show("#finalScreen");
$("#backGame").onclick = () => show("#welcome");

$("#replayBtn").onclick = () => {
  if (videoReady) {
    const v = $("#christmasVideo");
    v.currentTime = 0;
    v.play().catch(() => {});
    show("#videoScreen");
  } else {
    show("#videoScreen");
  }
};

// SHARE
$("#shareBtn").onclick = async () => {
  const shareData = {
    title: "SMARTHOMES — A Magia de Natal 2026",

    text: english
      ? "A little Christmas surprise from SMARTHOMES!"
      : "Uma pequena surpresa de Natal da SMARTHOMES!",

    url: (() => {
      const u = new URL(location.href);
      u.searchParams.set("lang", english ? "en" : "pt");
      return u.href;
    })()
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else {
      await navigator.clipboard.writeText(
        shareData.text + " " + shareData.url
      );

      alert(
        english
          ? "Link copied — share it with your friends!"
          : "Link copiado — partilha-o com quem mais gostas!"
      );
    }
  } catch (e) {
    if (e.name !== "AbortError") {
      window.open(
        "https://wa.me/?text=" + encodeURIComponent(
          shareData.text + " " + shareData.url
        ),
        "_blank"
      );
    }
  }
};
