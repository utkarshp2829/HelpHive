import { useEffect, useState } from "react";
import { fetchReviews } from "../../api/bookings";
import { ratingText, turnUpText } from "../../utils/ratingText";
import { DAYS, describeDay } from "../../utils/hours";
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

// "2026-12" becomes "December 2026"
const formatMonth = (month) =>
  new Date(`${month}-15`).toLocaleDateString("en-US", { month: "long", year: "numeric" });

export default function ProfilePage({ mentor, setPage, setLine, onBook }) {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetchReviews(mentor.id).then(setReviews).catch(console.error);
  }, [mentor.id]);

  const seeOthers = () => {
    const road = findRoad(mentor);
    setLine(road ? road.id : "all");
    setPage("discovery");
  };

  // The sample mentors were made before hours existed, so they have none
  const freeDays = DAYS.map((day) => ({
    name: day.name,
    times: describeDay(mentor.hours || [], day.id),
  })).filter((day) => day.times);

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
          {freeDays.length > 0 && (
            <Section title="Usually free">
              <List items={freeDays.map((day) => `${day.name}, ${day.times}`)} />
              <p className="profile-muted">India time</p>
            </Section>
          )}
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
            {turnUpText(mentor.turnUps) && <p>{turnUpText(mentor.turnUps)}</p>}
            {reviews.length === 0 && (
              <p className="profile-muted">Written reviews will show here once students add them.</p>
            )}
            <ul className="profile-reviews">
              {reviews.map((review, index) => (
                <li key={index}>
                  {review.text && <p>{review.text}</p>}
                  <p className="profile-muted">
                    {review.rating} out of 5, {review.sessionName}, {formatMonth(review.month)}
                  </p>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
    </main>
  );
}
