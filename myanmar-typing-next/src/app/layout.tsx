import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ultimate Myanmar Typing Wizard",
  description:
    "Practice Myanmar typing with guided lessons, exercises, and real-time keyboard feedback.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="my">
      <body className="antialiased">{children}</body>
    </html>
  );
}
