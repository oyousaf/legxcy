import { describe, expect, test } from "vitest";
import { batteryText, formatPrice, parseBike, powerClass, sortBikes } from "../src/lib/bike";
import { photoSet } from "../src/lib/photo";

describe("parseBike", () => {
  test("splits a listing into its model and specs", () => {
    expect(parseBike("79Bike Falcon GT - 72V 40Ah 16kW")).toEqual({ model: "79Bike Falcon GT", kw: 16, volts: 72, ah: 40, kwh: null });
  });

  test("keeps battery kWh apart from motor kW", () => {
    expect(parseBike("Stark Varg EX - 360V 7.2kWh 45kW")).toMatchObject({ model: "Stark Varg EX", kw: 45, kwh: 7.2 });
  });

  test("copes with a listing that has no specs", () => {
    expect(parseBike("Mystery Bike")).toEqual({ model: "Mystery Bike", kw: null, volts: null, ah: null, kwh: null });
  });
});

test.each([[4, "starter"], [5, "trail"], [10, "trail"], [10.5, "send"], [25, "send"], [45, "race"], [null, "starter"]])(
  "%s kW is in the %s class",
  (kw, key) => expect(powerClass(kw).key).toBe(key)
);

test("shows only the battery figures a bike has", () => {
  expect(batteryText({ volts: 72, ah: 40 })).toBe("72 V, 40 Ah");
  expect(batteryText({ volts: 360, kwh: 7.2 })).toBe("360 V, 7.2 kWh");
  expect(batteryText({})).toBe("");
});

test("formats prices in pounds, with pence only when asked", () => {
  expect(formatPrice(3699)).toBe("£3,699");
  expect(formatPrice(3329.1, { pence: true })).toBe("£3,329.10");
});

test("sorts by power, then by the lower price, without changing the list", () => {
  const list = [
    { name: "A 5kW", price: 900 },
    { name: "B 10kW", price: 800 },
    { name: "C 10kW", price: 700 },
  ];
  expect(sortBikes(list, "power").map((b) => b.name[0])).toEqual(["C", "B", "A"]);
  expect(list[0].name).toBe("A 5kW");
});

test("offers the small photo only where one exists", () => {
  expect(photoSet("https://x.test/falcon-v2-cut.webp")).toBe("https://x.test/falcon-v2-cut-600.webp 600w, https://x.test/falcon-v2-cut.webp 900w");
  expect(photoSet("https://x.test/old-upload.png")).toBeUndefined();
});
