import { useState } from "react";
import { useMentors } from "../../hooks/useMentors";
import { filterMentors } from "../../utils/filterMentors";
import { ROADS } from "../landing/content";
import MentorPanel from "./MentorPanel";
import MentorRow from "./MentorRow";
import "./DiscoveryPage.css";

const LINES = [{ id: "all", title: "All lines" }, ...ROADS];

const NO_FILTERS = { skill: "", price: "", rating: "", availability: "" };

// These words must match the ones in utils/filterMentors.js
const SELECTS = [
  {
    key: "skill",
    any: "Any topic",
    options: ["DSA & CP", "Web Dev", "ML", "Research", "Hackathons", "CIA & ESE Prep", "Sports"],
  },
  { key: "price", any: "Any price", options: ["Under ₹200", "₹200–₹299", "₹300+"] },
  { key: "rating", any: "Any rating", options: ["4.8+", "4.5+", "4.0+"] },
];

const isOnRoad = (mentor, road) =>
  mentor.expertise.some((skill) => road.topics.includes(skill));

export default function DiscoveryPage({ line, setLine, setPage, setSelectedMentor }) {
  const { mentors, loading, error } = useMentors();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState("rating");
  const [pickedId, setPickedId] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  const road = ROADS.find((item) => item.id === line);
  const onThisLine = road ? mentors.filter((mentor) => isOnRoad(mentor, road)) : mentors;
  const results = filterMentors(onThisLine, { search, filters, sort });

  // The side panel always has someone in it: the person you picked, or the first result
  const shown = results.find((mentor) => mentor.id === pickedId) || results[0];

  const changeFilter = (key, value) => setFilters({ ...filters, [key]: value });

  const clearAll = () => {
    setLine("all");
    setSearch("");
    setFilters(NO_FILTERS);
  };

  const pick = (mentor) => {
    setIsOpen(mentor.id !== pickedId || !isOpen);
    setPickedId(mentor.id);
  };

  const goTo = (page, mentor) => {
    setSelectedMentor(mentor);
    setPage(page);
  };

  return (
    <main className="discovery">
      <header className="discovery-top">
        <h1>Who’s been where you’re going?</h1>
        <label className="discovery-search">
          Search by topic or name
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="React, GATE, Sneha"
          />
        </label>
      </header>

      <div className="discovery-lines" role="group" aria-label="Lines">
        {LINES.map((item) => (
          <button
            key={item.id}
            aria-pressed={line === item.id}
            style={{ "--line": item.id === "all" ? "var(--button)" : `var(--${item.id})` }}
            onClick={() => setLine(item.id)}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div className="discovery-filters">
        <p aria-live="polite">
          {!loading && !error && `${results.length} ${results.length === 1 ? "senior" : "seniors"}`}
        </p>
        {SELECTS.map((select) => (
          <select
            key={select.key}
            aria-label={select.any}
            value={filters[select.key]}
            onChange={(event) => changeFilter(select.key, event.target.value)}
          >
            <option value="">{select.any}</option>
            {select.options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        ))}
        <select aria-label="Sort by" value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="rating">Top rated first</option>
          <option value="sessions">Most sessions first</option>
          <option value="price_low">Lowest price first</option>
        </select>
        <label>
          <input
            type="checkbox"
            checked={filters.availability !== ""}
            onChange={(event) => changeFilter("availability", event.target.checked ? "available" : "")}
          />
          Taking bookings
        </label>
      </div>

      {loading && <p className="discovery-message">Checking who’s in…</p>}
      {error && (
        <p className="discovery-message">
          We can’t see who’s in right now. Please try again in a minute.
        </p>
      )}
      {!loading && !error && !shown && (
        <p className="discovery-message">
          Nobody matches that yet. Try a broader topic, or{" "}
          <button onClick={clearAll}>show everyone</button>.
        </p>
      )}

      {shown && (
        <div className="discovery-results">
          <ul>
            {results.map((mentor) => (
              <MentorRow
                key={mentor.id}
                mentor={mentor}
                road={ROADS.find((item) => isOnRoad(mentor, item))}
                isShown={mentor === shown}
                isOpen={isOpen && mentor.id === pickedId}
                onPick={() => pick(mentor)}
                onBook={() => goTo("booking", mentor)}
                onOpenProfile={() => goTo("profile", mentor)}
              />
            ))}
          </ul>
          <MentorPanel
            mentor={shown}
            onBook={() => goTo("booking", shown)}
            onOpenProfile={() => goTo("profile", shown)}
          />
        </div>
      )}
    </main>
  );
}
