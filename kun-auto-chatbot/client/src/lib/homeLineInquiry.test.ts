import { describe, expect, it } from "vitest";
import { homeLineInquiryText, homeLineInquiryUrl, homePriceOf } from "./homeLineInquiry";

describe("homeLineInquiry", () => {
  const tucson = {
    brand: "Hyundai",
    model: "Tucson",
    modelYear: "2018",
    priceDisplay: "33.8萬",
    price: "33.8",
  };

  it("uses the same prefill as the homepage LINE button", () => {
    expect(homeLineInquiryText(tucson)).toBe("我想了解這台 Hyundai Tucson 2018年款 33.8萬");
    expect(homeLineInquiryUrl(tucson)).toBe(
      `https://page.line.me/825oftez?openQrCodeReader=false&msg=${encodeURIComponent("我想了解這台 Hyundai Tucson 2018年款 33.8萬")}`,
    );
  });

  it("falls back to the numeric price when priceDisplay is empty", () => {
    expect(homePriceOf({ price: 42.8 })).toBe("42.8萬");
    expect(homePriceOf({ priceDisplay: "  ", price: 0 })).toBe("售價未提供");
  });
});
