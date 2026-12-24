import MentorWindow from "../../components/MentorWindow";

// The hostel wall up close. Only this senior's window is lit.
export default function NightWall({ mentor }) {
  return (
    <div className={mentor.available ? "night-wall night-wall-lit" : "night-wall"}>
      <svg viewBox="0 0 1000 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <pattern id="wall" x="410" y="25" width="180" height="210" patternUnits="userSpaceOnUse">
            <rect x="50" y="55" width="80" height="100" fill="#0f2a33" />
            <path d="M90 55v100" stroke="#1d4a54" strokeWidth="4" />
            <path d="M0 192h180" stroke="#2f626c" strokeWidth="3" />
          </pattern>
        </defs>
        <rect width="1000" height="260" fill="url(#wall)" />
      </svg>
      <MentorWindow mentor={mentor} />
    </div>
  );
}
