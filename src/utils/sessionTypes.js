// The three kinds of session every senior offers, priced from their hourly rate.
// These prices are only for showing on screen. The backend works out the real one.
// Keep in step with SESSION_TYPES in backend/src/controllers/bookingController.js
export const getSessionTypes = (mentor) => [
  {
    id: 0,
    name: "Quick chat",
    duration: "30 minutes",
    minutes: 30,
    times: 1,
    text: "One question, answered properly",
    price: Math.round(mentor.price * 0.5),
  },
  {
    id: 1,
    name: "Deep dive",
    duration: "60 minutes",
    minutes: 60,
    times: 1,
    text: "Two or three topics, or a mock interview",
    price: mentor.price,
  },
  {
    id: 2,
    name: "Bootcamp",
    duration: "3 sessions of 60 minutes",
    minutes: 60,
    times: 3,
    text: "Plan, mock interviews, portfolio review",
    price: Math.round(mentor.price * 2.5),
  },
];

export const ONE_HOUR = 1;
