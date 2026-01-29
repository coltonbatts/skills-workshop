import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Premium Starter | Personal Excellence",
  description: "A premium Next.js starter following Personal Excellence standards.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="bg-mesh" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
