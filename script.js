/* ============================ ВОПРОСЫ ============================
   a — туура жооптун индекси (0 = A, 1 = B, 2 = C ...)
   Команда 1: 1–10, Команда 2: 11–20. Суроолорду ушул жерден гана өзгөртүңүз. */
const QUESTIONS = {
  1: [
    {q:"Алыкул Осмонов кайсы жылы төрөлгөн?", opts:["1910-жылы","1915-жылы","1920-жылы"], a:1},
    {q:"Алыкул Осмонов кайсы айылда төрөлгөн?", opts:["Каптал-Арык айылында","Кочкор айылында","Кызыл-Суу айылында"], a:0},
    {q:"Алыкул Осмонов канча жашында ата-энесинен ажыраган?", opts:["3 жашында","5 жашында","10 жашында"], a:0},
    {q:"Акын бала кезинде кайсы балдар үйлөрүндө тарбияланган?", opts:["Бишкек жана Токмок балдар үйлөрүндө","Ош жана Жалал-Абад балдар үйлөрүндө","Каракол жана Нарын балдар үйлөрүндө"], a:0},
    {q:"Алыкул Осмоновдун алгачкы ыры кайсы жылы жарыяланган?", opts:["1925-жылы","1930-жылы","1935-жылы"], a:1},
    {q:"Акындын алгачкы жарыяланган ыры кандай аталат?", opts:["«Кызыл жүк»","«Ата Журт»","«Жеңишбек»"], a:0},
    {q:"Алыкул Осмоновдун биринчи ырлар жыйнагы кандай аталат?", opts:["«Махабат»","«Таңдагы ырлар»","«Жаңы ырлар»"], a:1},
    {q:"«Таңдагы ырлар» жыйнагы кайсы жылы жарык көргөн?", opts:["1930-жылы","1935-жылы","1945-жылы"], a:1},
    {q:"Алыкул Осмонов кыргыз адабиятына кайсы жанрда чоң салым кошкон?", opts:["Поэзия жанрында","Сатира жанрында гана","Илимий фантастика жанрында"], a:0},
    {q:"Алыкул Осмоновдун алгачкы сүйүүсү катары ким эскерилет?", opts:["Зейнеп Сооронбаева","Айдай Жигиталиева","Күлүйпа Кондучалова"], a:1}
  ],
  2: [
    {q:"Айдай Жигиталиева акындын кимиси болгон?", opts:["Жубайы","Алгачкы сүйгөн кызы","Карындашы"], a:1},
    {q:"Алыкул Осмоновдун жубайы ким болгон?", opts:["Зейнеп Сооронбаева","Айдай Жигиталиева","Жыпар Осмонова"], a:0},
    {q:"Алыкул Осмонов менен Зейнеп Сооронбаева кайсы жылы баш кошкон?", opts:["1935-жылы","1941-жылы","1945-жылы"], a:1},
    {q:"Алыкул менен Зейнептин кызынын аты ким болгон?", opts:["Айдай","Жыпар","Зуура"], a:1},
    {q:"Алыкулдун кызы Жыпар канча күн жашаган?", opts:["10 күн","15 күн","30 күн"], a:1},
    {q:"Алыкул Осмонов кайсы чыгарманы кыргыз тилине которгон?", opts:["«Жолборс терисин жамынган баатыр»","«Манас»","«Курманбек»"], a:0},
    {q:"«Махабат» аттуу ырлар жыйнагы кайсы жылы жарык көргөн?", opts:["1935-жылы","1940-жылы","1945-жылы"], a:2},
    {q:"Алыкул Осмоновдун чыгармаларында кайсы темалар кеңири чагылдырылган?", opts:["Махабат, Ата Журт, өмүр жана адам тагдыры","Соода-сатык жана техника","Согуштук куралдар гана"], a:0},
    {q:"Алыкул Осмонов кайсы жылы дүйнөдөн кайткан?", opts:["1945-жылы","1950-жылы","1960-жылы"], a:1},
    {q:"Алыкул Осмонов кыргыз адабиятында кандай акын катары белгилүү?", opts:["Кыргыз поэзиясынын көрүнүктүү өкүлү","Жалаң гана драматург","Жалаң гана котормочу"], a:0}
  ]
};

