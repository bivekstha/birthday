(() => {
  const intro = document.getElementById("dec13Intro");
  if (!intro) return;

  const INTRO_DURATION_MS = 3200;
  const targetTime = new Date("2026-12-13T00:00:00+05:30").getTime();
  const dEl = document.getElementById("cdDays");
  const hEl = document.getElementById("cdHours");
  const mEl = document.getElementById("cdMins");
  const sEl = document.getElementById("cdSecs");
  const skipBtn = document.getElementById("dec13Skip");

  function tickCountdown() {
    const diff = Math.max(0, targetTime - Date.now());
    const days = Math.floor(diff / 86400000);
    const hrs = Math.floor((diff / 3600000) % 24);
    const mins = Math.floor((diff / 60000) % 60);
    const secs = Math.floor((diff / 1000) % 60);
    if (dEl) dEl.textContent = String(days).padStart(2, "0");
    if (hEl) hEl.textContent = String(hrs).padStart(2, "0");
    if (mEl) mEl.textContent = String(mins).padStart(2, "0");
    if (sEl) sEl.textContent = String(secs).padStart(2, "0");
  }

  tickCountdown();
  const timerId = setInterval(tickCountdown, 1000);
  let dismissed = false;

  function enterWelcome() {
    if (dismissed) return;
    dismissed = true;
    clearInterval(timerId);
    clearTimeout(autoIntroTimeoutId);
    intro.classList.add("done");
    window.setTimeout(() => intro.remove(), 800);
  }

  if (skipBtn) skipBtn.addEventListener("click", enterWelcome);
  const autoIntroTimeoutId = window.setTimeout(enterWelcome, INTRO_DURATION_MS);
})();

(() => {
  const card = document.getElementById("magCard");
  if (!card || !matchMedia("(hover: hover)").matches) return;

  card.addEventListener("pointermove", e => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    card.style.setProperty("--mag-ry", ((px - 0.5) * 16).toFixed(2) + "deg");
    card.style.setProperty("--mag-rx", (-(py - 0.5) * 12).toFixed(2) + "deg");
    card.style.setProperty("--sheen-x", (px * 100).toFixed(1) + "%");
    card.style.setProperty("--sheen-y", (py * 100).toFixed(1) + "%");
  });

  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--mag-ry", "-4deg");
    card.style.setProperty("--mag-rx", "2deg");
  });
})();

const welcome = document.getElementById("welcomeScreen");
const enterBtn = document.getElementById("enterBtn");
const music = document.getElementById("bgMusic");
let musicStarted = false;

async function startBackgroundMusic() {
  if (!music || musicStarted) return;
  try {
    music.volume = 0.65;
    await music.play();
    musicStarted = true;
  } catch (error) {
    // Retry on next user gesture
  }
}

document.addEventListener("click", startBackgroundMusic, { once: true, capture: true });
document.addEventListener("keydown", startBackgroundMusic, { once: true, capture: true });

enterBtn.addEventListener("click", () => {
  startBackgroundMusic();
  const r = enterBtn.getBoundingClientRect();
  welcome.style.setProperty("--cx", r.left + r.width / 2 + "px");
  welcome.style.setProperty("--cy", r.top + r.height / 2 + "px");
  welcome.classList.add("leaving");
  document.body.classList.remove("locked");
  setTimeout(() => document.body.classList.add("entered"), 450);
  setTimeout(() => welcome.remove(), 1500);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const slides = [...document.querySelectorAll(".slide")];
const dotsWrap = document.getElementById("slideDots");
let current = 0, slideTimer;
slides.forEach((_, i) => {
  const dot = document.createElement("button");
  dot.setAttribute("aria-label", `Show photo ${i + 1}`);
  dot.addEventListener("click", () => showSlide(i, true));
  dotsWrap.appendChild(dot);
});
const dots = [...dotsWrap.children];
function showSlide(index, resetTimer = false) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.classList.remove("active", "before", "after");
    if (i === current) slide.classList.add("active");
    else if (i === (current - 1 + slides.length) % slides.length) slide.classList.add("before");
    else if (i === (current + 1) % slides.length) slide.classList.add("after");
  });
  dots.forEach((dot, i) => dot.classList.toggle("active", i === current));
  document.getElementById("slideCount").textContent = String(current + 1).padStart(2, "0");
  document.getElementById("slideCaption").textContent = slides[current].dataset.caption;
  if (resetTimer) restartTimer();
}
function restartTimer() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => showSlide(current + 1), 4800);
}
document.getElementById("prevSlide").addEventListener("click", () => showSlide(current - 1, true));
document.getElementById("nextSlide").addEventListener("click", () => showSlide(current + 1, true));
showSlide(0);
restartTimer();

