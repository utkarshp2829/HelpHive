import { useId } from "react";

// A mentor's window: the drawing depends on what they know, and the light is on
// only while they're taking bookings.
const LIGHT_ON = {
  top: "#FFEFC9",
  bottom: "#FFCB74",
  desk: "#C98A3C",
  shape: "#3A2F2A",
  paper: "#FFFDF6",
  accent: "#C4553B",
  green: "#3E7F74",
};
const LIGHT_OFF = {
  top: "#3F6A72",
  bottom: "#244B55",
  desk: "#16353E",
  shape: "#0F2A33",
  paper: "#6C9197",
  accent: "#2F5760",
  green: "#2A555B",
};

// "c" is one of the two sets of colours above
const code = (c) => (
  <>
    <rect x="18" y="22" width="56" height="36" rx="2" fill={c.paper} />
    <path d="M46 31 33 41M46 31l13 10M33 41l-6 9M33 41l6 9M59 41v9" stroke={c.shape} strokeWidth="1.6" />
    <g fill={c.accent}>
      <circle cx="46" cy="31" r="3.5" />
      <circle cx="33" cy="41" r="3" />
      <circle cx="59" cy="41" r="3" />
      <circle cx="27" cy="50" r="2.5" />
      <circle cx="39" cy="50" r="2.5" />
      <circle cx="59" cy="50" r="2.5" />
    </g>
    <path d="M27 91l4-20q.4-2 2.4-2h26q2 0 2.4 2l4 20z" fill={c.shape} />
    <path d="M74 80h9v8q0 3-3 3h-3q-3 0-3-3z" fill={c.paper} />
    <path d="M83 82q5 0 4 3.5t-4 3" fill="none" stroke={c.paper} strokeWidth="1.8" />
  </>
);

const screen = (c) => (
  <>
    <rect x="16" y="36" width="52" height="36" rx="3" fill={c.shape} />
    <rect x="20" y="40" width="44" height="5" rx="1" fill={c.accent} />
    <rect x="20" y="48" width="19" height="20" rx="1" fill={c.paper} />
    <rect x="42" y="48" width="22" height="8" rx="1" fill={c.bottom} />
    <rect x="42" y="59" width="22" height="9" rx="1" fill={c.paper} />
    <path d="M39 72h6l2 17H37zM31 88h22v3H31z" fill={c.shape} />
    <path d="M72 78h14l-2 13H74z" fill={c.accent} />
    <path d="M79 78c-10-5-11-16-9-22 7 3 10 11 9 22zM79 78c-1-12 3-20 11-24 2 9-2 19-11 24zM79 78c-2-10-1-19 1-27 4 7 4 17-1 27z" fill={c.green} />
  </>
);

const trophy = (c) => (
  <>
    <rect x="20" y="22" width="15" height="15" fill={c.paper} transform="rotate(-4 28 30)" />
    <rect x="41" y="19" width="15" height="15" fill={c.accent} transform="rotate(3 48 28)" />
    <rect x="63" y="24" width="15" height="15" fill={c.paper} transform="rotate(-2 70 32)" />
    <path d="M35 48h26v9c0 11-5 17-13 17s-13-6-13-17z" fill={c.shape} />
    <path d="M35 51h-7c0 10 4 14 9 15M61 51h7c0 10-4 14-9 15" fill="none" stroke={c.shape} strokeWidth="3" />
    <path d="M45 73h6v9h-6zM37 82h22q2 0 2 2v7H35v-7q0-2 2-2z" fill={c.shape} />
    <path d="M40 52q0 10 5 15" fill="none" stroke={c.bottom} strokeWidth="2" />
  </>
);

