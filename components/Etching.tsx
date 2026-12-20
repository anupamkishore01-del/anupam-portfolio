import { memo } from "react";

export const Dial = memo(function Dial() {
  return (
    <svg className="compass" viewBox="0 0 500 380" fill="none" aria-hidden>
      <g transform="translate(250 202) scale(1 .675)">
        <g stroke="currentColor" strokeWidth=".85">
          <circle r="211" opacity=".28" />
          <circle r="194" opacity=".52" strokeDasharray="1 5" />
          <path d="M-247 0H247M0-260V230" strokeDasharray="5 6" opacity=".28" />
          <g className="graduations">
            {Array.from({ length: 144 }, (_, i) => (
              <path
                key={i}
                transform={"rotate(" + i * 2.5 + ")"}
                d={"M0 -211v" + (i % 12 ? (i % 3 ? 4 : 9) : 15)}
                opacity={i % 12 ? 0.52 : 1}
              />
            ))}
          </g>
          <g className="needle" stroke="#ff6025" strokeWidth="2">
            <circle
              r="211"
              strokeDasharray="160 1300"
              transform="rotate(-130)"
            />
            <circle r="4" cy="-211" fill="#ff6025" />
          </g>
        </g>
      </g>
      <g
        fill="currentColor"
        textAnchor="middle"
        fontSize="10"
        fontFamily="JetBrains Mono"
      >
        <text x="250" y="43">
          N
        </text>
        <text x="18" y="191">
          W
        </text>
        <text x="482" y="191">
          E
        </text>
      </g>
    </svg>
  );
});

export function Traces({ active }: { active: number }) {
  return (
    <svg className="traces" viewBox="-360 -300 720 600" fill="none" aria-hidden>
      {[1, -1].map((sign) => (
        <g key={sign} transform={"scale(" + sign + " 1)"}>
          {Array.from({ length: 20 }, (_, i) => {
            const y = (i - 9.5) * 11;
            const edge = 148 + Math.abs(y) * 0.68;
            const far = 395 - ((i * 23) % 87);
            const end = y * 2.34;
            const d =
              "M60 " +
              y +
              "H" +
              edge +
              "L" +
              (edge + Math.abs(end - y) * 0.72) +
              " " +
              end +
              "H" +
              far;
            const hot = i % 4 === active;
            return (
              <g key={i} stroke={hot ? "#ff7133" : "#efc4a3"} strokeWidth=".85">
                <path
                  d={d}
                  opacity={hot ? 0.68 : 0.22}
                  pathLength={1}
                  className="wirePath"
                />
                {hot && (
                  <path
                    d={d}
                    pathLength={1}
                    className="transmit"
                    stroke="#ffca95"
                    strokeWidth="2"
                  />
                )}
                <circle
                  cx={far}
                  cy={end}
                  r={hot ? 3 : 1.8}
                  fill={hot ? "#ff8238" : "none"}
                  opacity={hot ? 1 : 0.33}
                />
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
export const Seal = memo(function Seal({ index }: { index: number }) {
  const folds = [7, 9, 5, 11, 8, 6][index];
  const d = Array.from({ length: 401 }, (_, i) => {
    const a = (i * Math.PI) / 200,
      r = 75 + 20 * Math.cos(a * folds);
    return (
      (i ? "L" : "M") +
      (r * Math.cos(a)).toFixed(2) +
      " " +
      (r * Math.sin(a)).toFixed(2)
    );
  }).join(" ");
  return (
    <svg
      className="seal"
      viewBox="-100 -100 200 200"
      aria-hidden
      fill="none"
      stroke="currentColor"
    >
      <defs>
        <path id={"flower" + index} d={d} />
      </defs>
      {Array.from({ length: 25 }, (_, i) => (
        <use
          key={i}
          href={"#flower" + index}
          transform={"rotate(" + i * 2 + ") scale(" + (1 - i * 0.017) + ")"}
          strokeWidth=".54"
        />
      ))}
    </svg>
  );
});

export const Swell = memo(function Swell() {
  // Cross sections from the ridge taper into a straight drafting grid.
  return (
    <svg
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      className="swell"
      aria-hidden
    >
      <rect width="1440" height="160" fill="var(--paper)" />
      <path fill="#0c0c0d" d="M0 72C400 -116 873 246 1440 34V160H0Z" />
      {Array.from({ length: 22 }, (_, j) => {
        const a = Math.pow(1 - j / 22, 1.7);
        const pos = (x: number) => 150 + (x - 150) * a;
        return (
          <path
            key={j}
            d={
              "M0 " +
              pos(72) +
              "C400 " +
              pos(-116) +
              " 873 " +
              pos(246) +
              " 1440 " +
              pos(34)
            }
            stroke={j === 0 ? "#ff6825" : "#e39062"}
            strokeWidth={j === 0 ? 2 : 0.8}
            opacity={0.7 * a + 0.025}
            fill="none"
            vectorEffect="non-scaling-stroke"
            pathLength="1"
            strokeDasharray="1"
            style={{
              strokeDashoffset:
                "max(0,calc(1 + " + j * 0.022 + " - var(--formed,1) * 1.55))",
            }}
          />
        );
      })}
    </svg>
  );
});
