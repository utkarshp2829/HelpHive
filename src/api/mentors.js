import { request } from "./request";

// MongoDB calls it _id, but our components use id
const withId = (mentor) => mentor && { ...mentor, id: mentor._id };

export const fetchMentors = async () => (await request("/mentors")).map(withId);

// The signed-in senior's own page, or null if they haven't made one yet
export const fetchMyProfile = async () => withId(await request("/mentors/me"));

export const saveMyProfile = async (details) =>
  withId(await request("/mentors/me", { method: "PUT", body: JSON.stringify(details) }));
