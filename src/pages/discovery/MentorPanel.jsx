import MentorWindow from "../../components/MentorWindow";
import MentorActions from "./MentorActions";

export default function MentorPanel({ mentor, onBook, onOpenProfile }) {
  return (
    <aside className="mentor-panel" aria-live="polite">
      {/* The key makes React rebuild this part for each mentor, so it fades in again */}
      <div key={mentor.id} className="mentor-panel-content">
        <div className={mentor.available ? "mentor-night mentor-night-lit" : "mentor-night"}>
          <MentorWindow mentor={mentor} />
        </div>
        <div>
          <h2>{mentor.name}</h2>
          <p className="mentor-muted">{mentor.university}</p>
        </div>
        <p className="mentor-bio">{mentor.bio}</p>
        {mentor.achievements.length > 0 && (
          <div>
            <h3>Achievements</h3>
            <ul>
              {mentor.achievements.slice(0, 3).map((achievement) => (
                <li key={achievement}>{achievement}</li>
              ))}
            </ul>
          </div>
        )}
        <MentorActions mentor={mentor} onBook={onBook} onOpenProfile={onOpenProfile} />
      </div>
    </aside>
  );
}
