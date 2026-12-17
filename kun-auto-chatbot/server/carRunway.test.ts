import { describe, expect, it } from "vitest";
import {
  RUNWAY_LIMIT,
  SHOP_LINE_PAGE,
  lineInquiryUrl,
  pickDetailPhoto,
  resolveRunwayCars,
  type RunwaySourceVehicle,
} from "../shared/carRunway";

/** Public inventory shape, copied from the live vehicle.list response (read-only). */
const yaris: RunwaySourceVehicle = {
  id: 40,
  externalId: "4896516",
  brand: "Toyota",
  model: "Yaris Cross",
  modelYear: "2025",
  mileage: "5000公里",
  price: "52.8",
  priceDisplay: "52.8萬",
  features: "12、30領牌、加裝360環景、LED頭燈、一手車",
  description: "2025/12/30領牌/跑5千/加裝360環景/LED頭燈/一手車",
  color: "白色",
  transmission: "CVT",
  photoUrls: "https://photo.8891.com.tw/yaris.jpg|https://photo.8891.com.tw/yaris-2.jpg",
  status: "available",
  createdAt: "2026-12-15T07:43:36.000Z",
};

const carnival: RunwaySourceVehicle = {
  id: 33,
  externalId: "4819572",
  brand: "Kia",
  model: "Carnival",
  modelYear: "2023",
  mileage: "3.2萬公里",
  price: "137.8",
  priceDisplay: "137.8萬",
  features: "11出廠跑3萬2、柴油版",
  description: "2023/11出廠跑3萬2/Kia Carnival尊貴版七人座/柴油版",
  color: "白色",
  transmission: "手自排",
  photoUrls: "https://photo.8891.com.tw/carnival.jpg",
  status: "available",
  createdAt: "2026-10-02T09:27:34.000Z",
};

describe("resolveRunwayCars", () => {
  it("returns nothing when inventory is empty", () => {
    expect(resolveRunwayCars([])).toEqual([]);
    expect(resolveRunwayCars(null)).toEqual([]);
  });

  it("orders in-stock cars newest first and skips sold cars", () => {
    const sold: RunwaySourceVehicle = { ...yaris, id: 99, status: "sold", createdAt: "2026-12-16T00:00:00.000Z" };
    const cars = resolveRunwayCars([carnival, sold, yaris]);
    expect(cars.map((car) => car.id)).toEqual(["40", "33"]);
    expect(cars[0]).toMatchObject({
      name: "Toyota Yaris Cross",
      year: "2025年",
      mileage: "5000公里",
      price: "52.8萬",
      photo: "https://photo.8891.com.tw/yaris.jpg",
      detailPhoto: "https://photo.8891.com.tw/yaris-2.jpg",
      cutout: false,
      href: "/vehicle/40",
    });
  });

  it("leaves the second-photo lens empty when the listing has only one picture", () => {
    const [car] = resolveRunwayCars([carnival]);
    expect(car.detailPhoto).toBe("");
  });

  it("uses another listing photo for the lens when the hero is a cutout", () => {
    const [car] = resolveRunwayCars([yaris], { cutouts: { "40": "/runway/40.png" } });
    expect(car.photo).toBe("/runway/40.png");
    expect(car.detailPhoto).toBe("https://photo.8891.com.tw/yaris.jpg");
  });

  it("keeps real selling points and drops date or mileage scraps from the listing subtitle", () => {
    const [car] = resolveRunwayCars([yaris]);
    expect(car.points).toEqual(["加裝360環景", "LED頭燈", "一手車"]);
  });

  it("keeps the trim hidden in the description when the features field was truncated", () => {
    const [car] = resolveRunwayCars([carnival]);
    expect(car.points).toContain("柴油版");
    expect(car.points).toContain("尊貴版七人座");
    expect(car.points.join(" ")).not.toMatch(/出廠|跑/);
  });

  it("uses a cutout photo when one is configured for that vehicle id", () => {
    const [car] = resolveRunwayCars([yaris], { cutouts: { "40": "/runway/40.png" } });
    expect(car.cutout).toBe(true);
    expect(car.photo).toBe("/runway/40.png");
  });

  it("caps the stage", () => {
    const many = Array.from({ length: RUNWAY_LIMIT + 3 }, (_, index) => ({
      ...carnival,
      id: index + 1,
      createdAt: new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
    }));
    expect(resolveRunwayCars(many)).toHaveLength(RUNWAY_LIMIT);
    expect(resolveRunwayCars(many)[0].id).toBe(String(RUNWAY_LIMIT + 3));
  });

  it("does not invent a price or year when the listing omitted them", () => {
    const [car] = resolveRunwayCars([{
      id: 1,
      brand: "Test",
      model: "Car",
      status: "available",
      createdAt: "2026-01-01T00:00:00.000Z",
    }]);
    expect(car.price).toBe("售價未提供");
    const blank = { id: 1, brand: "Test", model: "Car", status: "available" as const, createdAt: "2026-01-01T00:00:00.000Z", priceDisplay: "" };
    expect(resolveRunwayCars([{ ...blank, price: "0" }])[0].price).toBe("售價未提供");
    expect(resolveRunwayCars([{ ...blank, price: "nope" }])[0].price).toBe("售價未提供");
    expect(resolveRunwayCars([{ ...blank, price: "52.8" }])[0].price).toBe("52.8萬");
    expect(car.year).toBe("年份未提供");
    expect(car.mileage).toBe("里程未提供");
  });
});

describe("pickDetailPhoto", () => {
  it("uses the next listing photo when none is marked as an interior", () => {
    expect(pickDetailPhoto(["https://photo.example/a.jpg", "https://photo.example/b.jpg"], "https://photo.example/a.jpg")).toBe("https://photo.example/b.jpg");
  });

  it("prefers a listing url that is already marked as the interior", () => {
    const photos = [
      "https://photo.8891.com.tw/front.jpg",
      "https://photo.8891.com.tw/side.jpg",
      "https://photo.8891.com.tw/內裝-cabin.jpg",
    ];
    expect(pickDetailPhoto(photos, photos[0])).toBe(photos[2]);
    expect(pickDetailPhoto(["https://photo.example/only.jpg"], "https://photo.example/only.jpg")).toBe("");
  });
});

describe("lineInquiryUrl", () => {
  it("opens the shop LINE account and prefills the car name and id", () => {
    expect(SHOP_LINE_PAGE).toBe("https://page.line.me/825oftez");
    const url = lineInquiryUrl({ id: "40", name: "Toyota Yaris Cross", year: "2025年", price: "52.8萬" });
    expect(url.startsWith("https://page.line.me/825oftez?")).toBe(true);
    expect(url).toContain("openQrCodeReader=false");
    expect(url).toContain("msg=");
    const text = decodeURIComponent(url.split("msg=")[1]);
    expect(text).toContain("Toyota Yaris Cross");
    expect(text).toContain("編號 40");
    expect(text).toContain("52.8萬");
  });
});
