import { basePath } from "../data/paths";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Copy,
  Check,
  Download,
  MoveHorizontal,
  Plus,
  Minus,
} from "lucide-react";
import { person, projects } from "../data/content";
import { layers, awards } from "../data/profile";
import { Traces, Seal } from "../components/Etching";
const Sunrise = dynamic(() => import("../components/canvas/Sunrise"), {
  ssr: false,
});
const Processor = dynamic(() => import("../components/canvas/Processor"), {
  ssr: false,
});
function Skills({ motion }: { motion: boolean }) {
  const [active, set] = useState(0);
  return (
    <section id="skills">
      <div className="skillsCopy">
        <div className="eyebrow">03 / Skills</div>
        <h2>
          My <em>stack.</em>
        </h2>
        <div className="layers">
          {layers.map(([label, skills, ids], i) => (
            <div key={label} className={i === active ? "selected" : ""}>
              <button
                aria-expanded={active === i}
                aria-controls={"skills-" + i}
                onClick={() => set(i)}
              >
                <small>0{i + 1}</small>
                {label}
                {i === active ? <Minus /> : <Plus />}
              </button>
              <div className="details" id={"skills-" + i} hidden={active !== i}>
                <p>{skills}</p>
                {ids.map((id) => (
                  <a key={id} href={"#work/" + projects[id].slug}>
                    {projects[id].title}
                    <ArrowUpRight size={14} />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="machine">
        <span className="sr" aria-live="polite">
          {layers[active][0]}
        </span>
        <Traces active={active} />
        <Processor motion={motion} active={active} onSelect={set} />
        <small>
          <MoveHorizontal size={17} /> Drag to turn · Select a layer
        </small>
      </div>
    </section>
  );
}
function Credentials() {
  const [index, set] = useState(0);
  const start = useRef(0);
  const step = (n: number) =>
    set((v) => (v + n + awards.length) % awards.length);
  return (
    <section id="credentials">
      <div>
        <div className="eyebrow">04 / Credentials</div>
        <h2>
          Learning <br />
          <em>in practice.</em>
        </h2>
        <div className="controls">
          <button
            className="circle"
            aria-label="Previous credential"
            onClick={() => step(-1)}
          >
            <ArrowLeft size={19} />
          </button>
          <small>
            0{index + 1} / 0{awards.length}
          </small>
          <button
            className="circle"
            aria-label="Next credential"
            onClick={() => step(1)}
          >
            <ArrowRight size={19} />
          </button>
        </div>
      </div>
      <div
        className="certStack"
        tabIndex={0}
        aria-label="Credentials. Swipe or use arrow keys"
        role="group"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            step(e.key === "ArrowRight" ? 1 : -1);
            e.preventDefault();
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = e.clientX;
        }}
        onPointerUp={(e) => {
          const x = e.clientX - start.current;
          if (Math.abs(x) > 38) step(x < 0 ? 1 : -1);
        }}
        onPointerMove={(e) => {
          const el = e.currentTarget,
            r = el.getBoundingClientRect();
          el.style.setProperty(
            "--shine",
            ((e.clientX - r.x) / r.width) * 100 + "%",
          );
        }}
      >
        <span className="sr" aria-live="polite">
          {awards[index].join(", ")}
        </span>
        {awards.map(([issuer, name, year], i) => {
          const d = (i - index + awards.length) % awards.length;
          return (
            <div
              key={i}
              className={"cert style" + (i % 3)}
              data-depth={Math.min(d, 3)}
              aria-hidden={d !== 0}
            >
              <div>
                <small>{issuer}</small>
                <small>{year}</small>
              </div>
              <Seal index={i} />
              <strong>{name}</strong>
              <div>
                <span>ak.</span>
                <b aria-hidden>✳</b>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
function Contact({ motion }: { motion: boolean }) {
  const [state, set] = useState("Copy email");
  const timer = useRef<number>();
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(person.email);
      set("Copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById("address")!);
      const sel = getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
      set("Email selected");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => set("Copy email"), 2400);
  }
  return (
    <section id="contact">
      <div className="outro" aria-hidden>
        <Sunrise motion={motion} />
      </div>
      <div className="contactCopy">
        <div className="eyebrow">05 / Contact</div>
        <h2>
          Let’s build
          <br />
          <em>something.</em>
        </h2>
        <a className="email" href={"mailto:" + person.email}>
          <span id="address">{person.email}</span>
          <ArrowUpRight />
        </a>
        <div className="caseActions">
          <button className="primary" onClick={copy} aria-live="polite">
            {state}
            {state === "Copied" ? <Check size={17} /> : <Copy size={17} />}
            {state === "Copied" &&
              motion &&
              Array.from({ length: 15 }, (_, i) => (
                <i key={i} style={{ rotate: i * 24 + "deg" }} />
              ))}
          </button>
          <a
            className="download"
            href={basePath + "/resume.pdf"}
            download="Anupam-Kishore-Resume.pdf"
          >
            Résumé <Download size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}
export default function Finale({ motion }: { motion: boolean }) {
  return (
    <>
      <Skills motion={motion} />
      <Credentials />
      <Contact motion={motion} />
    </>
  );
}
