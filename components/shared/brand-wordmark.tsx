import Image from "next/image";
import { cn } from "cn";

interface BrandWordmarkProps {
  subtitle?: string;
  compact?: boolean;
  hideSubtitleOnMobile?: boolean;
  variant?: "default" | "auth";
  className?: string;
}

export function BrandWordmark({
  subtitle,
  compact = false,
  hideSubtitleOnMobile = false,
  variant = "default",
  className,
}: BrandWordmarkProps) {
  if (compact) {
    return (
      <div className={cn("inline-flex items-center gap-2", className)}>
        <Image
          src="/spca-symbol-transparent.svg"
          alt="SPCA"
          width={38}
          height={32}
          unoptimized
          priority
          className="h-8 w-auto shrink-0"
        />
        <span className="sr-only">SPCA - Smart Photo Curation Assistant</span>
      </div>
    );
  }

  const isAuth = variant === "auth";
  const imgSizeClass = isAuth ? "h-8 w-auto sm:h-10" : "h-8 w-auto sm:h-9";
  const imgWidth = isAuth ? 150 : 142;
  const imgHeight = isAuth ? 40 : 38;

  return (
    <div className={cn("flex flex-col items-start gap-0.5 sm:gap-1", className)}>
      <Image
        src="/spca-logo-horizontal-on-dark.svg"
        alt="SPCA - Smart Photo Curation Assistant"
        width={imgWidth}
        height={imgHeight}
        unoptimized
        priority
        className={cn("hidden dark:block", imgSizeClass)}
      />
      <Image
        src="/spca-logo-horizontal-on-light.svg"
        alt="SPCA - Smart Photo Curation Assistant"
        width={imgWidth}
        height={imgHeight}
        unoptimized
        priority
        className={cn("block dark:hidden", imgSizeClass)}
      />
      {subtitle ? (
        <span
          className={cn(
            "truncate text-xs opacity-75",
            hideSubtitleOnMobile ? "hidden sm:block" : "block"
          )}
        >
          {subtitle}
        </span>
      ) : null}
    </div>
  );
}