/* ============================ НАСТРОЙКА ============================ */
const STEP = 0.2;      /* бир туура жоопто канаттын жылышы */
const WIN = 1;         /* 5 туура жооп = жеңиш */
const LETTERS = ["A","B","C","D","E","F"];

let pos = 0, shown = 0, cur = {1:0, 2:0};
let busy = false, over = false, winner = 0;

/* ============================ ЗВУК: БАЗА ============================ */
let AC = null, sfxBus = null, musBus = null;
let sfxOn = true, musVol = 0.6;
const MUS_GAIN = 0.22;
let noiseBuf = null;

/* Музыка: music.mp3 (негизги), же өз файлы, же название боюнча синтез */
let song = null;
let nextT = 0, step = 0, schedTimer = null;
let fileAudio = null, useFile = false;

function initAudio(){
  if (AC){ if (AC.state === "suspended") AC.resume(); return; }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  AC = new Ctx();
  sfxBus = AC.createGain(); sfxBus.gain.value = sfxOn ? 0.8 : 0; sfxBus.connect(AC.destination);
  musBus = AC.createGain(); musBus.gain.value = MUS_GAIN * musVol / 0.6; musBus.connect(AC.destination);
  if (useFile) playFile(); else startDefault();
}
document.addEventListener("pointerdown", initAudio);
document.addEventListener("keydown", initAudio);

function tone(type, f, t, d, v, dest, slideTo){
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(dest);
  o.start(t); o.stop(t + d + 0.05);
}

function noiseHit(t, d, v, freq, dest, filterType){
  if (!noiseBuf){
    noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const s = AC.createBufferSource(); s.buffer = noiseBuf;
  const f = AC.createBiquadFilter(); f.type = filterType || "bandpass"; f.frequency.value = freq; f.Q.value = 1;
  const g = AC.createGain();
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f); f.connect(g); g.connect(dest);
  s.start(t, Math.random() * 0.9); s.stop(t + d + 0.05);
}

/* Үн эффекттери */
const SFX = {
  correct(){
    if (!AC) return; const t = AC.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone("triangle", f, t + i * 0.08, 0.35, 0.25, sfxBus));
  },
  wrong(){
    if (!AC) return; const t = AC.currentTime;
    tone("sawtooth", 196, t, 0.45, 0.12, sfxBus, 82);
  },
  pull(){
    if (!AC) return; const t = AC.currentTime;
    noiseHit(t, 0.9, 0.5, 900, sfxBus, "lowpass");
    tone("sine", 110, t + 0.1, 0.35, 0.35, sfxBus, 55);
  },
  win(){
    if (!AC) return; const t = AC.currentTime;
    const seq = [[523.25,.18],[659.25,.18],[783.99,.18],[1046.5,.45],[880,.18],[1046.5,.9]];
    let k = t;
    seq.forEach(([f, d]) => {
      tone("square", f, k, d, 0.08, sfxBus);
      tone("triangle", f / 2, k, d, 0.2, sfxBus);
      k += d;
    });
    for (let i = 0; i < 4; i++) noiseHit(t + i * 0.45, 0.25, 0.4, 150, sfxBus, "lowpass");
  }
};

/* ============================ ФОНОВАЯ МУЗЫКА (music.mp3) ============================ */
/* music.mp3 папкада болсо — зацикленно ойнойт. Жок болсо — название боюнча синтез. */
function startDefault(){
  fileAudio = new Audio("music.mp3");
  fileAudio.loop = true;
  fileAudio.volume = musVol;
  fileAudio.addEventListener("error", () => {
    fileAudio = null;
    playFromName();
  });
  fileAudio.play().catch(() => {});
}

