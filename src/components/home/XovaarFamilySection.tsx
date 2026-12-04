"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useGetCommunityPostsQuery,
  CommunityPostItem,
} from "@/redux/service/community/communityApi";
import { getImageUrl } from "@/lib/utils";

function getWrappedOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 1) return 0;
  let diff = (index - activeIndex) % total;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export default function XovaarFamilySection() {
  const { data: apiData, isLoading } = useGetCommunityPostsQuery();
  const posts: CommunityPostItem[] = Array.isArray(apiData?.data) ? apiData.data : [];

  const [activeIndex, setActiveIndex] = useState(0);
  // 1 = advance forward (slides move right-to-left), -1 = advance backward (slides move left-to-right)
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartX = useRef<number | null>(null);
  const dragDeltaX = useRef<number>(0);

  const total = posts.length;

  // Keep activeIndex in bounds when posts load/change
  useEffect(() => {
    if (total > 0 && activeIndex >= total) {
      setActiveIndex(0);
    }
  }, [total, activeIndex]);

  const stepBy = useCallback(
    (delta: 1 | -1) => {
      if (total <= 1) return;
      setDirection(delta);
      setActiveIndex((prev) => (prev + delta + total) % total);
    },
    [total]
  );

  // Auto-slide one by one in the last dragged/selected direction
  useEffect(() => {
    if (total <= 1 || isDragging) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + direction + total) % total);
    }, 3200);
    return () => clearInterval(timer);
  }, [total, direction, isDragging]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
    dragDeltaX.current = 0;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    dragDeltaX.current = e.clientX - dragStartX.current;
  };

  const handlePointerEnd = () => {
    if (dragStartX.current === null) return;
    const delta = dragDeltaX.current;
    dragStartX.current = null;
    dragDeltaX.current = 0;
    setIsDragging(false);

    // Dragged right -> slide right (-1) and keep auto-playing right
    if (delta > 35) {
      stepBy(-1);
    } else if (delta < -35) {
      // Dragged left -> slide left (+1) and keep auto-playing left
      stepBy(1);
    }
  };

  return (
    <section className="w-full bg-[#fcfbf9] py-10 md:py-16 border-t border-neutral-200/80 overflow-hidden select-none">
      {/* Header Area Centered - Xovaar Community */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 mb-8 md:mb-10 text-center"
      >
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-neutral-950 font-sans">
          Xovaar Community
        </h2>
        <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-1">
          Wear Your Identity . Define Your Style
        </p>
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: 48 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="h-1 bg-[#16A34A] mt-2.5 rounded-full mx-auto"
        />
      </motion.div>

      {/* 1 - 2 - 3 - 2 - 1 Coverflow Slider */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="relative h-[320px] sm:h-[400px] md:h-[440px] flex items-center justify-center">
            <div className="flex items-center justify-center gap-3 sm:gap-5 w-full">
              <div className="hidden md:block w-[150px] h-[220px] bg-neutral-200/60 blur-[2px] animate-pulse rounded-xl" />
              <div className="w-[180px] sm:w-[210px] h-[270px] sm:h-[310px] bg-neutral-200/80 blur-[1px] animate-pulse rounded-xl" />
              <div className="w-[230px] sm:w-[270px] md:w-[300px] h-[310px] sm:h-[380px] md:h-[420px] bg-neutral-300 animate-pulse rounded-2xl shadow-lg" />
              <div className="w-[180px] sm:w-[210px] h-[270px] sm:h-[310px] bg-neutral-200/80 blur-[1px] animate-pulse rounded-xl" />
              <div className="hidden md:block w-[150px] h-[220px] bg-neutral-200/60 blur-[2px] animate-pulse rounded-xl" />
            </div>
          </div>
        ) : total === 0 ? (
          <p className="text-center text-sm text-neutral-500 py-12">
            No community photos available yet.
          </p>
        ) : (
          <div className="relative">
            {/* Stage */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              className="relative h-[330px] sm:h-[410px] md:h-[450px] w-full flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y"
            >
              {posts.map((post, index) => {
                const offset = getWrappedOffset(index, activeIndex, total);
                const absOffset = Math.abs(offset);

                // 1 - 2 - 3 - 2 - 1 visual hierarchy
                let translateX = offset * 100;
                let scale = 1;
                let opacity = 1;
                let blurPx = 0;
                let zIndex = 30;

                if (absOffset === 0) {
                  translateX = 0;
                  scale = 1;
                  opacity = 1;
                  blurPx = 0;
                  zIndex = 30;
                } else if (absOffset === 1) {
                  translateX = offset * 215;
                  scale = 0.82;
                  opacity = 0.72;
                  blurPx = 1.5;
                  zIndex = 20;
                } else if (absOffset === 2) {
                  translateX = offset * 195;
                  scale = 0.66;
                  opacity = 0.42;
                  blurPx = 3.5;
                  zIndex = 10;
                } else {
                  translateX = offset * 180;
                  scale = 0.5;
                  opacity = 0;
                  blurPx = 6;
                  zIndex = 0;
                }

                return (
                  <div
                    key={post.id}
                    onClick={() => {
                      if (offset !== 0 && absOffset <= 2) {
                        setDirection(offset > 0 ? 1 : -1);
                        setActiveIndex(index);
                      }
                    }}
                    style={{
                      transform: `translate3d(${translateX}px, 0, 0) scale(${scale})`,
                      opacity,
                      filter: blurPx > 0 ? `blur(${blurPx}px)` : "none",
                      zIndex,
                      pointerEvents: absOffset <= 2 ? "auto" : "none",
                    }}
                    className="absolute w-[220px] sm:w-[260px] md:w-[295px] aspect-[3/4] rounded-2xl overflow-hidden bg-neutral-200 border border-neutral-200/90 shadow-xl transition-all duration-500 ease-out cursor-pointer"
                  >
                    <Image
                      src={getImageUrl(post?.imageUrl || "")}
                      alt={post?.title || "Xovaar Community"}
                      fill
                      sizes="(max-width: 640px) 220px, 295px"
                      draggable={false}
                      className="object-cover object-top select-none pointer-events-none"
                    />
                    {(post?.title || post?.subtitle) && absOffset === 0 && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 text-white">
                        {post?.title && (
                          <p className="text-sm font-bold leading-tight">{post.title}</p>
                        )}
                        {post?.subtitle && (
                          <p className="text-[11px] text-neutral-200 mt-0.5">{post.subtitle}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Navigation Arrows */}
            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => stepBy(-1)}
                  aria-label="Previous slide"
                  className="absolute left-1 sm:left-4 top-1/2 -translate-y-1/2 z-40 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-neutral-900 shadow-md border border-neutral-200 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => stepBy(1)}
                  aria-label="Next slide"
                  className="absolute right-1 sm:right-4 top-1/2 -translate-y-1/2 z-40 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-neutral-900 shadow-md border border-neutral-200 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
