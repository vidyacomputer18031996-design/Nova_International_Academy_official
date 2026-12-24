/* ===== SETTINGS ===== */
const SCHOOL_EMAIL = "ck241188@gmail.com";
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${SCHOOL_EMAIL}`;


/* ===== SOUND (made with Web Audio - no audio files needed) ===== */
const Sound = (() => {
  let ctx, master, musicGain, fxOn = true, musicOn = false, timer = null, step = 0;
  try { fxOn = localStorage.getItem("nova_fx") !== "off"; } catch (e) {}

  const chords = [
    [261.63, 329.63, 392.0],   // C
    [220.0, 261.63, 329.63],   // Am
    [174.61, 220.0, 261.63],   // F
    [196.0, 246.94, 293.66]    // G
  ];

  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.6;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0;
      musicGain.connect(master);
    }
    if (ctx.state === "suspended") ctx.resume();
    return true;
  }

  function tone(freq, t0, dur, type = "sine", vol = 0.15, dest) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(dest || master);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  /* --- sound effects --- */
  function click() {
    if (!fxOn || !init()) return;
    const t = ctx.currentTime;
    tone(900, t, 0.09, "triangle", 0.12);
    tone(1350, t + 0.03, 0.07, "sine", 0.05);
  }
  function success() {
    if (!fxOn || !init()) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.12, 0.6, "triangle", 0.15));
  }
  function error() {
    if (!fxOn || !init()) return;
    const t = ctx.currentTime;
    tone(220, t, 0.22, "sawtooth", 0.07);
    tone(165, t + 0.18, 0.3, "sawtooth", 0.07);
  }

  /* --- soft background music --- */
  function playChord() {
    const t = ctx.currentTime + 0.05;
    const c = chords[step % chords.length];
    c.forEach(f => tone(f, t, 3.2, "sine", 0.06, musicGain));
    c.forEach((f, i) => tone(f * 2, t + i * 0.45, 1.4, "triangle", 0.045, musicGain));
    [...c].reverse().forEach((f, i) => tone(f * 2, t + 1.6 + i * 0.45, 1.2, "triangle", 0.04, musicGain));
    step++;
  }
  function startMusic() {
    if (!init()) return false;
    musicOn = true;
    musicGain.gain.cancelScheduledValues(ctx.currentTime);
    musicGain.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5);
    playChord();
    timer = setInterval(playChord, 3200);
    return true;
  }
  function stopMusic() {
    musicOn = false;
    clearInterval(timer);
    if (ctx) {
      musicGain.gain.cancelScheduledValues(ctx.currentTime);
      musicGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (fxOn || musicOn) ctx.resume();
  });

  return {
    click, success, error, startMusic, stopMusic,
    get fx() { return fxOn; },
    get music() { return musicOn; },
    setFx(v) {
      fxOn = v;
      try { localStorage.setItem("nova_fx", v ? "on" : "off"); } catch (e) {}
    }
  };
})();

/* sound buttons */
const fxBtn = document.getElementById("fxBtn");
const musicBtn = document.getElementById("musicBtn");
function paintSoundBtns() {
  fxBtn.classList.toggle("off", !Sound.fx);
  fxBtn.setAttribute("aria-pressed", Sound.fx);
  musicBtn.classList.toggle("off", !Sound.music);
  musicBtn.setAttribute("aria-pressed", Sound.music);
}
fxBtn.addEventListener("click", () => {
  Sound.setFx(!Sound.fx);
  paintSoundBtns();
  Sound.click();
});
musicBtn.addEventListener("click", () => {
  Sound.music ? Sound.stopMusic() : Sound.startMusic();
  paintSoundBtns();
});
paintSoundBtns();

/* click sound on buttons, links and cards */
document.addEventListener("click", e => {
  if (e.target.closest("#fxBtn, #musicBtn")) return;
  if (e.target.closest("a, button, .card, .step, .shot")) Sound.click();
});

/* ===== NAVBAR, PROGRESS BAR, MOBILE MENU ===== */
const navbar = document.getElementById("navbar");
const progress = document.getElementById("progress");
const burger = document.getElementById("burger");
const menu = document.getElementById("menu");

window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 60);
  const h = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (window.scrollY / h) * 100 + "%";
});

burger.addEventListener("click", () => {
  burger.classList.toggle("open");
  menu.classList.toggle("open");
});
menu.querySelectorAll("a").forEach(a =>
  a.addEventListener("click", () => {
    burger.classList.remove("open");
    menu.classList.remove("open");
  })
);

document.getElementById("year").textContent = new Date().getFullYear();

/* ===== TWINKLING STARS IN HERO ===== */
const starsBox = document.getElementById("stars");
for (let i = 0; i < 60; i++) {
  const s = document.createElement("span");
  s.className = "star";
  const size = Math.random() * 4 + 1.5;
  s.style.cssText = `
    width:${size}px;height:${size}px;
    left:${Math.random() * 100}%;top:${Math.random() * 100}%;
    animation-duration:${Math.random() * 4 + 2}s;
    animation-delay:${Math.random() * 5}s;`;
  starsBox.appendChild(s);
}

/* ===== SCROLL REVEAL ===== */
const revealObserver = new IntersectionObserver(
  entries =>
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        revealObserver.unobserve(e.target);
      }
    }),
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

/* ===== COUNTER ANIMATION ===== */
const counterObserver = new IntersectionObserver(
  entries =>
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = +el.dataset.count;
      const step = Math.max(1, Math.ceil(target / 80));
      let n = 0;
      const timer = setInterval(() => {
        n = Math.min(n + step, target);
        el.textContent = n;
        if (n >= target) clearInterval(timer);
      }, 25);
      counterObserver.unobserve(el);
    }),
  { threshold: 0.6 }
);
document.querySelectorAll("[data-count]").forEach(el => counterObserver.observe(el));

/* ===== FORM VALIDATION ===== */
const form = document.getElementById("admissionForm");
const submitBtn = document.getElementById("submitBtn");

const rules = {
  dob: { test: v => { if (!v) return false; const d = new Date(v); return d < new Date() && d.getFullYear() >= 2000; }, msg: "Enter a valid date of birth" },
  gender: { test: v => v !== "", msg: "Please select gender" },
  declare: { test: v => v !== "", msg: "Please tick the confirmation box" },
  studentName: { test: v => /^[A-Za-z .'-]{3,}$/.test(v), msg: "Enter a valid student name" },
  fatherName: { test: v => /^[A-Za-z .'-]{3,}$/.test(v), msg: "Enter a valid father's name" },
  motherName: { test: v => /^[A-Za-z .'-]{3,}$/.test(v), msg: "Enter a valid mother's name" },
  className: { test: v => v !== "", msg: "Please select a class" },
  email: { test: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), msg: "Enter a valid email address" },
  phone: { test: v => /^[6-9]\d{9}$/.test(v), msg: "Enter a valid 10-digit mobile number" },
  address: { test: v => v.length >= 10, msg: "Enter the complete address (min 10 characters)" }
};

function getValue(id) {
  if (id === "gender") return form.querySelector('input[name="Gender"]:checked')?.value || "";
  if (id === "declare") return document.getElementById("declareBox").checked ? "yes" : "";
  return document.getElementById(id).value.trim();
}

function validateField(id) {
  const wrap = document.getElementById(id).closest(".field, .fgroup");
  const ok = rules[id].test(getValue(id));
  wrap.classList.toggle("invalid", !ok);
  wrap.querySelector(".err").textContent = ok ? "" : rules[id].msg;
  return ok;
}

Object.keys(rules).forEach(id => {
  const el = document.getElementById(id);
  if (id === "gender" || id === "declare") {
    el.addEventListener("change", () => validateField(id));
    return;
  }
  el.addEventListener("blur", () => validateField(id));
  el.addEventListener("input", () => {
    if (id === "phone") el.value = el.value.replace(/\D/g, "");
    if (el.closest(".field").classList.contains("invalid")) validateField(id);
  });
});

/* ===== MODAL ===== */
const modal = document.getElementById("modal");
const modalIcon = document.getElementById("modalIcon");
function showModal(ok, title, msg) {
  ok ? Sound.success() : Sound.error();
  modalIcon.textContent = ok ? "✓" : "!";
  modalIcon.classList.toggle("bad", !ok);
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalMsg").textContent = msg;
  modal.classList.add("show");
}
document.getElementById("modalClose").addEventListener("click", () => modal.classList.remove("show"));
modal.addEventListener("click", e => { if (e.target === modal) modal.classList.remove("show"); });

/* ===== SUBMIT -> EMAIL ===== */
form.addEventListener("submit", async e => {
  e.preventDefault();

  const allValid = Object.keys(rules).map(validateField).every(Boolean);
  if (!allValid) {
    Sound.error();
    form.querySelector(".invalid input, .invalid select, .invalid textarea")?.focus();
    return;
  }

  const data = new FormData(form);
  data.append("_subject", "New Admission Application - Nova International Academy");
  data.append("_template", "table");
  data.append("_captcha", "false");

  submitBtn.classList.add("loading");

  try {
    const res = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data
    });
    const json = await res.json();

    if (res.ok && (json.success === true || json.success === "true")) {
      showModal(true, "Application Submitted!", "Thank you. Our admission team will contact you soon.");
      form.reset();
    } else {
      throw new Error(json.message || "Submission failed");
    }
  } catch (err) {
    console.error(err);
    showModal(false, "Something went wrong", "Form could not be sent. Please check your internet and try again.");
  } finally {
    submitBtn.classList.remove("loading");
  }
});
