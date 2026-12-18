import { memo } from "react"; // The eclipse is registered to the original 1774 × 887 landscape, including
// its portrait crop. The darkening disc shades the sky so the explorer
// and rock silhouettes stay in front of the light.
export const Eclipse = memo(function Eclipse() {
  return (
    <>
      <div className="nightfall" />
      <div className="disc shadowPath">
        <div className="occultation">
          <div className="moon" />
        </div>
      </div>
      <div className="disc rimLight">
        <div className="corona" />
        <div className="diamond">
          <span />
        </div>
      </div>
      <svg
        className="starlight"
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
      >
        {Array.from({ length: 290 }, (_, i) => {
          const x = (i * 773.41 + Math.sin(i * 87.4) * 79 + 1200) % 1200;
          const y = (i * 97.29 + Math.cos(i * 31.5) * 37 + 700) % 700;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i % 19 === 0 ? 1.18 : 0.38 + (i % 5) * 0.085}
              fill="#fff1dd"
              opacity={0.22 + ((i * 31) % 66) * 0.01}
            />
          );
        })}
      </svg>
    </>
  );
});

function line(i: number) {
  let d = "";
  const t = i / 21;
  for (let j = 0; j <= 150; j++) {
    const x = j / 150;
    const swell =
      40 * Math.sin(x * 6.28 + t * 0.77) +
      13 * Math.cos(14 * x - 2 * t) +
      10 * Math.sin(24 * x + 0.9 * t);
    const ridge = 44 * Math.exp(-Math.pow((x - 0.68 - t * 0.06) / 0.095, 2));
    const y = 74 + t * 96 - (swell + ridge) * (1 - t * 0.79);
    d += (j ? "L" : "M") + (x * 1440).toFixed(1) + " " + y.toFixed(1);
  }
  return d;
}
const contours = Array.from({ length: 22 }, (_, i) => line(i));
export const Relief = memo(function Relief() {
  return (
    <svg
      aria-hidden
      className="relief"
      viewBox="0 0 1440 202"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="copper" x1="0" x2="1">
          <stop stopColor="#ff6029" />
          <stop offset=".35" stopColor="#ffca92" />
          <stop offset=".6" stopColor="#ef652d" />
          <stop offset="1" stopColor="#ffb477" />
        </linearGradient>
      </defs>
      {contours.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="url(#copper)"
          strokeWidth=".85"
          vectorEffect="non-scaling-stroke"
          opacity={0.12 + i * 0.028}
          pathLength={1}
          strokeDasharray="1 1"
          style={{
            strokeDashoffset:
              "max(0, calc(1 - var(--trace,0) * 1.65 + " + i * 0.029 + "))",
          }}
        />
      ))}
      <path d={line(23) + "L1440 203H0Z"} fill="var(--paper)" />
    </svg>
  );
});
