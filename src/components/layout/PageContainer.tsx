import { ReactNode } from "react";
import { Header } from "./Header";
import { cn } from "@/lib/utils";

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <div className="flex flex-col h-screen bg-slate-950">
      <Header />
      <main
        className={cn(
          "flex-1 overflow-y-auto p-6 animate-fade-in",
          className
        )}
      >
        <div className="animate-slide-up">{children}</div>
      </main>
    </div>
  );
}
