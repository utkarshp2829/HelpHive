// On your computer the backend runs on its own port. On the live site it's at the
// same address as the website, so there's nothing to add.
export const API_URL = import.meta.env.DEV ? "http://localhost:5001" : "";
