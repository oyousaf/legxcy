import { create } from "zustand";
import { persist } from "zustand/middleware";

export const SORTS = [
  { value: "power", label: "Most powerful first" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "newest", label: "Newest first" },
  { value: "az", label: "Name, A to Z" },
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
