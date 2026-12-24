import { request } from "./request";

export const fetchFreeTimes = (mentorId) => request(`/bookings/times/${mentorId}`);

export const createBooking = (details) =>
  request("/bookings", { method: "POST", body: JSON.stringify(details) });
