import { ROADS } from "./content";

const TRUNK = [
  { x: 80, label: "First CIA" },
  { x: 212, label: "First club" },
  { x: 344, label: "DSA begins" },
];
const STOP_X = [720, 910, 1100, 1290];
const ROAD_SHAPES = {
  placements: { y: 80, path: "M480 165h60c50 0 45-85 95-85h763" },
  studies: { y: 165, path: "M480 165h918" },
  build: { y: 250, path: "M480 165h60c50 0 45 85 95 85h763" },
};

// Each road's name sits where that road begins
const ROAD_NAMES = {
  placements: { x: 592, y: 85, textAnchor: "end" },
  studies: { x: 606, y: 152, textAnchor: "start" },
  build: { x: 592, y: 255, textAnchor: "end" },
};

const Stop = ({ x, y, color, label, labelAbove }) => (
  <>
    <circle cx={x} cy={y} r="6.5" fill="var(--soft)" stroke={color} strokeWidth="3" />
    <text x={x} y={labelAbove ? y - 20 : y + 30} textAnchor="middle">
      {label}
    </text>
  </>
);

export default function RoadMap() {
  return (
    <svg
      className="road-map"
      viewBox="0 40 1400 250"
      role="img"
      aria-label="After semester 4 the line splits into placements, higher studies and building your own"
    >
      {ROADS.map((road) => (
        <path
          key={road.id}
          d={ROAD_SHAPES[road.id].path}
          fill="none"
          stroke={`var(--${road.id})`}
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
      <path d="M2 165h538" fill="none" stroke="var(--button)" strokeWidth="4" strokeLinecap="round" />

      {TRUNK.map((stop) => (
        <Stop key={stop.label} x={stop.x} y={165} color="var(--button)" label={stop.label} />
      ))}
      <circle cx="480" cy="165" r="9" fill="#FFC95F" stroke="var(--button)" strokeWidth="3" />
      <text x="480" y="195" textAnchor="middle">Pick a line</text>

      {ROADS.map((road) => (
        <text key={road.id} {...ROAD_NAMES[road.id]} fill="var(--ink)" fontWeight="500">
          {road.title}
        </text>
      ))}

      {ROADS.map((road) =>
        road.stops.map((label, index) => (
          <Stop
            key={label}
            x={STOP_X[index]}
            y={ROAD_SHAPES[road.id].y}
            color={`var(--${road.id})`}
            label={label}
            labelAbove={road.id === "placements"}
          />
        ))
      )}
    </svg>
  );
}
