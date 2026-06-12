import { ReactNode, useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative w-full max-w-lg rounded-xl border border-slate-200/10 bg-slate-900/95 backdrop-blur-xl shadow-2xl animate-scale-in",
          className
        )}
      >
        {(title || description) && (
          <div className="flex items-start justify-between p-6 border-b border-slate-800/50">
            <div className="space-y-1.5">
              {title && (
                <h2 className="text-lg font-semibold text-slate-100">
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-sm text-slate-400">{description}</p>
              )}
            </div>
            <Button
              variant="icon"
              size="sm"
              className="-mr-2 -mt-2"
              onClick={onClose}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}
        {children && <div className="p-6">{children}</div>}
        {footer && (
          <div className="flex justify-end gap-3 p-6 border-t border-slate-800/50">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
