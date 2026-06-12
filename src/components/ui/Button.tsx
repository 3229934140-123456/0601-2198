import { forwardRef, ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "danger" | "ghost" | "icon";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-blue-500 to-orange-500 text-white hover:from-blue-600 hover:to-orange-600 shadow-lg shadow-blue-500/25",
  secondary:
    "border border-slate-600 text-slate-200 bg-transparent hover:bg-slate-700/50",
  danger:
    "bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30",
  ghost: "text-slate-300 bg-transparent hover:bg-slate-700/50",
  icon: "rounded-full bg-slate-700/50 text-slate-200 hover:bg-slate-600/70 flex items-center justify-center p-0",
};

const sizes: Record<Size, string> = {
  sm: "px-3 h-8 text-sm",
  md: "px-4 h-10 text-sm",
  lg: "px-6 h-12 text-base",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      disabled,
      loading,
      children,
      onClick,
      ...props
    },
    ref
  ) => {
    const base =
      variant === "icon"
        ? cn(
            "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed",
            variants[variant],
            size === "sm" && "w-8 h-8",
            size === "md" && "w-10 h-10",
            size === "lg" && "w-12 h-12",
            className
          )
        : cn(
            "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed",
            variants[variant],
            sizes[size],
            className
          );

    return (
      <button
        ref={ref}
        className={base}
        disabled={disabled || loading}
        onClick={onClick}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button };