const jersey = (c) => (
  <>
    <path d="M20 20h56" stroke={c.shape} strokeWidth="2" />
    <path d="M36 21c4 5 16 5 20 0l13 9-6 9-5-3v29H34V36l-5 3-6-9z" fill={c.accent} />
    <path d="M42 43h9l-6 15" fill="none" stroke={c.paper} strokeWidth="2.6" />
    <g transform="rotate(12 76 72)">
      <rect x="74.5" y="40" width="4" height="18" rx="2" fill={c.shape} />
      <path d="M71.5 58q5-3 10 0v29q-5 5-10 0z" fill={c.desk} />
    </g>
    <circle cx="29" cy="84" r="7" fill={c.accent} />
    <path d="M24 80q6 2 8 10" fill="none" stroke={c.paper} strokeWidth="1.2" />
  </>
);

const books = (c) => (
  <>
    <path d="M62 91V56q0-15-13-17" fill="none" stroke={c.shape} strokeWidth="2.6" />
    <path d="M55 91h14" stroke={c.shape} strokeWidth="3" />
    <path d="M41 36q9-3 11 6l-15 8q-5-8 4-14z" fill={c.shape} />
    <path d="M37 50l15-8 6 49H22z" fill={c.paper} opacity="0.55" />
    <rect x="17" y="83" width="34" height="8" rx="1.5" fill={c.accent} />
    <rect x="20" y="75" width="29" height="8" rx="1.5" fill={c.green} />
    <rect x="18" y="68" width="31" height="7" rx="1.5" fill={c.shape} />
    <path d="M74 91V76h8v15" fill={c.shape} />
    <path d="M75 76l-2-11M78 76V62M81 76l3-10" stroke={c.shape} strokeWidth="1.8" />
  </>
);

const telescope = (c) => (
  <>
    <g transform="rotate(-30 48 50)">
      <rect x="28" y="44" width="38" height="11" rx="2" fill={c.paper} />
      <rect x="64" y="41.5" width="9" height="16" rx="2" fill={c.accent} />
      <rect x="22" y="46.5" width="7" height="6" rx="1" fill={c.shape} />
    </g>
    <path d="M47 56 35 91M47 56l12 35M47 56v35" stroke={c.shape} strokeWidth="2.4" />
    <g fill={c.paper}>
      <circle cx="70" cy="24" r="1.3" />
      <circle cx="28" cy="26" r="1" />
      <circle cx="80" cy="36" r="1" />
    </g>
  </>
);

// The words on the left are the expertise values stored in the database
const DRAWINGS = {
  "DSA": code,
  "Competitive Programming": code,
  "Placements": code,
  "Web Dev": screen,
  "React": screen,
  "UI/UX": screen,
  "Hackathons": trophy,
  "Product": trophy,
  "Startups": trophy,
  "Cricket": jersey,
  "Sports": jersey,
  "Fitness": jersey,
  "GATE": books,
  "Academics": books,
  "Core Engineering": books,
  "Machine Learning": telescope,
  "Research": telescope,
  "Higher Studies": telescope,
};

export default function MentorWindow({ mentor }) {
  const id = useId();
  const colours = mentor.available ? LIGHT_ON : LIGHT_OFF;
  const topic = mentor.expertise.find((skill) => DRAWINGS[skill]);
  const draw = DRAWINGS[topic] || books;

  return (
    <svg className="mentor-window" viewBox="0 0 96 112" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-light`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colours.top} />
          <stop offset="1" stopColor={colours.bottom} />
        </linearGradient>
        <clipPath id={`${id}-glass`}>
          <rect x="7" y="7" width="82" height="94" rx="2" />
        </clipPath>
      </defs>
      <rect x="2" y="2" width="92" height="104" rx="4" fill="#1D4A54" />
      <g clipPath={`url(#${id}-glass)`}>
        <rect x="7" y="7" width="82" height="94" fill={`url(#${id}-light)`} />
        {mentor.available && <ellipse cx="48" cy="40" rx="44" ry="40" fill="#FFF6DD" opacity="0.5" />}
        {draw(colours)}
        <path d="M7 91h82v10H7z" fill={colours.desk} />
      </g>
      <rect y="104" width="96" height="7" rx="1.5" fill="#3F7278" />
    </svg>
  );
}
