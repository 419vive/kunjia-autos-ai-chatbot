import { describe, expect, it } from "vitest";
import { listLineInquiryText, listLineInquiryUrl } from "./listLineInquiry";

describe("listLineInquiry", () => {
  const car = {
    brand: "Toyota",
    model: "Altis",
    modelYear: "2019",
    priceDisplay: "42.8萬",
    price: "42.8",
  };

  it("keeps the existing list-card prefill", () => {
    expect(listLineInquiryText(car)).toBe("我想了解這台 Toyota Altis 2019年 42.8萬");
    expect(listLineInquiryUrl(car)).toBe(
      `https://page.line.me/825oftez?openQrCodeReader=false&msg=${encodeURIComponent("我想了解這台 Toyota Altis 2019年 42.8萬")}`,
    );
  });
});
