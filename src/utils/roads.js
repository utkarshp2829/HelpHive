import { ROADS } from "../pages/landing/content";

export const isOnRoad = (mentor, road) =>
  mentor.expertise.some((skill) => road.topics.includes(skill));

export const findRoad = (mentor) => ROADS.find((road) => isOnRoad(mentor, road));