(() => {
  const playBtn = document.getElementById("sbPlayBtn");
  const replayBtn = document.getElementById("sbReplayBtn");
  const heartBtn = document.getElementById("sbHeartBtn");
  const progressBar = document.getElementById("sbProgressBar");
  const progressFill = document.getElementById("sbProgressFill");
  const curTimeEl = document.getElementById("sbCurTime");
  const durTimeEl = document.getElementById("sbDurTime");
  if (!playBtn || !music) return;

  const fmt = s => {
    if (!Number.isFinite(s) || s < 0) return "00:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const syncUI = () => {
    const playing = !music.paused;
    playBtn.textContent = playing ? "❚❚" : "▶";
    if (Number.isFinite(music.duration) && music.duration > 0) {
      durTimeEl.textContent = fmt(music.duration);
      curTimeEl.textContent = fmt(music.currentTime);
      progressFill.style.width = `${(music.currentTime / music.duration) * 100}%`;
    }
  };

  playBtn.addEventListener("click", async () => {
    if (music.paused) {
      music.volume = 0.65;
      await music.play().catch(() => {});
      musicStarted = true;
    } else {
      music.pause();
    }
    syncUI();
  });

  if (replayBtn) {
    replayBtn.addEventListener("click", async () => {
      music.currentTime = 0;
      await music.play().catch(() => {});
      musicStarted = true;
      syncUI();
    });
  }

  if (heartBtn) {
    heartBtn.addEventListener("click", () => {
      heartBtn.textContent = heartBtn.textContent === "♡" ? "♥" : "♡";
      heartBtn.style.color = "#e48b90";
      const r = heartBtn.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top, 24);
    });
  }

  if (progressBar) {
    progressBar.addEventListener("click", e => {
      if (!Number.isFinite(music.duration) || music.duration <= 0) return;
      const r = progressBar.getBoundingClientRect();
      music.currentTime = ((e.clientX - r.left) / r.width) * music.duration;
      syncUI();
    });
  }

  music.addEventListener("timeupdate", syncUI);
  music.addEventListener("loadedmetadata", syncUI);
  music.addEventListener("play", syncUI);
  music.addEventListener("pause", syncUI);
})();

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: .12 });
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  document.getElementById("scrollProgress").style.width = `${max > 0 ? window.scrollY / max * 100 : 0}%`;
});

document.getElementById("menuBtn").addEventListener("click", () => {
  document.querySelector(".nav-right").classList.toggle("open");
});
document.querySelectorAll(".nav-right a").forEach(a => a.addEventListener("click", () => document.querySelector(".nav-right").classList.remove("open")));

const root = document.documentElement, fine = matchMedia("(hover:hover)").matches, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

document.querySelectorAll(".welcome-content h1 em").forEach(em => {
  em.innerHTML = [...em.textContent].map((c, i) => `<span class="ch" style="--i:${i}">${c}</span>`).join("");
});

if (!calm) {
  const layer = document.createElement("div");
  layer.className = "petals";
  layer.setAttribute("aria-hidden", "true");
  const sy = ["✿", "❀", "♡", "✧", "·"];
  for (let i = 0; i < 16; i++) {
    const p = document.createElement("span");
    p.textContent = sy[i % sy.length];
    p.style.cssText = `left:${Math.random() * 100}vw;font-size:${10 + Math.random() * 14}px;--dur:${14 + Math.random() * 14}s;--del:${-Math.random() * 26}s;--sway:${30 + Math.random() * 70}px`;
    layer.appendChild(p);
  }
  document.body.appendChild(layer);
}

