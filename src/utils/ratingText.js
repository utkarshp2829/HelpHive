// A new senior has no sessions yet, so "0 from 0 sessions" would look like a bad rating
export const ratingText = (mentor) => {
  const sessions = `${mentor.sessions} ${mentor.sessions === 1 ? "session" : "sessions"}`;
  if (mentor.sessions === 0) return "New on HelpHive";
  return mentor.rating > 0 ? `${mentor.rating} from ${sessions}` : `${sessions}, no ratings yet`;
};

// "Turned up to 9 of 10 sessions", or nothing for someone with no sessions yet
export const turnUpText = (turnUps) =>
  turnUps?.total > 0
    ? `Turned up to ${turnUps.came} of ${turnUps.total} ${turnUps.total === 1 ? "session" : "sessions"}`
    : "";
