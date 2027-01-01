/** Compact stock-card specs: 年式 · 里程 · 外裝 · 排氣量. */

export type StockSpecVehicle = {
  modelYear?: string | number | null;
  mileage?: string | number | null;
  color?: string | null;
  displacement?: string | null;
  engineDisplacement?: string | null;
};

function specText(value: string | number | null | undefined, fallback: string): string {
  if (value == null) return fallback;
  const text = String(value).trim();
  return text || fallback;
}

export function stockSpecLine(vehicle: StockSpecVehicle): string {
  const year = vehicle.modelYear ? `${vehicle.modelYear}年` : "年式未提供";
  const mileage = specText(vehicle.mileage, "里程未提供");
  const color = specText(vehicle.color, "外裝未提供");
  const displacement = specText(vehicle.displacement || vehicle.engineDisplacement, "排氣量未提供");
  return `${year} · ${mileage} · ${color} · ${displacement}`;
}
