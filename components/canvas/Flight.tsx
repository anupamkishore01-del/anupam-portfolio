import { useEffect, useRef } from "react";
import * as T from "three";
import { mount } from "./runtime";

function wing(sign: number, mat: T.Material) {
  // Swept leading edge and individually tapered primary feathers.
  const outline = new T.Shape();
  outline.moveTo(0, 0);
  outline.quadraticCurveTo(0.26, 0.24, 0.57, 0.16);
  outline.quadraticCurveTo(0.8, 0.1, 1, -0.09);
  outline.lineTo(0.83, -0.04);
  outline.lineTo(0.96, -0.15);
  outline.lineTo(0.78, -0.085);
  outline.lineTo(0.9, -0.2);
  outline.lineTo(0.68, -0.095);
  outline.lineTo(0.8, -0.21);
  outline.quadraticCurveTo(0.56, -0.07, 0.41, -0.1);
  outline.lineTo(0.26, -0.15);
  outline.lineTo(0, -0.11);
  const geo = new T.ShapeGeometry(outline);
  const p = geo.attributes.position;
  for (let j = 0; j < p.count; j++) {
    const u = p.getX(j);
    p.setXYZ(
      j,
      u * sign,
      0.12 * Math.sin(u * 4.4) + p.getY(j) * 0.26,
      p.getY(j),
    );
  }
  return new T.Mesh(geo, mat);
}
function bird(i: number) {
  const body = new T.Group();
  const mat = new T.MeshBasicMaterial({
    color: 0x1b1410,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.95 - i * 0.023,
  });
  const torso = new T.Mesh(new T.SphereGeometry(1, 10, 8), mat);
  torso.scale.set(0.067, 0.06, 0.29);
  const tail = new T.Mesh(new T.ConeGeometry(0.124, 0.36, 6), mat);
  tail.rotation.x = Math.PI / 2;
  tail.scale.z = 0.25;
  tail.position.z = -0.24;
  const left = wing(-1, mat),
    right = wing(1, mat);
  body.add(left, right, tail, torso);
  return { body, left, right };
}
export default function Flight() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!,
      stage = el.closest("#home") as HTMLElement;
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(42, 1, 0.05, 30);
    const flock = Array.from({ length: 14 }, (_, i) => bird(i));
    flock.forEach((b) => scene.add(b.body));
    const dust = new Float32Array(1200);
    for (let i = 0; i < dust.length; i += 3) {
      dust[i] = (Math.random() - 0.33) * 9;
      dust[i + 1] = (Math.random() - 0.68) * 5;
      dust[i + 2] = -Math.random() * 6;
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(dust, 3));
    const sparks = new T.Points(
      g,
      new T.PointsMaterial({
        color: 0xffb076,
        size: 0.012,
        transparent: true,
        opacity: 0.58,
        blending: T.AdditiveBlending,
      }),
    );
    scene.add(sparks);
    let mobile = false,
      progress = 0,
      pan = 0,
      gust = 0;
    const move = (e: PointerEvent) => {
      pan = e.clientX / innerWidth - 0.5;
      gust = (e.clientY / innerHeight - 0.5) * 0.065;
    };
    stage.addEventListener("pointermove", move);
    const stop = mount(
      el,
      camera,
      scene,
      (w, h) => {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        mobile = w <= 760 || w <= h;
      },
      (t, dt) => {
        progress = T.MathUtils.damp(
          progress,
          Number(stage.dataset.scroll || 0),
          10,
          dt,
        );
        camera.position.z = 4.2;
        camera.position.x = T.MathUtils.damp(
          camera.position.x,
          pan * 0.27 + progress * 0.38,
          4,
          dt,
        );
        camera.position.y = T.MathUtils.damp(
          camera.position.y,
          -progress * 0.35 + gust,
          4,
          dt,
        );
        sparks.position.y = Math.sin(t * 0.21) * 0.45 + progress * 1.6;
        sparks.rotation.z = t * 0.028;
        for (let i = 0; i < flock.length; i++) {
          const { body, left, right } = flock[i];
          const d = 4.5 + i * 0.18;
          const w = d * 0.768 * camera.aspect;
          const phase = t * (2.6 + Math.sin(i) * 0.44) + i * 2.78;
          const u = t * 0.217 + i * 0.23;
          const x =
            (mobile ? 0.09 : 0.235) +
            Math.cos(u) * 0.13 +
            Math.sin(i * 3) * 0.059 -
            progress * (mobile ? 0.32 : 0.55);
          const y =
            (mobile ? -0.14 : 0.142) +
            0.055 * Math.sin(u + 0.4) +
            0.019 * Math.sin(6 * x + i * 0.48) +
            0.045 * Math.cos(i * 8.33);
          body.position.set(
            x * w,
            d * 0.768 * y + 0.012 * Math.sin(phase - 0.6),
            4.2 - d,
          );
          body.scale.setScalar(
            (0.066 + 0.024 * Math.cos(i * 2.4)) *
              Math.max(0.74, Math.min(camera.aspect, 1.28)),
          );
          body.rotation.set(
            -0.07,
            -0.81 * Math.sin(u) + 0.16 * Math.sin(t * 0.57 + i),
            0.22 * Math.sin(t * 0.86 + i * 2),
          );
          const flap =
            0.28 + (0.35 + 0.32 * Math.sin(t * 0.9 + i)) * Math.sin(phase);
          left.rotation.z = -flap;
          right.rotation.z = flap;
        }
      },
      true,
    );
    return () => {
      stop();
      stage.removeEventListener("pointermove", move);
    };
  }, []);
  return <div className="flight" ref={ref} />;
}
