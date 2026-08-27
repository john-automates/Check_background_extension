import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Oswald } from "next/font/google";
import "./globals.css";

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-plex-mono",
});

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-oswald",
});

export const metadata: Metadata = {
  title: "Foul Card — HS Football",
  description:
    "Digital high school football foul report. Type a code or a phrase and the card fills yardage, DQ, and enforcement fields.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Foul Card",
  },
};

export const viewport: Viewport = {
  themeColor: "#08150e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${plex.variable} ${plexMono.variable} ${oswald.variable} hash-line antialiased`}>
        {children}
      </body>
    </html>
  );
}
