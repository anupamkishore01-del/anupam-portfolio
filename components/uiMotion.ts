import { useEffect } from "react";
const unit = (t: number) => Math.min(1, Math.max(0, t));
export default function useJourney(motion: boolean) {
  useEffect(() => {
    const page = document.documentElement;
    const stage = document.getElementById("home")!;
    const frame = stage.querySelector<HTMLElement>(".heroStage")!;
    const projects = Array.from(
      document.querySelectorAll<HTMLElement>(".deckItem"),
    );
    const reveals = Array.from(
      document.querySelectorAll<HTMLElement>(
        "#about .eyebrow,.bio>div,dl>div,#work h2,#skills h2,#credentials h2,.contactCopy",
      ),
    );
    const controls = document.querySelectorAll<HTMLElement>(
      ".primary,.talk,.social a",
    );
    const contact = document.getElementById("contact")!;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) target.classList.add("seen");
        });
      },
      { threshold: 0.08 },
    );
    if (motion)
      reveals.forEach((el) => {
        el.classList.add("reveal");
        observer.observe(el);
      });
    let id = 0,
      smoothed = -1,
      last = 0;
    function draw() {
      id = 0;
      const height = innerHeight;

      const s = stage.getBoundingClientRect();
      const frameHeight = frame.offsetHeight;
      const distance = Math.max(0, -s.top);
      const pin = Math.max(0, s.height - frameHeight);
      const p = unit(distance / Math.max(1, pin + frameHeight * 0.14));
      const over = unit((distance - pin) / frameHeight);
      const k = unit((height - contact.getBoundingClientRect().top) / height);
      const positions = projects.map((el) => el.getBoundingClientRect());
      const total = page.scrollHeight - height;
      page.style.setProperty(
        "--read",
        String(unit(scrollY / Math.max(1, total))),
      );
      const time = performance.now();
      const step = 1 - Math.exp(-Math.min(42, time - last) * 0.021);
      last = time;
      smoothed =
        smoothed < 0 || Math.abs(p - smoothed) > 0.32
          ? p
          : smoothed + (p - smoothed) * step;
      if (Math.abs(smoothed - p) < 0.0005) smoothed = p;
      else if (motion) queue();
      const v = motion ? smoothed : 0;
      const fade = unit((v - 0.21) / 0.58);
      page.toggleAttribute(
        "data-away",
        motion ? v > 0.74 : scrollY > height * 0.9,
      );
      stage.toggleAttribute("data-departed", fade >= 1);
      const eclipse = v * v * (3 - 2 * v);
      const trace = unit((v - 0.2) * 1.33);
      stage.style.setProperty("--eclipse", String(eclipse));
      stage.style.setProperty("--trace", String(trace));
      stage.style.setProperty(
        "--drift",
        (motion ? Math.min(over, 0.76) * frameHeight * 0.44 : 0) + "px",
      );
      stage.style.setProperty("--spark", String(unit((eclipse - 0.84) * 6.25)));
      stage.dataset.scroll = String(v);
      stage.style.setProperty("--push", String(v));

      stage.style.setProperty(
        "--exit",
        String(1 - fade * fade * (3 - 2 * fade)),
      );
      contact.style.setProperty("--close", String(motion ? 1 - k : 0));
      positions.forEach((rect, i) => {
        const inc = motion
          ? unit((rect.top - height * 0.38) / (height * 0.68))
          : 0;
        const next = positions[i + 1];
        const out =
          motion && next
            ? unit((height * 0.89 - next.top) / (height * 0.76))
            : 0;
        const el = projects[i];
        el.style.setProperty(
          "--build",
          String(
            motion ? unit((height * 0.9 - rect.top) / (height * 0.45)) : 1,
          ),
        );
        el.style.setProperty("--in", String(inc));
        el.style.setProperty("--out", String(out));
      });
    }
    function queue() {
      if (!id) id = requestAnimationFrame(draw);
    }
    const pull = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = e.currentTarget as HTMLElement,
        b = el.getBoundingClientRect();
      el.style.translate =
        (e.clientX - b.x - b.width / 2) * 0.14 +
        "px " +
        (e.clientY - b.y - b.height / 2) * 0.23 +
        "px";
    };
    const release = (e: PointerEvent) => {
      (e.currentTarget as HTMLElement).style.translate = "";
    };
    if (motion)
      controls.forEach((el) => {
        el.addEventListener("pointermove", pull);
        el.addEventListener("pointerleave", release);
      });
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    const size = new ResizeObserver(queue);
    size.observe(document.body);
    draw();
    return () => {
      observer.disconnect();
      size.disconnect();
      cancelAnimationFrame(id);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      reveals.forEach((el) => el.classList.remove("reveal", "seen"));
      controls.forEach((el) => {
        el.style.translate = "";
        el.removeEventListener("pointermove", pull);
        el.removeEventListener("pointerleave", release);
      });
    };
  }, [motion]);
}
