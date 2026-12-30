import type { Metadata } from "next";
import "./globals.css";
import "./theme.css";
import { SITE_URL } from "./lib/site";

// Set NEXT_PUBLIC_ADSENSE_CLIENT (e.g. ca-pub-1234567890123456) once AdSense
// gives the client a publisher ID. Nothing loads until then.
const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TechBlogsDaily | Technology, Science & Innovation",
    template: "%s | TechBlogsDaily",
  },
  description:
    "Explore the latest technology, artificial intelligence, science, engineering and innovation stories. Discover what's shaping tomorrow with TechBlogsDaily.",
  applicationName: "TechBlogsDaily",
  icons: {
    icon: [
      { url: "/branding/favicon-64.png", sizes: "64x64", type: "image/png" },
    ],
    apple: "/branding/tbd-icon-transparent.png",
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
    title: "TechBlogsDaily | Explore What's Next",
    description:
      "Discover the ideas, discoveries and innovations shaping tomorrow.",
    siteName: "TechBlogsDaily",
    url: SITE_URL,
    images: ["/branding/tbd-icon-transparent.png"],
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
    <html lang="en" suppressHydrationWarning>
      <head>
  <script
    dangerouslySetInnerHTML={{
      __html: `
        (function () {
          try {
            var theme = localStorage.getItem("techblogs-theme");
            document.documentElement.dataset.theme =
              theme === "light" ? "light" : "dark";
          } catch (e) {
            document.documentElement.dataset.theme = "dark";
          }
        })();
      `,
    }}
  />

  {adsenseClient && (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
      crossOrigin="anonymous"
    />
  )}
</head>
      <body>
        {children}
      </body>
    </html>
  );
}

