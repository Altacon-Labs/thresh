import type { Category } from "./inventoryClient";

export const categoryMarks: Record<Category, string> = {
  maize: "M",
  agricultural_commodity: "AC",
  packaged_goods: "PG",
  spare_parts: "SP",
  equipment: "EQ",
  precious_metal: "PM",
  collectible: "CO",
  real_estate: "RE",
};

export function quoteChange(change: number | null) {
  return change === null ? "—" : `${change > 0 ? "+" : ""}${change.toFixed(2)}%`;
}

export function quoteTone(change: number | null) {
  return change === null || change === 0 ? "" : change > 0 ? "up" : "down";
}

