import React, { Suspense } from "react";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import FloatingChat from "@/components/chat/FloatingChat";
import ProductDetailsClient from "./ProductDetailsClient";
import ProductDetailSkeleton from "@/components/skeleton/ProductDetailSkeleton";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const title = "Product Details | XOVAAR";
  const description =
    "Signature contemporary streetwear engineered with heavyweight fabric by XOVAAR.";
  const imageUrl = "/og-image.png";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://xovaar.com/product/${id}`,
      siteName: "XOVAAR",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 1200,
          alt: "XOVAAR Fashion",
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    other: {
      "product:price:currency": "BDT",
      "product:availability": "in stock",
      "product:brand": "XOVAAR",
    },
  };
}

async function ProductPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const jsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: "XOVAAR Contemporary Fashion",
    image: ["https://xovaar.com/og-image.png"],
    description: "Signature contemporary streetwear engineered by XOVAAR.",
    brand: {
      "@type": "Brand",
      name: "XOVAAR",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "BDT",
      price: 1250,
      availability: "https://schema.org/InStock",
      seller: {
        "@type": "Organization",
        name: "XOVAAR",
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

      {/* Website Footer */}
      <Footer />

      {/* Floating Chat Bubble */}
      <FloatingChat />
    </main>
  );
}
