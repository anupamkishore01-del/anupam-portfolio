import { memo, useId } from "react";
import {
  Bell,
  Box,
  Database,
  Workflow,
  ScanText,
  Check,
  ArrowUp,
  GraduationCap,
  Sparkles,
  Terminal,
  Network,
  Braces,
} from "lucide-react";

const colors = ["#77aeff", "#ff658f", "#52eabc", "#ff883e", "#b8a0ff"];

// Each plate has its own SVG paint servers so an open case and its thumbnail
// can coexist, even with a dialog above a stacked gallery.
export const Art = memo(function Art({ i }: { i: number }) {
  const id = "plate" + useId().replace(/:/g, "");
  const ink = (name: string) => "url(#" + id + name + ")";
  const metal = ink("metal"),
    glass = ink("glass"),
    light = ink("light"),
    shade = ink("shade"),
    rim = ink("rim");
  return (
    <div className={"art art" + i} aria-hidden style={{ color: colors[i] }}>
      <div className="piece">
        <svg viewBox="0 0 720 450" fill="none" className="drawing">
          <defs>
            <linearGradient id={id + "metal"} x2=".1" y2="1">
              <stop stopColor="#505159" />
              <stop offset=".19" stopColor="#24252e" />
              <stop offset=".67" stopColor="#111217" />
              <stop offset="1" stopColor="#34343b" />
            </linearGradient>
            <linearGradient id={id + "rim"} x2="1" y2=".8">
              <stop stopColor="#fffeef" />
              <stop offset=".24" stopColor="#898993" />
              <stop offset=".42" stopColor="#36343d" />
              <stop offset=".73" stopColor="currentColor" />
              <stop offset="1" stopColor="#eee" />
            </linearGradient>
            <linearGradient id={id + "glass"} x2=".68" y2="1">
              <stop stopColor="#faffff" />
              <stop offset=".2" stopColor="currentColor" />
              <stop offset=".86" stopColor="currentColor" stopOpacity=".23" />
              <stop offset="1" stopColor="currentColor" />
            </linearGradient>
            <linearGradient id={id + "light"} x2=".2" y2="1">
              <stop stopColor="white" />
              <stop offset="1" stopColor="currentColor" />
            </linearGradient>
            <linearGradient id={id + "shade"} x2=".85" y2="1">
              <stop stopColor="#363643" />
              <stop offset="1" stopColor="#07070b" />
            </linearGradient>
            <pattern
              id={id + "dots"}
              width="13"
              height="13"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="4" cy="5" r="1" fill="#fff" opacity=".22" />
            </pattern>
            <pattern
              id={id + "ribs"}
              width="5"
              height="8"
              patternUnits="userSpaceOnUse"
            >
              <rect width="1.4" height="8" fill="#fff" opacity=".4" />
            </pattern>
            <filter
              id={id + "blur"}
              x="-80%"
              y="-80%"
              width="260%"
              height="260%"
            >
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>
          <ellipse
            cx="365"
            cy="385"
            rx="238"
            ry="25"
            fill="#000"
            filter={ink("blur")}
            opacity=".7"
          />
          {i === 0 && (
            <g>
              <g transform="matrix(.9 -.26 .85 .43 55 292)">
                {[24, 17, 13, 0].map((n) => (
                  <rect
                    key={n}
                    x={-n * 1.36}
                    y={n * 1.44}
                    rx="21"
                    width="450"
                    height="236"
                    fill={n === 17 ? "currentColor" : metal}
                    stroke={n === 0 ? rim : "#050507"}
                    strokeWidth="2"
                  />
                ))}
                <rect
                  x="9"
                  y="9"
                  width="432"
                  height="218"
                  rx="16"
                  fill={ink("dots")}
                />
                {Array.from({ length: 53 }, (_, j) => (
                  <path
                    stroke="#eee"
                    opacity=".55"
                    key={j}
                    d={"M" + (18 + 8 * j) + " 226v-" + (j % 5 === 0 ? 14 : 5)}
                  />
                ))}
              </g>
              {[
                [258, 321, 119, "2.26", "LATE"],
                [447, 266, 225, "4.28", "ON TIME"],
              ].map(([x, y, raw, score, label], idx) => {
                const h = Number(raw);
                return (
                  <g key={idx} transform={"translate(" + x + " " + y + ")"}>
                    <ellipse
                      rx="118"
                      ry="40"
                      fill="currentColor"
                      filter={ink("blur")}
                      opacity=".46"
                    />
                    <g className="column">
                      <path
                        d={
                          "M-93 -10 l103 41 83 -21 v-" + h + "l-83 21 -103 -41Z"
                        }
                        fill={glass}
                        stroke={light}
                        strokeWidth="1.6"
                      />
                      <path
                        d={"M10 31l83 -21 v-" + h + "l-83 21Z"}
                        fill="#060925"
                        opacity=".4"
                      />
                      <path
                        d={
                          "M-93 -10l103 41 83 -21 v-" + h + "l-83 21 -103 -41Z"
                        }
                        fill={ink("ribs")}
                      />
                      <path d={"M10 31v-" + h} stroke="white" strokeWidth="2" />
                      <g transform={"translate(0 -" + h + ")"}>
                        <path
                          d="M-93 -10L-10 -31 93 10 10 31Z"
                          fill={light}
                          stroke="#fff"
                          strokeWidth="2"
                        />
                        <path
                          d="M-81 -9L-10 -27 81 9 10 27Z"
                          stroke="currentColor"
                        />
                      </g>
                    </g>
                    <g
                      transform={
                        "translate(11 " + (28 - h * 0.54) + ") skewY(-15)"
                      }
                      fill="white"
                      className="numeral"
                    >
                      <text
                        x="40"
                        fontSize="29"
                        fontWeight="600"
                        textAnchor="middle"
                      >
                        {score}
                      </text>
                      <text
                        x="40"
                        y="19"
                        fontSize="11"
                        textAnchor="middle"
                        letterSpacing="1.2"
                      >
                        {label}
                      </text>
                    </g>
                  </g>
                );
              })}
            </g>
          )}
          {i === 1 && (
            <g>
              {[-25, -12, 0, 12, 25].map((j) => (
                <g key={j} transform={"translate(0 " + j + ")"}>
                  <path
                    d="M-30 249L139 166 295 298 445 144 582 266 760 185"
                    stroke="currentColor"
                    strokeWidth={j === 0 ? 3 : 1}
                    opacity=".52"
                  />
                  <path
                    className="packet"
                    d="M-30 249L139 166 295 298 445 144 582 266 760 185"
                    stroke={light}
                    strokeWidth={j === 0 ? 4 : 1.6}
                    pathLength="100"
                    strokeDasharray="7 27"
                  />
                </g>
              ))}
              {[Box, Database, Workflow, Bell].map((Icon, j) => (
                <g
                  key={j}
                  transform={
                    "translate(" +
                    [139, 295, 445, 582][j] +
                    " " +
                    [166, 298, 144, 266][j] +
                    ")"
                  }
                >
                  <g className={j % 2 === 0 ? "lift" : "sink"}>
                    <ellipse
                      rx="83"
                      ry="55"
                      fill="currentColor"
                      opacity=".4"
                      filter={ink("blur")}
                    />
                    <g transform="matrix(.79 -.39 .79 .39 -110 0)">
                      {[31, 25, 17, 11, 0].map((n) => (
                        <rect
                          key={n}
                          x={-n}
                          y={n}
                          width="140"
                          height="140"
                          rx="28"
                          fill={
                            n === 25 ? "currentColor" : n === 0 ? shade : metal
                          }
                          stroke={n === 0 ? rim : "#111"}
                          strokeWidth="2"
                        />
                      ))}
                      <rect
                        x="7"
                        y="7"
                        width="126"
                        height="126"
                        rx="23"
                        fill={ink("dots")}
                        stroke="currentColor"
                        opacity=".64"
                      />
                    </g>
                    <g transform="translate(-43 -61)">
                      <Icon size={86} fill="#250914" strokeWidth={1.6} />
                      <Icon
                        size={86}
                        transform="translate(0 -4)"
                        stroke={light}
                        strokeWidth={1.5}
                      />
                    </g>
                    <text
                      y="81"
                      textAnchor="middle"
                      fill="#ffc5d6"
                      fontSize="14"
                      letterSpacing="3"
                    >
                      0{j + 1}
                    </text>
                  </g>
                </g>
              ))}
            </g>
          )}
          {i === 2 && (
            <g transform="translate(360 224) rotate(11) skewX(-7)">
              {[-40, -20, 0].map((k) => (
                <rect
                  key={k}
                  x={-138 + k}
                  y={-184 - k * 0.34}
                  width="276"
                  height="368"
                  rx="12"
                  fill={k === 0 ? "#f4f6ed" : metal}
                  stroke={rim}
                  strokeWidth="2"
                />
              ))}
              <g fill="#142f2b">
                <text
                  x="-106"
                  y="-115"
                  fontSize="35"
                  fontWeight="600"
                  letterSpacing="-2"
                >
                  Résumé
                </text>
                <ScanText x="70" y="-145" size="35" strokeWidth="1.6" />
                <path d="M-106 -90H106" stroke="#182a25" strokeWidth="2" />
                {[136, 210, 202, 151, 75, 210, 188, 200, 115, 180, 132].map(
                  (w, j) => (
                    <rect
                      key={j}
                      x="-106"
                      y={-68 + j * 20}
                      width={w}
                      height={j % 4 ? 6 : 9}
                      rx="3"
                      opacity={j % 4 ? 0.22 : 0.85}
                    />
                  ),
                )}
              </g>
              <g className="reader">
                <rect
                  x="-175"
                  y="-32"
                  width="350"
                  height="55"
                  rx="6"
                  fill={glass}
                  opacity=".72"
                />
                <path stroke="currentColor" strokeWidth="7" d="M-175 23H175" />
                <path stroke="white" strokeWidth="2" d="M-175 23H175" />
              </g>
              <g className="lift">
                <circle
                  cx="140"
                  cy="69"
                  r="62"
                  stroke={rim}
                  strokeWidth="3"
                  fill={metal}
                />
                <circle cx="140" cy="69" r="51" fill={glass} />
                <Check x="103" y="32" size="74" stroke="#fff" strokeWidth={2} />
              </g>
            </g>
          )}
          {i === 3 && (
            <g>
              {[-1, 1].map((sign) => (
                <g
                  key={sign}
                  transform={"translate(360 220) scale(" + sign + " 1)"}
                >
                  {[-76, 0, 76].map((y) => (
                    <g key={y}>
                      <path
                        d={"M150 " + y + "h76 l50 " + y * 0.56 + "h120"}
                        stroke="#0c0b0e"
                        strokeWidth="15"
                      />
                      <path
                        d={"M150 " + y + "h76 l50 " + y * 0.56 + "h120"}
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <path
                        d={"M150 " + y + "h76 l50 " + y * 0.56 + "h120"}
                        stroke="#ffe2bb"
                        strokeWidth="4"
                        strokeDasharray="13 65"
                        className="packet"
                      />
                    </g>
                  ))}
                </g>
              ))}
              <g transform="translate(360 220) rotate(-8) skewX(-5)">
                {[17, 12, 6, 0].map((n) => (
                  <rect
                    key={n}
                    x={-218 - n * 0.54}
                    y={-141 + n}
                    rx="26"
                    height="282"
                    width="436"
                    fill={n === 12 ? "currentColor" : metal}
                    stroke={rim}
                    strokeWidth={n === 0 ? 2 : 1}
                  />
                ))}
                <rect
                  x="-205"
                  y="-127"
                  rx="18"
                  width="410"
                  height="252"
                  fill="#0e0b0c"
                />
                <path stroke="#6c544a" d="M-205 -76H205" />
                {[-177, -156, -135].map((x) => (
                  <circle key={x} cx={x} cy="-100" r="5" fill={light} />
                ))}
                <g fill="#ffddb9" fontFamily="JetBrains Mono">
                  <text x="159" y="-95" fontSize="15" textAnchor="end">
                    MCP
                  </text>
                  <text x="-173" y="-9" fontSize="42" letterSpacing="-2">
                    › CareerOps
                    <tspan fill="currentColor" className="caret">
                      _
                    </tspan>
                  </text>
                  <text x="-168" y="37" fontSize="19" fill="currentColor">
                    Internship referrals
                  </text>
                </g>
                {[90, 148, 60].map((w, j) => (
                  <rect
                    key={w}
                    x="-168"
                    y={64 + j * 13}
                    width={w}
                    height="5"
                    fill="#ffab73"
                    opacity=".44"
                    rx="2"
                  />
                ))}
              </g>
              {[Terminal, Network, Braces].map((Icon, j) => (
                <g
                  key={j}
                  transform={
                    "translate(" +
                    [113, 562, 494][j] +
                    " " +
                    [65, 232, 303][j] +
                    ")"
                  }
                >
                  <g className={j === 0 ? "lift" : "sink"}>
                    <rect
                      width="94"
                      height="87"
                      rx="19"
                      fill={shade}
                      stroke={rim}
                      strokeWidth="2"
                    />
                    <Icon size={49} x="22" y="19" stroke={light} />
                  </g>
                </g>
              ))}
            </g>
          )}
          {i === 4 && (
            <g>
              {Array.from({ length: 19 }, (_, n) => (
                <path
                  key={n}
                  stroke="currentColor"
                  opacity={0.26 + n * 0.016}
                  d={
                    "M-30 " +
                    (90 + n * 13) +
                    "Q120 " +
                    (420 - n * 12) +
                    " 360 230 T756 " +
                    (230 + n * 9)
                  }
                />
              ))}
              <g transform="translate(356 229) rotate(12) skewX(-4)">
                {[10, 4, 0].map((n) => (
                  <rect
                    key={n}
                    x={-113 - n}
                    y={-211 + n * 0.26}
                    rx="38"
                    height="422"
                    width="226"
                    fill={n ? metal : "#090713"}
                    stroke={rim}
                    strokeWidth="3"
                  />
                ))}
                <rect
                  x="-104"
                  y="-203"
                  rx="29"
                  height="405"
                  width="208"
                  fill={glass}
                />
                <circle cy="-188" r="5" fill="#080516" />
                <GraduationCap
                  x="-34"
                  y="-147"
                  size={68}
                  stroke="#161329"
                  strokeWidth={1.4}
                />
                <text
                  y="-40"
                  textAnchor="middle"
                  fontSize="30"
                  fill="#161329"
                  letterSpacing="-1.3"
                  fontWeight="600"
                >
                  AI Study
                </text>
                <text
                  textAnchor="middle"
                  fontSize="38"
                  fill="#161329"
                  letterSpacing="-2"
                >
                  Assistant
                </text>
                <path
                  d="M-34 190H34"
                  strokeWidth="4"
                  stroke="white"
                  strokeLinecap="round"
                />
              </g>
              <g className="lift">
                <rect
                  x="271"
                  y="289"
                  width="285"
                  height="65"
                  rx="33"
                  fill="#f3eeff"
                  stroke={rim}
                  strokeWidth="2"
                />
                <text x="294" y="328" fontSize="20" fill="#332944">
                  Ask a question
                </text>
                <circle cx="522" cy="321" r="23" fill="#261a42" />
                <ArrowUp x="507" y="306" size={30} stroke="#fff" />
              </g>
              <g className="sink">
                <rect
                  x="175"
                  y="100"
                  width="104"
                  height="100"
                  rx="26"
                  fill={metal}
                  stroke={rim}
                  strokeWidth="2"
                />
                <Sparkles
                  x="194"
                  y="117"
                  size={67}
                  stroke={light}
                  strokeWidth={1.4}
                />
              </g>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
});
