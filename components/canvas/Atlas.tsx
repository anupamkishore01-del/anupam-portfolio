import { useEffect, useRef, useState } from "react";
import * as T from "three";
export default function Atlas({ motion }: { motion: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, set] = useState(false);
  useEffect(() => {
    const el = host.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      set(true);
      return;
    }
    el.appendChild(renderer.domElement);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    const camera = new T.OrthographicCamera(-4, 4, 3, -3, 0.1, 60);
    camera.position.set(3, 4, 8);
    camera.lookAt(0, 0.7, 0);
    const scene = new T.Scene(),
      terrain = new T.Group();
    const points: number[] = [];
    for (let i = 0; i <= 70; i++) {
      const z = i / 14 - 2.5;
      for (let j = 0; j < 160; j++)
        for (let k = j; k <= j + 1; k++) {
          const x = k / 24 - 3.33;
          const h =
            Math.exp(-0.68 * (x * x + z * z)) * 2.35 +
            Math.exp(-((x + 1.8) ** 2 + (z + 0.5) ** 2)) * 0.94 +
            Math.exp(-((x - 1.65) ** 2 + (z - 0.7) ** 2)) * 0.8;
          points.push(
            x,
            h *
              (0.85 +
                0.13 * Math.cos(x * 4 - z * 2) +
                0.07 * Math.sin(z * 6 + x * 3)) +
              0.05 * Math.sin(x * 4 + z * 3),
            z,
          );
        }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    const mat = new T.LineBasicMaterial({
      color: 0xa43917,
      opacity: 0.78,
      transparent: true,
    });
    terrain.add(new T.LineSegments(geo, mat));
    scene.add(terrain);
    let frame = 0,
      visible = false,
      x = 0,
      y = 0;
    const draw = () => {
      const t = motion
        ? T.MathUtils.clamp(
            0.5 -
              (el.getBoundingClientRect().top + el.clientHeight / 2) /
                innerHeight,
            -0.6,
            0.6,
          )
        : 0;
      terrain.scale.y = T.MathUtils.damp(
        terrain.scale.y,
        1 + t * 0.95,
        6,
        0.016,
      );
      terrain.rotation.y +=
        ((motion
          ? 0.17 * Math.sin(performance.now() * 0.0004) + x + t * 2.7
          : 0) -
          terrain.rotation.y) *
        0.045;
      terrain.rotation.x += (y - terrain.rotation.x) * 0.05;
      renderer.render(scene, camera);
      if (visible && motion) frame = requestAnimationFrame(draw);
    };
    const repaint = () => {
      cancelAnimationFrame(frame);
      draw();
    };
    const size = new ResizeObserver(() => {
      if (!el.clientWidth) return;
      const h = (4.15 * el.clientHeight) / el.clientWidth;
      camera.top = h;
      camera.bottom = -h;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
      repaint();
    });
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      repaint();
    });
    const move = (e: PointerEvent) => {
      if (motion) {
        x = e.offsetX / el.clientWidth - 0.5;
        y = (e.offsetY / el.clientHeight - 0.5) * 0.6;
      }
    };
    el.addEventListener("pointermove", move);
    size.observe(el);
    observer.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      size.disconnect();
      observer.disconnect();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [motion]);
  return <div ref={host} className={failed ? "terrain still" : "terrain"} />;
}
