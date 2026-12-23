export default function MentorActions({ mentor, onBook, onOpenProfile }) {
  const firstName = mentor.name.split(" ")[0];

  return (
    <div className="mentor-actions">
      {mentor.available ? (
        <button className="mentor-book" onClick={onBook}>
          Book an hour for ₹{mentor.price}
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
