import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quack Overflow low stock",
  description: "Duck variants at quantity 5 or below.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
