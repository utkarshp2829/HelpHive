import { useEffect, useRef } from "react";
import MentorWindow from "../../components/MentorWindow";
import { ratingText } from "../../utils/ratingText";
import MentorActions from "./MentorActions";

// Where each road goes after sem 4: up, straight on or down
const ROAD_SHAPES = {
  placements: { endY: 6, path: "M44 14c12 0 9-8 21-8h45" },
  studies: { endY: 14, path: "M44 14h66" },
  build: { endY: 22, path: "M44 14c12 0 9 8 21 8h45" },
};

const Goal = ({ road, available }) => {
  if (!road) return <span />;

  const { endY, path } = ROAD_SHAPES[road.id];
  const colour = `var(--${road.id})`;

  return (
    <span className="mentor-goal">
      <svg viewBox="0 0 120 28" width="120" height="28" aria-hidden="true">
        <path d={path} fill="none" stroke={colour} strokeWidth="3" />
        <path d="M2 14h43" stroke="var(--muted)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="110" cy={endY} r="4.5" fill={available ? "#FFC95F" : "var(--bg)"} stroke={colour} strokeWidth="2" />
      </svg>
      {road.title}
    </span>
  );
};

export default function MentorRow({ mentor, road, isShown, isOpen, onPick, onBook, onOpenProfile }) {
  const row = useRef(null);

  // Opening one row closes another, which can push this one off the screen
  useEffect(() => {
    if (isOpen) row.current.scrollIntoView({ block: "nearest" });
  }, [isOpen]);

  return (
    <li
      className={`mentor-item ${isShown ? "mentor-item-shown" : ""} ${isOpen ? "mentor-item-open" : ""}`}
    >
      <button ref={row} className="mentor-row" aria-expanded={isOpen} onClick={onPick}>
        <MentorWindow mentor={mentor} />
        <span className="mentor-who">
          <span className="mentor-name">{mentor.name}</span>
          <span className="mentor-muted">
            {ratingText(mentor)}
          </span>
        </span>
        <span className="mentor-topics">{mentor.expertise.join(", ")}</span>
        <Goal road={road} available={mentor.available} />
        <span className="mentor-price">
          <span>₹{mentor.price} an hour</span>
          <span className="mentor-muted">{mentor.available ? "Taking bookings" : "Booked up"}</span>
        </span>
      </button>

      {isOpen && (
        <div className="mentor-details">
          <p>{mentor.bio}</p>
          <MentorActions mentor={mentor} onBook={onBook} onOpenProfile={onOpenProfile} />
        </div>
      )}
    </li>
  );
}
