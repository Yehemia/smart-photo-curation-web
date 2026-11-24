import Image from "next/image";
import { cn } from "cn";

interface BrandWordmarkProps {
  subtitle?: string;
  compact?: boolean;
  variant?: "default" | "auth";
  className?: string;
}

export function BrandWordmark({
  subtitle,
  compact = false,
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

  return (
    <div className={cn("flex flex-col items-start gap-1", className)}>
      <Image
        src={
          isAuth
            ? "/spca-logo-primary-with-tagline.svg"
            : "/spca-logo-horizontal-on-dark.svg"
        }
        alt="SPCA - Smart Photo Curation Assistant"
        width={isAuth ? 165 : 142}
        height={isAuth ? 44 : 38}
        unoptimized
        priority
        className={cn(
          "hidden w-auto dark:block",
          isAuth ? "h-10 sm:h-11" : "h-9"
        )}
      />
      <Image
        src="/spca-logo-horizontal-on-light.svg"
        alt="SPCA - Smart Photo Curation Assistant"
        width={142}
        height={38}
        unoptimized
        priority
        className={cn(
          "block w-auto dark:hidden",
          isAuth ? "h-9 sm:h-10" : "h-9"
        )}
      />
      {subtitle ? (
        <span
          className={cn(
            "block truncate text-xs opacity-75",
            isAuth && "dark:hidden"
          )}
        >
          {subtitle}
        </span>
      ) : null}
    </div>
  );
}
