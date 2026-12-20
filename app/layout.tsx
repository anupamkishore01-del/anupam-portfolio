import { basePath } from "../data/paths";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./style.css";
import "./journey.css";
import "./eclipse.css";
import "./studio.css";
import "./afterglow.css";
import { person } from "../data/content";
export const metadata = {
  title: person.name + " — " + person.role,
  description:
    "Explore Anupam Kishore P R’s software projects in backend development, data engineering and AI, including Olist Intelligence and a Python reseller pipeline.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://anupamkishore01-del.github.io",
  ),
  openGraph: {
    type: "website",
    title: person.name + " — " + person.role,
    description: person.intro,
    images: [
      {
        url: basePath + "/social.jpg",
        width: 1200,
        height: 630,
        alt: "Anupam Kishore, Software Developer",
      },
    ],
  },
  twitter: { card: "summary_large_image", images: [basePath + "/social.jpg"] },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ "--landscape": "url(" + basePath + "/horizon.webp)" } as React.CSSProperties}>{children}</body>
    </html>
  );
}
