import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:not-aria-[haspopup]:translate-y-px disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-hover",
        highlight:
          "bg-highlight text-highlight-foreground font-semibold hover:bg-highlight-hover active:bg-highlight-hover",
        outline:
          "border-input bg-transparent text-foreground hover:bg-secondary hover:border-accent aria-expanded:bg-secondary",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary-hover aria-expanded:bg-secondary-hover",
        ghost:
          "text-foreground hover:bg-secondary hover:text-foreground aria-expanded:bg-secondary",
        destructive:
          "border-status-reject-border bg-status-reject-surface text-status-reject hover:bg-destructive-solid hover:text-destructive-foreground",
        link: "text-accent underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-11 gap-2 px-4 py-2 sm:min-h-10",
        xs: "min-h-8 gap-1 px-2.5 py-1 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "min-h-9 gap-1.5 px-3 py-1.5 text-sm [&_svg:not([class*='size-'])]:size-4",
        lg: "min-h-11 gap-2 px-5 py-2.5 text-base",
        icon: "min-h-11 min-w-11 p-2 sm:min-h-10 sm:min-w-10",
        "icon-xs": "min-h-8 min-w-8 p-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "min-h-9 min-w-9 p-2",
        "icon-lg": "min-h-11 min-w-11 p-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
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
      data-size={size}
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
