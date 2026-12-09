"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ProductItem,
  useGetNewArrivalsQuery,
} from "@/redux/service/product/productApi";
import { ProductCardSkeleton } from "@/components/skeleton";
import { getImageUrl } from "@/lib/utils";

export default function BestSalesSlider() {
  const { data: apiData, isLoading } = useGetNewArrivalsQuery();
  const products: ProductItem[] = Array.isArray(apiData?.data) ? apiData.data : [];

  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  // -1 = cards move left (default), +1 = cards move right
  const directionRef = useRef<-1 | 1>(-1);
  const pointerDownRef = useRef(false);
  const dragStartX = useRef(0);
  const dragStartOffset = useRef(0);
  const hasDragged = useRef(false);

  const shouldSlide = products.length >= 4;
  // 4 copies ensure seamless infinite loop at any viewport width
  const displayProducts = shouldSlide
    ? [...products, ...products, ...products, ...products]
    : products;

  const normalizeOffset = (nextOffset: number, oneSetWidth: number) => {
    if (oneSetWidth <= 0) return 0;
    let val = nextOffset % oneSetWidth;
    if (val > 0) val -= oneSetWidth;
    return val;
  };

  // Infinite smooth auto-scroll loop using GPU translate3d
  useEffect(() => {
    if (!shouldSlide || isPaused || isDragging) return;

    let rafId: number;
    let lastTime = performance.now();
    const speedPxPerSec = 95;

    const tick = (now: number) => {
      const track = trackRef.current;
      if (track) {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const oneSetWidth = track.scrollWidth / 4;
        if (oneSetWidth > 0) {
          offsetRef.current = normalizeOffset(
            offsetRef.current + directionRef.current * speedPxPerSec * dt,
            oneSetWidth
          );
          track.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shouldSlide, isPaused, isDragging, displayProducts.length]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!shouldSlide) return;
    pointerDownRef.current = true;
    hasDragged.current = false;
    dragStartX.current = e.clientX;
    dragStartOffset.current = offsetRef.current;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current || !trackRef.current) return;
    const dx = e.clientX - dragStartX.current;
    if (!hasDragged.current && Math.abs(dx) > 6) {
      hasDragged.current = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }

    if (!hasDragged.current) return;

    // Remember user's drag direction for continuous auto-scroll after release
    directionRef.current = dx > 0 ? 1 : -1;

    const oneSetWidth = trackRef.current.scrollWidth / 4;
    if (oneSetWidth > 0) {
      offsetRef.current = normalizeOffset(
        dragStartOffset.current + dx,
        oneSetWidth
      );
      trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerDownRef.current = false;
    if (isDragging) {
      setIsDragging(false);
    }
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
  };

  return (
    <section className="w-full bg-[#fbfbfa] py-8 md:py-12 border-b border-neutral-200/80 overflow-hidden select-none">
      {/* Section Header - NEW ARRIVAL */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 mb-6 md:mb-8 text-center"
      >
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-neutral-950 font-sans">
          NEW ARRIVAL
        </h2>
        <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-1 max-w-xl mx-auto">
          Fresh Drops. Fresh Style. Discover the latest styles, curated to define your identity.
        </p>
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: 48 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="h-1 bg-[#16A34A] mx-auto mt-2.5 rounded-full"
        />
      </motion.div>

      {/* Card Slider / Centered Grid Area */}
      <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="flex gap-4 sm:gap-6 overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-[240px] sm:w-[270px] md:w-[285px] shrink-0">
                <ProductCardSkeleton />
              </div>
            ))}
          </div>
        ) : displayProducts.length === 0 ? (
          <p className="text-center text-xs text-neutral-500 py-8">
            No new arrivals available yet.
          </p>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            onMouseEnter={() => shouldSlide && setIsPaused(true)}
            onMouseLeave={() => shouldSlide && setIsPaused(false)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onDragStart={(e) => e.preventDefault()}
            className={
              shouldSlide
                ? "relative w-full overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y"
                : "relative w-full"
            }
          >
            <div
              ref={trackRef}
              className={
                shouldSlide
                  ? "flex w-max items-stretch will-change-transform"
                  : "flex flex-wrap items-stretch justify-center gap-4 sm:gap-6"
              }
            >
              {displayProducts.map((product, idx) => {
                const primaryImage = getImageUrl(
                  product?.imageUrl || product?.images?.[0] || "/products/product-1.jpg"
                );
                const secondaryImage = getImageUrl(
                  product?.images && product?.images.length > 1
                    ? product?.images[1]
                    : product?.imageUrl || "/products/product-1.jpg"
                );

                return (
                  <Link
                    key={`slider-card-${product?.id}-${idx}`}
                    href={
                      product?.slug
                        ? `/product/${product.slug}`
                        : product?.id
                          ? `/product/${product.id}`
                          : "/shop"
                    }
                    onClick={(e) => {
                      if (hasDragged.current) {
                        e.preventDefault();
                      }
                    }}
                    draggable={false}
                    className={`group w-[240px] sm:w-[270px] md:w-[285px] shrink-0 bg-white border border-neutral-200/90 rounded-[20px] overflow-hidden shadow-2xs hover:shadow-lg transition-shadow duration-300 flex flex-col justify-between cursor-pointer ${
                      shouldSlide ? "mr-4 sm:mr-6" : ""
                    }`}
                  >
                    {/* Product Image Area with Slide-Up Close Shot on Hover */}
                    <div className="relative w-full aspect-[4/3.8] bg-[#f5f5f7] overflow-hidden border-b border-neutral-100">
                      <Image
                        src={primaryImage}
                        alt={product?.title}
                        fill
                        sizes="(max-width: 640px) 210px, 260px"
                        unoptimized={primaryImage?.startsWith("data:")}
                        draggable={false}
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-105 select-none p-2 sm:p-3 pointer-events-none"
                      />

                      {secondaryImage && secondaryImage !== primaryImage && (
                        <div className="absolute inset-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out will-change-transform overflow-hidden z-1 bg-[#f5f5f7]">
                          <Image
                            src={secondaryImage}
                            alt={`${product?.title} close view`}
                            fill
                            sizes="(max-width: 640px) 210px, 260px"
                            unoptimized={secondaryImage?.startsWith("data:")}
                            draggable={false}
                            className="object-cover object-center scale-110 transition-transform duration-700 ease-out select-none p-2 sm:p-3 pointer-events-none"
                          />
                        </div>
                      )}

                      {product?.freeDelivery && (
                        <span className="absolute top-3 left-3 bg-emerald-800 text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-xs shadow-xs z-10">
                          Free Delivery
                        </span>
                      )}
                    </div>

                    {/* Card Content */}
                    <div className="p-4 sm:p-4.5 flex flex-col justify-between flex-1">
                      <h3
                        className="text-[13.5px] sm:text-[14.5px] font-bold text-neutral-900 group-hover:text-[#16A34A] transition-colors line-clamp-1"
                        title={product?.title}
                      >
                        {product?.title}
                      </h3>

                      <div className="flex items-center justify-between gap-2 mt-3 pt-0.5">
                        <div className="flex items-baseline gap-2">
                          <span className="text-[16px] sm:text-[17px] font-extrabold text-neutral-950 tracking-tight">
                            ৳ {product?.price?.toLocaleString()}
                          </span>
                          {product?.originalPrice &&
                            product?.originalPrice > product?.price && (
                              <span className="text-xs text-neutral-400 line-through font-normal">
                                ৳ {product?.originalPrice?.toLocaleString()}
                              </span>
                            )}
                        </div>

                        <span className="bg-[#e6f4ea] text-[#137333] text-[11px] font-medium px-2.5 py-0.5 rounded-md shrink-0">
                          {product?.inStock !== false ? "In Stock" : "Out of Stock"}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
