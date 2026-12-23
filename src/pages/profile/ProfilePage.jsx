import { ratingText } from "../../utils/ratingText";
import { findRoad } from "../../utils/roads";
import BookingPanel from "./BookingPanel";
import NightWall from "./NightWall";
import "./ProfilePage.css";

const Section = ({ title, children }) => (
  <section>
    <h2>{title}</h2>
    <div>{children}</div>
  </section>
);

const List = ({ items }) => (
  <ul>
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

export default function ProfilePage({ mentor, setPage, setLine, onBook }) {
  const seeOthers = () => {
    const road = findRoad(mentor);
    setLine(road ? road.id : "all");
    setPage("discovery");
  };

  return (
    <main className="profile">
      <button className="profile-back" onClick={() => setPage("discovery")}>
        Back to all seniors
      </button>

      <div className="profile-layout">
        <header>
          <NightWall mentor={mentor} />
          <h1>{mentor.name}</h1>
          <p className="profile-muted">
            {mentor.university}
            {mentor.badge && <span className="profile-badge">{mentor.badge}</span>}
          </p>
          <p className="profile-bio">{mentor.bio}</p>
        </header>

        <BookingPanel mentor={mentor} onBook={onBook} onSeeOthers={seeOthers} />

        <div className="profile-sections">
          <Section title="Can help with">
            <List items={mentor.expertise} />
          </Section>
          {mentor.experience && (
            <Section title="Experience">
              <List items={mentor.experience.split(" • ")} />
            </Section>
          )}
          {mentor.achievements.length > 0 && (
            <Section title="Achievements">
              <List items={mentor.achievements} />
            </Section>
          )}
          <Section title="Reviews">
            <p>{ratingText(mentor)}</p>
            <p className="profile-muted">Written reviews will show here once students add them.</p>
          </Section>
        </div>
      </div>
    </main>
  );
}
