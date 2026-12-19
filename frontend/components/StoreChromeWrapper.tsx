"use client";

import { usePathname } from "next/navigation";
import { SiteHeader, SiteFooter, WhatsAppFloat } from "./SiteChrome";

export function StoreChromeWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isExcluded =
    pathname === "/mango-experience" ||
    pathname === "/admin" || pathname === "/admin-dashboard";

  if (isExcluded) {
    return <>{children}</>;
  }

  return (
    <>
      <SiteHeader />
      <div key={pathname} data-store-route={pathname.split("/")[1] || "home"}>{children}</div>
      <SiteFooter />
      <WhatsAppFloat />
    </>
  );
}
