export default function MentorActions({ mentor, onBook, onOpenProfile }) {
  const firstName = mentor.name.split(" ")[0];

  return (
    <div className="mentor-actions">
      {mentor.available ? (
        <button className="mentor-book" onClick={onBook}>
          <span>Book an hour</span>
          <span>₹{mentor.price}</span>
        </button>
      ) : (
        <p>{firstName} is booked up right now.</p>
      )}
      <button className="mentor-profile-link" onClick={onOpenProfile}>
        Read {firstName}’s full profile
      </button>
    </div>
  );
}
