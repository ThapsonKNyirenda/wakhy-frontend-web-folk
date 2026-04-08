import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function LoaderOverlay() {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-background/70 backdrop-blur-[2px]">
      <div className="flex flex-col items-center space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm font-medium text-primary animate-pulse">
          Loading data...
        </p>
      </div>
    </div>
  );
}

export function PageLoader({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center py-24", className)}>
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}
