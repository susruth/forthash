import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Audit Workspace — FORTHASH",
  description: "Private FortHash engagements, findings, and security reports.",
  robots: { index: false, follow: false },
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
