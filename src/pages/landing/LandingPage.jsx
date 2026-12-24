import { useState } from "react";
import { useMentors } from "../../hooks/useMentors";
import { ratingText } from "../../utils/ratingText";
import { EXAMPLE_NOTES, ROADS, SEMESTERS, STEPS } from "./content";
import HostelScene from "./HostelScene";
import RoadMap from "./RoadMap";
import desk from "./images/desk.svg";
import windowBuild from "./images/window-build.svg";
import windowNotes from "./images/window-notes.svg";
import windowPlacements from "./images/window-placements.svg";
import windowStudies from "./images/window-studies.svg";
import "./LandingPage.css";

const ROAD_IMAGES = {
  placements: windowPlacements,
  studies: windowStudies,
  build: windowBuild,
};

const knowsAbout = (mentor, topics) =>
  mentor.expertise.some((skill) => topics.includes(skill));

export default function LandingPage({ setPage, setSelectedMentor, setLine }) {
  const { mentors, loading, error } = useMentors();
  const [semester, setSemester] = useState(3);

  const now = SEMESTERS[semester - 1];
  const available = mentors.filter((mentor) => mentor.available);
  const forYou = available.filter((mentor) => knowsAbout(mentor, now.topics));

  const openProfile = (mentor) => {
    setSelectedMentor(mentor);
    setPage("profile");
  };

  const openLine = (line) => {
    setLine(line);
    setPage("discovery");
  };

  return (
    <main className="landing">
      <section className="hero">
        <div className="landing-wrap hero-text">
          <h1>
            You’re in sem&nbsp;{semester}.
            <br />
            So were they.
          </h1>
          <p>
            Find an MUJ senior who’s already passed the stop you’re heading for,
            and book an hour with them.
          </p>
          <div className="hero-actions">
            <button className="lamp-button" onClick={() => openLine("all")}>
              See who’s free
            </button>
            <a href="#become-a-mentor">I’m further down the line</a>
          </div>
        </div>

        <HostelScene
          mentors={available}
          isRelevant={(mentor) => forYou.includes(mentor)}
          semester={semester}
          onPickSemester={setSemester}
          onPickMentor={openProfile}
        />
      </section>

      <section className="landing-wrap this-sem" aria-live="polite">
        <div>
          <h2>What’s coming in sem {semester}</h2>
          <p className="this-sem-coming">{now.coming}</p>
        </div>
        <div>
          <h2>What seniors get asked</h2>
          <p>{now.asked}</p>
        </div>
        <div>
          <h2>Whose light is on for you</h2>
          {loading && <p>Checking who’s in…</p>}
          {error && <p>We can’t see who’s in right now. Please try again in a minute.</p>}
          {!loading && !error && forYou.length === 0 && (
            <p>
              Nobody for this one yet.{" "}
              <button className="text-button" onClick={() => openLine("all")}>
                See everyone
              </button>
            </p>
          )}
          <ul>
            {forYou.map((mentor) => (
              <li key={mentor.id}>
                <button className="text-button" onClick={() => openProfile(mentor)}>
                  {mentor.name}
                </button>{" "}
                {ratingText(mentor)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="roads">
        <div className="landing-wrap">
          <h2 className="landing-title">After sem 4, the road splits</h2>
          <p className="roads-intro">
            Nobody tells you when to choose. These seniors can tell you how they did.
          </p>
          <RoadMap />
          <div className="roads-list">
            {ROADS.map((road) => (
              <button
                key={road.id}
                className="road"
                style={{ "--line": `var(--${road.id})` }}
                onClick={() => openLine(road.id)}
              >
                <span>
                  <strong className="road-title">{road.title}</strong>
                  <span className="road-text">{road.text}</span>
                  <span className="road-stops">
                    {road.stops.map((stop) => (
                      <span key={stop}>{stop}</span>
                    ))}
                  </span>
                  <strong>
                    {mentors
                      .filter((mentor) => knowsAbout(mentor, road.topics))
                      .map((mentor) => mentor.name.split(" ")[0])
                      .join(" and ")}
                  </strong>
                </span>
                <img src={ROAD_IMAGES[road.id]} width="84" height="98" alt="" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-wrap how">
        <div>
          <h2 className="landing-title">One hour, one real question</h2>
          <ol className="how-steps">
            {STEPS.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <article className="notes">
          <header>
            <img src={windowNotes} width="66" height="77" alt="" />
            <div>
              <h3>Notes from your senior</h3>
              <p>An example, after an hour on dynamic programming</p>
            </div>
          </header>
          {EXAMPLE_NOTES.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </article>
      </section>

      <section className="leave-light" id="become-a-mentor">
        <div className="landing-wrap">
          <img
            src={desk}
            width="640"
            height="440"
            alt="A senior at a desk on a video call, seen from behind"
          />
          <div>
            <h2 className="landing-title">Leave your light on for whoever’s next</h2>
            <p>
              You remember how lost sem 3 felt. Pick your hours, set your price and
              help someone past it.
            </p>
            <button className="lamp-button" onClick={() => setPage("join")}>
              Become a mentor
            </button>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-wrap">
          <span>HelpHive, starting at Manipal University Jaipur</span>
          <span>Mentors shown are samples while we’re building</span>
        </div>
      </footer>
    </main>
  );
}
