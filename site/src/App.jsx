import { useEffect, useRef, useState } from "react";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/bagel-fat-one/latin-400.css";
import "./style.css";
import jacket from "./assets/thushan-jacket.webp";
import poster from "./assets/room.webp";
import posterNight from "./assets/room-night.webp";
import { jobs, featured, more, skills, certificates } from "./content.js";

const CV = "images/Thushan%20Ranasinghe.pdf";
const SHEET =
  "https://script.google.com/macros/s/AKfycbxHGXwf71pGOqCMSKVhPh1jOdKewJKrjo6RsczMTP_S6lYAPUwxLix7krETgg7p3NN-Hg/exec";
const out = { target: "_blank", rel: "noopener" };
const places = [["about", "About"], ["experience", "Work"], ["projects", "Projects"], ["research", "Research"], ["skills", "Skills"], ["contact", "Contact"]];

const Links = ({ name, code, live }) => (
  <div className="links">
    {live && <a href={live} {...out} aria-label={`${name} live site`}>Live site</a>}
    {code && <a href={code} {...out} aria-label={`${name} code on GitHub`}>Code</a>}
  </div>
);

function Contact() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setStatus("Sending…");
    try {
      const r = await fetch(SHEET, { method: "POST", body: new FormData(form) });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      setStatus("Message sent. Thank you!");
    } catch {
      setStatus("That didn't send. Please email me instead.");
    }
    setBusy(false);
  }
  return (
    <form onSubmit={send}>
      <label htmlFor="f-name">Your name<input id="f-name" type="text" name="Name" autoComplete="name" required /></label>
      <label htmlFor="f-email">Your email<input id="f-email" type="email" name="Email" autoComplete="email" required /></label>
      <label htmlFor="f-message" className="wide">Your message<textarea id="f-message" name="Message" required /></label>
      <div className="wide send">
        <button className="btn" type="submit" disabled={busy}>Send message</button>
        <span role="status">{status}</span>
      </div>
    </form>
  );
}

const Section = ({ id, title, children }) => (
  <section id={id}>
    <div className="card">
      <h2>{title}</h2>
      {children}
    </div>
  </section>
);

