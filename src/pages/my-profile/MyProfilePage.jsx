import { useEffect, useState } from "react";
import { fetchMyProfile, saveMyProfile } from "../../api/mentors";
import NightWall from "../profile/NightWall";
import HoursPicker from "./HoursPicker";
import "./MyProfilePage.css";

// Keep in step with TOPICS in backend/src/models/Mentor.js
const TOPICS = [
  "DSA", "Competitive Programming", "Placements", "Web Dev", "React", "UI/UX",
  "Machine Learning", "Research", "Higher Studies", "GATE", "Academics",
  "Core Engineering", "Hackathons", "Product", "Startups", "Cricket", "Sports", "Fitness",
];
const MAX_TOPICS = 5;

const EMPTY = {
  university: "Manipal University Jaipur",
  bio: "",
  experience: "",
  expertise: [],
  achievements: [],
  price: 199,
  available: true,
  hours: [],
};

const toLines = (text) => text.split("\n").map((line) => line.trim()).filter(Boolean);

function ProfileForm({ user, saved, onSaved }) {
  const start = saved || EMPTY;
  const [form, setForm] = useState({
    university: start.university,
    bio: start.bio,
    expertise: start.expertise,
    price: String(start.price),
    available: start.available,
    hours: start.hours || [],
    // These two are lists, but people type them one per line
    experience: start.experience.split(" • ").join("\n"),
    achievements: start.achievements.join("\n"),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const change = (field, value) => setForm({ ...form, [field]: value });

  const toggleTopic = (topic) =>
    change(
      "expertise",
      form.expertise.includes(topic)
        ? form.expertise.filter((item) => item !== topic)
        : [...form.expertise, topic]
    );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const profile = await saveMyProfile({
        ...form,
        price: Number(form.price),
        experience: toLines(form.experience).join(" • "),
        achievements: toLines(form.achievements),
      });
      onSaved(profile);
    } catch (err) {
      setError(err.status ? err.message : "We can’t reach the server. Please try again in a minute.");
      setSaving(false);
    }
  };

  return (
    <div className="my-profile-layout">
      <form onSubmit={handleSubmit}>
        <fieldset>
          <legend>
            What can you help with? Pick up to {MAX_TOPICS}, starting with your strongest.
          </legend>
          <div className="my-profile-topics">
            {TOPICS.map((topic) => {
              const picked = form.expertise.includes(topic);
              return (
                <label key={topic}>
                  <input
                    type="checkbox"
                    checked={picked}
                    disabled={!picked && form.expertise.length === MAX_TOPICS}
                    onChange={() => toggleTopic(topic)}
                  />
                  {topic}
                </label>
              );
            })}
          </div>
        </fieldset>

        <label>
          About you
          <textarea
            rows="5"
            required
            maxLength={1000}
            placeholder="What have you been through, and who can you help?"
            value={form.bio}
            onChange={(event) => change("bio", event.target.value)}
          />
        </label>

        <label>
          Experience, one per line (optional)
          <textarea
            rows="3"
            maxLength={280}
            placeholder={"Flipkart SDE Intern\nCoding Club Lead"}
            value={form.experience}
            onChange={(event) => change("experience", event.target.value)}
          />
        </label>

        <label>
          Achievements, one per line, up to 5 (optional)
          <textarea
            rows="3"
            value={form.achievements}
            onChange={(event) => change("achievements", event.target.value)}
          />
        </label>

        <div className="my-profile-pair">
          <label>
            University
            <input
              required
              maxLength={80}
              value={form.university}
              onChange={(event) => change("university", event.target.value)}
            />
          </label>
          <label>
            Price for an hour, in ₹
            <input
              type="number"
              required
              min="50"
              max="2000"
              value={form.price}
              onChange={(event) => change("price", event.target.value)}
            />
          </label>
        </div>

        <HoursPicker hours={form.hours} onChange={(hours) => change("hours", hours)} />

        <label className="my-profile-switch">
          <input
            type="checkbox"
            checked={form.available}
            onChange={(event) => change("available", event.target.checked)}
          />
          I’m taking bookings
        </label>

        {error && <p className="my-profile-error" role="alert">{error}</p>}

        <button className="my-profile-save" disabled={saving}>
          {saving ? "Saving…" : saved ? "Save changes" : "Put me on HelpHive"}
        </button>
      </form>

      <aside>
        <p>This is how juniors will see you</p>
        <NightWall mentor={form} />
        <h2>{user.name}</h2>
        <p>{form.expertise.join(", ") || "Your topics will show here"}</p>
        <p className="my-profile-preview-bio">{form.bio || "And what you write about yourself."}</p>
        <p>
          {form.price ? `₹${form.price} an hour` : "Your price"},{" "}
          {form.available ? "taking bookings" : "booked up"}
        </p>
      </aside>
    </div>
  );
}

export default function MyProfilePage({ user, setPage, setSelectedMentor }) {
  const [saved, setSaved] = useState(null);
  const [state, setState] = useState("loading");

  useEffect(() => {
    fetchMyProfile()
      .then((profile) => {
        setSaved(profile);
        setState("ready");
      })
      .catch((err) => {
        console.error(err);
        setState("error");
      });
  }, []);

  const openPage = (profile) => {
    setSelectedMentor(profile);
    setPage("profile");
  };

  return (
    <main className="my-profile">
      <header>
        <h1>{saved ? "Your profile" : "Set up your profile"}</h1>
        {saved ? (
          <button onClick={() => openPage(saved)}>See it as a junior would</button>
        ) : (
          <p>Juniors use this to decide whether to book you. You can change it any time.</p>
        )}
      </header>

      {state === "loading" && <p>Loading your profile…</p>}
      {state === "error" && <p>We can’t load your profile right now. Please try again in a minute.</p>}
      {state === "ready" && <ProfileForm user={user} saved={saved} onSaved={openPage} />}
    </main>
  );
}
