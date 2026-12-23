import MentorWindow from "../../components/MentorWindow";
import MentorActions from "./MentorActions";

export default function MentorPanel({ mentor, onBook, onOpenProfile }) {
  return (
    <aside
      className={mentor.available ? "mentor-panel mentor-panel-lit" : "mentor-panel"}
      aria-live="polite"
    >
      <MentorWindow mentor={mentor} />
      <h2>{mentor.name}</h2>
      <p className="mentor-panel-muted">
        {mentor.university}, {mentor.rating} from {mentor.sessions} sessions
      </p>
      <p className="mentor-panel-bio">{mentor.bio}</p>
      <ul>
        {mentor.achievements.slice(0, 3).map((achievement) => (
          <li key={achievement}>{achievement}</li>
        ))}
      </ul>
      <MentorActions mentor={mentor} onBook={onBook} onOpenProfile={onOpenProfile} />
    </aside>
  );
}
