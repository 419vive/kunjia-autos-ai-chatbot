import { allowUiMotion } from "@/lib/motionPolicy";

export default function SuccessCheck({ spinning = false }: { spinning?: boolean }) {
  const animate = allowUiMotion();
  return (
    <svg
      className={`success-check ${spinning ? "is-spinning" : "is-done"} ${animate ? "" : "is-static"}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle className="success-check-ring" cx="12" cy="12" r="9" />
      {!spinning && <path className="success-check-mark" d="M7.2 12.3 10.4 15.4 16.8 8.8" />}
    </svg>
  );
}
