const SPEC_TOKEN = /\b(\d+(?:\.\d+)?)\s?(kWh|kW|V|Ah)\b/gi;

// Product names carry their spec sheet, e.g. "Rawrr Mantis X Pro - 72V 35Ah 15kW".
// Split that into a clean model name and numeric specs.
export function parseBike(name = "") {
  const specs = { kw: null, volts: null, ah: null, kwh: null };
  for (const [, value, unit] of name.matchAll(SPEC_TOKEN)) {
    const n = Number(value);
    const key = { kw: "kw", kwh: "kwh", v: "volts", ah: "ah" }[unit.toLowerCase()];
    specs[key] = Math.max(specs[key] ?? 0, n);
  }
  const model = name
    .replace(SPEC_TOKEN, "")
    .replace(/\s*\/\s*(?=\s|-|$)/g, " ")
    .replace(/(\s+-\s*)+/g, " - ")
    .replace(/[\s-]+$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  return { model, ...specs };
}

// Every bike belongs to one power class, and each class owns a colour (index.css).
export const POWER_CLASSES = [
  { key: "starter", label: "Starter", max: 4, range: "Up to 4 kW", blurb: "Light, low and easy to manage." },
  { key: "trail", label: "Trail", max: 10, range: "5 to 10 kW", blurb: "Proper pace for woods and tracks." },
  { key: "send", label: "Full send", max: 25, range: "11 to 25 kW", blurb: "The big names, with power to spare." },
  { key: "race", label: "Race", max: Infinity, range: "Over 25 kW", blurb: "Full-size electric motocross." },
];

export const powerClass = (kw) => POWER_CLASSES.find((c) => (kw ?? 0) <= c.max);

// "72 V, 40 Ah" or "360 V, 7.2 kWh": whatever the listing gives.
export const batteryText = ({ volts, ah, kwh }) =>
  [volts && `${volts} V`, ah ? `${ah} Ah` : kwh && `${kwh} kWh`].filter(Boolean).join(", ");

export const DRIVES = {
  hub: {
    label: "Hub-drive",
    blurb:
      "Motor in the rear wheel. Fewer moving parts, near-silent, almost no upkeep: the simple way to go electric.",
  },
  mid: {
    label: "Mid-drive",
    blurb:
      "Motor at the centre of the frame, driving the chain. Lower weight, better balance and the torque to climb anything.",
  },
};

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});
const gbpPence = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

export const formatPrice = (n, { pence = false } = {}) =>
  (pence ? gbpPence : gbp).format(Number(n) || 0);

export function sortBikes(products, sort) {
  const list = [...products];
  const kw = (p) => parseBike(p.name).kw ?? -1;
  const by = {
    power: (a, b) => kw(b) - kw(a) || a.price - b.price,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    az: (a, b) => a.name.localeCompare(b.name),
  };
  return list.sort(by[sort] ?? by.power);
}
