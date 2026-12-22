import { useState, useEffect } from "react";
import { fetchMentors } from "../api/mentors";

export function useMentors() {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMentors()
      .then(setMentors)
      .catch((err) => {
        console.error(err);
        setError("Could not load mentors. Please try again.");
      })
      .finally(() => setLoading(false));
  }, []);

  return { mentors, loading, error };
}
