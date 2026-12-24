import { request } from "./request";

export const fetchFreeTimes = (mentorId) => request(`/bookings/times/${mentorId}`);

export const createBooking = (details) =>
  request("/bookings", { method: "POST", body: JSON.stringify(details) });

export const fetchMyBookings = () => request("/bookings");

export const changeBooking = (id, details) =>
  request(`/bookings/${id}`, { method: "PATCH", body: JSON.stringify(details) });

export const fetchRoom = (id) => request(`/bookings/${id}/room`);

// "change" is what to do, such as { action: "note", text: "Hello" }
export const changeRoom = (id, change) =>
  request(`/bookings/${id}/room`, { method: "PATCH", body: JSON.stringify(change) });

export const joinSession = (id) => request(`/bookings/${id}/join`, { method: "POST" });

export const answerMeeting = (id, index, answer) =>
  request(`/bookings/${id}/answer`, { method: "POST", body: JSON.stringify({ index, answer }) });

export const saveReview = (id, rating, text) =>
  request(`/bookings/${id}/review`, { method: "PUT", body: JSON.stringify({ rating, text }) });

export const fetchReviews = (mentorId) => request(`/bookings/reviews/${mentorId}`);
