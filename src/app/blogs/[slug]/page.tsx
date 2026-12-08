import React, { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import FloatingChat from "@/components/chat/FloatingChat";
import BlogDetailsClient from "./BlogDetailsClient";
import { getImageUrl } from "@/lib/utils";
import { SHARE_IMAGE_PATH, SITE_NAME, SITE_URL } from "@/lib/seo";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.xovaar.com/api/v1";

async function fetchBlogForSeo(slug: string) {
  try {
    const res = await fetch(`${API_BASE}/blogs/${encodeURIComponent(slug)}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = await fetchBlogForSeo(slug);

  const title = blog?.metaTitle || (blog?.title ? `${blog.title} | ${SITE_NAME} Blog` : `${SITE_NAME} Blog`);
  const description =
    blog?.metaDescription ||
    blog?.shortDescription ||
    "Read the latest streetwear drops, fabric stories, and brand updates from Xovaar (Xovar).";
  const shareImage = SHARE_IMAGE_PATH;

  return {
    title,
    description,
    keywords: blog?.tags || ["Xovaar", "Xovar", "streetwear", "fashion blog", "জোভার"],
    alternates: {
      canonical: `${SITE_URL}/blogs/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/blogs/${slug}`,
      siteName: SITE_NAME,
      type: "article",
      publishedTime: blog?.createdAt,
      modifiedTime: blog?.updatedAt,
      images: [
        {
          url: shareImage,
          width: 512,
          height: 512,
          alt: blog?.title || `${SITE_NAME} Blog`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImage],
    },
  };
}

async function BlogDetailsContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await fetchBlogForSeo(slug);

  const jsonLd = blog
    ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: blog.title,
        description: blog.shortDescription,
        image: [getImageUrl(blog.coverImage)],
        datePublished: blog.createdAt,
        dateModified: blog.updatedAt,
        author: {
          "@type": "Organization",
          name: blog.authorName || "XOVAAR Editorial",
        },
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          logo: {
            "@type": "ImageObject",
            url: `${SITE_URL}${SHARE_IMAGE_PATH}`,
          },
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `https://xovaar.com/blogs/${blog.slug}`,
        },
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <BlogDetailsClient slug={slug} initialBlog={blog} />
    </>
  );
}

export default function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <Suspense
        fallback={
          <div className="max-w-4xl mx-auto w-full px-4 py-12 space-y-6 animate-pulse">
            <div className="h-8 w-3/4 bg-neutral-200" />
            <div className="h-4 w-1/3 bg-neutral-200" />
            <div className="aspect-[16/9] w-full bg-neutral-200" />
            <div className="space-y-3">
              <div className="h-4 w-full bg-neutral-200" />
              <div className="h-4 w-5/6 bg-neutral-200" />
              <div className="h-4 w-2/3 bg-neutral-200" />
            </div>
          </div>
        }
      >
        <BlogDetailsContent params={params} />
      </Suspense>
      <Footer />
      <FloatingChat />
    </main>
  );
}
