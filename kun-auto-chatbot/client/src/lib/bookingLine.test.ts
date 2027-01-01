import { describe, expect, it } from "vitest";
import {
  LINE_OA_FALLBACK_URL,
  LINE_OA_ID_ENCODED,
  buildBookingLineUrl,
  buildBookingMessage,
  buildOaMessageUrl,
  formatVehicleLine,
} from "./bookingLine";

describe("formatVehicleLine", () => {
  it("joins name, year, and price from the listing", () => {
    expect(formatVehicleLine({ name: "BMW X1 sDrive20i", year: "2014年", price: "32.8萬" })).toBe(
      "BMW X1 sDrive20i 2014年 32.8萬",
    );
  });
});

describe("buildBookingMessage", () => {
  it("builds the full car-page message and keeps line breaks", () => {
    expect(
      buildBookingMessage({
        vehicle: "BMW X1 sDrive20i 2014年 32.8萬",
        when: "1/3 週日 14:00",
        name: "陳先生",
        phone: "0912345678",
        url: "https://example.com/vehicle/15",
      }),
    ).toBe(
      [
        "你好，我想預約看車。",
        "車輛：BMW X1 sDrive20i 2014年 32.8萬",
        "時間：1/3 週日 14:00",
        "稱呼：陳先生",
        "電話：0912345678",
        "網址：https://example.com/vehicle/15",
      ].join("\n"),
    );
  });

  it("omits empty optional lines", () => {
    expect(
      buildBookingMessage({
        when: "1/2 週六 10:00",
        url: "https://example.com/",
      }),
    ).toBe(["你好，我想預約看車。", "時間：1/2 週六 10:00", "網址：https://example.com/"].join("\n"));
  });
});

describe("buildOaMessageUrl", () => {
  it("percent-encodes the official account id and the message body", () => {
    expect(LINE_OA_ID_ENCODED).toBe("%40825oftez");
    const message = "你好，我想預約看車。\n時間：1/3 週日 14:00";
    const url = buildOaMessageUrl(message);
    expect(url.startsWith("https://line.me/R/oaMessage/%40825oftez/?")).toBe(true);
    expect(url).not.toContain("?text=");
    expect(url.split("/?")[1]).toBe(encodeURIComponent(message));
    expect(url).toContain("%0A");
    expect(url).not.toContain(" ");
  });

  it("builds a sample booking URL and keeps the ti/p fallback", () => {
    const url = buildBookingLineUrl({
      vehicle: "BMW X1 sDrive20i 2014年 32.8萬",
      when: "1/3 週日 14:00",
      name: "陳先生",
      phone: "0912345678",
      url: "https://claude-code-remote-production.up.railway.app/vehicle/15",
    });
    expect(url).toContain("https://line.me/R/oaMessage/%40825oftez/?");
    expect(LINE_OA_FALLBACK_URL).toBe("https://line.me/R/ti/p/%40825oftez");
  });
});
