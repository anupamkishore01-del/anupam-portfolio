"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowDown,
  Github,
  Linkedin,
  Menu,
  X,
  Pause,
  Play,
  Globe2,
  ChevronDown,
} from "lucide-react";
import dynamic from "next/dynamic";
import { person as p } from "../data/content";
import useJourney from "../components/uiMotion";
import Sound from "../components/Sound";
import { Dial } from "../components/Etching";
import Finale from "./Finale";
const Flight = dynamic(() => import("../components/canvas/Flight"), {
  ssr: false,
});
import { Eclipse, Relief } from "../components/canvas/Eclipse";
import Work from "./Work";
const Atlas = dynamic(() => import("../components/canvas/Atlas"), {
  ssr: false,
});
const links = ["Home", "About", "Work", "Skills", "Credentials"];
function Time() {
  const [time, set] = useState("");
  useEffect(() => {
    const update = () =>
      set(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(new Date()),
      );
    update();
    const id = setInterval(update, 10000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="clock">
      <Globe2 size={16} /> Dindigul, IN <span className="divider" /> {time} IST
    </span>
  );
}
function Socials() {
  return (
    <div className="social">
      <a href={p.github} target="_blank" rel="noreferrer" aria-label="GitHub">
        <Github />
      </a>
      <a
        href={p.linkedin}
        target="_blank"
        rel="noreferrer"
        aria-label="LinkedIn"
      >
        <Linkedin />
      </a>
    </div>
  );
}
function Header() {
  const [menu, open] = useState(false);
  const [active, set] = useState(0);
  const [solid, setSolid] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const track = () => {
      const current = links.reduce(
        (a, l, i) =>
          document.getElementById(l.toLowerCase())!.getBoundingClientRect()
            .top <
          innerHeight * 0.38
            ? i
            : a,
        0,
      );
      set(
        document.getElementById("contact")!.getBoundingClientRect().top <
          innerHeight * 0.38
          ? links.length
          : current,
      );
      setSolid(scrollY > 50);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") open(false);
    };
    track();
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", track);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <header ref={ref} className={menu ? "opened" : solid ? "solid" : ""}>
      <a
        className="brand"
        aria-label={p.name + " home"}
        href="#home"
        onClick={() => open(false)}
      >
        ak<span>.</span>
      </a>
      <nav id="navigation">
        {links.map((l, i) => (
          <a
            key={l}
            aria-current={active === i ? "location" : undefined}
            onClick={() => open(false)}
            href={"#" + l.toLowerCase()}
          >
            {l}
          </a>
        ))}
      </nav>
      <Sound />
      <a
        className="talk"
        aria-current={active === links.length ? "location" : undefined}
        href="#contact"
        onClick={() => open(false)}
      >
        Let’s talk <ArrowUpRight size={19} />
      </a>
      <button
        className="menu"
        aria-label={menu ? "Close menu" : "Open menu"}
        aria-expanded={menu}
        aria-controls="navigation"
        onClick={() => open(!menu)}
      >
        {menu ? <X /> : <Menu />}
      </button>
    </header>
  );
}
export default function Hero() {
  const [motion, play] = useState(false);
  function toggleMotion() {
    const sections = Array.from(document.querySelectorAll("main>section"));
    const anchor = sections
      .filter((el) => el.getBoundingClientRect().top < innerHeight * 0.5)
      .pop();
    const before = anchor?.getBoundingClientRect().top || 0;
    play(!motion);
    if (anchor && anchor.id !== "home")
      requestAnimationFrame(() =>
        window.scrollBy({
          top: anchor.getBoundingClientRect().top - before,
          behavior: "instant",
        }),
      );
  }
  useJourney(motion);
  const view = useRef<HTMLElement>(null);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => play(!mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!motion) return;
    const el = view.current!,
      sky = el.querySelector<HTMLElement>(".sky")!;
    const pointer = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        sky.style.setProperty(
          "--arc",
          (e.clientY / innerHeight - 0.5) * 25 + "deg",
        );
        sky.style.setProperty(
          "--x",
          (e.clientX / innerWidth - 0.5) * -16 + "px",
        );
        sky.style.setProperty(
          "--y",
          (e.clientY / innerHeight - 0.5) * -10 + "px",
        );
      }
    };

    el.addEventListener("pointermove", pointer);

    return () => {
      el.removeEventListener("pointermove", pointer);

      el.style.removeProperty("--rise");
      sky.removeAttribute("style");
    };
  }, [motion]);
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header />
      <main id="main" className={motion ? "playing" : ""}>
        <section id="home" ref={view}>
          <div className="heroStage">
            <div className="vista" aria-hidden>
              <div className="sky">
                {motion && <Eclipse />}
                <div className="solar">
                  <b />
                  <b />
                  <span />
                </div>
              </div>
              {motion && <Flight />}
              {Array.from({ length: 36 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: 24 + ((i * 37) % 76) + "%",
                    bottom: ((i * 13) % 53) + "%",
                    animationDuration: 9 + (i % 11) + "s",
                    animationDelay: -i * 0.76 + "s",
                  }}
                />
              ))}
            </div>
            {motion && <Relief />}
            <div className="intro">
              <div className="eyebrow">Software Developer</div>
              <h1>
                Anupam
                <br />
                <em>Kishore</em>
                <span>.</span>
              </h1>
              <p>{p.intro}</p>
              <div className="actions">
                <a href="#work" className="primary">
                  View work <ArrowDown size={18} />
                </a>
                <Socials />
              </div>
            </div>
            <div className="base">
              <a href="#about">
                <span className="circle">
                  <ChevronDown size={18} />
                </span>{" "}
                Scroll to explore
              </a>
              <Time />
              <button
                aria-label={motion ? "Pause motion" : "Play motion"}
                onClick={toggleMotion}
                className="circle"
              >
                {motion ? (
                  <Pause fill="currentColor" size={13} />
                ) : (
                  <Play size={14} />
                )}
              </button>
            </div>
          </div>
        </section>
        <section id="about">
          <div className="eyebrow">01 / About</div>
          <div className="bio">
            <div>
              <h2>
                Behind the <em>build.</em>
              </h2>
              <p>{p.bio}</p>
            </div>
            <div className="map">
              <Dial />
              <Atlas motion={motion} />
              <small>Dindigul &nbsp; / &nbsp; Tamil Nadu, India</small>
            </div>
          </div>
          <dl>
            <div>
              <dt>Education</dt>
              <dd>
                {p.education}
                <small>
                  {p.college}
                  <br />
                  {p.dates}
                </small>
              </dd>
            </div>
            <div>
              <dt>Experience</dt>
              <dd>
                Smart India Hackathon<small>Participant</small>
              </dd>
            </div>
            <div>
              <dt>LLM APIs</dt>
              <dd>
                Gemini, Groq and Claude
                <small>Currently learning {p.learning}.</small>
              </dd>
            </div>
          </dl>
        </section>
        <Work motion={motion} />
        <Finale motion={motion} />
      </main>
      <button
        type="button"
        className="floatingPause circle"
        aria-label={motion ? "Pause animations" : "Enable animations"}
        onClick={toggleMotion}
      >
        {motion ? <Pause size={14} /> : <Play size={14} />}
      </button>
      <footer>
        <a href={"mailto:" + p.email}>
          {p.email}
          <ArrowUpRight />
        </a>
        <Socials />
        <a href="#home">Back to top ↑</a>
      </footer>
    </>
  );
}
