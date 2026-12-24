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
