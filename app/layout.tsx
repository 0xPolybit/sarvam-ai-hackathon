import type { Metadata } from "next";
import { cssVariables } from "../brand/tokens";
import "./style.css";
// Photo practice and conversations use these styles outside the lazily loaded Coach tab.
import "./coach.css";

export const dynamic = "force-dynamic";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

const description =
  "Learn everyday phrases for your next ride in 10 Indian languages, with an AI coach, spoken checks, photo reading, and short roleplay practice.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Parley",
  title: "Parley: talk your way there",
  description,
  openGraph: {
    type: "website",
    siteName: "Parley",
    title: "Parley: talk your way there",
    description,
    images: [
      {
        url: "/social/x-post.png",
        width: 1600,
        height: 900,
        alt: "Parley: choose up to three languages you know, then learn phrases for your next Indian city with an AI coach and voice practice.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Parley: talk your way there",
    description,
    images: ["/social/x-post.png"],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={cssVariables}
      data-place-ratings={process.env.GOOGLE_PLACES_API_KEY?.trim() ? "enabled" : undefined}>
      <body>{children}</body>
    </html>
  );
}