export default function App() {
  const canvas = useRef(null), pins = useRef({}), room = useRef(null);
  const [live, setLive] = useState(false); // true once the 3D room is on screen
  const [here, setHere] = useState("top");
  const [night, setNight] = useState(true); // the room opens with the lights off
  const dark = useRef(true);
  const [quack, setQuack] = useState("");

  useEffect(() => {
    let gone = false, tick = 0;
    const visit = () => {
      tick = 0;
      const line = innerHeight * 0.6;
      let key = "top";
      for (const [id] of places) if (document.getElementById(id).getBoundingClientRect().top < line) key = id;
      setHere(key);
      room.current?.go(key);
      if (key === "projects") {
        const middle = innerHeight / 2;
        const gaps = [...document.querySelectorAll(".project")].map((el) => { const r = el.getBoundingClientRect(); return Math.abs((r.top + r.bottom) / 2 - middle); });
        room.current?.show(gaps.indexOf(Math.min(...gaps)));
      }
    };
    const onScroll = () => { tick ||= requestAnimationFrame(visit); };
    addEventListener("scroll", onScroll, { passive: true });
    visit();
    import("./room.js")
      .then((m) => m.default(canvas.current, {
        base: "./assets/room/",
        dark: dark.current,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches,
        pins: pins.current,
        onReady: () => !gone && setLive(true),
        onPick: (key) => { location.hash === "#" + key ? document.getElementById(key).scrollIntoView() : (location.hash = key); },
        onLamp: () => setNight((n) => !n),
        onQuack: setQuack,
      }))
      .then((r) => { if (gone) return r.stop(); room.current = r; r.night(dark.current); visit(); })
      .catch((e) => console.warn("The 3D room is off, showing a picture instead.", e));
    return () => { gone = true; removeEventListener("scroll", onScroll); cancelAnimationFrame(tick); room.current?.stop(); room.current = null; };
  }, []);

  useEffect(() => {
    dark.current = night;
    document.documentElement.classList.toggle("night", night);
    document.querySelector('meta[name="theme-color"]').content = night ? "#161b46" : "#ffb627";
    room.current?.night(night);
  }, [night]);

  useEffect(() => {
    if (!quack) return;
    room.current?.wake();
    const t = setTimeout(() => setQuack(""), 4000);
    return () => clearTimeout(t);
  }, [quack]);

  return (
    <div className={`site${live ? " live" : ""}${here === "top" ? " home" : ""}`}>
      <div className="stage" aria-hidden="true">
        <canvas ref={canvas} />
        {places.map(([id, label]) => (
          <a key={id} ref={(el) => { pins.current[id] = el; }} className="pin" href={"#" + id} tabIndex={-1}>{label}</a>
        ))}
        <p ref={(el) => { pins.current.duck = el; }} className={`quack${quack ? " on" : ""}`}>{quack}</p>
      </div>

      <header>
        <a className="name" href="#top">Thushan</a>
        <nav aria-label="Main">
          {places.map(([id, label]) => <a key={id} href={"#" + id} aria-current={here === id ? "true" : undefined}>{label}</a>)}
        </nav>
        <button className="btn light" type="button" aria-pressed={night} onClick={() => setNight(!night)}>{night ? "Lights on" : "Lights off"}</button>
        <a className="btn" href={CV} download>CV<span className="sr"> download</span></a>
      </header>

      <main>
        <section className="hero" id="top">
          <div>
            <h1>Thushan Malaka</h1>
            <p>Computer engineer from Gampaha, Sri Lanka. I build real-time web systems and full-stack products.</p>
            <p className="tip">This is my room. Tap anything in it, or scroll for the tour.</p>
          </div>
          <img className="poster" src={night ? posterNight : poster} alt="" width="1100" height="880" />
        </section>

        <Section id="about" title="About me">
          <div className="me">
            <div>
              <p>I like systems that answer right away. I build production web apps and move old workflows onto modern stacks like Go, NestJS, React and Next.js.</p>
              <h3>BSc Eng (Hons) in Computer Engineering</h3>
              <p>University of Jaffna, 2021 to 2025. Before that, Bandaranayake College in Gampaha.</p>
              <h3>IEEEXtreme 16.0 and 17.0</h3>
              <p>Two rounds of the 24-hour programming contest.</p>
            </div>
            <img src={jacket} alt="Thushan in sunglasses and a navy track jacket" width="642" height="827" loading="lazy" />
          </div>
          <h3>What I can do for you</h3>
          <ul>
            <li><b>Full-stack and backend.</b> Scalable web apps, secured with JWT and Azure AD.</li>
            <li><b>Real-time systems.</b> Live alerts and messaging with Socket.io, on PostgreSQL and MongoDB.</li>
            <li><b>Cloud and DevOps.</b> Automated delivery with Docker and GitHub Actions.</li>
          </ul>
        </Section>

        <Section id="experience" title="Where I've worked">
          {jobs.map((j) => (
            <article key={j.when}>
              <h3>{j.title}</h3>
              <p className="sub">{j.place}, {j.when}</p>
              <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </article>
          ))}
        </Section>

        <Section id="projects" title="Things I've built">
          {featured.map((p) => (
            <article className="project" key={p.name}>
              <img src={p.image} alt={`${p.name} preview`} width="800" height="671" loading="lazy" />
              <h3>{p.name}</h3>
              <p>{p.text}</p>
              <p className="sub">{p.tech.join(", ")}</p>
              <Links {...p} />
            </article>
          ))}
          <h3 className="also">Also on my shelf</h3>
          {more.map((p) => (
            <details key={p.name}>
              <summary>{p.name}</summary>
              <p>{p.text}</p>
              <p className="sub">{p.tech}</p>
              <Links {...p} />
            </details>
          ))}
        </Section>

        <Section id="research" title="What I've studied">
          <h3>Published at IEEE SCSE 2026</h3>
          <p>Predicting cloud workloads with Temporal Convolutional Networks and hybrid deep learning models.</p>
          <h3>Coursera certificates</h3>
          <ul>{certificates.map(([n, h]) => <li key={h}><a href={h} {...out}>{n}</a></li>)}</ul>
        </Section>

        <Section id="skills" title="My building blocks">
          <dl>{skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </Section>

        <Section id="contact" title="Drop me a letter">
          <Contact />
          <ul className="reach">
            <li><a href="mailto:thushanmalaka123@gmail.com">thushanmalaka123@gmail.com</a></li>
            <li><a href="tel:+94717886186">+94 71 788 6186</a></li>
            <li><a href="https://www.linkedin.com/in/thushan-malaka-1885851ba/" {...out}>LinkedIn</a></li>
            <li><a href="https://github.com/ItsME-TM/" {...out}>GitHub</a></li>
          </ul>
          <footer>Thushan Malaka Ranasinghe, © 2027. Furniture by <a href="https://kaylousberg.com" {...out}>Kay Lousberg</a> and <a href="https://www.isalousberg.com" {...out}>Isa Lousberg</a>.</footer>
        </Section>
      </main>
    </div>
  );
}
