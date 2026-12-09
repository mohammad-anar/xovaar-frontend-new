import React, { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import FloatingChat from "@/components/chat/FloatingChat";
import ProductDetailsClient from "./ProductDetailsClient";
import ProductDetailSkeleton from "@/components/skeleton/ProductDetailSkeleton";
import { getImageUrl } from "@/lib/utils";
import {
  buildProductSeo,
  SHARE_IMAGE_PATH,
  SITE_NAME,
  SITE_URL,
  type SeoProductInput,
} from "@/lib/seo";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.xovaar.com/api/v1";

async function fetchProductForSeo(id: string): Promise<SeoProductInput | null> {
  try {
    const res = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`, {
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
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProductForSeo(id);
  const { seoTitle, seoDescription, canonicalUrl, productKeywords } = buildProductSeo(product, id);

  return {
    title: product?.title || "Product Details",
    description: seoDescription,
    keywords: productKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url: canonicalUrl,
      siteName: SITE_NAME,
      images: [
        {
          url: SHARE_IMAGE_PATH,
          width: 512,
          height: 512,
          alt: seoTitle,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDescription,
      images: [SHARE_IMAGE_PATH],
    },
    other: {
      "product:price:currency": "BDT",
      ...(typeof product?.price === "number" ? { "product:price:amount": String(product.price) } : {}),
      "product:availability": product?.inStock === false ? "out of stock" : "in stock",
      "product:brand": SITE_NAME,
    },
  };
}

async function ProductPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await fetchProductForSeo(id);
  const { seoDescription, canonicalUrl, categoryName } = buildProductSeo(product, id);

  const productImages =
    product?.images && product.images.length > 0
      ? product.images.map((img) => getImageUrl(img))
      : product?.imageUrl
      ? [getImageUrl(product.imageUrl)]
      : [`${SITE_URL}${SHARE_IMAGE_PATH}`];

  const jsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product?.title || `${SITE_NAME} Streetwear`,
    image: productImages,
    description: seoDescription,
    category: categoryName,
    ...(product?.sku ? { sku: product.sku } : {}),
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    offers: {
      "@type": "Offer",
      url: canonicalUrl,
      priceCurrency: "BDT",
      price: typeof product?.price === "number" ? product.price : 1250,
      availability:
        product?.inStock === false
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
      seller: {
        "@type": "Organization",
        name: SITE_NAME,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailsClient productId={id} />
    </>
  );
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="min-h-screen flex flex-col bg-white">
      {/* Top Main Navbar */}
      <Navbar />

      {/* Product Details Section */}
      <Suspense fallback={<ProductDetailSkeleton />}>
        <ProductPageContent params={params} />
      </Suspense>

      {/* Website Footer (hidden on mobile view for product details) */}
      <div className="hidden md:block">
        <Footer />
      </div>

      {/* Floating Chat Bubble */}
      <FloatingChat />
    </main>
  );
}
