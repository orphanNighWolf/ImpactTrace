import { cn } from "../../lib/utils";

const variants = {
  default: "bg-white text-black hover:bg-neutral-200",
  secondary: "bg-neutral-800 text-white hover:bg-neutral-700 border border-border",
  ghost: "text-neutral-200 hover:bg-neutral-800",
  danger: "bg-red-500/12 text-red-300 hover:bg-red-500/20 border border-red-500/30",
};

export function Button({ className = "", variant = "default", size = "md", ...props }) {
  const sizes = {
    sm: "h-8 px-3 text-xs",
    md: "h-10 px-4 text-sm",
    icon: "h-9 w-9 p-0",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
