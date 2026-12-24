import { useEffect, useRef, useState } from "react";
import { changeRoom, fetchMyBookings, fetchRoom } from "../../api/bookings";
import { describeTime, formatDate, formatTime } from "../../utils/hours";
import NightWall from "../profile/NightWall";
import "./SessionPage.css";

const CHECK_EVERY = 10 * 1000;
const firstName = (name) => name.split(" ")[0];
const endOf = (booking, start) => new Date(start).getTime() + booking.minutes * 60000;

// Turns web addresses inside a note into links
const withLinks = (text) =>
  text.split(/(https?:\/\/\S+)/).map((part, index) =>
    index % 2 === 1 ? (
      <a key={index} href={part} target="_blank" rel="noopener noreferrer">
        {part}
      </a>
    ) : (
      part
    )
  );

function Goal({ room, onChange }) {
  const [text, setText] = useState(room.goal);
  const isSaved = text.trim() === room.goal;

  if (room.youAre === "senior") {
    return (
      <section>
        <h2>What {firstName(room.otherName)} wants help with</h2>
        <p className={room.goal ? "session-text" : "session-muted"}>
          {room.goal || `${firstName(room.otherName)} hasn’t written this yet.`}
        </p>
      </section>
    );
  }

  return (
    <section>
      <h2>What do you want help with?</h2>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onChange({ action: "goal", text });
        }}
      >
        <textarea
          aria-label="What do you want help with?"
          rows="4"
          maxLength="1000"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="My knapsack code works for small inputs but gives wrong answers for big ones."
        />
        <div className="session-row">
          <button className="session-main" disabled={isSaved}>
            Save
          </button>
          <p className="session-muted">
            {isSaved && room.goal
              ? `Saved. ${firstName(room.otherName)} can see it.`
              : `This helps ${firstName(room.otherName)} prepare.`}
          </p>
        </div>
      </form>
    </section>
  );
}

