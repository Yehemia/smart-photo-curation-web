"use client";

import * as React from "react";
import { Drawer as DrawerPrimitive } from "@animate-ui/react/primitives/radix-ui";
import { X } from "@phosphor-icons/react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

const DRAWER_ENTER_TRANSITION = {
  duration: 0.32,
  ease: [0.22, 1, 0.36, 1] as const,
};

const DRAWER_EXIT_TRANSITION = {
  duration: 0.22,
  ease: [0.32, 0, 0.67, 0] as const,
};

const OVERLAY_ENTER_TRANSITION = {
  duration: 0.28,
  ease: [0.22, 1, 0.36, 1] as const,
};

const OVERLAY_EXIT_TRANSITION = {
  duration: 0.2,
  ease: [0.32, 0, 0.67, 0] as const,
};

function Drawer({
  direction = "left",
  autoFocus = true,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return (
    <DrawerPrimitive.Root
      data-slot="drawer"
      direction={direction}
      autoFocus={autoFocus}
      {...props}
    />
  );
}

function DrawerTrigger({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerPortal({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />;
}

function DrawerClose({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

function DrawerOverlay({
  className,
  transition = OVERLAY_ENTER_TRANSITION,
  exitTransition = OVERLAY_EXIT_TRANSITION,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      transition={transition}
      exitTransition={exitTransition}
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/55 supports-backdrop-filter:backdrop-blur-xs",
        className
      )}
      {...props}
    />
  );
}

function DrawerContent({
  className,
  children,
  showCloseButton = true,
  closeLabel = "Tutup menu",
  closeButtonClassName,
  transition = DRAWER_ENTER_TRANSITION,
  exitTransition = DRAWER_EXIT_TRANSITION,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content> & {
  showCloseButton?: boolean;
  closeLabel?: string;
  closeButtonClassName?: string;
}) {
  return (
    <DrawerPortal>
      <DrawerOverlay />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        transition={transition}
        exitTransition={exitTransition}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-svh w-[min(20rem,84dvw)] flex-col border-r border-border bg-popover text-popover-foreground shadow-2xl outline-none will-change-transform",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <DrawerPrimitive.Close data-slot="drawer-close" asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label={closeLabel}
              className={cn(
                "absolute top-[max(0.75rem,env(safe-area-inset-top,0px))] right-2.5",
                closeButtonClassName
              )}
            >
              <X weight="bold" aria-hidden="true" />
            </Button>
          </DrawerPrimitive.Close>
        ) : null}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  );
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn("flex flex-col gap-1.5", className)}
      {...props}
    />
  );
}

function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("font-heading text-base font-semibold leading-none", className)}
      {...props}
    />
  );
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
};
