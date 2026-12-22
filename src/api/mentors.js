const API_URL = "http://localhost:5001";

export async function fetchMentors() {
  const response = await fetch(`${API_URL}/api/mentors`);

  if (!response.ok) {
    throw new Error(`Could not load mentors (HTTP ${response.status})`);
  }

  const result = await response.json();

  // MongoDB calls it _id, but our components use id
  return result.data.map((mentor) => ({ ...mentor, id: mentor._id }));
}