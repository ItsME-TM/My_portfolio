import { useEffect, useState } from "react";
import "@fontsource-variable/archivo/wdth.css";
import "./style.css";
import AnimatedContent from "./reactbits/AnimatedContent.jsx";
import LightRays from "./reactbits/LightRays.jsx";
import MagicBento from "./reactbits/MagicBento.jsx";
import ScrollStack, { ScrollStackItem } from "./reactbits/ScrollStack.jsx";
import SpotlightCard from "./reactbits/SpotlightCard.jsx";
import StarBorder from "./reactbits/StarBorder.jsx";
import TextType from "./reactbits/TextType.jsx";
import Badge from "./Badge.jsx";
import Logos from "./Logos.jsx";
import jacket from "./assets/thushan-jacket.webp";
import { roles, jobs, featured, more, skills, certificates } from "./content.js";

const MINT = "#27e6b4";
const GLOW = "rgba(39, 230, 180, 0.28)";
const CV = "images/Thushan%20Ranasinghe.pdf";
const SHEET =
  "https://script.google.com/macros/s/AKfycbxHGXwf71pGOqCMSKVhPh1jOdKewJKrjo6RsczMTP_S6lYAPUwxLix7krETgg7p3NN-Hg/exec";
const out = { target: "_blank", rel: "noopener" };

const about = [
  {
    label: "University of Jaffna", title: "BSc Eng (Hons) in Computer Engineering",
    description: "2021 to 2025. Before that, Bandaranayake College in Gampaha.",
  },
  {
    label: "Research", title: "Published at IEEE SCSE 2026",
    description: "Predicting cloud workloads with Temporal Convolutional Networks and hybrid deep learning models.",
  },
  {
    label: "About me", title: "I like systems that answer right away",
    description: (
      <>
        <p>I build production web apps and move old workflows onto modern stacks like Go, NestJS, React and Next.js.</p>
        <img src={jacket} alt="Thushan in sunglasses and a navy track jacket" width="590" height="910" loading="lazy" />
      </>
    ),
  },
  {
    label: "What I can do for you", title: "From database to deploy",
    description: (
      <ul>
        <li><b>Full-stack and backend.</b> Scalable web apps, secured with JWT and Azure AD.</li>
        <li><b>Real-time systems.</b> Live alerts and messaging with Socket.io, on PostgreSQL and MongoDB.</li>
        <li><b>Cloud and DevOps.</b> Automated delivery with Docker and GitHub Actions.</li>
      </ul>
    ),
  },
  { label: "Competitions", title: "IEEEXtreme 16.0 and 17.0", description: "Two rounds of the 24-hour programming contest." },
  {
    label: "Certificates", title: "Four on Coursera",
    description: <div className="certs">{certificates.map(([n, h]) => <a key={h} href={h} {...out}>{n}</a>)}</div>,
  },
].map((c) => ({ ...c, color: "var(--panel)" }));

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
        <StarBorder type="submit" color={MINT} speed="4s" thickness={2} disabled={busy}>Send message</StarBorder>
        <span role="status">{status}</span>
      </div>
    </form>
  );
}

export default function App() {
  // starts false so the first render matches the prerendered page
  const [still, setStill] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setStill(matchMedia("(prefers-reduced-motion: reduce)").matches);
    setMounted(true);
  }, []);
  const moving = mounted && !still;
  const [webgl, setWebgl] = useState(false);
  useEffect(() => setWebgl(!!document.createElement("canvas").getContext("webgl2")), []);

  return (
    <>
      <header>
        <a className="name" href="#top">Thushan</a>
        <nav aria-label="Main">
          <a href="#about">About</a>
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="btn small" href={CV} download>CV<span className="sr"> download</span></a>
      </header>

      <main>
        <section className="hero" id="top">
          {moving && webgl && (
            <div className="rays" aria-hidden="true">
              <LightRays raysColor={MINT} raysSpeed={0.8} lightSpread={1.1} rayLength={3} fadeDistance={1.6} mouseInfluence={0.08} noiseAmount={0.05} />
            </div>
          )}
          <div className="intro">
            <h1>Hi, I'm Thushan Malaka</h1>
            <p className="typed">
              <span className="sr">I build {roles.join(", ")}.</span>
              <span aria-hidden="true">I build {moving ? <TextType as="span" text={roles} textColors={[MINT]} typingSpeed={55} pauseDuration={1800} cursorCharacter="_" /> : roles[0]}</span>
            </p>
            <p>A computer engineer from Gampaha, Sri Lanka, and a published researcher in cloud workload prediction.</p>
            <div className="row">
              <a className="btn" href="#projects">See my projects</a>
              <a className="btn line" href="#contact">Get in touch</a>
            </div>
          </div>
          <Badge still={still || !webgl} />
        </section>

        <div className="loop"><Logos still={still} /></div>

        <section id="about">
          <h2>About me</h2>
          <MagicBento cards={about} textAutoHide={false} enableTilt={false} enableMagnetism={false} disableAnimations={still} />
        </section>

        <section id="experience">
          <h2>Where I've worked</h2>
          <div className="jobs">
            {jobs.map((j, i) => {
              const card = (
                <SpotlightCard className="job" spotlightColor={GLOW}>
                  <p className="when">{j.when}</p>
                  <h3>{j.title}</h3>
                  <p className="place">{j.place}</p>
                  <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
                </SpotlightCard>
              );
              return still ? <div key={j.when}>{card}</div> : <AnimatedContent key={j.when} distance={60} delay={i * 0.12}>{card}</AnimatedContent>;
            })}
          </div>
        </section>

        <section id="projects">
          <h2>Things I've built</h2>
          <ScrollStack>
            {featured.map((p) => (
              <ScrollStackItem key={p.name}>
                <div className="project">
                  <div>
                    <h3>{p.name}</h3>
                    <p>{p.text}</p>
                    <ul className="tags">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul>
                    <Links {...p} />
                  </div>
                  <img src={p.image} alt={`${p.name} preview`} width="800" height="671" loading="lazy" />
                </div>
              </ScrollStackItem>
            ))}
          </ScrollStack>
          <div className="more">
            {more.map((p) => (
              <SpotlightCard key={p.name} spotlightColor={GLOW}>
                <h3>{p.name}</h3>
                <p>{p.text}</p>
                <p className="tech">{p.tech}</p>
                <Links {...p} />
              </SpotlightCard>
            ))}
          </div>
        </section>

        <section id="skills">
          <h2>My toolbox</h2>
          <dl>{skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>

        <section id="contact">
          <div>
            <h2>Let's build something</h2>
            <p>Tell me what you have in mind.</p>
            <ul className="reach">
              <li><a href="mailto:thushanmalaka123@gmail.com">thushanmalaka123@gmail.com</a></li>
              <li><a href="tel:+94717886186">+94 71 788 6186</a></li>
              <li><a href="https://www.linkedin.com/in/thushan-malaka-1885851ba/" {...out}>LinkedIn</a></li>
              <li><a href="https://github.com/ItsME-TM/" {...out}>GitHub</a></li>
            </ul>
          </div>
          <Contact />
        </section>
      </main>

      <footer>
        <span>Thushan Malaka Ranasinghe, © 2027</span>
        <span>Animated with <a href="https://reactbits.dev" {...out}>React Bits</a></span>
      </footer>
    </>
  );
}
