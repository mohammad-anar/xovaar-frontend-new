"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, Calendar, ArrowRight, FileText } from "lucide-react";
import { useGetBlogsQuery, BlogItem } from "@/redux/service/blog/blogApi";
import { getImageUrl } from "@/lib/utils";

export default function BlogsClient() {
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");

  const { data: apiData, isLoading } = useGetBlogsQuery({
    search: search.trim() || undefined,
    tag: selectedTag !== "All" ? selectedTag : undefined,
    limit: 50,
  });

  const blogs: BlogItem[] = Array.isArray(apiData?.data) ? apiData.data : [];

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    blogs.forEach((b) => (b?.tags || []).forEach((t) => tagSet.add(t)));
    return ["All", ...Array.from(tagSet)];
  }, [blogs]);

  return (
    <div className="flex-1 w-full bg-white">
      {/* Header Banner */}
      <section className="bg-[#fdfaf5] border-b border-neutral-200/80 py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1440px] mx-auto text-center">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#166534]">
            XOVAAR Editorial
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-neutral-950 mt-1">
            XOVAAR Journal &amp; Blog
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 mt-2 max-w-2xl mx-auto">
            New product drops, streetwear culture, fabric craftsmanship, and upcoming brand events.
          </p>

          {/* Search & Tag Filters */}
          <div className="mt-6 max-w-xl mx-auto">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles, drops, or events..."
                className="w-full bg-white border border-neutral-300 pl-10 pr-4 py-2.5 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          {allTags.length > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                    selectedTag === tag
                      ? "bg-neutral-900 text-white border-neutral-900"
                      : "bg-white text-neutral-600 border-neutral-300 hover:border-neutral-900"
                  }`}
                >
                  {tag === "All" ? "All Posts" : `#${tag}`}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Blog Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="border border-neutral-200 bg-white overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] bg-neutral-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-neutral-200" />
                  <div className="h-5 w-4/5 bg-neutral-300" />
                  <div className="h-3 w-full bg-neutral-200" />
                  <div className="h-3 w-2/3 bg-neutral-200" />
                </div>
              </div>
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-neutral-200">
            <FileText size={36} className="mx-auto text-neutral-300 mb-3" />
            <h2 className="text-base font-bold text-neutral-900">No blog posts found</h2>
            <p className="text-xs text-neutral-500 mt-1">
              Check back soon for new drops, events, and stories from XOVAAR.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {blogs.map((blog) => (
              <article
                key={blog.id}
                className="group bg-white border border-neutral-200/90 hover:border-neutral-900 transition-all duration-300 flex flex-col overflow-hidden shadow-2xs hover:shadow-md"
              >
                <Link
                  href={`/blogs/${blog.slug}`}
                  className="relative aspect-[16/10] w-full bg-neutral-100 overflow-hidden block"
                >
                  <Image
                    src={getImageUrl(blog?.coverImage || "")}
                    alt={blog?.title || "XOVAAR Blog"}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={12} className="text-[#166534]" />
                        {blog?.createdAt
                          ? new Date(blog.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : ""}
                      </span>
                      {(blog?.tags || []).length > 0 && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#166534]">
                          #{blog.tags![0]}
                        </span>
                      )}
                    </div>

                    <Link href={`/blogs/${blog.slug}`}>
                      <h2 className="text-base sm:text-lg font-extrabold text-neutral-950 group-hover:text-[#166534] transition-colors line-clamp-2 leading-snug">
                        {blog?.title}
                      </h2>
                    </Link>

                    <p className="text-xs text-neutral-600 line-clamp-3 leading-relaxed">
                      {blog?.shortDescription}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-neutral-100">
                    <Link
                      href={`/blogs/${blog.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-900 group-hover:text-[#166534] transition-colors"
                    >
                      <span>Read Article</span>
                      <ArrowRight
                        size={13}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
