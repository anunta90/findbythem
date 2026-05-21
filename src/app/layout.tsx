import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "findthem",
  description: "Multi-role professional-network CRM with AI-driven contact enrichment.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">{children}</body>
    </html>
  );
}
