import React, { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import FloatingChat from "@/components/chat/FloatingChat";
import BlogsClient from "./BlogsClient";

export const metadata: Metadata = {
  title: "XOVAAR Journal & Blog | Streetwear Stories, Drops & Events",
  description:
    "Explore XOVAAR editorial stories, new apparel drops, fabric guides, lookbooks, and brand events.",
  openGraph: {
    title: "XOVAAR Journal & Blog",
    description:
      "Explore XOVAAR editorial stories, new apparel drops, fabric guides, lookbooks, and brand events.",
    url: "https://xovaar.com/blogs",
    siteName: "XOVAAR",
    type: "website",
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
