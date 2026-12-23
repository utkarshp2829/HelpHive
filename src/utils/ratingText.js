// A new senior has no sessions yet, so "0 from 0 sessions" would look like a bad rating
export const ratingText = (mentor) =>
  mentor.sessions > 0 ? `${mentor.rating} from ${mentor.sessions} sessions` : "New on HelpHive";
