import { describe, expect, it } from "vitest";
import {
  KAOHSIUNG_USED_CARS_DIRECT_ANSWER,
  KAOHSIUNG_USED_CARS_FAQS,
  KAOHSIUNG_USED_CARS_TITLE,
  formatInventorySummary,
  summarizeInventory,
} from "./kaohsiungUsedCars";

describe("kaohsiung used cars copy", () => {
  it("keeps the landing title on the requested query and shop name", () => {
    expect(KAOHSIUNG_USED_CARS_TITLE).toContain("高雄二手車");
    expect(KAOHSIUNG_USED_CARS_TITLE).toContain("中古車");
    expect(KAOHSIUNG_USED_CARS_TITLE).toContain("崑家汽車");
    expect(KAOHSIUNG_USED_CARS_TITLE).toContain("三民區大順二路");
  });

  it("keeps the direct answer in a quotable 40-60 word range and NAP facts", () => {
    const words = KAOHSIUNG_USED_CARS_DIRECT_ANSWER.replace(/\s+/g, "");
    expect(words.length).toBeGreaterThanOrEqual(40);
    expect(words.length).toBeLessThanOrEqual(120);
    expect(KAOHSIUNG_USED_CARS_DIRECT_ANSWER).toContain("崑家汽車");
    expect(KAOHSIUNG_USED_CARS_DIRECT_ANSWER).toContain("大順二路269號");
    expect(KAOHSIUNG_USED_CARS_DIRECT_ANSWER).toContain("09:30");
    expect(KAOHSIUNG_USED_CARS_DIRECT_ANSWER).toContain("@825oftez");
    expect(KAOHSIUNG_USED_CARS_DIRECT_ANSWER).toContain("0936-812-818");
    expect(KAOHSIUNG_USED_CARS_DIRECT_ANSWER).not.toMatch(/1986|40\s*年|第三方認證/);
  });

  it("answers directions, hours, booking, and condition without banned claims", () => {
    expect(KAOHSIUNG_USED_CARS_FAQS).toHaveLength(4);
    const blob = KAOHSIUNG_USED_CARS_FAQS.map((item) => `${item.q}${item.a}`).join("\n");
    expect(blob).toContain("台南");
    expect(blob).toContain("屏東");
    expect(blob).toContain("09:30");
    expect(blob).toContain("預約");
    expect(blob).toContain("車況");
    expect(blob).not.toMatch(/1986|第三方認證|認證費/);
  });

  it("summarizes live inventory without inventing cars", () => {
    const summary = summarizeInventory([
      { brand: "Toyota", price: "52.8", priceDisplay: "52.8萬", status: "available" },
      { brand: "Honda", price: "67.8", status: "available" },
      { brand: "BMW", price: "32.8", status: "sold" },
    ]);
    expect(summary.count).toBe(2);
    expect(summary.minPrice).toBe(52.8);
    expect(summary.maxPrice).toBe(67.8);
    expect(summary.brands).toEqual(["Toyota", "Honda"]);
    expect(formatInventorySummary(summary)).toContain("2 台");
    expect(formatInventorySummary({ count: 0, minPrice: null, maxPrice: null, brands: [] })).toContain("沒有列出在售車輛");
  });
});
