import { useEffect, useRef } from "react";
import MentorWindow from "../../components/MentorWindow";
import MentorActions from "./MentorActions";

// Where each road goes after sem 4: up, straight on or down
const ROAD_SHAPES = {
  placements: { endY: 9, path: "M112 22c26 0 20-13 46-13h112" },
  studies: { endY: 22, path: "M112 22h158" },
  build: { endY: 35, path: "M112 22c26 0 20 13 46 13h112" },
};

const SmallLine = ({ road, available }) => {
  const { endY, path } = ROAD_SHAPES[road?.id] || ROAD_SHAPES.studies;
  const colour = road ? `var(--${road.id})` : "var(--button)";

  return (
    <span className="mentor-line">
      <svg viewBox="0 -4 300 52" aria-hidden="true">
        <path d={path} fill="none" stroke={colour} strokeWidth="8" />
        <path d="M6 22h108" stroke="var(--button)" strokeWidth="8" strokeLinecap="round" />
        <circle cx="60" cy="22" r="7" fill="var(--bg)" stroke="var(--button)" strokeWidth="4" />
        <circle cx="270" cy={endY} r="10" fill={available ? "#FFC95F" : "var(--bg)"} stroke={colour} strokeWidth="4" />
      </svg>
      {road?.title}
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
        <span className="mentor-about">
          <span className="mentor-name">{mentor.name}</span>
          <span>{mentor.expertise.join(", ")}</span>
          <span className="mentor-muted">
            {mentor.rating} from {mentor.sessions} sessions
          </span>
        </span>
        <SmallLine road={road} available={mentor.available} />
        <span className="mentor-price">
          <strong>₹{mentor.price} an hour</strong>
          <span>{mentor.available ? "Taking bookings" : "Booked up"}</span>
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
