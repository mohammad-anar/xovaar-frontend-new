"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Calendar, User, ChevronRight } from "lucide-react";
import { useGetBlogBySlugOrIdQuery, BlogItem } from "@/redux/service/blog/blogApi";
import { getImageUrl } from "@/lib/utils";

export default function BlogDetailsClient({
  slug,
  initialBlog,
}: {
  slug: string;
  initialBlog?: BlogItem | null;
}) {
  const { data: apiData, isLoading } = useGetBlogBySlugOrIdQuery(slug);
  const blog: BlogItem | null = apiData?.data || initialBlog || null;

  if (isLoading && !blog) {
    return (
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
    );
  }

  if (!blog) {
    return (
      <div className="max-w-3xl mx-auto w-full px-4 py-20 text-center">
        <h1 className="text-2xl font-black text-neutral-900">Blog Post Not Found</h1>
        <p className="text-sm text-neutral-500 mt-2 mb-6">
          This article may have been moved or unpublished.
        </p>
        <Link
          href="/blogs"
          className="inline-flex items-center gap-2 bg-neutral-900 text-white text-xs font-bold uppercase tracking-wider px-6 py-3"
        >
          <ArrowLeft size={14} />
          <span>Back to All Blogs</span>
        </Link>
      </div>
    );
  }

  return (
    <article className="flex-1 w-full bg-white py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-neutral-500 mb-6 font-medium">
          <Link href="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <ChevronRight size={13} className="text-neutral-400" />
          <Link href="/blogs" className="hover:text-black transition-colors">
            Blogs
          </Link>
          <ChevronRight size={13} className="text-neutral-400" />
          <span className="text-neutral-900 font-semibold truncate max-w-[220px] sm:max-w-md">
            {blog?.title}
          </span>
        </nav>

        {/* Tags */}
        {(blog?.tags || []).length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {blog.tags!.map((tag) => (
              <span
                key={tag}
                className="bg-[#f0fdf4] text-[#166534] border border-[#bbf7d0] text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Headline */}
        <h1 className="text-2xl sm:text-4xl font-black text-neutral-950 leading-tight tracking-tight">
          {blog?.title}
        </h1>

        <p className="text-sm sm:text-base text-neutral-600 mt-3 leading-relaxed">
          {blog?.shortDescription}
        </p>

        {/* Meta Row */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500 mt-5 pb-6 border-b border-neutral-200">
          <span className="inline-flex items-center gap-1.5 font-semibold text-neutral-700">
            <User size={13} className="text-[#166534]" />
            {blog?.authorName || "XOVAAR Editorial"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar size={13} className="text-[#166534]" />
            {blog?.createdAt
              ? new Date(blog.createdAt).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })
              : ""}
          </span>
        </div>

        {/* Cover Image */}
        {blog?.coverImage && (
          <div className="relative w-full aspect-[16/9] bg-neutral-100 my-7 border border-neutral-200 overflow-hidden">
            <Image
              src={getImageUrl(blog.coverImage)}
              alt={blog?.title || "Blog cover"}
              fill
              priority
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover object-center"
            />
          </div>
        )}

        {/* Full HTML Content (with images & videos) */}
        <div
          className="prose prose-neutral max-w-none text-sm sm:text-base text-neutral-800 leading-relaxed space-y-4 [&>h2]:text-xl [&>h2]:sm:text-2xl [&>h2]:font-extrabold [&>h2]:text-neutral-950 [&>h2]:pt-4 [&>h3]:text-lg [&>h3]:font-bold [&>h3]:text-neutral-900 [&>h3]:pt-3 [&>ul]:list-disc [&>ul]:pl-6 [&>ol]:list-decimal [&>ol]:pl-6 [&>blockquote]:border-l-4 [&>blockquote]:border-[#166534] [&>blockquote]:pl-4 [&>blockquote]:italic [&>blockquote]:text-neutral-600 [&_a]:text-[#166534] [&_a]:underline [&_img]:rounded-lg [&_img]:max-w-full [&_img]:my-5 [&_video]:w-full [&_video]:rounded-lg [&_video]:my-5 [&_iframe]:w-full [&_iframe]:aspect-video [&_iframe]:rounded-lg [&_iframe]:my-5"
          dangerouslySetInnerHTML={{ __html: blog?.content || "" }}
        />

        {/* Back to All Blogs */}
        <div className="mt-12 pt-6 border-t border-neutral-200 flex items-center justify-between">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-800 hover:text-[#166534] transition-colors"
          >
            <ArrowLeft size={14} />
            <span>All Blog Posts</span>
          </Link>
          <Link
            href="/shop"
            className="bg-[#166534] hover:bg-[#14532d] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 transition-colors"
          >
            Explore Collection
          </Link>
        </div>
      </div>
    </article>
  );
}