function stopFile(){
  if (fileAudio){ fileAudio.pause(); fileAudio = null; }
}
function playFile(){
  if (!fileAudio) return;
  stopSynth();
  fileAudio.play().catch(() => {});
}
function loadOwnFile(file){
  stopSynth();
  stopFile();
  fileAudio = new Audio(URL.createObjectURL(file));
  fileAudio.loop = true;
  fileAudio.volume = musVol;
  useFile = true;
  if (AC) playFile();
}

/* ============================ МУЗЫКА ПО НАЗВАНИЮ ============================ */
function hashStr(s){
  let h = 2166136261;
  for (const c of s){ h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed){
  let s = seed || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}
const SCALES = [
  [0, 2, 4, 7, 9],
  [0, 2, 3, 7, 8],
  [0, 2, 4, 5, 7, 9, 11]
];
const ROOTS = [146.83, 164.81, 130.81, 196.00, 174.61];

function makeSong(name){
  const h = hashStr(name || "Кыргызстан");
  const r = rng(h);
  const scale = SCALES[h % SCALES.length];
  const root = ROOTS[Math.floor(r() * ROOTS.length)];
  const bpm = 90 + Math.floor(r() * 40);
  const N = 16;
  const steps = [-2, -1, -1, 0, 0, 1, 1, 2];
  const mel = [];
  let deg = 0;
  for (let i = 0; i < N; i++){
    if (i % 4 === 3) deg = 0;
    else deg += steps[Math.floor(r() * steps.length)];
    deg = Math.max(0, Math.min(scale.length * 2 - 1, deg));
    mel.push(deg);
  }
  const drone = [root, root * 0.89, root * 1.335, root];
  return {root, scale, bpm, mel, drone};
}

function noteFreq(deg){
  const len = song.scale.length;
  const oct = Math.floor(deg / len);
  return song.root * Math.pow(2, (song.scale[deg % len] + oct * 12) / 12);
}

function kick(t){ tone("sine", 120, t, 0.2, 0.6, musBus, 40); }
function hat(t){ noiseHit(t, 0.05, 0.12, 7000, musBus, "highpass"); }

function schedule(){
  const ep = 60 / song.bpm / 2;
  const N = song.mel.length;
  while (nextT < AC.currentTime + 0.3){
    const i = step % N;
    const bar = Math.floor(step / N) % song.drone.length;
    if (i % 4 === 0) kick(nextT);
    if (i % 2 === 1) hat(nextT);
    if (i === 0) tone("sine", song.drone[bar], nextT, ep * N, 0.14, musBus);
    tone("triangle", noteFreq(song.mel[i]), nextT, ep * 0.85, 0.1, musBus);
    step++; nextT += ep;
  }
}

function startSynth(){
  stopSynth();
  nextT = AC.currentTime + 0.1;
  schedTimer = setInterval(schedule, 100);
  schedule();
}
function stopSynth(){
  if (schedTimer) clearInterval(schedTimer);
  schedTimer = null;
}

function playFromName(){
  if (!AC) { initAudio(); return; }
  useFile = false;
  stopFile();
  const name = document.getElementById("songName").value.trim();
  song = makeSong(name);
  step = 0;
  startSynth();
}

/* ============================ ОКНО МУЗЫКИ ============================ */
function openMusic(){ initAudio(); document.getElementById("musicModal").classList.add("show"); }
function closeMusic(){ document.getElementById("musicModal").classList.remove("show"); }

function setVolume(v){
  musVol = v / 100;
  document.getElementById("volVal").textContent = v;
  if (fileAudio) fileAudio.volume = musVol;
  if (AC) musBus.gain.setTargetAtTime(MUS_GAIN * musVol / 0.6, AC.currentTime, 0.05);
}

document.getElementById("fileIn").addEventListener("change", e => {
  const f = e.target.files[0];
  if (!f) return;
  loadOwnFile(f);
  document.querySelector('input[name="mus"][value="file"]').checked = true;
});

document.querySelectorAll('input[name="mus"]').forEach(r => {
  r.addEventListener("change", () => {
    if (r.value === "name" && r.checked) playFromName();
  });
});

function toggleSfx(){
  sfxOn = !sfxOn;
  if (AC) sfxBus.gain.setTargetAtTime(sfxOn ? 0.8 : 0, AC.currentTime, 0.02);
  document.getElementById("btnSfx").textContent = sfxOn ? "🔊" : "🔇";
}
function toggleFull(){
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
}

/* ============================ ИНТЕРФЕЙС ============================ */
function kidIcon(team, girl){
  const c = team === 1 ? "#2563eb" : "#dc2626";
  return `<svg viewBox="0 0 40 46" width="34" height="38">
    <polygon points="20,0 27,15 13,15" fill="#fff" stroke="#cbd5e1"/>
    <rect x="13" y="13" width="14" height="3" fill="${c}"/>
    <circle cx="20" cy="21" r="6" fill="#e2a86f"/>
    <rect x="11" y="27" width="18" height="12" fill="${c}"/>
    <rect x="${girl ? 11 : 12}" y="38" width="${girl ? 18 : 16}" height="8" fill="${girl ? "#fff" : "#1f2937"}"/>
  </svg>`;
}

function renderFaces(){
  for (const t of [1, 2]){
    const el = document.getElementById("faces" + t);
    el.innerHTML = "";
    for (let i = 0; i < 4; i++){
      const d = document.createElement("div");
      d.className = "face";
      d.innerHTML = kidIcon(t, i % 2 === 0);
      el.appendChild(d);
    }
  }
}

function renderQuestion(t){
  const list = QUESTIONS[t];
  const idx = cur[t] % list.length;
  const item = list[idx];
  document.getElementById("n" + t).textContent = "Question " + (idx + 1) + " / " + list.length;
  document.getElementById("q" + t).textContent = item.q;
  const box = document.getElementById("o" + t);
  box.innerHTML = "";
  item.opts.forEach((txt, i) => {
    const b = document.createElement("button");
    b.className = "opt";
    b.innerHTML = `<span class="l">${LETTERS[i]}</span><span>${txt}</span>`;
    b.onclick = () => answer(t, i);
    box.appendChild(b);
  });
  document.getElementById("fb" + t).textContent = "";
}

function answer(t, i){
  if (busy || over) return;
  initAudio();
  busy = true;
  const item = QUESTIONS[t][cur[t] % QUESTIONS[t].length];
  const btns = document.querySelectorAll("#o" + t + " .opt");
  btns.forEach(b => b.disabled = true);
  const fb = document.getElementById("fb" + t);

  if (i === item.a){
    btns[i].classList.add("ok");
    fb.style.color = "#16a34a";
    fb.textContent = "Correct! Team " + t + " pulls the rope!";
    pos += (t === 1 ? -STEP : STEP);
    SFX.correct();
    setTimeout(() => SFX.pull(), 250);
  } else {
    btns[i].classList.add("bad");
    btns[item.a].classList.add("ok");
    fb.style.color = "#dc2626";
    fb.textContent = "Wrong. Correct answer: " + LETTERS[item.a] + ") " + item.opts[item.a];
    SFX.wrong();
  }
  pos = Math.max(-WIN, Math.min(WIN, pos));
  cur[t]++;

  setTimeout(() => {
    if (Math.abs(pos) >= WIN - 1e-9){
      over = true;
      winner = pos < 0 ? 1 : 2;
      document.getElementById("winText").textContent = "Team " + winner;
      document.getElementById("modal").classList.add("show");
      SFX.win();
      if (window.burst) window.burst();
    } else {
      renderQuestion(t);
    }
    busy = false;
  }, 1600);
}

function resetGame(){
  pos = 0; shown = 0; cur = {1:0, 2:0};
  busy = false; over = false; winner = 0;
  if (window.CONF) window.CONF.forEach(c => c.m.visible = false);
  document.getElementById("modal").classList.remove("show");
  renderQuestion(1); renderQuestion(2);
}

/* ============================ 3D СЦЕНА (Three.js) ============================ */
const canvas = document.getElementById("c");
const stage = canvas.parentElement;

if (typeof THREE === "undefined"){
  stage.innerHTML = '<p style="padding:20px">Сахна үчүн интернет керек (three.js жүктөлгөн жок).</p>';
} else {
  init3D();
}

function init3D(){
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#8fd3f4");
  scene.fog = new THREE.Fog("#c9ecff", 24, 55);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);

  scene.add(new THREE.HemisphereLight("#dff6ff", "#6b8f4e", 0.85));
  const sun = new THREE.DirectionalLight("#fff3dc", 1.1);
  sun.position.set(5, 12, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -12; sc.right = 12; sc.top = 8; sc.bottom = -6; sc.near = 1; sc.far = 40;
  sc.updateProjectionMatrix();
  sun.shadow.bias = -0.0008;
  scene.add(sun);

  const matCache = {};
  function mat(color, rough = 0.8){
    const k = color + "|" + rough;
    return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: 0}));
  }
  const UC  = new THREE.CylinderGeometry(1, 1, 1, 14);
  const UCT = new THREE.CylinderGeometry(0.62, 1, 1, 16);
  const UK  = new THREE.ConeGeometry(1, 1, 16);
  const US  = new THREE.SphereGeometry(1, 20, 14);
  const UH  = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const UB  = new THREE.BoxGeometry(1, 1, 1);

  function part(parent, geo, color, p, s, rough = 0.8, shadow = true){
    const m = new THREE.Mesh(geo, mat(color, rough));
    m.position.set(p[0], p[1], p[2]);
    m.scale.set(s[0], s[1], s[2]);
    m.castShadow = shadow; m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  const UP = new THREE.Vector3(0, 1, 0);
  const _d = new THREE.Vector3();
  function aim(m, a, b, r){
    _d.subVectors(b, a);
    const len = _d.length();
    if (len < 1e-5) return;
    m.position.copy(a).addScaledVector(_d, 0.5);
    m.quaternion.setFromUnitVectors(UP, _d.divideScalar(len));
    m.scale.set(r, len, r);
  }

  function makeArm(parent, color){
    const up = new THREE.Mesh(UC, mat(color, 0.7));
    const lo = new THREE.Mesh(UC, mat(color, 0.7));
    const hand = new THREE.Mesh(US, mat("#e2a86f", 0.6));
    up.castShadow = lo.castShadow = hand.castShadow = true;
    hand.scale.setScalar(0.07);
    parent.add(up, lo, hand);
    return {up, lo, hand};
  }
  function setArm(arm, sh, hd, sag){
    const el = new THREE.Vector3().addVectors(sh, hd).multiplyScalar(0.5);
    el.y -= sag;
    aim(arm.up, sh, el, 0.075);
    aim(arm.lo, el, hd, 0.065);
    arm.hand.position.copy(hd);
  }

  function makeKid(parent, o){
    const g = new THREE.Group();
    g.rotation.order = "YXZ";
    parent.add(g);
    const SKIN = "#e2a86f", WHITE = "#f5f5f4";

    if (o.girl){
      part(g, UCT, WHITE, [0, 0.48, 0], [0.42, 0.96, 0.34]);
      part(g, UC, o.band, [0, 0.06, 0], [0.44, 0.04, 0.36]);
      part(g, UB, "#111827", [-0.1, 0.03, 0.06], [0.12, 0.06, 0.2]);
      part(g, UB, "#111827", [0.1, 0.03, 0.06], [0.12, 0.06, 0.2]);
    } else {
      part(g, UC, o.pants, [-0.11, 0.44, 0], [0.1, 0.9, 0.1]);
      part(g, UC, o.pants, [0.11, 0.44, 0], [0.1, 0.9, 0.1]);
      part(g, UB, "#111827", [-0.11, 0.03, 0.04], [0.13, 0.07, 0.22]);
      part(g, UB, "#111827", [0.11, 0.03, 0.04], [0.13, 0.07, 0.22]);
    }

    part(g, UC, WHITE, [0, 1.2, 0], [0.27, 0.7, 0.16]);
    part(g, UC, o.vest, [0, 1.24, 0.01], [0.29, 0.52, 0.18]);
    part(g, UC, "#fbbf24", [0, 0.92, 0], [0.3, 0.025, 0.19]);
    part(g, UC, SKIN, [0, 1.6, 0], [0.075, 0.1, 0.075]);
    part(g, US, SKIN, [0, 1.73, 0], [0.19, 0.21, 0.19]);
    part(g, UH, "#1b1b1b", [0, 1.75, -0.015], [0.2, 0.2, 0.2]);
    part(g, US, "#111", [-0.07, 1.74, 0.165], [0.024, 0.03, 0.02], 0.5, false);
    part(g, US, "#111", [0.07, 1.74, 0.165], [0.024, 0.03, 0.02], 0.5, false);
    part(g, UC, o.band, [0, 1.9, 0], [0.2, 0.07, 0.2]);
    part(g, UK, WHITE, [0, 2.17, 0], [0.175, 0.52, 0.175]);
    part(g, US, "#fde047", [0, 2.45, 0], [0.03, 0.03, 0.03], 0.4, false);
    if (o.girl){
      part(g, UC, "#111", [-0.2, 1.6, -0.04], [0.045, 0.42, 0.045]);
      part(g, UC, "#111", [0.2, 1.6, -0.04], [0.045, 0.42, 0.045]);
    }
    return g;
  }

  function makeTeam(t){
    const vest = t === 1 ? "#1d4ed8" : "#dc2626";
    const kids = [];
    for (let i = 0; i < 4; i++){
      const girl = (i % 2 === 0) === (t === 1);
      const g = makeKid(scene, {girl, vest, band: vest, pants: "#1f2937"});
      kids.push({g, arms: [makeArm(scene, "#f5f5f4"), makeArm(scene, "#f5f5f4")]});
    }
    return {t, dir: t === 1 ? 1 : -1, kids};
  }
  const teams = {1: makeTeam(1), 2: makeTeam(2)};

  const SPEC_PAL = ["#2563eb","#dc2626","#f59e0b","#16a34a","#8b5cf6","#0ea5e9","#f43f5e","#ffffff"];
  function makeSpectator(x, y, z){
    const pick = () => SPEC_PAL[Math.floor(Math.random() * SPEC_PAL.length)];
    const g = makeKid(scene, {girl: Math.random() < 0.5, vest: pick(), band: pick(), pants: "#334155"});
    g.position.set(x, y, z);
    g.rotation.y = (Math.random() - 0.5) * 0.4;
    const raised = Math.random() < 0.3;
    for (const s of [-1, 1]){
      const arm = makeArm(g, "#f5f5f4");
      const sh = new THREE.Vector3(s * 0.2, 1.45, 0);
      const hd = raised ? new THREE.Vector3(s * 0.26, 2.3, 0) : new THREE.Vector3(s * 0.22, 1.0, 0.14);
      setArm(arm, sh, hd, raised ? 0 : 0.2);
    }
  }

  part(scene, UB, "#8fcf6a", [0, -0.06, 0], [120, 0.12, 120], 0.95, false);
  part(scene, UB, "#e4b97f", [0, 0.0, 0.6], [30, 0.03, 6.5], 0.95, false);
  part(scene, UB, "#ffffff", [0, 0.02, -1.6], [30, 0.01, 0.05], 0.6, false);
  part(scene, UB, "#ffffff", [0, 0.02, 3.3], [30, 0.01, 0.05], 0.6, false);

  for (let r = 0; r < 3; r++){
    const top = 0.5 * (r + 1), z = -4.4 - r * 0.95;
    for (const s of [-1, 1]){
      part(scene, UB, r % 2 ? "#8a4f22" : "#b8763a", [s * 5.85, top / 2, z], [8.3, top, 0.9], 0.9, false);
      for (let x = 1.9; x <= 9.4; x += 1.1) makeSpectator(s * x, top, z + 0.2);
    }
  }
  part(scene, UB, "#d6a36a", [0, 0.9, -4.1], [3.6, 1.8, 1.6], 0.9, false);

  const ref = new THREE.Group();
  ref.position.set(0, 0, -2.4);
  scene.add(ref);
  part(ref, UCT, "#15803d", [0, 0.55, 0], [0.42, 1.1, 0.32]);
  part(ref, UC, "#15803d", [0, 1.35, 0], [0.27, 0.5, 0.17]);
  part(ref, UC, "#fbbf24", [0, 1.6, 0], [0.2, 0.03, 0.18]);
  part(ref, UC, "#fbbf24", [0, 0.8, 0.02], [0.02, 0.6, 0.01]);
  part(ref, US, "#e2a86f", [0, 1.73, 0], [0.18, 0.2, 0.18]);
  part(ref, UH, "#1f2937", [0, 1.7, 0], [0.19, 0.2, 0.19]);
  part(ref, US, "#1f2937", [0, 1.6, 0.1], [0.11, 0.09, 0.1], 0.9);
  part(ref, UC, "#dc2626", [0, 1.9, 0], [0.2, 0.07, 0.2]);
  part(ref, UK, "#ffffff", [0, 2.17, 0], [0.175, 0.52, 0.175]);
  part(ref, UC, "#7c4a1e", [0.42, 1.0, 0.08], [0.02, 2.0, 0.02]);
  const flagMesh = part(ref, UB, "#dc2626", [0.56, 1.7, 0.08], [0.26, 0.18, 0.01]);

  function cone(x, z, col){
    part(scene, UK, col, [x, 0.25, z], [0.16, 0.5, 0.16]);
    part(scene, UB, "#1f2937", [x, 0.03, z], [0.4, 0.06, 0.4]);
  }
  cone(-4.8, 2.1, "#2563eb");
  cone(0, 2.1, "#facc15");
  cone(4.8, 2.1, "#dc2626");

  function yurt(x, z, s){
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    part(g, UC, "#f8fafc", [0, 0.8 * s, 0], [2.1 * s, 1.6 * s, 2.1 * s], 0.9, false);
    part(g, UC, "#dc2626", [0, 0.5 * s, 0], [2.14 * s, 0.25 * s, 2.14 * s], 0.9, false);
    part(g, UK, "#8b5e34", [0, 2.1 * s, 0], [2.5 * s, 1.2 * s, 2.5 * s], 0.9, false);
    part(g, UB, "#3b2a1a", [0, 0.45 * s, 2.12 * s], [0.6 * s, 0.9 * s, 0.05], 0.9, false);
  }
  yurt(-11, -12, 1.2);
  yurt(11, -12, 1.2);

  function mountain(x, z, h, r, col, snow){
    part(scene, UK, col, [x, h / 2, z], [r, h, r], 0.95, false);
    part(scene, UK, snow, [x, h * 0.85, z], [r * 0.36, h * 0.3, r * 0.36], 0.9, false);
  }
  mountain(-12, -26, 11, 9, "#5f7690", "#eef6fc");
  mountain(0, -30, 14, 12, "#6b7f99", "#f5fbff");
  mountain(12, -26, 10, 8, "#5f7690", "#eef6fc");
  mountain(-22, -32, 9, 8, "#7d93ab", "#eef6fc");
  mountain(22, -32, 9, 8, "#7d93ab", "#eef6fc");

  function pine(x, z, s){
    part(scene, UC, "#5b3a1e", [x, 0.4 * s, z], [0.12 * s, 0.8 * s, 0.12 * s], 0.9, false);
    const layers = [[1.2, 1.3, 0.75], [1.9, 1.2, 0.58], [2.5, 1.0, 0.42]];
    for (const [y, h, r] of layers)
      part(scene, UK, "#1f7a3a", [x, y * s, z], [r * s, h * s, r * s], 0.9, false);
  }
  [[-13,-8],[13,-8],[-9,-15],[9,-15],[-17,-12],[17,-12]].forEach(([x, z]) => pine(x, z, 1.4));

  const ropeMesh = new THREE.Mesh(UC, mat("#8b5a2b", 0.7));
  ropeMesh.castShadow = true;
  scene.add(ropeMesh);
  const centerLine = part(scene, UB, "#ffffff", [0, 0.02, 1.0], [0.07, 0.01, 4.6], 0.6, false);
  const ribbon = part(scene, UB, "#dc2626", [0, 0.9, 0.03], [0.13, 0.36, 0.015], 0.7);

  const CONF = [];
  const confGeo = new THREE.BoxGeometry(0.12, 0.12, 0.02);
  const cfCols = ["#fbbf24", "#dc2626", "#2563eb", "#16a34a", "#ffffff"];
  for (let i = 0; i < 120; i++){
    const m = new THREE.Mesh(confGeo, mat(cfCols[i % 5], 0.5));
    m.visible = false;
    scene.add(m);
    CONF.push({m, vy: 0, vx: 0, vr: 0});
  }
  window.CONF = CONF;
  window.burst = function(){
    CONF.forEach(c => {
      c.m.visible = true;
      c.m.position.set((Math.random() - 0.5) * 16, 6 + Math.random() * 4, (Math.random() - 0.5) * 2 + 0.5);
      c.vy = 1.5 + Math.random() * 1.5;
      c.vx = (Math.random() - 0.5) * 1.2;
      c.vr = (Math.random() - 0.5) * 8;
    });
  };
  function updateConf(dt){
    CONF.forEach(c => {
      if (!c.m.visible) return;
      c.m.position.y -= c.vy * dt;
      c.m.position.x += c.vx * dt;
      c.m.rotation.x += c.vr * dt;
      c.m.rotation.z += c.vr * dt * 0.7;
      if (c.m.position.y < -0.2) c.m.visible = false;
    });
  }

  function updateTeam(team, rc, t){
    const d = team.dir;
    const won = over && winner === team.t;
    team.kids.forEach((k, i) => {
      const cx = rc - d * (1.6 + i * 1.05);
      const bob = won ? Math.abs(Math.sin(t * 6 + i * 1.3)) * 0.22 : Math.sin(t * 5 + i) * 0.02;
      k.g.position.set(cx, bob, 0);
      k.g.rotation.set(won ? 0.05 : -0.1, d > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
      const sh = new THREE.Vector3(cx, 1.46 + bob, 0);
      if (won){
        setArm(k.arms[0], sh, new THREE.Vector3(cx + d * 0.12, 2.5 + bob, 0.05), 0);
        setArm(k.arms[1], sh, new THREE.Vector3(cx - d * 0.04, 2.5 + bob, -0.05), 0);
      } else {
        const pull = Math.sin(t * 4 + i) * 0.03;
        setArm(k.arms[0], sh, new THREE.Vector3(cx + d * 0.5, 1.12 + pull, 0), 0.25);
        setArm(k.arms[1], new THREE.Vector3(cx, 1.4 + bob, -0.08),
               new THREE.Vector3(cx + d * 0.5, 1.02 + pull, 0.02), 0.2);
      }
    });
  }

  function resize(){
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, 3.2, Math.max(16, 22 / camera.aspect));
    camera.lookAt(0, 1.5, 0);
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);

  let lastT = 0;
  function frame(){
    const now = performance.now() / 1000;
    const dt = Math.min(now - lastT, 0.05);
    lastT = now;
    shown += (pos - shown) * Math.min(1, dt * 4);
    document.getElementById("flag").style.left = (50 + shown * 50) + "%";

    const rc = shown * 2.2;
    updateTeam(teams[1], rc, now);
    updateTeam(teams[2], rc, now);
    aim(ropeMesh, new THREE.Vector3(rc - 4.25, 1.1, 0), new THREE.Vector3(rc + 4.25, 1.1, 0), 0.035);
    centerLine.position.x = rc;
    ribbon.position.x = rc;
    flagMesh.rotation.z = Math.sin(now * 3) * 0.12;
    updateConf(dt);

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  resize();
  requestAnimationFrame(frame);
}

/* ============================ СТАРТ ============================ */
renderFaces();
resetGame();