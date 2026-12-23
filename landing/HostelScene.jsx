import hostel from "./images/hostel.svg";

// Positions inside the drawing, which is 1600 wide and 640 tall
const WIDTH = 1600;
const HEIGHT = 640;
const LAMPS = [98.7, 299.1, 499.4, 699.8, 900.2, 1100.6, 1300.9, 1501.3];
const PANE = { width: 28, height: 34 };

// "clear" is the strip of wall behind the name tag, so it never half-covers a window
const SEATS = [
  { x: 1109, y: 236, side: "left", clear: { x: 1000, width: 90 } },
  { x: 1057, y: 352, side: "left", clear: { x: 1000, width: 40 } },
  { x: 1213, y: 294, side: "right", clear: { x: 1258, width: 40 } },
  { x: 1161, y: 410, side: "right", clear: { x: 1206, width: 92 } },
  { x: 1161, y: 178, side: "right", clear: { x: 1206, width: 92 } },
  { x: 1161, y: 468, side: "right", clear: { x: 1206, width: 92 } },
];

const percent = (value, total) => `${(value / total) * 100}%`;

export default function HostelScene({ mentors, isRelevant, semester, onPickSemester, onPickMentor }) {
  // Each available mentor gets one window. Empty seats stay dark.
  const seated = mentors
    .slice(0, SEATS.length)
    .map((mentor, index) => ({ mentor, ...SEATS[index] }));
  const youX = LAMPS[semester - 1];

  return (
    <>
      <div className="scene">
        <img
          src={hostel}
          width={WIDTH}
          height={HEIGHT}
          alt="Hostel buildings at dusk, with a lamp-lit path running past them"
        />

        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
          <defs>
            <radialGradient id="lamp-glow">
              <stop offset="0" stopColor="#FFDFA0" stopOpacity="0.85" />
              <stop offset="0.35" stopColor="#FFCF7D" stopOpacity="0.32" />
              <stop offset="1" stopColor="#FFCF7D" stopOpacity="0" />
            </radialGradient>
          </defs>

          {seated.map(({ mentor, x, y, clear }) => {
            const relevant = isRelevant(mentor);
            return (
              <g key={mentor.id}>
                {relevant && (
                  <rect x={clear.x} y={y - 2} width={clear.width} height="38" fill="#1D4A54" />
                )}
                <circle
                  className="scene-glow"
                  cx={x + PANE.width / 2}
                  cy={y + PANE.height / 2}
                  r="54"
                  fill="url(#lamp-glow)"
                  opacity={relevant ? 1 : 0.25}
                />
                <rect x={x} y={y} width={PANE.width} height={PANE.height} fill="#FFE3A3" />
                <circle cx={x + 14} cy={y + 17} r="5.4" fill="#3A2F2A" />
                <path d={`M${x + 3} ${y + 34}q0-12 11-12t11 12z`} fill="#3A2F2A" />
              </g>
            );
          })}

          {LAMPS.map((x, index) => (
            <circle
              key={x}
              className="scene-glow"
              cx={x}
              cy="502"
              r="74"
              fill="url(#lamp-glow)"
              opacity={index + 1 === semester ? 1 : 0.42}
            />
          ))}

          {/* The lit part of the line first, then the stops on top of it */}
          <path d={`M0 594H${youX}`} stroke="#FFD27A" strokeWidth="4" />
          {LAMPS.map((x, index) => (
            <circle
              key={x}
              cx={x}
              cy="594"
              r={index + 1 === semester ? 11 : 7}
              fill={index + 1 <= semester ? "#FFD27A" : "#0C2933"}
              stroke="#FFD27A"
              strokeWidth="3"
            />
          ))}
        </svg>

        {seated
          .filter(({ mentor }) => isRelevant(mentor))
          .map(({ mentor, x, y, side }) => (
            <button
              key={mentor.id}
              className={`scene-tag scene-tag-${side}`}
              style={{
                left: percent(side === "left" ? x : x + PANE.width, WIDTH),
                top: percent(y + PANE.height / 2, HEIGHT),
              }}
              onClick={() => onPickMentor(mentor)}
              aria-label={`See ${mentor.name}’s profile`}
            >
              {mentor.name.split(" ")[0]}
            </button>
          ))}
      </div>

      <div className="scene-semesters" role="group" aria-label="Which semester are you in?">
        {LAMPS.map((x, index) => {
          const number = index + 1;
          const isYou = number === semester;
          return (
            <button
              key={number}
              style={{ left: percent(x, WIDTH) }}
              aria-pressed={isYou}
              onClick={() => onPickSemester(number)}
            >
              {isYou ? `You, sem ${number}` : `Sem ${number}`}
            </button>
          );
        })}
      </div>
    </>
  );
}
