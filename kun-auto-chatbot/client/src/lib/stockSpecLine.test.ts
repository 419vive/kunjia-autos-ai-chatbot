import { describe, expect, it } from "vitest";
import { stockSpecLine } from "./stockSpecLine";

describe("stockSpecLine", () => {
  it("joins year, mileage, color, and displacement on one line", () => {
    expect(
      stockSpecLine({
        modelYear: "2018",
        mileage: "11.9萬公里",
        color: "白色",
        displacement: "1.6L",
      }),
    ).toBe("2018年 · 11.9萬公里 · 白色 · 1.6L");
  });

  it("falls back when a spec is missing", () => {
    expect(stockSpecLine({})).toBe("年式未提供 · 里程未提供 · 外裝未提供 · 排氣量未提供");
    expect(stockSpecLine({ engineDisplacement: "2.0L" })).toContain("2.0L");
  });
});
