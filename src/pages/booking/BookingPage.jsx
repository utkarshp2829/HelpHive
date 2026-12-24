import { useEffect, useState } from "react";
import { createBooking, fetchFreeTimes } from "../../api/bookings";
import { describeTime, formatDate, formatTime } from "../../utils/hours";
import { getSessionTypes } from "../../utils/sessionTypes";
import "./BookingPage.css";

// ["...", "..."] becomes [{ date: "Fri, 25 Dec", times: ["...", "..."] }]
function groupByDay(times) {
  const days = [];
  for (const time of times) {
    const date = formatDate(time);
    const last = days[days.length - 1];
    if (last && last.date === date) last.times.push(time);
    else days.push({ date, times: [time] });
  }
  return days;
}

export default function BookingPage({ mentor, sessionType, setPage }) {
  const [typeId, setTypeId] = useState(sessionType);
  const [times, setTimes] = useState(null); // null means still loading
  const [picked, setPicked] = useState([]);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [booking, setBooking] = useState(null);

  const firstName = mentor.name.split(" ")[0];
  const sessionTypes = getSessionTypes(mentor);
  const type = sessionTypes[typeId];

  useEffect(() => {
    fetchFreeTimes(mentor.id)
      .then(setTimes)
      .catch((err) => {
        console.error(err);
        setTimes([]);
        setError("We couldn’t load the free times. Please refresh and try again.");
      });
  }, [mentor.id]);

  const chooseType = (id) => {
    setTypeId(id);
    setPicked(picked.slice(-sessionTypes[id].times));
  };

  // Picking one time too many lets go of the one you picked first
  const toggleTime = (time) => {
    setError("");
    setPicked(
      picked.includes(time)
        ? picked.filter((item) => item !== time)
        : [...picked, time].slice(-type.times)
    );
  };

  const send = async () => {
    setSending(true);
    setError("");
    try {
      setBooking(await createBooking({ mentorId: mentor.id, sessionType: typeId, starts: picked }));
    } catch (err) {
      setError(err.status ? err.message : "We can’t reach the server. Please try again in a minute.");
      if (err.status === 409) {
        // Someone may have just taken it, so show what is free now
        const freeNow = await fetchFreeTimes(mentor.id).catch(() => times);
        setTimes(freeNow);
        setPicked(picked.filter((time) => freeNow.includes(time)));
      }
    } finally {
      setSending(false);
    }
  };

  if (booking) {
    return (
      <main className="booking">
        <div className="booking-done">
          <h1>Your request is with {firstName}</h1>
          <p>
            {firstName} needs to say yes before it’s confirmed. Nobody else can book{" "}
            {booking.starts.length === 1 ? "this time" : "these times"} while you wait.
          </p>
          <ul>
            {booking.starts.map((time) => (
              <li key={time}>{describeTime(time, booking.minutes)}</li>
            ))}
          </ul>
          <p className="booking-muted">
            {booking.sessionName}, ₹{booking.price}. You haven’t paid anything yet.
          </p>
          <button className="booking-send" onClick={() => setPage("discovery")}>
            Back to all seniors
          </button>
        </div>
      </main>
    );
  }

  const inOrder = [...picked].sort();
  const missing = type.times - picked.length;

  return (
    <main className="booking">
      <button className="booking-back" onClick={() => setPage("profile")}>
        Back to {firstName}’s profile
      </button>

      <div className="booking-layout">
        <section>
          <h1>Pick a time with {firstName}</h1>
          <p className="booking-muted">
            {type.times > 1 && `A ${type.name} is ${type.times} sessions, so pick ${type.times} times. `}
            All times are India time.
          </p>

          {times === null && <p className="booking-message">Loading free times…</p>}

          {times?.length === 0 && error && (
            <p className="booking-message booking-error" role="alert">
              {error}
            </p>
          )}

          {times?.length === 0 && !error && (
            <div className="booking-message">
              <p>{firstName} has no free times in the next two weeks.</p>
              <button className="booking-link" onClick={() => setPage("discovery")}>
                See other seniors
              </button>
            </div>
          )}

          <div className="booking-days">
            {groupByDay(times || []).map((day) => (
              <div className="booking-day" key={day.date}>
                <h2>{day.date}</h2>
                <div>
                  {day.times.map((time) => (
                    <button
                      key={time}
                      aria-label={describeTime(time, type.minutes)}
                      aria-pressed={picked.includes(time)}
                      onClick={() => toggleTime(time)}
                    >
                      {formatTime(time)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {times?.length !== 0 && (
          <aside>
            <fieldset>
              <legend>Session</legend>
              {sessionTypes.map((item) => (
                <label key={item.id}>
                  <input
                    type="radio"
                    name="session-type"
                    checked={typeId === item.id}
                    onChange={() => chooseType(item.id)}
                  />
                  <span>
                    {item.name}
                    <span className="booking-muted">{item.duration}</span>
                  </span>
                  <span>₹{item.price}</span>
                </label>
              ))}
            </fieldset>

            <div aria-live="polite">
              <h2>{type.times === 1 ? "Your time" : "Your times"}</h2>
              {inOrder.length > 0 && (
                <ul>
                  {inOrder.map((time) => (
                    <li key={time}>{describeTime(time, type.minutes)}</li>
                  ))}
                </ul>
              )}
              {missing > 0 && (
                <p className="booking-muted">
                  {picked.length === 0 ? "Nothing picked yet" : `Pick ${missing} more`}
                </p>
              )}
            </div>

            {error && (
              <p className="booking-error" role="alert">
                {error}
              </p>
            )}

            <button className="booking-send" disabled={missing > 0 || sending} onClick={send}>
              {sending ? "Sending…" : `Ask ${firstName} for ${type.times === 1 ? "this time" : "these times"}`}
            </button>
            <p className="booking-muted">You don’t pay now. {firstName} has to say yes first.</p>
          </aside>
        )}
      </div>
    </main>
  );
}
