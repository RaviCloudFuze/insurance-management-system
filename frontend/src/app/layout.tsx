import type { Metadata } from "next";
import "./globals.css";
import { GridBackground } from "@/components/layout/GridBackground";

export const metadata: Metadata = {
  title: "IMS · Insurance Management System",
  description: "Modern insurance platform for policies, customers, and claims.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-bg text-fg antialiased">
        <GridBackground />
        {children}
      </body>
    </html>
  );
}
