import { cn } from "../../lib/utils";

export function Input({ className = "", ...props }) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-md border border-border bg-[#121212] px-3 text-sm text-white outline-none transition placeholder:text-neutral-500 focus:border-neutral-500",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className = "", ...props }) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full resize-y rounded-md border border-border bg-[#121212] px-3 py-2 text-sm text-white outline-none transition placeholder:text-neutral-500 focus:border-neutral-500",
        className,
      )}
      {...props}
    />
  );
}

export function Select({ className = "", children, ...props }) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-md border border-border bg-[#121212] px-3 text-sm text-white outline-none transition focus:border-neutral-500",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
