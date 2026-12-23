import { ROADS } from "./content";

const TRUNK = [
  { x: 80, label: "First CIA" },
  { x: 212, label: "First club" },
  { x: 344, label: "DSA begins" },
];
const STOP_X = [720, 910, 1100, 1290];
const ROAD_SHAPES = {
  placements: { y: 60, path: "M480 165h60c55 0 45-105 100-105h755.5" },
  studies: { y: 165, path: "M480 165h915.5" },
  build: { y: 270, path: "M480 165h60c55 0 45 105 100 105h755.5" },
};

const Stop = ({ x, y, color, label, labelAbove }) => (
  <>
    <circle cx={x} cy={y} r="9" fill="var(--soft)" stroke={color} strokeWidth="5" />
    <text x={x} y={labelAbove ? y - 24 : y + 36} textAnchor="middle">
      {label}
    </text>
  </>
);

export default function RoadMap() {
  return (
    <svg
      className="road-map"
      viewBox="0 0 1400 330"
      role="img"
      aria-label="After semester 4 the line splits into placements, higher studies and building your own"
    >
      {ROADS.map((road) => (
        <path
          key={road.id}
          d={ROAD_SHAPES[road.id].path}
          fill="none"
          stroke={`var(--${road.id})`}
          strokeWidth="9"
          strokeLinecap="round"
        />
      ))}
      <path d="M4.5 165h480" fill="none" stroke="var(--button)" strokeWidth="9" strokeLinecap="round" />

      {TRUNK.map((stop) => (
        <Stop key={stop.label} x={stop.x} y={165} color="var(--button)" label={stop.label} />
      ))}
      <circle cx="480" cy="165" r="13" fill="#FFC95F" stroke="var(--button)" strokeWidth="5" />
      <text x="480" y="201" textAnchor="middle">Pick a line</text>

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
