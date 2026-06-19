import { X } from "lucide-react";
import { Button } from "./button";
import { cn } from "../../lib/utils";

export function Dialog({ open, title, children, onClose, className = "" }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 px-6">
      <div
        className={cn(
          "max-h-[86vh] w-full max-w-3xl overflow-hidden rounded-lg border border-border bg-surface shadow-2xl",
          className,
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-5">
          <h2 className="text-sm font-bold tracking-wide">{title}</h2>
          <Button aria-label="Close" variant="ghost" size="icon" onClick={onClose}>
            <X size={18} />
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}
