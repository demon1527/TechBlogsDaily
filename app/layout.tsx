import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://techpulse.com"),
  title: {
    default: "TechPulse | Technology, Science & Innovation",
    template: "%s | TechPulse",
  },
  description:
    "Explore the latest technology, artificial intelligence, science, engineering and innovation stories. Discover what's shaping tomorrow with TechPulse.",
  applicationName: "TechPulse",
  keywords: [
    "Technology",
    "Artificial Intelligence",
    "Science",
    "Engineering",
    "Space",
    "Innovation",
    "Tech News",
  ],
  openGraph: {
    title: "TechPulse | Explore What's Next",
    description:
      "Discover the ideas, discoveries and innovations shaping tomorrow.",
    siteName: "TechPulse",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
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