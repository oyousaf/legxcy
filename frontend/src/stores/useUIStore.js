import { create } from "zustand";
import { persist } from "zustand/middleware";

export const SORTS = [
  { value: "power", short: "Power", label: "Most powerful first" },
  { value: "price-asc", short: "£ Low", label: "Price, low to high" },
  { value: "price-desc", short: "£ High", label: "Price, high to low" },
  { value: "newest", short: "New", label: "Newest first" },
  { value: "az", short: "A–Z", label: "Name, A to Z" },
];

export const useUIStore = create(
  persist(
    (set) => ({
      sort: "power",
      setSort: (sort) => set({ sort }),
    }),
    { name: "legxcy-ui", version: 2 }
  )
);
