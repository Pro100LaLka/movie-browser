import type { ReactNode } from "react";

interface StatusMessageProps {
  icon: ReactNode;
  message: string;
  recommendation: string;
  buttonMessage: string;
  buttonAction: () => void;
}

function StatusMessage({
  icon,
  message,
  recommendation,
  buttonMessage,
  buttonAction,
}: StatusMessageProps) {
  return (
    <div className="from-primary/8 flex min-h-80 flex-col items-center justify-center gap-5 bg-radial to-transparent to-65% py-10 text-center">
      <div aria-hidden="true" className="relative my-2">
        <div className="bg-surface-hover border-border absolute inset-0 -translate-x-7 -rotate-18 rounded-xl border" />
        <div className="bg-surface-hover border-border absolute inset-0 translate-x-7 rotate-18 rounded-xl border" />
        <div className="text-primary border-primary/60 from-primary/20 to-primary/5 bg-surface relative grid h-24 w-18 place-items-center rounded-xl border bg-linear-to-b">
          {icon}
        </div>
      </div>
      <div role="status">
        <h2 className="text-foreground text-3xl font-medium">{message}</h2>
        <p className="text-muted mt-1.5">{recommendation}</p>
      </div>
      <button
        type="button"
        onClick={buttonAction}
        className="text-primary border-primary hover:bg-primary/10 active:bg-primary/20 focus-visible:outline-primary cursor-pointer rounded-lg border px-5 py-2.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-3"
      >
        {buttonMessage}
      </button>
    </div>
  );
}

export default StatusMessage;
