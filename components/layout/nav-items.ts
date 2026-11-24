import {
  Export,
  FolderSimple,
  GearSix,
  Images,
  SquaresFour,
} from "@phosphor-icons/react";

export interface AppNavItem {
  href: string;
  label: string;
  Icon: typeof SquaresFour;
}

export const APP_NAV_ITEMS: readonly AppNavItem[] = [
  { href: "/dashboard", label: "Dashboard", Icon: SquaresFour },
  { href: "/projects", label: "Projects", Icon: FolderSimple },
  { href: "/gallery", label: "Gallery", Icon: Images },
  { href: "/exports", label: "Exports", Icon: Export },
  { href: "/settings", label: "Settings", Icon: GearSix },
] as const;

export function isNavItemActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  return pathname.startsWith(`${href}/`);
}
