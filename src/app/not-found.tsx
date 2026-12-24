import type { Metadata, Viewport } from "next";
import { NotFoundPage } from "@/components/sorted/pages/NotFoundPage";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#fff8d9",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function NotFound() {
  return <NotFoundPage />;
}
