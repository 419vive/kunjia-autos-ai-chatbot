import { describe, expect, it } from "vitest";
import {
  ASSEMBLY_BEATS,
  beatProgress,
  canUseInteractiveAssembly,
  range,
  sectionScrollProgress,
  stageFromProgress,
  stageLocalProgress,
} from "./carAssembly";

describe("stageFromProgress", () => {
  it("maps scroll progress onto the four labeled stages", () => {
    expect(stageFromProgress(0)).toBe(1);
    expect(stageFromProgress(0.24)).toBe(1);
    expect(stageFromProgress(0.25)).toBe(2);
    expect(stageFromProgress(0.49)).toBe(2);
    expect(stageFromProgress(0.5)).toBe(3);
    expect(stageFromProgress(0.74)).toBe(3);
    expect(stageFromProgress(0.75)).toBe(4);
    expect(stageFromProgress(1)).toBe(4);
  });

  it("clamps out-of-range progress", () => {
    expect(stageFromProgress(-1)).toBe(1);
    expect(stageFromProgress(2)).toBe(4);
    expect(stageLocalProgress(0.125, 1)).toBeCloseTo(0.5);
    expect(stageLocalProgress(0.9, 4)).toBeCloseTo(0.6);
  });
});

describe("canUseInteractiveAssembly", () => {
  const desktop = {
    pointerFine: true,
    minWidth1024: true,
    motionOn: true,
    webgl: true,
    hardwareConcurrency: 8,
    saveData: false,
  };

  it("allows the interactive scene only on a capable desktop", () => {
    expect(canUseInteractiveAssembly(desktop)).toBe(true);
  });

  it("falls back on phones, reduced motion, missing WebGL, and slow devices", () => {
    expect(canUseInteractiveAssembly({ ...desktop, pointerFine: false })).toBe(false);
    expect(canUseInteractiveAssembly({ ...desktop, minWidth1024: false })).toBe(false);
    expect(canUseInteractiveAssembly({ ...desktop, motionOn: false })).toBe(false);
    expect(canUseInteractiveAssembly({ ...desktop, webgl: false })).toBe(false);
    expect(canUseInteractiveAssembly({ ...desktop, hardwareConcurrency: 4 })).toBe(false);
    expect(canUseInteractiveAssembly({ ...desktop, hardwareConcurrency: undefined })).toBe(false);
    expect(canUseInteractiveAssembly({ ...desktop, saveData: true })).toBe(false);
  });
});

describe("sectionScrollProgress", () => {
  it("is 0 at the pin start and 1 after the sticky travel", () => {
    expect(sectionScrollProgress(56, 2250, 900, 56)).toBe(0);
    expect(sectionScrollProgress(56 - (2250 - (900 - 56)), 2250, 900, 56)).toBe(1);
    expect(sectionScrollProgress(200, 2250, 900, 56)).toBe(0);
  });
});

describe("assembly beats", () => {
  it("holds each labeled stage at the 0/25/50/75/100 checkpoints", () => {
    expect(stageFromProgress(0)).toBe(1);
    expect(beatProgress(0, ASSEMBLY_BEATS.wheels)).toBe(0);
    expect(stageFromProgress(0.25)).toBe(2);
    expect(beatProgress(0.25, ASSEMBLY_BEATS.wheels)).toBe(1);
    expect(beatProgress(0.25, ASSEMBLY_BEATS.cabin)).toBe(0);
    expect(stageFromProgress(0.5)).toBe(3);
    expect(beatProgress(0.5, ASSEMBLY_BEATS.cabin)).toBe(1);
    expect(beatProgress(0.5, ASSEMBLY_BEATS.body)).toBe(0);
    expect(stageFromProgress(0.75)).toBe(4);
    expect(beatProgress(0.75, ASSEMBLY_BEATS.body)).toBe(1);
    expect(beatProgress(1, ASSEMBLY_BEATS.body)).toBe(1);
  });

  it("maps a value through a progress window", () => {
    expect(range(0.165, 0.08, 0.25)).toBeCloseTo(0.5);
    expect(range(-1, 0, 1)).toBe(0);
    expect(range(2, 0, 1)).toBe(1);
  });
});