if (fine && !calm) {
  const g = document.createElement("div");
  g.className = "cursor-glow";
  document.body.appendChild(g);
  let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty;
  addEventListener("pointermove", e => {
    tx = e.clientX;
    ty = e.clientY;
    g.style.opacity = 1;
    root.style.setProperty("--mx", (e.clientX / innerWidth - .5) * 2);
    root.style.setProperty("--my", (e.clientY / innerHeight - .5) * 2);
  });
  (function loop() {
    x += (tx - x) * .12;
    y += (ty - y) * .12;
    g.style.transform = `translate3d(${x}px,${y}px,0)`;
    requestAnimationFrame(loop);
  })();
  document.querySelectorAll(".enter-btn,.wish-btn").forEach(b => {
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * .25}px ${(e.clientY - r.top - r.height / 2) * .35}px`;
    });
    b.addEventListener("pointerleave", () => b.style.translate = "");
  });
}

const nav = document.querySelector(".nav");
let lastY = 0;
addEventListener("scroll", () => {
  const y = scrollY;
  root.style.setProperty("--sy", y);
  nav.classList.toggle("scrolled", y > 40);
  nav.classList.toggle("hide", y > lastY && y > 400 && !document.querySelector(".nav-right.open"));
  lastY = y;
}, { passive: true });

const links = [...document.querySelectorAll(".nav-right>a")];
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -45% 0px" });
links.forEach(a => {
  const sec = document.querySelector(a.getAttribute("href"));
  sec && spy.observe(sec);
});

document.querySelectorAll(".reveal").forEach(el => {
  const i = [...el.parentElement.children].filter(c => c.classList.contains("reveal")).indexOf(el);
  el.style.transitionDelay = i * .12 + "s";
});

let wn = 0;
document.querySelectorAll(".letter-copy p").forEach(p => {
  p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span class="w" style="--w:${wn++}">${w}</span>`).join(" ");
});

const stage = document.getElementById("slideStage");
if (fine && !calm) {
  stage.addEventListener("pointermove", e => {
    const r = stage.getBoundingClientRect();
    stage.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 14 + "deg");
    stage.style.setProperty("--rx", -((e.clientY - r.top) / r.height - .5) * 10 + "deg");
  });
  stage.addEventListener("pointerleave", () => {
    stage.style.setProperty("--rx", "0deg");
    stage.style.setProperty("--ry", "0deg");
  });
}
let sx = null;
stage.addEventListener("touchstart", e => sx = e.touches[0].clientX, { passive: true });
stage.addEventListener("touchend", e => {
  if (sx === null) return;
  const d = e.changedTouches[0].clientX - sx;
  if (Math.abs(d) > 40) showSlide(current + (d < 0 ? 1 : -1), true);
  sx = null;
});
addEventListener("keydown", e => {
  if (document.body.classList.contains("locked")) return;
  if (e.key === "ArrowRight") showSlide(current + 1, true);
  if (e.key === "ArrowLeft") showSlide(current - 1, true);
});

