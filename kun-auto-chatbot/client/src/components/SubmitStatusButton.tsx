import MorphLabel from "@/components/MorphLabel";
import SuccessCheck from "@/components/SuccessCheck";

export type SubmitPhase = "idle" | "sending" | "sent";

export default function SubmitStatusButton({
  idleLabel,
  sendingLabel = "傳送中…",
  sentLabel = "已送出",
  phase,
  disabled,
  type = "submit",
  onClick,
  className,
}: {
  idleLabel: string;
  sendingLabel?: string;
  sentLabel?: string;
  phase: SubmitPhase;
  disabled?: boolean;
  type?: "submit" | "button";
  onClick?: () => void;
  className?: string;
}) {
  const label = phase === "sending" ? sendingLabel : phase === "sent" ? sentLabel : idleLabel;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || phase === "sending" || (phase === "sent" && type === "submit")}
      className={`btn-primary submit-status-btn min-h-12 w-full disabled:cursor-not-allowed disabled:opacity-50 ${className ?? ""}`}
      data-submit-phase={phase}
      aria-label={label}
    >
      {phase !== "idle" && <SuccessCheck spinning={phase === "sending"} />}
      <MorphLabel text={label} />
    </button>
  );
}
