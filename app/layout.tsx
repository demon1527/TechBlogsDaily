import type { Metadata } from "next";
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";

// Set NEXT_PUBLIC_ADSENSE_CLIENT (e.g. ca-pub-1234567890123456) once AdSense
// gives the client a publisher ID. Nothing loads until then.
const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

export const metadata: Metadata = {
  metadataBase: new URL("https://techpulse.com"),
  title: {
    default: "TechPulse | Technology, Science & Innovation",
    template: "%s | TechPulse",
  },
  description:
    "Explore the latest technology, artificial intelligence, science, engineering and innovation stories. Discover what's shaping tomorrow with TechPulse.",
  applicationName: "TechPulse",
  icons: {
    icon: [
      { url: "/logo-64.png", sizes: "64x64", type: "image/png" },
      { url: "/logo-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/logo.png",
  },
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
      <head>
        {adsenseClient && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}