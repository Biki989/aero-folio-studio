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

const title = profile.name + " · " + profile.role;
// Static exports need the deployment origin to build absolute social image URLs.
const socialImage = process.env.SITE_URL
  ? new URL("/social-preview.jpg", process.env.SITE_URL).href
  : undefined;

export const metadata: Metadata = {
  title,
  description: profile.bio,
  icons: { icon: "/orb.png" },
  openGraph: { title, description: profile.bio, type: "website", images: socialImage ? [{url: socialImage, width: 1200, height: 630, alt: "Biki Kalita's portfolio with a floating water sphere above a turquoise sea"}] : undefined },
  twitter: { card: socialImage ? "summary_large_image" : "summary", title, images: socialImage ? [socialImage] : undefined }
};
export const viewport: Viewport = { themeColor: "#1b92ca", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={playfair.variable + " " + inter.variable}><body>{children}</body></html>;
}
