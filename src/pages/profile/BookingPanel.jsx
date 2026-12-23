import { useState } from "react";
import { getSessionTypes, ONE_HOUR } from "../../utils/sessionTypes";

export default function BookingPanel({ mentor, onBook, onSeeOthers }) {
  const [picked, setPicked] = useState(ONE_HOUR);
  const firstName = mentor.name.split(" ")[0];

  if (!mentor.available) {
    return (
      <aside className="profile-booking">
        <h2>{firstName} is booked up</h2>
        <p>An hour costs ₹{mentor.price} when bookings open again.</p>
        <button className="profile-book" onClick={onSeeOthers}>
          See who else can help
        </button>
      </aside>
    );
  }

  const sessionTypes = getSessionTypes(mentor);

  return (
    <aside className="profile-booking">
      <h2>Book a session</h2>
      <fieldset>
        <legend>How long do you need?</legend>
        {sessionTypes.map((type) => (
          <label key={type.id}>
            <input
              type="radio"
              name="session-type"
              checked={picked === type.id}
              onChange={() => setPicked(type.id)}
            />
            <span>
              {type.name}
              <span className="profile-muted">{type.duration}</span>
              <span className="profile-muted">{type.text}</span>
            </span>
            <span>₹{type.price}</span>
          </label>
        ))}
      </fieldset>
      <button className="profile-book" onClick={() => onBook(mentor, picked)}>
        Book for ₹{sessionTypes[picked].price}
      </button>
    </aside>
  );
}
