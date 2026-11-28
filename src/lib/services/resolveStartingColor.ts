import { Color } from "chess.js";
import { PreferredSide } from "@/types/zustand/preferences";

export function resolveStartingSide(preferredSide: PreferredSide): Color {
  if (preferredSide === "random") return Math.random() < 0.5 ? "w" : "b";
  return preferredSide;
}