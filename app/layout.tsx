import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/geist";
import "@fontsource/barlow-condensed/latin-500.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import { site } from "./lib/site";
import { SmoothScroll } from "./components/smooth-scroll";
import { SiteFooter, SiteHeader } from "./components/site-navigation";

export const metadata: Metadata = {
  title: "Red Moon — Software House",
  description: site.description,
  metadataBase: new URL(site.url),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    title: site.name,
    description: site.description,
    images: [{ url: "/media/og-red-moon.webp", width: 1200, height: 630, alt: site.name }],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <SmoothScroll />
        <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: site.name,
            url: site.url,
            email: site.email,
            logo: `${site.url}/media/rm-original.png`,
            description: site.description,
          }).replace(/</g, "\\u003c"),
        }} />
      </body>
    </html>
  );
}
