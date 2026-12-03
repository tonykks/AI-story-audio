(function () {
  var list = window.PLAYLIST || [];
  var audio = document.getElementById("audio");
  var el = function (id) { return document.getElementById(id); };
  var idx = -1;
  var mode = "all"; // all = 연속 재생, one = 절별 재생
  var seeking = false;

  function fmt(s) {
    s = Math.floor(s || 0);
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    var mm = h ? String(m).padStart(2, "0") : String(m);
    return (h ? h + ":" : "") + mm + ":" + String(r).padStart(2, "0");
  }

  var ol = el("list");
  list.forEach(function (t, i) {
    var li = document.createElement("li");
    li.className = "item";
    li.innerHTML = '<span class="lab"></span><span class="ttl"></span><span class="len"></span>';
    li.querySelector(".lab").textContent = t.label;
    li.querySelector(".ttl").textContent = t.title;
    li.querySelector(".len").textContent = fmt(t.duration);
    li.addEventListener("click", function () { load(i, true); });
    ol.appendChild(li);
  });

  function mark() {
    Array.prototype.forEach.call(ol.children, function (li, i) {
      li.classList.toggle("playing", i === idx);
    });
  }

  function load(i, autoplay) {
    if (i < 0 || i >= list.length) return;
    idx = i;
    var t = list[i];
    audio.src = t.file;
    el("nowLabel").textContent = t.label;
    el("nowTitle").textContent = t.title;
    el("seek").max = Math.floor(t.duration);
    el("seek").value = 0;
    el("dur").textContent = fmt(t.duration);
    el("cur").textContent = "0:00";
    mark();
    if (autoplay) audio.play();
  }

  el("play").addEventListener("click", function () {
    if (idx < 0) { load(0, true); return; }
    if (audio.paused) audio.play(); else audio.pause();
  });
  el("prev").addEventListener("click", function () { load(Math.max(idx - 1, 0), true); });
  el("next").addEventListener("click", function () { if (idx < list.length - 1) load(idx + 1, true); });

  audio.addEventListener("play", function () { el("play").textContent = "⏸"; el("play").setAttribute("aria-label", "일시정지"); });
  audio.addEventListener("pause", function () { el("play").textContent = "▶"; el("play").setAttribute("aria-label", "재생"); });
  audio.addEventListener("loadedmetadata", function () {
    el("seek").max = Math.floor(audio.duration);
    el("dur").textContent = fmt(audio.duration);
  });
  audio.addEventListener("timeupdate", function () {
    if (!seeking) el("seek").value = Math.floor(audio.currentTime);
    el("cur").textContent = fmt(audio.currentTime);
  });
  audio.addEventListener("ended", function () {
    if (mode === "all" && idx < list.length - 1) load(idx + 1, true);
  });

  var seek = el("seek");
  seek.addEventListener("input", function () { seeking = true; el("cur").textContent = fmt(seek.value); });
  seek.addEventListener("change", function () { audio.currentTime = Number(seek.value); seeking = false; });

  function setMode(m) {
    mode = m;
    el("modeAll").classList.toggle("on", m === "all");
    el("modeOne").classList.toggle("on", m === "one");
    el("modeAll").setAttribute("aria-pressed", m === "all");
    el("modeOne").setAttribute("aria-pressed", m === "one");
  }
  el("modeAll").addEventListener("click", function () { setMode("all"); });
  el("modeOne").addEventListener("click", function () { setMode("one"); });

  if (list.length) load(0, false);

  // 주소 끝 ?mode=all(연속 재생) / ?mode=sections(절별 재생)
  var param = new URLSearchParams(location.search).get("mode");
  var startMode = param === "all" ? "all" : param === "sections" ? "one" : null;
  if (startMode) {
    setMode(startMode);
    if (list.length) {
      var p = audio.play();
      if (p && p.catch) p.catch(function () { el("hint").hidden = false; });
    }
  }
  audio.addEventListener("play", function () { el("hint").hidden = true; });

  // 어두운 화면: AI 시대 사이트와 같은 저장 키를 써서 설정을 함께 쓴다
  var THEME_KEY = "ai-story-theme";
  var themeBtn = el("themeToggle");
  function applyTheme(isDark) {
    document.body.classList.toggle("dark", isDark);
    if (themeBtn) {
      themeBtn.textContent = isDark ? "☀️ 밝은 화면" : "🌙 어두운 화면";
      themeBtn.setAttribute("aria-pressed", String(isDark));
    }
  }
  var saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
  applyTheme(saved === "dark");
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var next = !document.body.classList.contains("dark");
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next ? "dark" : "light"); } catch (e) {}
  });
})();
