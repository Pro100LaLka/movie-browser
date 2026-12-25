import { formatRating } from "./format";

export function averageRating(ratings?: Record<number, number>) {
  const scores = Object.values(ratings ?? {});
  if (!scores.length) return "—";
  const total = scores.reduce((sum, score) => sum + score, 0);
  return formatRating(total / scores.length);
}

export const ratingBands = [
  { minimum: 9.7, color: "#1da1f2" },
  { minimum: 9, color: "#17683d" },
  { minimum: 8, color: "#26b367" },
  { minimum: 7, color: "#f3d03e" },
  { minimum: 6, color: "#f39c12" },
  { minimum: 4, color: "#e74c3c" },
  { minimum: 0, color: "#663971" },
];

export function ratingColor(rating: number) {
  return ratingBands.find((band) => rating >= band.minimum)?.color;
}
