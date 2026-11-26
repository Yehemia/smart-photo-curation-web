import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "min-h-11 w-full min-w-0 rounded-lg border border-input/85 bg-muted/85 px-3.5 py-2 text-base text-foreground shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] transition-all duration-200 file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:bg-card/40 focus-visible:ring-2 focus-visible:ring-ring/25 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-status-reject-surface md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