function Steps({ room, onChange }) {
  const [text, setText] = useState("");
  const isSenior = room.youAre === "senior";
  const other = firstName(room.otherName);

  const add = async (event) => {
    event.preventDefault();
    if (await onChange({ action: "addStep", text })) setText("");
  };

  return (
    <section>
      <h2>{isSenior ? `Things for ${other} to do` : "Things to do"}</h2>
      {room.steps.length === 0 && (
        <p className="session-muted">
          {isSenior
            ? "Add what to prepare before the session, or what to work on after it."
            : `${other} can add things for you to do, before or after the session.`}
        </p>
      )}
      <ul className="session-steps">
        {room.steps.map((step) => (
          <li key={step.id}>
            <label>
              <input
                type="checkbox"
                checked={step.done}
                disabled={isSenior}
                onChange={() => onChange({ action: "tickStep", stepId: step.id, done: !step.done })}
              />
              <span className={step.done ? "session-done" : undefined}>{step.text}</span>
            </label>
            {isSenior && (
              <button
                className="session-link"
                aria-label={`Remove: ${step.text}`}
                onClick={() => onChange({ action: "removeStep", stepId: step.id })}
              >
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
      {isSenior && room.steps.length < 10 && (
        <form className="session-row" onSubmit={add}>
          <input
            aria-label={`Something for ${other} to do`}
            maxLength="200"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Solve three knapsack problems"
          />
          <button className="session-main" disabled={!text.trim()}>
            Add
          </button>
        </form>
      )}
    </section>
  );
}

function Notes({ room, onChange }) {
  const [text, setText] = useState("");

  const send = async (event) => {
    event.preventDefault();
    if (await onChange({ action: "note", text })) setText("");
  };

  return (
    <section>
      <h2>Notes</h2>
      <p className="session-muted">
        Only you and {firstName(room.otherName)} can see these. New ones show up by themselves.
      </p>
      <ol className="session-notes" aria-live="polite">
        {room.notes.map((note) => (
          <li key={note.id} className={note.byYou ? "session-mine" : undefined}>
            <p className="session-muted">
              {note.byYou ? "You" : firstName(note.name || room.otherName)}, {formatDate(note.at)},{" "}
              {formatTime(note.at)}
            </p>
            <p className="session-text">{withLinks(note.text)}</p>
          </li>
        ))}
      </ol>
      <form onSubmit={send}>
        <textarea
          aria-label="Write a note"
          rows="2"
          maxLength="1000"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Write a note, or paste a link to your code"
        />
        <button className="session-main" disabled={!text.trim()}>
          Add note
        </button>
      </form>
    </section>
  );
}

function Room({ booking, now, picker }) {
  const [room, setRoom] = useState(null);
  const [error, setError] = useState("");
  const changes = useRef(0); // goes up with every change you make

  // Load the room, then look for anything new every 10 seconds
  useEffect(() => {
    let isOpen = true;
    const load = () => {
      if (document.hidden) return;
      const changesBefore = changes.current;
      fetchRoom(booking.id)
        .then((latest) => {
          // If you changed something meanwhile, this answer is already old
          if (!isOpen || changes.current !== changesBefore) return;
          setRoom(latest);
          setError("");
        })
        .catch((err) => {
          console.error(err);
          if (isOpen) setError(err.status ? err.message : "We can’t reach the server. Trying again…");
        });
    };
    load();
    const timer = setInterval(load, CHECK_EVERY);
    return () => {
      isOpen = false;
      clearInterval(timer);
    };
  }, [booking.id]);

  // Returns true if it worked, so a form knows it can empty itself
  const change = async (details) => {
    changes.current += 1;
    if (details.action === "tickStep") {
      // Show the tick straight away. If saving fails, it goes back.
      const steps = room.steps.map((step) =>
        step.id === details.stepId ? { ...step, done: details.done } : step
      );
      setRoom({ ...room, steps });
    }
    try {
      setRoom(await changeRoom(booking.id, details));
      setError("");
      return true;
    } catch (err) {
      setRoom(room);
      setError(err.status ? err.message : "We can’t reach the server. Please try again in a minute.");
      return false;
    } finally {
      changes.current += 1;
    }
  };

  const other = firstName(booking.otherName);
  const next = booking.starts.find((start) => endOf(booking, start) > now);

  return (
    <>
      <header>
        <div>
          {picker}
          <h1>
            {next ? "Your session with" : "You met"} {other}
          </h1>
          {booking.starts.map((start) => (
            <p key={start} className={endOf(booking, start) > now ? undefined : "session-over"}>
              {describeTime(start, booking.minutes)}
            </p>
          ))}
          <p className="session-muted">{booking.sessionName}, India time</p>
          {next && booking.meetLink && (
            <a className="session-main" href={booking.meetLink} target="_blank" rel="noopener noreferrer">
              Join on Google Meet
            </a>
          )}
          {next && !booking.meetLink && (
            <p>
              {booking.youAre === "senior"
                ? "Add the Meet link on My line."
                : `${other} hasn’t added the Meet link yet.`}
            </p>
          )}
        </div>
        {room && <NightWall mentor={{ available: Boolean(next), expertise: room.expertise }} />}
      </header>

      {error && (
        <p className="session-error" role="alert">
          {error}
        </p>
      )}

      {!room && !error && <p className="session-loading">Opening the room…</p>}

      {room && (
        <div className="session-columns">
          <div>
            <Goal room={room} onChange={change} />
            <Steps room={room} onChange={change} />
          </div>
          <Notes room={room} onChange={change} />
        </div>
      )}
    </>
  );
}

export default function SessionPage({ user, roomId, setRoomId, setPage }) {
  const [bookings, setBookings] = useState(null); // null means still loading
  const [error, setError] = useState("");
  const [now] = useState(() => Date.now()); // when the page was opened

  useEffect(() => {
    fetchMyBookings()
      .then((all) => setBookings(all.filter((item) => item.status === "accepted")))
      .catch((err) => {
        console.error(err);
        setError("We couldn’t load your sessions. Please refresh and try again.");
      });
  }, []);

  if (!bookings) {
    return (
      <main className="session">
        <p className="session-loading" role={error ? "alert" : undefined}>
          {error || "Loading your sessions…"}
        </p>
      </main>
    );
  }

  if (bookings.length === 0) {
    const isSenior = user.role === "mentor";
    return (
      <main className="session">
        <div className="session-empty">
          <h1>No sessions yet</h1>
          <p>
            Every confirmed session gets its own room, with a place for your questions, notes and things to
            do.
          </p>
          <button
            className="session-main"
            onClick={() => setPage(isSenior ? "dashboard" : "discovery")}
          >
            {isSenior ? "See your requests" : "Find a senior"}
          </button>
        </div>
      </main>
    );
  }

  // The room someone opened, or their next session, or their latest one
  const booking =
    bookings.find((item) => item.id === roomId) ||
    bookings.find((item) => endOf(item, item.starts.at(-1)) > now) ||
    bookings.at(-1);

  const picker = bookings.length > 1 && (
    <label className="session-picker">
      <span className="session-muted">Session</span>
      <select value={booking.id} onChange={(event) => setRoomId(event.target.value)}>
        {bookings.map((item) => (
          <option key={item.id} value={item.id}>
            {formatDate(item.starts[0])}, {item.sessionName} with {firstName(item.otherName)}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <main className="session">
      <Room key={booking.id} booking={booking} now={now} picker={picker} />
    </main>
  );
}
