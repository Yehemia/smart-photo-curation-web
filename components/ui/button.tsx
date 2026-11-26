import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all duration-200 ease-out select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:not-aria-[haspopup]:scale-[0.985] disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-primary-hover/40 bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.2)] hover:bg-primary-hover hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_12px_-3px_rgba(46,111,115,0.42)] active:bg-primary-hover",
        highlight:
          "border-highlight-hover/35 bg-highlight text-highlight-foreground font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_2px_10px_-2px_rgba(198,96,31,0.42)] hover:-translate-y-px hover:bg-highlight-hover hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_8px_20px_-4px_rgba(198,96,31,0.52)] active:bg-highlight-hover",
        outline:
          "border-border/90 bg-card/75 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_1px_2px_rgba(0,0,0,0.08)] hover:border-accent/60 hover:bg-secondary/90 hover:text-foreground aria-expanded:bg-secondary",
        secondary:
          "border-border/60 bg-secondary text-secondary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-border hover:bg-secondary-hover aria-expanded:bg-secondary-hover",
        ghost:
          "text-foreground hover:bg-secondary/80 hover:text-foreground aria-expanded:bg-secondary",
        destructive:
          "border-status-reject-border bg-status-reject-surface text-status-reject shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:border-transparent hover:bg-destructive-solid hover:text-destructive-foreground",
        link: "text-accent underline-offset-4 hover:underline",
      },
      shape: {
        default: "rounded-lg",
        pill: "rounded-full",
      },
      size: {
        default: "min-h-11 gap-2 px-4 py-2 sm:min-h-10",
        xs: "min-h-8 gap-1 px-2.5 py-1 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "min-h-9 gap-1.5 px-3.5 py-1.5 text-sm [&_svg:not([class*='size-'])]:size-4",
        lg: "min-h-11 gap-2 px-6 py-2.5 text-base",
        icon: "min-h-11 min-w-11 p-2 sm:min-h-10 sm:min-w-10",
        "icon-xs": "min-h-8 min-w-8 p-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "min-h-9 min-w-9 p-2",
        "icon-lg": "min-h-11 min-w-11 p-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      shape: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  shape = "default",
  size = "default",
  asChild = false,
  type = "button",
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-shape={shape}
      data-size={size}
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, shape, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