function burst(x, y, n = 60) {
  const sym = ["✦", "♡", "✿", "✧", "●"], col = ["#b77e82", "#aab5a2", "#a58a5c", "#d9a7a3", "#ffffff"];
  for (let i = 0; i < n; i++) {
    const b = document.createElement("span");
    b.className = "bit";
    b.textContent = sym[i % sym.length];
    b.style.cssText = `left:${x}px;top:${y}px;color:${col[i % col.length]};font-size:${9 + Math.random() * 14}px`;
    document.body.appendChild(b);
    const a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 230, dx = Math.cos(a) * v, dy = Math.sin(a) * v - 90;
    b.animate([
      { transform: "translate(-50%,-50%) scale(.4)", opacity: 1 },
      { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) rotate(${Math.random() * 360}deg) scale(1)`, opacity: 1, offset: .55 },
      { transform: `translate(calc(-50% + ${dx * 1.15}px),calc(-50% + ${dy + 260}px)) rotate(${Math.random() * 720}deg) scale(.7)`, opacity: 0 }
    ], { duration: 1500 + Math.random() * 900, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => b.remove();
  }
}

const wishBtn = document.getElementById("wishBtn");
wishBtn.addEventListener("click", () => {
  document.getElementById("wishMessage").classList.add("show");
  document.querySelector(".wish-star").classList.add("pop");
  if (calm) return;
  const r = wishBtn.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, 90);
  setTimeout(() => burst(innerWidth * .2, innerHeight * .6, 40), 250);
  setTimeout(() => burst(innerWidth * .8, innerHeight * .6, 40), 450);
});

const SHOW_LABELS = false;
document.body.classList.toggle("no-labels", !SHOW_LABELS);
const EXTS = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG", "WEBP"];
document.querySelectorAll("img[data-slot]").forEach(img => {
  let i = 0;
  const next = () => {
    if (++i < EXTS.length) img.src = "assets/img" + img.dataset.slot + "." + EXTS[i];
    else img.remove();
  };
  img.addEventListener("error", next);
  if (img.complete && img.naturalWidth === 0) next();
});

document.querySelectorAll("img[data-book-slot]").forEach(img => {
  const slot = img.dataset.bookSlot;
  const prefix = slot === "cover" ? "assetbook/cover." : `assetbook/book${slot}.`;
  let i = 0;
  const tryNextExt = () => {
    if (++i < EXTS.length) img.src = prefix + EXTS[i];
    else img.remove();
  };
  img.addEventListener("error", tryNextExt);
  if (img.complete && img.naturalWidth === 0) tryNextExt();
});

(() => {
  const cv = document.getElementById("camCanvas"), ctx = cv.getContext("2d"), W = cv.width, H = cv.height;
  const grads = [["#c5aaa1", "#a6b3a0", "#ded0bc"], ["#c5b9a5", "#9da99a", "#c89a9a"], ["#9eaa9b", "#d0b8aa", "#b58d8f"], ["#d4c2a8", "#b78f91", "#a4b09e"]], glyphs = ["✧", "♡", "✿", "☼"];
  let cur = 0, busy, auto, vis = false;
  const shots = [...document.querySelectorAll(".slide")].map((sl, i) => {
    const im = sl.querySelector("img"), o = { cap: sl.dataset.caption, grad: grads[i % 4], glyph: glyphs[i % 4], ready: false };
    o.n = i + 1;
    if (im) {
      o.img = im;
      if (im.complete && im.naturalWidth) o.ready = true;
      im.addEventListener("load", () => { o.ready = true; if (shots[cur] === o) render(o, 1); });
    }
    return o;
  });
  const tmp = document.createElement("canvas"), tctx = tmp.getContext("2d");
  function render(shot, step, out = ctx) {
    const w = Math.max(1, Math.ceil(W / step)), h = Math.max(1, Math.ceil(H / step));
    tmp.width = w; tmp.height = h;
    if (shot.ready) {
      const im = shot.img, r = Math.max(w / im.width, h / im.height), dw = im.width * r, dh = im.height * r;
      tctx.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else {
      const g = tctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, shot.grad[0]); g.addColorStop(.55, shot.grad[1]); g.addColorStop(1, shot.grad[2]);
      tctx.fillStyle = g; tctx.fillRect(0, 0, w, h);
      tctx.fillStyle = "#fffaf3"; tctx.textAlign = "center"; tctx.textBaseline = "middle";
      tctx.font = Math.round(h * .3) + "px serif"; tctx.fillText(shot.glyph, w / 2, h * .45);
    }
    out.imageSmoothingEnabled = false;
    out.drawImage(tmp, 0, 0, w, h, 0, 0, out.canvas.width, out.canvas.height);
  }
  function show(i) {
    cur = (i + shots.length) % shots.length;
    clearInterval(busy);
    const steps = calm ? [1] : [28, 18, 12, 8, 5, 3, 2, 1];
    let k = 0;
    busy = setInterval(() => { render(shots[cur], steps[k]); if (++k >= steps.length) clearInterval(busy); }, 55);
    document.getElementById("camCount").textContent = String(cur + 1).padStart(2, "0") + "/" + String(shots.length).padStart(2, "0");
  }
  const restartAuto = () => { clearInterval(auto); if (vis && !calm) auto = setInterval(() => show(cur + 1), 4500); };
  new IntersectionObserver(es => { vis = es[0].isIntersecting; restartAuto(); }, { threshold: .2 }).observe(document.getElementById("film"));

  const zone = document.getElementById("printZone"), camEl = document.getElementById("cam"), fxScreen = document.getElementById("camFlash");
  const fxPage = document.createElement("div"); fxPage.className = "snap-flash"; document.body.appendChild(fxPage);
  const replay = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
  const wall = document.getElementById("wallGrid"), wcount = document.getElementById("wallCount"), wempty = document.getElementById("wallEmpty");
  function pin(shot) {
    const f = document.createElement("figure"); f.className = "pin"; f.style.setProperty("--r", (Math.random() * 8 - 4).toFixed(1) + "deg");
    const c = document.createElement("canvas"); c.width = W; c.height = H; render(shot, 1, c.getContext("2d"));
    const cap = document.createElement("figcaption"); cap.textContent = shot.cap; f.append(c, cap);
    wall.prepend(f);
    while (wall.children.length > 6) wall.lastElementChild.remove();
    wcount.textContent = wall.children.length + "/6"; wempty.hidden = true;
  }
  function sendToWall(p) {
    if (p.classList.contains("out")) return;
    p.classList.add("out");
    setTimeout(() => { pin(p._shot); p.remove(); }, 800);
  }
  function snap() {
    const s = shots[cur];
    replay(camEl, "snap"); replay(fxScreen, "go"); replay(fxPage, "go");
    zone.querySelectorAll(".print:not(.out)").forEach(sendToWall);
    const p = document.createElement("figure"); p.className = "print"; p._shot = s; p.title = "Pin snapshot"; p.addEventListener("click", () => sendToWall(p));
    const c = document.createElement("canvas"); c.width = W; c.height = H; render(s, 1, c.getContext("2d"));
    const cap = document.createElement("figcaption"); cap.textContent = s.cap;
    p.append(c, cap); setTimeout(() => zone.appendChild(p), 380);
    restartAuto();
  }
  document.getElementById("shutterBtn").addEventListener("click", snap);
  document.getElementById("camPrev").addEventListener("click", () => { show(cur - 1); restartAuto(); });
  document.getElementById("camNext").addEventListener("click", () => { show(cur + 1); restartAuto(); });
  document.getElementById("camScreen").addEventListener("click", () => { show(cur + 1); restartAuto(); });

  const stageEl = document.getElementById("camStage"), tilt = document.getElementById("camTilt");
  if (fine && !calm) {
    stageEl.addEventListener("pointermove", e => {
      const r = stageEl.getBoundingClientRect();
      tilt.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 16 + "deg");
      tilt.style.setProperty("--rx", -((e.clientY - r.top) / r.height - .5) * 12 + "deg");
    });
    stageEl.addEventListener("pointerleave", () => { tilt.style.setProperty("--rx", "0deg"); tilt.style.setProperty("--ry", "0deg"); });
  }
  show(0);
})();

(() => {
  const stage = document.getElementById("bookStage");
  if (!stage) return;

  const sheets = [...stage.querySelectorAll(".book-sheet")];
  const totalSheets = sheets.length;
  let flippedCount = 0;

  const prevBtn = document.getElementById("bookPrevBtn");
  const nextBtn = document.getElementById("bookNextBtn");
  const openCloseBtn = document.getElementById("bookOpenCloseBtn");
  const statusEl = document.getElementById("bookStatus");
  const closeInlineBtn = document.getElementById("closeBookInline");
  const reopenBtn = document.getElementById("reopenBookBtn");
  const printBtn = document.getElementById("printBookBtn");
  const printableContainer = document.getElementById("printableBooklet");

  function updateBook() {
    sheets.forEach((sheet, idx) => {
      const isFlipped = idx < flippedCount;
      sheet.classList.toggle("flipped", isFlipped);
      sheet.style.zIndex = isFlipped ? idx + 1 : totalSheets - idx;
    });

    if (flippedCount === 0) {
      stage.dataset.state = "closed";
      statusEl.textContent = "COVER";
      openCloseBtn.textContent = "Open Book";
    } else if (flippedCount === totalSheets) {
      stage.dataset.state = "back";
      statusEl.textContent = "BACK COVER";
      openCloseBtn.textContent = "Close to Front";
    } else {
      stage.dataset.state = "open";
      const leftPage = flippedCount * 2 - 1;
      const rightPage = flippedCount * 2;
      statusEl.textContent = `PAGES 0${leftPage}–0${rightPage}`;
      openCloseBtn.textContent = "Close Book";
    }

    prevBtn.disabled = flippedCount === 0;
    nextBtn.disabled = flippedCount === totalSheets;
  }

  function goToSheet(target) {
    flippedCount = Math.max(0, Math.min(totalSheets, target));
    updateBook();
  }

  sheets.forEach((sheet, idx) => {
    sheet.addEventListener("click", e => {
      if (e.target.closest("button")) return;
      goToSheet(idx >= flippedCount ? idx + 1 : idx);
    });
  });

  prevBtn.addEventListener("click", () => goToSheet(flippedCount - 1));
  nextBtn.addEventListener("click", () => goToSheet(flippedCount + 1));
  openCloseBtn.addEventListener("click", () => goToSheet(flippedCount === 0 ? 1 : 0));
  if (closeInlineBtn) closeInlineBtn.addEventListener("click", () => goToSheet(totalSheets));
  if (reopenBtn) reopenBtn.addEventListener("click", () => goToSheet(0));

  printBtn.addEventListener("click", () => {
    const pages = [];
    const coverImg = stage.querySelector('img[data-book-slot="cover"]');
    pages.push({
      isCover: true,
      title: "Little Notes of Love",
      subtitle: "For Denisha, on her birthday & every day after",
      imgSrc: coverImg ? coverImg.src : ""
    });

    for (let i = 0; i < totalSheets; i++) {
      const sheet = sheets[i];
      if (i > 0) pages.push({ html: sheet.querySelector(".sheet-front .page-inner").innerHTML });
      if (i < totalSheets - 1) pages.push({ html: sheet.querySelector(".sheet-back .page-inner").innerHTML });
    }

    pages.push({
      isCover: true,
      title: "♡",
      subtitle: "“In all the world, there is no heart for me like yours.” — For Denisha"
    });

    printableContainer.innerHTML = "";
    for (let i = 0; i < pages.length; i += 2) {
      const spread = document.createElement("div");
      spread.className = "print-spread";

      [pages[i], pages[i + 1]].forEach(p => {
        if (!p) return;
        const box = document.createElement("div");
        box.className = "print-page-box" + (p.isCover ? " is-cover" : "");
        if (p.isCover) {
          box.innerHTML = `${p.imgSrc ? `<img src="${p.imgSrc}" alt="">` : ""}<h3>${p.title}</h3><p>${p.subtitle}</p>`;
        } else {
          box.innerHTML = p.html;
          box.querySelectorAll(".slot-tag, .close-book-inline").forEach(el => el.remove());
        }
        spread.appendChild(box);
      });

      printableContainer.appendChild(spread);
    }

    window.print();
  });

  updateBook();
})();

document.addEventListener("click", e => {
  const m = document.querySelector(".nav-right");
  if (m.classList.contains("open") && !e.target.closest(".nav")) m.classList.remove("open");
});
