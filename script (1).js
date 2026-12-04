/* =========================================================
   1) PUT YOUR SONG HERE
   - Drop your audio file into the "music" folder
   - Change the file name below to match it
   ========================================================= */
const SONG = {
  src: "music/song.mp3",     // <-- your file name
  title: "Our song"          // <-- name shown in the player
};

const $ = (id) => document.getElementById(id);
const envelope = $("envelope");
const scene = $("scene");
const hint = $("hint");
const letterWrap = $("letterWrap");
const letter = $("letter");
const player = $("player");
const audio = $("audio");
const playBtn = $("playBtn");
const bar = $("bar");
const barFill = $("barFill");
const trackTitle = $("trackTitle");
const picker = $("songPicker");

/* ---------- Song setup ---------- */
audio.src = SONG.src;
trackTitle.textContent = SONG.title;

audio.addEventListener("error", () => {
  trackTitle.textContent = "Tap ♪ to choose a song";
});

function setPlaying(on) {
  player.classList.toggle("playing", on);
  playBtn.setAttribute("aria-label", on ? "Pause song" : "Play song");
}

playBtn.addEventListener("click", () => {
  if (audio.paused) audio.play().catch(() => {});
  else audio.pause();
});
audio.addEventListener("play", () => setPlaying(true));
audio.addEventListener("pause", () => setPlaying(false));

audio.addEventListener("timeupdate", () => {
  if (audio.duration) barFill.style.width = (audio.currentTime / audio.duration) * 100 + "%";
});
bar.addEventListener("click", (e) => {
  if (!audio.duration) return;
  const r = bar.getBoundingClientRect();
  audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
});

// Pick a song straight from your device (works for a quick test too)
picker.addEventListener("change", () => {
  const file = picker.files[0];
  if (!file) return;
  audio.src = URL.createObjectURL(file);
  trackTitle.textContent = file.name.replace(/\.[^/.]+$/, "");
  audio.play().catch(() => {});
});

/* ---------- Open the envelope ---------- */
let opened = false;
envelope.addEventListener("click", () => {
  if (opened) return;
  opened = true;
  envelope.classList.add("open");
  hint.style.opacity = 0;

  audio.play().catch(() => {});          // click counts as the gesture browsers need

  setTimeout(() => scene.classList.add("gone"), 1500);
  setTimeout(() => {
    letterWrap.classList.add("show");
    letterWrap.setAttribute("aria-hidden", "false");
    player.classList.add("show");
    letter.querySelectorAll(".reveal").forEach((el, i) => el.style.setProperty("--i", i));
    requestAnimationFrame(() => letter.classList.add("read"));
    window.scrollTo(0, 0);
  }, 1900);
});

/* ---------- Floating dust (rose / gold / mist) ---------- */
const canvas = $("dust");
const ctx = canvas.getContext("2d");
const colors = ["201,139,155", "201,169,110", "154,163,181", "246,243,239"];
let W, H, motes = [];

function resize() {
  W = canvas.width = innerWidth;
  H = canvas.height = innerHeight;
  const count = Math.min(70, Math.floor(W * H / 22000));
  motes = Array.from({ length: count }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 1.8 + .4,
    vy: -(Math.random() * .25 + .08),
    vx: (Math.random() - .5) * .15,
    a: Math.random() * .5 + .15,
    c: colors[Math.floor(Math.random() * colors.length)]
  }));
}
function draw() {
  ctx.clearRect(0, 0, W, H);
  for (const m of motes) {
    m.x += m.vx; m.y += m.vy;
    if (m.y < -5) { m.y = H + 5; m.x = Math.random() * W; }
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${m.c},${m.a})`;
    ctx.fill();
  }
  requestAnimationFrame(draw);
}
resize();
addEventListener("resize", resize);
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) draw();
