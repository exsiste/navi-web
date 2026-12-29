const $ = (id) => document.getElementById(id),
  down =
    '<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none"><path d="M12 3V15M6 10L12 16L18 10M4 17V21H20V17"/></svg>';
let english = false,
  T = (a, b) => (english ? b : a),
  ac,
  gain,
  wanted = true;
function label(k) {
  return {
    info: T("О проекте", "About"),
    down: T("Скачать NAVI", "Download NAVI"),
    news: T("Обновления", "Changelog"),
    rules: T("Правила", "Rules"),
  }[k];
}
function lang(v) {
  english = v;
  document.documentElement.lang = v ? "en" : "ru";
  showNEI();
  $("ru").className = v ? "off" : "on";
  $("en").className = v ? "on" : "off";
  $("nav").replaceChildren();
  for (let k of ["info", "news", "rules"]) {
    let b = document.createElement("button");
    b.textContent = label(k);
    b.onclick = () => launch(k);
    $("nav").append(b);
  }
  $("tag").innerHTML = T(
    "Личное пространство в сети.<br>Для мыслей, писем и новых знакомств.",
    "A personal space on the network.<br>For thoughts, letters and new connections.",
  );
  $("get").innerHTML = down + T("Скачать NAVI", "Download NAVI");
  $("close").ariaLabel = T("Закрыть", "Close");
  audioLabel();
}
$("ru").onclick = () => lang(false);
$("en").onclick = () => lang(true);
function tick() {
  $("clock").textContent = new Date().toTimeString().slice(0, 8);
}
tick();
setInterval(tick, 1000);
for (let i = 0; i < 44; i++) {
  let s = document.createElement("i");
  s.className = "star";
  s.style.cssText =
    "left:" +
    Math.random() * 100 +
    "%;top:" +
    Math.random() * 42 +
    "%;animation-delay:-" +
    Math.random() * 4 +
    "s";
  $("scene").append(s);
}
document.querySelector(".wave").innerHTML = [5, 10, 17, 8, 13, 19, 7, 11, 4]
  .map((h, i) => '<i style="--h:' + h + "px;--d:-" + i * 0.37 + 's"></i>')
  .join("");
function audioLabel() {
  let live = wanted && ac?.state === "running";
  $("audioText").textContent =
    T("Звук", "Sound") +
    " / " +
    (live ? "ON" : wanted ? T("Включить", "Play") : "OFF");
  $("sound").classList.toggle("playing", live);
  $("sound").setAttribute("aria-pressed", !!live);
}
function city() {
  ac = new AudioContext();
  gain = ac.createGain();
  gain.gain.value = 0;
  gain.connect(ac.destination);
  const bed = ac.createBuffer(1, ac.sampleRate * 9, ac.sampleRate),
    buf = bed.getChannelData(0);
  for (let i = 0; i < buf.length; i++) buf[i] = Math.random() * 2 - 1;
  function layer(freq, amount, rate, pan) {
    let n = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      a = ac.createGain(),
      m = ac.createOscillator(),
      d = ac.createGain(),
      p = ac.createStereoPanner();
    n.buffer = bed;
    n.loop = true;
    f.frequency.value = freq;
    f.Q.value = -3;
    a.gain.value = amount;
    m.frequency.value = rate;
    d.gain.value = amount * 0.56;
    m.connect(d).connect(a.gain);
    p.pan.value = pan;
    n.connect(f).connect(a).connect(p).connect(gain);
    m.start();
    n.start(0, Math.random() * 8);
  }
  layer(145, 0.65, 0.043, 0);
  layer(570, 0.125, 0.079, -0.6);
  layer(990, 0.05, 0.12, 0.55);
  function traffic() {
    if (ac.state !== "running" || !wanted) return;
    let t = ac.currentTime,
      n = ac.createBufferSource(),
      a = ac.createGain(),
      f = ac.createBiquadFilter(),
      p = ac.createStereoPanner(),
      side = Math.random() < 0.5 ? 1 : -1;
    n.buffer = bed;
    f.type = "bandpass";
    f.frequency.value = 390 + Math.random() * 300;
    f.Q.value = 0.75;
    p.pan.setValueAtTime(side, t);
    p.pan.linearRampToValueAtTime(-side, t + 7);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(0.13, t + 3);
    a.gain.exponentialRampToValueAtTime(0.0001, t + 7);
    n.connect(f).connect(p).connect(a).connect(gain);
    n.start();
    n.stop(t + 7);
  }
  setInterval(traffic, 11500);
  ac.onstatechange = audioLabel;
}
function play() {
  if (!wanted) return;
  try {
    if (!ac) city();
    gain.gain.setTargetAtTime(0.44, ac.currentTime, 0.15);
    ac.resume().then(audioLabel).catch(audioLabel);
  } catch {
    audioLabel();
  }
}
$("sound").onclick = () => {
  if (wanted && ac?.state === "running") {
    wanted = false;
    gain.gain.setTargetAtTime(0, ac.currentTime, 0.035);
  } else {
    wanted = true;
    play();
  }
  audioLabel();
};
for (let name of ["click", "keydown"])
  document.addEventListener(
    name,
    (e) => {
      if (!$("sound").contains(e.target) && wanted && ac?.state !== "running")
        play();
    },
    true,
  );
