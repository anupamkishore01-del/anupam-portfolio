import {
  ArrowUpRight,
  ArrowRight,
  X,
  Box,
  Workflow,
  FileText,
  GraduationCap,
  Sparkles,
  Braces,
  ChartNoAxesColumn,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { person, projects } from "../data/content";
function Art({ i }: { i: number }) {
  return (
    <div className={"art art" + i} aria-hidden>
      <div className="piece">
        {i === 0 ? (
          <div className="dash">
            <strong>
              <ChartNoAxesColumn /> Olist
            </strong>
            <small>Average review score</small>
            <div>
              On time <b>4.28</b>
            </div>
            <i />
            <div>
              Late <b>2.26</b>
            </div>
            <i />
          </div>
        ) : i === 1 ? (
          <div className="flow">
            {[Box, Workflow, Braces, ChartNoAxesColumn].map((Icon, id) => (
              <span key={id}>
                <Icon />
              </span>
            ))}
          </div>
        ) : i === 2 ? (
          <div className="sheet">
            <FileText /> <strong>Résumé</strong>
            <hr />
            <hr />
            <hr />
            <hr />
            <hr />
            <Sparkles />
          </div>
        ) : i === 3 ? (
          <div className="terminal">
            <small>● ● ●</small>
            <strong>
              › CareerOps<span>_</span>
            </strong>
            <code>MCP / internship referrals</code>
          </div>
        ) : (
          <div className="phone">
            <div />
            <GraduationCap />
            <strong>
              AI Study
              <br />
              Assistant
            </strong>
            <span>
              Ask a question <ArrowRight />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
function current() {
  return projects.findIndex((p) => location.hash === "#work/" + p.slug);
}
export default function Work({ motion }: { motion: boolean }) {
  const [index, set] = useState(-1);
  const box = useRef<HTMLDialogElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  const owned = useRef(false);
  const item = projects[index];
  useEffect(() => {
    const read = () => {
      const i = current();
      set(i);
      owned.current =
        !!history.state?.portfolioCase ||
        !!document.activeElement?.closest(".layers");
      if (document.activeElement?.closest(".layers"))
        previous.current = document.activeElement as HTMLElement;
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  useEffect(() => {
    const d = box.current!;
    if (index < 0) {
      if (d.open) {
        d.close();
        previous.current?.focus({ preventScroll: true });
      }
      return;
    }
    if (!d.open) {
      d.showModal();
      if (motion)
        d.animate(
          [
            { opacity: 0, transform: "translateY(35px) scale(.96)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 400, easing: "cubic-bezier(.2,.8,.2,1)" },
        );
    }
    d.scrollTop = 0;
    d.querySelector("button")?.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [index]);
  function open(i: number, initial = false) {
    if (initial) {
      previous.current = document.activeElement as HTMLElement;
      owned.current = true;
    }
    const url = "#work/" + projects[i].slug;
    if (initial) history.pushState({ portfolioCase: true }, "", url);
    else history.replaceState({ portfolioCase: owned.current }, "", url);
    set(i);
  }
  function close() {
    if (owned.current) {
      history.back();
      return;
    }
    history.replaceState(null, "", "#work");
    set(-1);
    document.getElementById("work")?.scrollIntoView();
  }
  return (
    <section id="work">
      <div className="eyebrow">02 / Portfolio</div>
      <h2>
        Selected <em>work.</em>
      </h2>
      <div className="grid">
        {projects.map((p, i) => (
          <div className="deckItem" key={p.slug}>
            <button
              className="project"
              onClick={() => open(i, true)}
              onPointerMove={(e) => {
                if (!motion || e.pointerType !== "mouse") return;
                const el = e.currentTarget,
                  b = el.getBoundingClientRect();
                el.style.setProperty(
                  "--rx",
                  (0.5 - (e.clientY - b.top) / b.height) * 10 + "deg",
                );
                el.style.setProperty(
                  "--ry",
                  ((e.clientX - b.left) / b.width - 0.5) * 14 + "deg",
                );
              }}
            >
              <Art i={i} />
              <div className="caption">
                <div>
                  <small>
                    0{i + 1} &nbsp; / &nbsp; {p.category}
                  </small>
                  <h3>{p.title}</h3>
                  <p>{p.short}</p>
                </div>
                <span className="readCase">
                  {p.result ? "View case study" : "View project"}
                  <ArrowUpRight />
                </span>
              </div>
            </button>
          </div>
        ))}
      </div>
      <a className="more" href={person.github} target="_blank" rel="noreferrer">
        More on GitHub <ArrowUpRight />
      </a>
      <dialog
        ref={box}
        aria-labelledby="title"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === box.current) close();
        }}
      >
        {item && (
          <article key={index}>
            <button
              className="close circle"
              aria-label="Close project"
              onClick={close}
            >
              <X />
            </button>
            <small>
              0{index + 1} / {item.category}
            </small>
            <h2 id="title">{item.title}</h2>
            <Art i={index} />
            {item.result ? (
              <>
                <h3>Problem</h3>
                <p>{item.problem}</p>
                <h3>Approach</h3>
                <p>{item.approach}</p>
                <h3>Result</h3>
                <p>{item.result}</p>
              </>
            ) : (
              <p>{item.approach}</p>
            )}
            {item.stack.length > 0 && (
              <>
                <h3>Stack</h3>
                <p>{item.stack.join(" · ")}</p>
              </>
            )}
            <div className="caseActions">
              {item.repo && (
                <a
                  className="primary"
                  href={item.repo}
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub <ArrowUpRight size={18} />
                </a>
              )}
              <button onClick={() => open((index + 1) % projects.length)}>
                Next project <ArrowRight />
              </button>
            </div>
          </article>
        )}
      </dialog>
    </section>
  );
}
