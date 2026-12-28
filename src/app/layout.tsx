import type { Metadata, Viewport } from "next";
import "@fontsource-variable/dm-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daniel Joseph — Engineer",
  description: "Engineer building thoughtful digital experiences.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    type: "website",
    title: "Daniel Joseph — Engineer",
    description: "Thoughtful software, engineered for people.",
    siteName: "Daniel Joseph",
    images: [{ url: "/images/portrait-original.jpeg", width: 1080, height: 1080, alt: "Daniel Joseph" }],
  },
  twitter: { card: "summary_large_image", title: "Daniel Joseph — Engineer", description: "Thoughtful software, engineered for people." },
};

export const viewport: Viewport = {
  themeColor: "#10112e",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
