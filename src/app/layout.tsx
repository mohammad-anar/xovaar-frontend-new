import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import ReduxProvider from "@/redux/ReduxProvider";
import { Toaster } from "sonner";
import FloatingWhatsApp from "@/components/chat/FloatingWhatsApp";
import GlobalSiteLoader from "@/components/loader/GlobalSiteLoader";
import PageTransition from "@/components/transition/PageTransition";
import MetaPixel from "@/components/analytics/MetaPixel";
import {
  BRAND_ALTERNATE_NAMES,
  CORE_SEO_KEYWORDS,
  SHARE_IMAGE_PATH,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/seo";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_TAGLINE,
  keywords: CORE_SEO_KEYWORDS,
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon.png", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE_NAME,
  },
  openGraph: {
    title: SITE_NAME,
    description: SITE_TAGLINE,
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: SHARE_IMAGE_PATH,
        width: 512,
        height: 512,
        alt: `${SITE_NAME} - ${SITE_TAGLINE}`,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_TAGLINE,
    images: [SHARE_IMAGE_PATH],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  alternateName: BRAND_ALTERNATE_NAMES,
  url: SITE_URL,
  logo: `${SITE_URL}${SHARE_IMAGE_PATH}`,
  description: SITE_TAGLINE,
  sameAs: [
    "https://www.instagram.com/xovaarfashion",
    "https://www.tiktok.com/@xovaarfashion",
    "https://youtube.com/@xovaarfashion",
  ],
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+8801620379613",
    contactType: "customer service",
    areaServed: "BD",
    availableLanguage: ["en", "bn"],
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: BRAND_ALTERNATE_NAMES,
  url: SITE_URL,
  description: SITE_TAGLINE,
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/shop?search={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const metaPixelId =
    process.env.META_PIXEL_ID?.trim() ||
    process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ||
    "";

  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} w-full`} suppressHydrationWarning>
      <body
        className="min-h-screen w-full flex flex-col font-sans antialiased text-[#111111] bg-white selection:bg-neutral-900 selection:text-white"
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <ReduxProvider>
          <Suspense fallback={null}>
            <MetaPixel initialPixelId={metaPixelId} />
          </Suspense>
          <GlobalSiteLoader />
          <Suspense fallback={<div className="flex-1 flex flex-col w-full" />}>
            <PageTransition>{children}</PageTransition>
          </Suspense>
          <Toaster richColors position="bottom-right" closeButton />
          <FloatingWhatsApp />
        </ReduxProvider>
      </body>
    </html>
  );
}
