import React, { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import FloatingChat from "@/components/chat/FloatingChat";
import BlogsClient from "./BlogsClient";
import { CORE_SEO_KEYWORDS, SHARE_IMAGE_PATH, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Journal & Blog | Streetwear Stories, Drops & Events",
  description: `Explore ${SITE_NAME} (Xovar) editorial stories, new apparel drops, fabric guides, lookbooks, and brand events. ${SITE_TAGLINE}`,
  keywords: CORE_SEO_KEYWORDS,
  alternates: {
    canonical: `${SITE_URL}/blogs`,
  },
  openGraph: {
    title: `${SITE_NAME} Journal & Blog`,
    description: `Explore ${SITE_NAME} (Xovar) editorial stories, new apparel drops, fabric guides, lookbooks, and brand events.`,
    url: `${SITE_URL}/blogs`,
    siteName: SITE_NAME,
    images: [{ url: SHARE_IMAGE_PATH, width: 512, height: 512, alt: `${SITE_NAME} Blog` }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} Journal & Blog`,
    description: `Explore ${SITE_NAME} (Xovar) editorial stories, new apparel drops, fabric guides, lookbooks, and brand events.`,
    images: [SHARE_IMAGE_PATH],
  },
};

export default function BlogsPage() {
  return (
    <main className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <Suspense
        fallback={
          <div className="max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 bg-neutral-100 animate-pulse border border-neutral-200" />
            ))}
          </div>
        }
      >
        <BlogsClient />
      </Suspense>
      <Footer />
      <FloatingChat />
    </main>
  );
}
