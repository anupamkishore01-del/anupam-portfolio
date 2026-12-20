import { useEffect, useRef } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mount } from "./runtime";

function circuit(layer: number) {
  const el = document.createElement("canvas");
  el.width = el.height = 768;
  const c = el.getContext("2d")!;
  c.fillStyle = "#252628";
  c.fillRect(0, 0, 768, 768);
  c.translate(384, 384);
  for (let side = 0; side < 4; side++) {
    c.rotate(Math.PI / 2);
    for (let j = -12; j <= 12; j++) {
      const from = j * 12,
        to = j * 22;
      c.lineWidth = 2;
      c.strokeStyle = j % 5 === layer ? "#ff6427" : "#777475";
      c.beginPath();
      c.moveTo(from, 145);
      c.lineTo(from, 177 + Math.abs(j) * 2);
      c.lineTo(to, 202 + Math.abs(j) * 10);
      c.lineTo(to, 342);
      c.stroke();
      c.fillStyle = "#cfc6ac";
      c.fillRect(to - 3, 338, 6, 12);
    }
  }
  c.fillStyle = "#111114";
  c.fillRect(-169, -169, 338, 338);
  c.strokeStyle = "#e5814c";
  c.lineWidth = 3;
  c.strokeRect(-156, -156, 312, 312);
  c.fillStyle = "#f9f3ed";
  c.textAlign = "center";
  c.font = "bold 150px Arial";
  c.fillText("ak", -12, 29);
  c.fillStyle = "#ff6427";
  c.beginPath();
  c.arc(88, 17, 14, 0, 2 * Math.PI);
  c.fill();
  c.font = "24px monospace";
  c.fillText(
    ["AI   /   01", "DATA / 02", "API  / 03", "UI   /   04"][layer],
    0,
    100,
  );
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
function assembly(i: number) {
  const layer = new T.Group();
  const graphite = new T.MeshStandardMaterial({
    color: 0x28282a,
    roughness: 0.4,
    metalness: 0.42,
  });
  const rim = new T.MeshStandardMaterial({
    color: 0xa09c94,
    roughness: 0.28,
    metalness: 0.5,
  });
  const amber = new T.MeshStandardMaterial({
    color: 0xff4c08,
    emissive: 0xff4010,
    emissiveIntensity: 1.2,
  });
  const beacon = new T.MeshBasicMaterial({ color: 0xffab70 });
  const add = (
    geo: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
  ) => {
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    layer.add(mesh);
    return mesh;
  };
  const plate = (w: number, h: number, y: number, m: T.Material) =>
    add(new RoundedBoxGeometry(w, h, w, 3, 0.075), m, 0, y, 0);
  plate(2.58, 0.19, 0, graphite);
  plate(2.52, 0.034, 0.098, rim);
  plate(2.51, 0.048, -0.103, amber);
  plate(2.38, 0.09, -0.16, graphite);
  const board = add(
    new T.PlaneGeometry(2.4, 2.4),
    new T.MeshBasicMaterial({ map: circuit(i) }),
    0,
    0.119,
    0,
  );
  board.rotation.x = -Math.PI / 2;
  const bolt = new T.CylinderGeometry(0.061, 0.061, 0.035, 12),
    inner = new T.CylinderGeometry(0.031, 0.031, 0.01, 6);
  for (const x of [-1.085, 1.085])
    for (const z of [-1.085, 1.085]) {
      add(bolt, rim, x, 0.14, z);
      add(inner, graphite, x, 0.159, z);
    }
  // Fin banks share geometry and a draw call across all four sides.
  const fins = new T.InstancedMesh(
    new T.BoxGeometry(0.021, 0.077, 0.045),
    rim,
    112,
  );
  const transform = new T.Object3D();
  for (let side = 0; side < 4; side++)
    for (let f = 0; f < 28; f++) {
      const a = (side * Math.PI) / 2;
      transform.position
        .set((f - 13.5) * 0.055, 0, 1.286)
        .applyAxisAngle(T.Object3D.DEFAULT_UP, a);
      transform.rotation.y = a;
      transform.updateMatrix();
      fins.setMatrixAt(side * 28 + f, transform.matrix);
    }
  layer.add(fins);
  for (let s = -1; s <= 1; s += 2) {
    add(new T.BoxGeometry(0.18, 0.03, 0.04), beacon, s * 1.01, 0, 1.29);
    add(new T.BoxGeometry(0.04, 0.03, 0.18), beacon, 1.29, 0, s * 1.01);
  }
  if (i !== 0) {
    plate(0.89, 0.26, 0.257, graphite);
    plate(0.76, 0.035, 0.397, amber);
  }
  return { layer, amber, beacon };
}
export default function Processor({
  active,
  onSelect,
  motion,
}: {
  active: number;
  onSelect: (layer: number) => void;
  motion: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null),
    focus = useRef(active);
  useEffect(() => {
    focus.current = active;
    ref.current!.dispatchEvent(new Event("redraw"));
  }, [active]);
  useEffect(() => {
    const el = ref.current!,
      section = el.closest("section")!;
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.01, 40);
    camera.position.set(0, 4.8, 8);
    camera.lookAt(0, 0, 0);
    scene.add(new T.HemisphereLight(0xfff8ee, 0x6f4e48, 2));
    const key = new T.DirectionalLight(0xfff6ee, 3.3);
    key.position.set(-3, 5, 4);
    scene.add(key);
    const rim = new T.DirectionalLight(0xff682d, 5);
    rim.position.set(5, 2, -4);
    scene.add(rim);
    const model = new T.Group();
    scene.add(model);
    const layers = Array.from({ length: 4 }, (_, i) => assembly(i));
    layers.forEach(({ layer }) => model.add(layer));
    let angle = 0,
      lastX = 0,
      drag = false,
      lean = 0;
    const origin = new T.Vector2();
    const hitTest = new T.Raycaster();
    let travelled = false;
    const pick = (e: PointerEvent) => {
      if (
        !drag ||
        travelled ||
        Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 7
      )
        return;
      const bounds = el.getBoundingClientRect();
      hitTest.setFromCamera(
        new T.Vector2(
          (2 * (e.clientX - bounds.left)) / bounds.width - 1,
          1 - (2 * (e.clientY - bounds.top)) / bounds.height,
        ),
        camera,
      );
      const hit = hitTest.intersectObject(model, true)[0];
      if (!hit) return;
      const index = layers.findIndex(
        ({ layer }) => layer === hit.object.parent,
      );
      if (index !== -1) onSelect(index);
    };
    const down = (e: PointerEvent) => {
      origin.set(e.clientX, e.clientY);
      travelled = false;
      el.setPointerCapture(e.pointerId);
      drag = true;
      lastX = e.clientX;
    };
    const move = (e: PointerEvent) => {
      if (drag) {
        if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 7)
          travelled = true;
        angle += (e.clientX - lastX) * 0.013;
        lastX = e.clientX;
      } else if (e.pointerType === "mouse")
        lean = (e.offsetY / el.clientHeight - 0.5) * 0.37;
      if (!motion) el.dispatchEvent(new Event("redraw"));
    };
    const up = () => {
      drag = false;
      lean = 0;
    };
    const rotate = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        onSelect((focus.current + (e.key === "ArrowUp" ? 3 : 1)) % 4);
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        angle += e.key === "ArrowRight" ? 0.42 : -0.42;
        e.preventDefault();
        el.dispatchEvent(new Event("redraw"));
      }
    };
    el.addEventListener("pointerup", pick);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("lostpointercapture", up);
    el.addEventListener("pointerleave", up);
    el.addEventListener("keydown", rotate);
    model.rotation.y = -0.64;
    const dispose = mount(
      el,
      camera,
      scene,
      (w, h) => {
        const span = Math.max(2.08, (2.27 * w) / h);
        camera.left = -span;
        camera.right = span;
        camera.top = (span * h) / w;
        camera.bottom = -camera.top;
        camera.updateProjectionMatrix();
      },
      (time, dt) => {
        const pos = section.getBoundingClientRect();
        const scroll = motion
          ? T.MathUtils.clamp(
              (innerHeight - pos.top) / (innerHeight + pos.height),
              0,
              1,
            )
          : 0.5;
        const open = motion ? T.MathUtils.smoothstep(scroll, 0.04, 0.4) : 1;
        const damping = motion ? dt : 1;
        model.rotation.y = T.MathUtils.damp(
          model.rotation.y,
          angle -
            0.64 +
            (scroll - 0.5) * 2.8 +
            (motion ? 0.11 * Math.sin(time * 0.65) : 0),
          drag ? 22 : 7,
          damping,
        );
        model.rotation.x = T.MathUtils.damp(
          model.rotation.x,
          motion ? lean + (1 - open) * 0.64 : 0,
          6,
          damping,
        );
        model.position.y = motion ? 0.048 * Math.sin(time * 1.3) : 0;
        layers.forEach(({ layer, amber, beacon }, i) => {
          const chosen = i === focus.current;
          const shift =
            i < focus.current ? 0.13 : i > focus.current ? -0.13 : 0;
          layer.position.y = T.MathUtils.damp(
            layer.position.y,
            (1.5 - i) * (0.43 + 0.36 * open) + shift,
            9,
            damping,
          );
          const scale = T.MathUtils.damp(
            layer.scale.x,
            chosen ? 1.065 : 0.936,
            10,
            damping,
          );
          layer.scale.setScalar(scale);
          amber.emissiveIntensity = T.MathUtils.damp(
            amber.emissiveIntensity,
            chosen ? 2.8 : 0.03,
            9,
            damping,
          );
          amber.color.setHex(chosen ? 0xff641e : 0x382f2b);
          beacon.color.setHex(chosen ? 0xffd2a0 : 0x8c6858);
        });
      },
      motion,
    );
    return () => {
      dispose();
      el.removeEventListener("pointerup", pick);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("lostpointercapture", up);
      el.removeEventListener("pointerleave", up);
      el.removeEventListener("keydown", rotate);
    };
  }, [motion]);
  return (
    <div
      ref={ref}
      className="processor"
      tabIndex={0}
      role="group"
      aria-label="3D processor. Drag or use left and right to turn. Select a layer or use up and down to change skills."
    >
      <div className="chipStill">ak.</div>
    </div>
  );
}
