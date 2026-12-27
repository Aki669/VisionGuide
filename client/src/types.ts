export type Point = { lat: number; lng: number };

export type User = { id: number; name: string };

export type Place = Point & {
  id: number;
  name: string;
  category: string;
  wheelchair: string;
  rating: number | null;
  review_count: number;
};

export type Review = {
  id: number;
  author: string | null; // null means it is one of our sample reviews
  rating: number;
  easy_entrance: number;
  helpful_staff: number;
  easy_inside: number;
  comment: string;
};

export type Stop = Point & { id: number; name: string; lines: string; description: string };

export type Hazard = Point & { id: number; user_id: number | null; author: string | null; description: string };

export type RouteStep = { text: string; path: Point[]; stops: Stop[]; hazards: Hazard[] };

export type LineStop = Point & { name: string; metres: number };

export type LineOption = {
  type: string;
  number: string;
  towards: string;
  board: LineStop;
  leave: LineStop;
  stopCount: number;
};

export type Walk = { minutes: number; metres: number; steps: RouteStep[] };

// This bus is imaginary. It shows how the app could look with live timetables.
export type DemoBus = {
  name: string;
  leavesIn: number;
  minutes: number;
  exit: Point & { name: string };
  walk: Walk;
};

export type WalkingRoute = Walk & {
  transport: { outsideCity: boolean; options: LineOption[] } | null; // null when the walk is short
  demoBus: DemoBus | null; // null when the walk is very short
};
