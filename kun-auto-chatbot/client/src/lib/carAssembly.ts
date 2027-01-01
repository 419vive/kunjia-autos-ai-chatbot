/** Scroll-progress mapping and capability checks for the homepage car assembly. */

export const ASSEMBLY_STAGES = [
  { id: 1, label: "底盤", headline: "一台好車，從底盤開始看。" },
  { id: 2, label: "輪圈", headline: "輪圈、懸吊、煉車。" },
  { id: 3, label: "車室", headline: "坐進去的感覺。" },
  { id: 4, label: "車身", headline: "整台看過，再交給你。" },
] as const;

export type AssemblyStageId = (typeof ASSEMBLY_STAGES)[number]["id"];

export type AssemblyCapability = {
  pointerFine: boolean;
  minWidth1024: boolean;
  motionOn: boolean;
  webgl: boolean;
  hardwareConcurrency?: number;
  saveData?: boolean;
};

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - (1 - x) ** 3;
}

/** Where progress sits between start and end, clamped to 0–1. */
export function range(progress: number, start: number, end: number): number {
  return clamp01((progress - start) / Math.max(0.0001, end - start));
}

/**
 * Beat windows for the pinned assembly. Holds keep each labeled stage readable;
 * travel windows ease the parts into place. Camera orbit continues across holds.
 */
export const ASSEMBLY_BEATS = {
  chassisHold: [0, 0.08],
  wheels: [0.08, 0.25],
  wheelsHold: [0.25, 0.33],
  cabin: [0.33, 0.5],
  cabinHold: [0.5, 0.58],
  body: [0.58, 0.75],
  assembledHold: [0.75, 1],
} as const;

export function beatProgress(progress: number, window: readonly [number, number]): number {
  return easeOutCubic(range(progress, window[0], window[1]));
}

/** Map 0→1 scroll progress onto the four labeled stages. Holds start at 0 / 0.25 / 0.5 / 0.75. */
export function stageFromProgress(progress: number): AssemblyStageId {
  const p = clamp01(progress);
  if (p < ASSEMBLY_BEATS.wheelsHold[0]) return 1;
  if (p < ASSEMBLY_BEATS.cabinHold[0]) return 2;
  if (p < ASSEMBLY_BEATS.assembledHold[0]) return 3;
  return 4;
}

export function stageLocalProgress(progress: number, stage: AssemblyStageId): number {
  const p = clamp01(progress);
  const start = (stage - 1) * 0.25;
  return clamp01((p - start) / 0.25);
}

export function canUseInteractiveAssembly(input: AssemblyCapability): boolean {
  if (!input.pointerFine || !input.minWidth1024 || !input.motionOn || !input.webgl) {
    return false;
  }
  if (input.hardwareConcurrency == null || input.hardwareConcurrency <= 4) return false;
  if (input.saveData) return false;
  return true;
}

export function detectWebGL(
  canvas: { getContext: (id: string) => unknown } | null = typeof document === "undefined"
    ? null
    : document.createElement("canvas"),
): boolean {
  if (!canvas) return false;
  try {
    const gl = (canvas.getContext("webgl2") || canvas.getContext("webgl")) as
      | { getExtension?: (name: string) => { loseContext?: () => void } | null }
      | null;
    gl?.getExtension?.("WEBGL_lose_context")?.loseContext?.();
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function readAssemblyCapability(
  win: Window | null = typeof window === "undefined" ? null : window,
): AssemblyCapability {
  if (!win) {
    return {
      pointerFine: false,
      minWidth1024: false,
      motionOn: false,
      webgl: false,
    };
  }
  const nav = win.navigator as Navigator & { connection?: { saveData?: boolean } };
  const pointerFine = win.matchMedia("(pointer: fine)").matches;
  const minWidth1024 = win.matchMedia("(min-width: 1024px)").matches;
  const motionOn = win.document.documentElement.dataset.motion === "on";
  const hardwareConcurrency = nav.hardwareConcurrency;
  const saveData = Boolean(nav.connection?.saveData);
  const maybeInteractive =
    pointerFine && minWidth1024 && motionOn && hardwareConcurrency != null && hardwareConcurrency > 4 && !saveData;
  return {
    pointerFine,
    minWidth1024,
    motionOn,
    webgl: maybeInteractive ? detectWebGL() : false,
    hardwareConcurrency,
    saveData,
  };
}

/**
 * Progress through a tall section whose child is sticky.
 * 0 when the section top meets the pin line, 1 when the pin is about to release.
 * pinOffset is the sticky top (nav height), so travel is section minus the pinned box.
 */
export function sectionScrollProgress(
  sectionTop: number,
  sectionHeight: number,
  viewportHeight: number,
  pinOffset = 0,
): number {
  const pinHeight = Math.max(1, viewportHeight - pinOffset);
  const travel = Math.max(1, sectionHeight - pinHeight);
  return clamp01((pinOffset - sectionTop) / travel);
}

export function pinProgress(
  rectTop: number,
  sectionHeight: number,
  viewportHeight: number,
  pinOffset = 0,
): number {
  return sectionScrollProgress(rectTop, sectionHeight, viewportHeight, pinOffset);
}
