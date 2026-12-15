import type { ReactNode } from "react";
import { RootShell, siteMetadata, siteViewport } from "@/app/root";

export const metadata = siteMetadata;
export const viewport = siteViewport;

// Next.js reads the layout from the default export.
export default function PortugueseLayout({ children }: { children: ReactNode }) {
  return <RootShell locale="pt">{children}</RootShell>;
}
