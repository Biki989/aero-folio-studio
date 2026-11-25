import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import profile from "./profile.json";
import "./globals.css";

const playfair = localFont({
  src: [
    { path: "../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2", weight: "400 900", style: "normal" },
    { path: "../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-italic.woff2", weight: "400 900", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
});
const inter = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-body",
  weight: "100 900",
  display: "swap",
});

const title = profile["[YOUR NAME]"] + " · " + profile["[YOUR ROLE]"];
export const metadata: Metadata = {
  metadataBase: new URL("https://aero-folio-studio.bikikalitaxtra.chatgpt.site"),
  title,
  description: profile["[YOUR BIO]"],
  icons: { icon: "/orb.png" },
  openGraph: { title, description: profile["[YOUR BIO]"], type: "website", images: [{url: "/social-preview.jpg", width: 1200, height: 630, alt: "Biki Kalita's portfolio with a sculptural glass portrait over turquoise water"}] },
  twitter: { card: "summary_large_image", title, images: ["/social-preview.jpg"] }
};
export const viewport: Viewport = { themeColor: "#1b92ca", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={playfair.variable + " " + inter.variable}><body>{children}</body></html>;
}
