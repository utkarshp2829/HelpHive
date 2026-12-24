import { useCallback, useEffect, useState } from "react";
import { changeBooking, fetchMyBookings, joinSession } from "../../api/bookings";
import { describeTime, formatDate, formatTime } from "../../utils/hours";
import { turnUpText } from "../../utils/ratingText";
import "./MyLinePage.css";

const DAY = 24 * 60 * 60 * 1000;
const firstName = (booking) => booking.otherName.split(" ")[0];

const Lamp = () => (
  <svg viewBox="0 0 24 60" aria-hidden="true">
    <path d="M12 20v40" stroke="currentColor" strokeWidth="2" />
    <path className="lamp-glass" d="M7 8h10l-2 12H9z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5 8l4-5h6l4 5z" fill="currentColor" />
  </svg>
);

// The next 14 days, with a lit lamp on each day that has a confirmed session
function TwoWeeks({ sessions, now }) {
  const days = Array.from({ length: 14 }, (_, i) => formatDate(now + i * DAY));

  return (
    <ol className="two-weeks">
      {days.map((date) => {
        const today = sessions.filter((session) => formatDate(session.start) === date);
        return (
          <li key={date} className={today.length > 0 ? "lit" : undefined}>
            <Lamp />
            <span className="two-weeks-day">{date.replace(",", "").slice(0, -4)}</span>
            <span className="two-weeks-who">
              {today.length === 1 && `${firstName(today[0].booking)}, ${formatTime(today[0].start)}`}
              {today.length > 1 && `${today.length} sessions`}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// The senior gives us the link here, and we show it to the student
function MeetLinkForm({ booking, saving, onSend, onClose }) {
  const [link, setLink] = useState(booking.meetLink || "");
  const [problem, setProblem] = useState("");
  const inputId = `meet-link-${booking.id}`;

  const submit = async (event) => {
    event.preventDefault();
    setProblem(await onSend(link));
  };

  return (
    <form className="my-line-form" onSubmit={submit}>
      <label htmlFor={inputId}>Google Meet link for {firstName(booking)}</label>
      <input
        id={inputId}
        value={link}
        onChange={(event) => setLink(event.target.value)}
        placeholder="meet.google.com/abc-defg-hij"
        autoComplete="off"
        autoFocus
      />
      {problem && (
        <p className="my-line-problem" role="alert">
          {problem}
        </p>
      )}
      <p className="my-line-muted">
        Open{" "}
        <a href="https://meet.google.com" target="_blank" rel="noopener noreferrer">
          Google Meet
        </a>
        , press New meeting, then “Create a meeting for later”, and copy the link. We’ll show it only to{" "}
        {firstName(booking)}.
      </p>
      <div className="my-line-actions">
        <button className="my-line-main" disabled={saving}>
          {booking.status === "waiting" ? "Accept and send link" : "Send link"}
        </button>
        <button className="my-line-link" type="button" onClick={onClose}>
          Back
        </button>
      </div>
    </form>
  );
}

function BookingList({ title, bookings, empty, form, children }) {
  return (
    <section>
      <h2>{title}</h2>
      {bookings.length === 0 && <p className="my-line-muted">{empty}</p>}
      <ul>
        {bookings.map((booking) => (
          <li className="my-line-booking" key={booking.id}>
            <div>
              {booking.starts.map((start) => (
                <p key={start}>{describeTime(start, booking.minutes)}</p>
              ))}
            </div>
            <div>
              <h3>{booking.otherName}</h3>
              <p className="my-line-muted">
                {booking.sessionName}, ₹{booking.price}
              </p>
              {turnUpText(booking.turnUps) && (
                <p className="my-line-muted">{turnUpText(booking.turnUps)}</p>
              )}
            </div>
            {form?.(booking) || <div className="my-line-actions">{children(booking)}</div>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function describeEnding(booking) {
  if (booking.status === "accepted") {
    const met = booking.outcomes.filter((outcome) => outcome === "met").length;
    if (booking.outcomes.length > 1) return met > 0 ? `Met ${met} of ${booking.outcomes.length}` : "Finished";
    return (
      {
        met: "You met",
        bothMissed: "Neither of you came",
        unclear: "HelpHive will check",
        [`${booking.youAre}Missed`]: "You didn’t come",
      }[booking.outcomes[0]] || (booking.outcomes[0] ? `${firstName(booking)} didn’t come` : "Finished")
    );
  }
  if (booking.status === "declined") {
    return booking.youAre === "senior" ? "You declined" : `${firstName(booking)} declined`;
  }
  if (booking.status === "expired") return "No answer in time";
  return booking.youCancelled ? "You cancelled" : `${firstName(booking)} cancelled`;
}

export default function MyLinePage({ user, setPage, onOpenRoom }) {
  const [bookings, setBookings] = useState(null); // null means still loading
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [linkFor, setLinkFor] = useState(null); // id of the booking whose link is being typed
  const [now] = useState(() => Date.now()); // when the page was opened
  const isSenior = user.role === "mentor";

  const load = useCallback(
    () =>
      fetchMyBookings()
        .then(setBookings)
        .catch((err) => {
          console.error(err);
          setError("We couldn’t load your sessions. Please refresh and try again.");
        }),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  // Returns a message if the link needs fixing, so the form can show it
  const change = async (booking, status, meetLink) => {
    const which = booking.starts.length === 1 ? "this session" : "all 3 sessions";
    const question = {
      declined: `Decline ${firstName(booking)}’s request? The time opens up for other students.`,
      cancelled: `Cancel ${which} with ${firstName(booking)}? You can’t undo this.`,
    }[status];
    if (question && !window.confirm(question)) return "";

    setSaving(true);
    setError("");
    try {
      await changeBooking(booking.id, { status, meetLink });
    } catch (err) {
      if (err.status === 400) {
        setSaving(false);
        return err.message;
      }
      setError(err.status ? err.message : "We can’t reach the server. Please try again in a minute.");
    }
    await load();
    setLinkFor(null);
    setSaving(false);
    return "";
  };

  if (!bookings) {
    return (
      <main className="my-line">
        <p className="my-line-loading" role={error ? "alert" : undefined}>
          {error || "Loading your sessions…"}
        </p>
      </main>
    );
  }

  const endOf = (start, minutes) => new Date(start).getTime() + minutes * 60000;
  const isOver = (booking) => endOf(booking.starts.at(-1), booking.minutes) <= now;

  const comingUp = bookings.filter((item) => item.status === "accepted" && !isOver(item));
  const toAnswer = bookings.filter((item) => item.status === "waiting" && item.youAre === "senior");
  const asked = bookings.filter((item) => item.status === "waiting" && item.youAre === "student");
  const earlier = bookings
    .filter((item) => !comingUp.includes(item) && item.status !== "waiting")
    .reverse();

  // A Bootcamp counts as three sessions here
  const sessions = comingUp
    .flatMap((booking) => booking.starts.map((start) => ({ booking, start })))
    .filter(({ booking, start }) => endOf(start, booking.minutes) > now)
    .sort((a, b) => a.start.localeCompare(b.start));
  const next = sessions[0];

  const linkForm = (booking) =>
    linkFor === booking.id && (
      <MeetLinkForm
        booking={booking}
        saving={saving}
        onSend={(link) => change(booking, "accepted", link)}
        onClose={() => setLinkFor(null)}
      />
    );

  const roomButton = (booking) => (
    <button className="my-line-link" onClick={() => onOpenRoom(booking.id)}>
      Open room
    </button>
  );

  const linkButton = (booking) =>
    booking.youAre === "senior" ? (
      <button className="my-line-link" onClick={() => setLinkFor(booking.id)}>
        {booking.meetLink ? "Change link" : "Add Meet link"}
      </button>
    ) : (
      !booking.meetLink && <p className="my-line-muted">Meet link not added yet</p>
    );

  const cancelButton = (booking) =>
    new Date(booking.starts[0]) > now && (
      <button className="my-line-link" disabled={saving} onClick={() => change(booking, "cancelled")}>
        Cancel
      </button>
    );

  return (
    <main className="my-line">
      <header>
        <div>
          {next ? (
            <>
              <h1>Your next session is with {firstName(next.booking)}</h1>
              <p>{describeTime(next.start, next.booking.minutes)}</p>
              <p className="my-line-muted">{next.booking.sessionName}, India time</p>
              {next.booking.meetLink ? (
                <>
                  <a
                    className="my-line-main"
                    href={next.booking.meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => joinSession(next.booking.id).catch(console.error)}
                  >
                    Join on Google Meet
                  </a>
                  <p className="my-line-muted">
                    {next.booking.youAre === "senior"
                      ? `Join a few minutes early, so you can let ${firstName(next.booking)} in.`
                      : `Join at the start time, and ${firstName(next.booking)} will let you in.`}
                  </p>
                </>
              ) : (
                <p>
                  {next.booking.youAre === "senior"
                    ? `Add a Meet link below, so ${firstName(next.booking)} can join.`
                    : `${firstName(next.booking)} hasn’t added the Meet link yet.`}
                </p>
              )}
            </>
          ) : (
            <>
              <h1>No sessions coming up</h1>
              {toAnswer.length > 0 ? (
                <p>Accept a request below to fill your first day.</p>
              ) : (
                <>
                  <p>
                    {isSenior
                      ? "Students can ask for the free hours on your profile."
                      : "Pick a senior and ask for a time that suits you."}
                  </p>
                  <button
                    className="my-line-main"
                    onClick={() => setPage(isSenior ? "my-profile" : "discovery")}
                  >
                    {isSenior ? "Change your free hours" : "Find a senior"}
                  </button>
                </>
              )}
            </>
          )}
        </div>
        <TwoWeeks sessions={sessions} now={now} />
      </header>

      {error && (
        <p className="my-line-error" role="alert">
          {error}
        </p>
      )}

      <div className="my-line-lists">
        {isSenior && (
          <BookingList
            title="Waiting for your answer"
            bookings={toAnswer}
            form={linkForm}
            empty="No new requests. They’ll show up here."
          >
            {(booking) => (
              <>
                <button
                  className="my-line-main"
                  disabled={saving}
                  onClick={() => setLinkFor(booking.id)}
                >
                  Accept
                </button>
                <button
                  className="my-line-link"
                  disabled={saving}
                  onClick={() => change(booking, "declined")}
                >
                  Decline
                </button>
              </>
            )}
          </BookingList>
        )}

        <BookingList
          title="Coming up"
          bookings={comingUp}
          form={linkForm}
          empty={isSenior ? "Requests you accept show up here." : "Sessions show up here once a senior says yes."}
        >
          {(booking) => (
            <>
              {roomButton(booking)}
              {linkButton(booking)}
              {cancelButton(booking)}
            </>
          )}
        </BookingList>

        {(!isSenior || asked.length > 0) && (
          <BookingList
            title="Requests you sent"
            bookings={asked}
            empty="Nothing is waiting for an answer."
          >
            {cancelButton}
          </BookingList>
        )}

        {earlier.length > 0 && (
          <BookingList title="Earlier" bookings={earlier}>
            {(booking) => (
              <>
                {booking.needsAnswer ? (
                  <button className="my-line-main" onClick={() => onOpenRoom(booking.id)}>
                    Did you meet?
                  </button>
                ) : (
                  <p className="my-line-muted">{describeEnding(booking)}</p>
                )}
                {booking.status === "accepted" && !booking.needsAnswer && roomButton(booking)}
              </>
            )}
          </BookingList>
        )}
      </div>
    </main>
  );
}
