import React, { Suspense } from "react";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import FloatingChat from "@/components/chat/FloatingChat";
import type { Metadata } from "next";
import ShopContent from "./ShopContent";
import { CORE_SEO_KEYWORDS, SHARE_IMAGE_PATH, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Shop All Products",
  description: `Shop drop-shoulder t-shirts, oversized tees, sweatshirts, and hoodies at ${SITE_NAME} (Xovar). ${SITE_TAGLINE}`,
  keywords: CORE_SEO_KEYWORDS,
  alternates: {
    canonical: `${SITE_URL}/shop`,
  },
  openGraph: {
    title: `Shop | ${SITE_NAME}`,
    description: `Browse ${SITE_NAME} (Xovar) contemporary streetwear collection. ${SITE_TAGLINE}`,
    url: `${SITE_URL}/shop`,
    siteName: SITE_NAME,
    images: [{ url: SHARE_IMAGE_PATH, width: 512, height: 512, alt: `${SITE_NAME} Shop` }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `Shop | ${SITE_NAME}`,
    description: `Browse ${SITE_NAME} (Xovar) contemporary streetwear collection. ${SITE_TAGLINE}`,
    images: [SHARE_IMAGE_PATH],
  },
};

export default function ShopPage() {
  return (
    <main className="min-h-screen flex flex-col bg-white">
      {/* Top Navbar */}
      <Navbar />

      {/* Shop Content with Top Filter Bar (Wrapped in Suspense for Next.js searchParams) */}
      <Suspense
        fallback={
          <div className="w-full min-h-[60vh] flex items-center justify-center text-sm text-neutral-500">
            Loading collection...
          </div>
        }
      >
        <ShopContent />
      </Suspense>

      {/* Footer */}
      <Footer />

      {/* Floating Chat */}
      <FloatingChat />
    </main>
  );
}
