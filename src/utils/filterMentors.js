// Labels in the UI that differ from the words mentors use in their expertise
const ALIASES = {
  "dsa & cp": ["dsa", "competitive programming"],
  "cia & ese prep": ["academics"],
  "ml": ["machine learning"],
};

const getTerms = (text) => {
  const term = text.trim().toLowerCase();
  return ALIASES[term] || [term];
};

const matchesPrice = (price, range) => {
  if (range === "Under ₹200") return price < 200;
  if (range === "₹200–₹299") return price >= 200 && price < 300;
  if (range === "₹300+") return price >= 300;
  return true;
};

const sorters = {
  rating: (a, b) => b.rating - a.rating,
  sessions: (a, b) => b.sessions - a.sessions,
  price_low: (a, b) => a.price - b.price,
};

export function filterMentors(mentors, { search, filters, sort }) {
  return mentors
    .filter((mentor) => {
      const expertise = mentor.expertise.join(" ").toLowerCase();
      const allText = `${mentor.name} ${mentor.university} ${expertise}`.toLowerCase();

      if (search && !getTerms(search).some((term) => allText.includes(term))) return false;
      if (filters.skill && !getTerms(filters.skill).some((term) => expertise.includes(term))) return false;
      if (filters.rating && mentor.rating < parseFloat(filters.rating)) return false;
      if (filters.availability && !mentor.available) return false;
      return matchesPrice(mentor.price, filters.price);
    })
    .sort(sorters[sort]);
}
