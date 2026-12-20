import * as T from "three";

// A single loop per visible installation. Nothing renders offscreen.
export function mount(
  el: HTMLElement,
  camera: T.Camera,
  scene: T.Scene,
  resize: (w: number, h: number) => void,
  draw: (time: number, delta: number) => void,
  motion: boolean,
) {
  let renderer: T.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch {
    el.dataset.failed = "true";
    return () => {};
  }
  delete el.dataset.failed
  const canvas = renderer.domElement;
  const lose=()=>{el.dataset.failed='true'}
  const recover=()=>{delete el.dataset.failed;refresh()}
  canvas.addEventListener('webglcontextlost',lose)
  canvas.addEventListener('webglcontextrestored',recover)
  el.appendChild(canvas);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  let id = 0,
    shown = false,
    last = 0,
    elapsed = 0;
  function render(t: number) {
    cancelAnimationFrame(id);
    const dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016;
    elapsed += dt;
    last = t;
    draw(elapsed, dt);
    renderer.render(scene, camera);
    if (motion && shown && !document.hidden) id = requestAnimationFrame(render);
  }
  function refresh() {
    render(performance.now());
  }
  const size = new ResizeObserver(() => {
    const w = el.clientWidth,
      h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    resize(w, h);
    refresh();
  });
  const visible = new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting;
    refresh();
  });
  visible.observe(el);
  size.observe(el);
  document.addEventListener("visibilitychange", refresh);
  el.addEventListener("redraw", refresh);
  return () => {
    cancelAnimationFrame(id);
    visible.disconnect();
    size.disconnect();
    document.removeEventListener("visibilitychange", refresh);
    el.removeEventListener("redraw", refresh);
    const materials = new Set<T.Material>();
    scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Points) {
        o.geometry.dispose();
        for (const m of [o.material].flat()) materials.add(m);
      }
    });
    materials.forEach((m) => {
      if ("map" in m && m.map instanceof T.Texture) m.map.dispose();
      m.dispose();
    });
    canvas.removeEventListener('webglcontextlost',lose)
    canvas.removeEventListener('webglcontextrestored',recover)
    renderer.dispose();
    canvas.remove();
  };
}
