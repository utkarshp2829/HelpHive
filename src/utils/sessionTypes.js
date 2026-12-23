// The three kinds of session every senior offers, priced from their hourly rate.
// These prices are only for showing on screen. When payments are real, the
// backend must work out the amount itself and never trust one sent from here.
export const getSessionTypes = (mentor) => [
  {
    id: 0,
    name: "Quick chat",
    duration: "30 minutes",
    text: "One question, answered properly",
    price: Math.round(mentor.price * 0.5),
  },
  {
    id: 1,
    name: "Deep dive",
    duration: "60 minutes",
    text: "Two or three topics, or a mock interview",
    price: mentor.price,
  },
  {
    id: 2,
    name: "Bootcamp",
    duration: "3 sessions of 60 minutes",
    text: "Plan, mock interviews, portfolio review",
    price: Math.round(mentor.price * 2.5),
  },
];

export const ONE_HOUR = 1;
