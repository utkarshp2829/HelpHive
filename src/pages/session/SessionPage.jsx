import { useEffect, useRef, useState } from "react";
import {
  answerMeeting,
  changeRoom,
  fetchMyBookings,
  fetchRoom,
  joinSession,
  saveReview,
} from "../../api/bookings";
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

// What a settled session says, for the person reading it
function describeOutcome(outcome, youAre, other) {
  if (outcome === "met") return "Settled: you met.";
  if (outcome === "bothMissed") return "Settled: neither of you came.";
  if (outcome === "unclear") return "We couldn’t tell whether you met, so HelpHive will check.";
  return outcome === `${youAre}Missed` ? "Settled: you didn’t come." : `Settled: ${other} didn’t come.`;
}

// Shown once a session has started. A Bootcamp asks about each of its sessions.
function Meetings({ room, onAnswer }) {
  const other = firstName(room.otherName);
  const meetings = room.meetings
    .map((meeting, index) => ({ ...meeting, index }))
    .filter((meeting) => meeting.canAnswer || meeting.outcome);
  if (meetings.length === 0) return null;

  const answers = [
    ["met", "Yes, we met"],
    ["theyMissed", `${other} didn’t come`],
    ["iMissed", "I couldn’t make it"],
  ];

  return (
    <section>
      <h2>Did you meet {other}?</h2>
      {meetings.map((meeting) => (
        <div className="session-meeting" key={meeting.start}>
          {room.meetings.length > 1 && <h3>{describeTime(meeting.start, room.minutes)}</h3>}
          {meeting.canAnswer && (
            <div className="session-choices" role="group" aria-label={`Did you meet ${other}?`}>
              {answers.map(([answer, label]) => (
                <button
                  key={answer}
                  aria-pressed={meeting.youSaid === answer}
                  onClick={() => onAnswer(meeting.index, answer)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <p className="session-muted">
            {meeting.outcome && describeOutcome(meeting.outcome, room.youAre, other)}
            {meeting.canAnswer && !meeting.youSaid && `We ask ${other} too. Please answer within 2 days.`}
            {meeting.canAnswer &&
              meeting.youSaid &&
              `Thanks. If ${other} doesn’t answer within 2 days, we’ll usually go by what you said.`}
          </p>
        </div>
      ))}
    </section>
  );
}

function Review({ room, onSave }) {
  const saved = room.yourReview;
  const [rating, setRating] = useState(saved.rating);
  const [text, setText] = useState(saved.text);
  const other = firstName(room.otherName);
  const isPublic = room.meetings.some((meeting) => meeting.outcome === "met");
  const isSaved = Boolean(saved.rating) && rating === saved.rating && text.trim() === saved.text;

  return (
    <section>
      <h2>How was your time with {other}?</h2>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave(rating, text);
        }}
      >
        <div className="session-choices" role="group" aria-label="Rating from 1 to 5">
          {[1, 2, 3, 4, 5].map((number) => (
            <button
              key={number}
              type="button"
              aria-label={`${number} out of 5`}
              aria-pressed={rating === number}
              onClick={() => setRating(number)}
            >
              {number}
            </button>
          ))}
          <span className="session-muted">5 is the best</span>
        </div>
        <textarea
          aria-label="Your review"
          rows="3"
          maxLength="500"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={`What did ${other} help you with?`}
        />
        <div className="session-row">
          <button className="session-main" disabled={!rating || isSaved}>
            Save review
          </button>
          <p className="session-muted">
            {!isSaved && `It shows without your name, but ${other} may guess it’s you.`}
            {isSaved && isPublic && `Saved. It’s on ${other}’s profile, without your name.`}
            {isSaved &&
              !isPublic &&
              `Saved. It goes on ${other}’s profile once ${other} also says you met, or after 2 days.`}
          </p>
        </div>
      </form>
    </section>
  );
}

function Goal({ room, isOver, onChange }) {
  const [text, setText] = useState(room.goal);
  const isSaved = text.trim() === room.goal;

  // After the session there's nothing left to prepare, so just show what was asked
  if (isOver) {
    if (!room.goal) return null;
    return (
      <section>
        <h2>{room.youAre === "senior" ? `What ${firstName(room.otherName)} wanted` : "What you wanted"} help with</h2>
        <p className="session-text">{room.goal}</p>
      </section>
    );
  }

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

  // Saves something and shows the room as it is afterwards.
  // Returns true if it worked, so a form knows it can empty itself.
  const save = async (send) => {
    changes.current += 1;
    try {
      setRoom(await send());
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

  const change = (details) => {
    if (details.action === "tickStep") {
      // Show the tick straight away. If saving fails, it goes back.
      const steps = room.steps.map((step) =>
        step.id === details.stepId ? { ...step, done: details.done } : step
      );
      setRoom({ ...room, steps });
    }
    return save(() => changeRoom(booking.id, details));
  };

  const other = firstName(booking.otherName);
  const next = booking.starts.find((start) => endOf(booking, start) > now);

  return (
    <>
      <header>
        <div>
          {picker}
          <h1>
            {next ? "Your session" : "Your last session"} with {other}
          </h1>
          {booking.starts.map((start) => (
            <p key={start} className={endOf(booking, start) > now ? undefined : "session-over"}>
              {describeTime(start, booking.minutes)}
            </p>
          ))}
          <p className="session-muted">{booking.sessionName}, India time</p>
          {next && booking.meetLink && (
            <>
              <a
                className="session-main"
                href={booking.meetLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => joinSession(booking.id).catch(console.error)}
              >
                Join on Google Meet
              </a>
              <p className="session-muted">
                We note when each of you presses Join. If {other} hasn’t come after 15 minutes, tell us here.
              </p>
            </>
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
            <Meetings
              room={{ ...room, minutes: booking.minutes }}
              onAnswer={(index, answer) => save(() => answerMeeting(booking.id, index, answer))}
            />
            {room.canReview && (
              <Review
                room={room}
                onSave={(rating, text) => save(() => saveReview(booking.id, rating, text))}
              />
            )}
            <Goal room={room} isOver={!next} onChange={change} />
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
