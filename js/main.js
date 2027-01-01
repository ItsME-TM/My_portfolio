(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- 3D scene (the page still reads fine without it) ----------
  let journey = null;
  try {
    journey = window.createJourney($("#scene"), { reducedMotion });
  } catch (err) {
    document.documentElement.classList.add("no-3d");
  }

  // ---------- scrolling drives the train ----------
  const stops = $$("[data-x]");
  const links = $$(".line a");
  let marks = [];

  function measure() {
    const vh = innerHeight;
    marks = stops.map((el) => {
      const r = el.getBoundingClientRect(), top = r.top + scrollY;
      let from = top - vh * 0.35, to = top + r.height - vh * 0.75;
      if (from > to) from = to = (from + to) / 2;
      return { el, x: +el.dataset.x, from: Math.max(from, 0), to: Math.max(to, 0) };
    });
    update();
  }

  function update() {
    if (!marks.length) return;
    const y = scrollY, roll = 5; // the train creeps forward a little while you read
    let i = marks.length - 1;
    while (i > 0 && y < marks[i].from) i--;
    const a = marks[i], b = marks[i + 1];
    let x;
    if (y <= a.to || !b) {
      x = a.x + roll * Math.min(1, Math.max(0, (y - a.from) / Math.max(1, a.to - a.from)));
    } else {
      const t = Math.min(1, (y - a.to) / Math.max(1, b.from - a.to));
      x = a.x + roll + (b.x - a.x - roll) * t * t * (3 - 2 * t);
    }
    if (journey) journey.setTarget(x);

    const near = b && b.from - y < innerHeight * 0.25 ? b.el : a.el;
    links.forEach((l) => {
      const on = l.hash === "#" + near.id;
      l.classList.toggle("on", on);
      if (on) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", measure);
  new ResizeObserver(measure).observe(document.body);
  measure();
  addEventListener("load", () => { measure(); if (journey) journey.snap(); });

  // ---------- horn: press the button, the H key, or the train ----------
  let audio;
  function horn() {
    if (journey) journey.horn();
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio ||= new Ctx();
    audio.resume();
    const out = audio.createGain(), filter = audio.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = 1100;
    filter.connect(out); out.connect(audio.destination);
    const t = audio.currentTime;
    out.gain.setValueAtTime(0, t);
    [[0, 0.32], [0.45, 0.75]].forEach(([s, d]) => {
      out.gain.linearRampToValueAtTime(0, t + s);
      out.gain.linearRampToValueAtTime(0.11, t + s + 0.05);
      out.gain.setValueAtTime(0.11, t + s + d - 0.1);
      out.gain.linearRampToValueAtTime(0, t + s + d);
    });
    [311, 370, 466].forEach((f) => {
      const o = audio.createOscillator();
      o.type = "sawtooth"; o.frequency.value = f;
      o.connect(filter); o.start(t); o.stop(t + 1.3);
    });
  }
  $$("[data-horn]").forEach((b) => b.addEventListener("click", horn));
  addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "h" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest("input, textarea")) horn();
  });
  addEventListener("click", (e) => {
    if (journey && !e.target.closest("a, button, .card, .train, header, form") && journey.hit(e)) horn();
  });

  // ---------- project carriages ----------
  const strip = $(".train"), back = $("#prev"), next = $("#next");
  const step = () => $(".coach", strip).offsetWidth + 14;
  const go = (d) => strip.scrollBy({ left: d * step(), behavior: reducedMotion ? "auto" : "smooth" });
  const ends = () => {
    back.disabled = strip.scrollLeft < 4;
    next.disabled = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 4;
  };
  back.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => go(1));
  strip.addEventListener("scroll", ends, { passive: true });
  addEventListener("resize", ends);
  ends();

  // ---------- contact form (saves to the same Google Sheet as before) ----------
  const scriptURL =
    "https://script.google.com/macros/s/AKfycbxHGXwf71pGOqCMSKVhPh1jOdKewJKrjo6RsczMTP_S6lYAPUwxLix7krETgg7p3NN-Hg/exec";
  const form = document.forms["submit-to-google-sheet"], msg = $("#msg"), send = $("button", form);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    send.disabled = true;
    msg.textContent = "Sending…";
    try {
      const r = await fetch(scriptURL, { method: "POST", body: new FormData(form) });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      msg.textContent = "Message sent. Thank you!";
    } catch (err) {
      msg.textContent = "That didn't send. Please email me instead.";
    }
    send.disabled = false;
  });
})();