const panel = $("panel");
$("close").onclick = () => panel.close();
panel.onclick = (e) => {
  if (e.target === panel) {
    let r = panel.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      panel.close();
  }
};
$("get").onclick = () => launch("down");
function launch(k) {
  const b = $("content");
  $("title").textContent = label(k);
  if (k === "info")
    b.innerHTML =
      "<h2>NAVI · 0.3</h2><p>" +
      T(
        "Персональный рабочий стол для Windows и Linux. Читай ленту, обменивайся письмами с друзьями и сохраняй мысли в личном архиве.",
        "A personal desktop for Windows and Linux. Read the feed, exchange letters with friends and keep notes in your private archive.",
      ) +
      '</p><small>exsiste · Inspired by Serial Experiments Lain & lostik</small><div id="links"><button data-id="news">' +
      label("news") +
      '</button><button data-id="rules">' +
      label("rules") +
      "</button></div>";
  if (k === "news")
    b.innerHTML = [
      "0.3 · Desktop",
      "0.2 · Local System",
      "0.1 · Initialization",
    ]
      .map(
        (v, i) =>
          '<div class="row"><div>' +
          v +
          "<small>" +
          [
            T("Окна, лента, друзья и почта", "Windows, feed, friends and mail"),
            T("Локальный профиль и архив", "Local identity and archive"),
            T("Первый терминал", "First terminal"),
          ][i] +
          "</small></div></div>",
      )
      .join("");
  if (k === "rules")
    b.innerHTML =
      "<h2>Wired Protocol · 16+</h2><p>" +
      T(
        "Кратко о правилах. Уважай границы других людей. Не публикуй чужие личные данные. Травля, угрозы, спам и мошенничество запрещены.",
        "In brief. Respect other people’s boundaries. Keep personal information private. No harassment, threats, spam or scams.",
      ) +
      "</p><p>" +
      T(
        "Сетевые функции NAVI доступны с 16 лет. ",
        "Online features are for ages 16+. ",
      ) +
      '</p><a href="mailto:navi.system.support@gmail.com">navi.system.support@gmail.com</a>';
  if (k === "down") {
    const base = "https://github.com/exsiste/navi-web/releases/download/v0.3/";
    b.innerHTML = `<h2>NAVI 0.3 · Alpha</h2>
      <p>${T("Выбери свою систему. Python уже в комплекте.", "Select your platform. Python is included.")}</p>
      <a class="row build" href="${base}NAVI-Setup-0.3-x64.exe">Windows x64 <small class="end">Setup · .exe</small>${down}</a>
      <a class="row build" href="${base}NAVI-0.3-x86_64.AppImage">Linux x64 <small class="end">AppImage</small>${down}</a>
      <p><small>${T("Linux — разреши запуск файла в его свойствах.", "Linux — allow execution in file properties.")}</small></p>
      <a href="${base}SHA256SUMS">SHA256SUMS</a> · <a href="https://github.com/exsiste/navi-web/releases/tag/v0.3">${T("О выпуске", "Release notes")}</a>`;
  }
  b.querySelectorAll("[data-id]").forEach(
    (el) => (el.onclick = () => launch(el.dataset.id)),
  );
  if (!panel.open) panel.showModal();
  b.scrollTop = 0;
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let moving = !reduced.matches;
function showNEI() {
  $("still").hidden = moving;
  $("motion").hidden = !moving;
  let hint = moving
    ? T("Остановить анимацию NEI", "Pause NEI animation")
    : T("Включить анимацию NEI", "Play NEI animation");
  $("girl").title = hint;
  $("girl").ariaLabel = hint;
}
$("girl").onclick = () => {
  moving = !moving;
  showNEI();
};
reduced.onchange = () => {
  moving = !reduced.matches;
  showNEI();
};
showNEI();
lang(false);
play();
