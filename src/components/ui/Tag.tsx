import { HTMLAttributes, forwardRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  onRemove?: () => void;
  removable?: boolean;
}

const Tag = forwardRef<HTMLSpanElement, TagProps>(
  ({ className, onRemove, removable = true, children, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-blue-500/20 to-orange-500/20 border border-blue-500/30 text-blue-200 px-3 py-1 text-sm font-medium",
        className
      )}
      {...props}
    >
      {children}
      {removable && onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-1 rounded-full p-0.5 hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  )
);
Tag.displayName = "Tag";

export { Tag };
