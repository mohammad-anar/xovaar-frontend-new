"use client";

import React, { useState, useRef } from "react";
import {
  FileText,
  Plus,
  Edit2,
  Trash2,
  Upload,
  Loader2,
  X,
  CheckCircle2,
  ExternalLink,
  Search,
} from "lucide-react";
import Link from "next/link";
import {
  useGetAllBlogsAdminQuery,
  useCreateBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogMutation,
  useUploadBlogMediaMutation,
  BlogItem,
} from "@/redux/service/blog/blogApi";
import BlogRichTextEditor from "@/components/admin/BlogRichTextEditor";
import TableSkeleton from "@/components/skeleton/TableSkeleton";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { getImageUrl, getErrorMessage } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminBlogsPage() {
  const { data: apiResponse, isLoading, refetch } = useGetAllBlogsAdminQuery();
  const [createBlog, { isLoading: isCreating }] = useCreateBlogMutation();
  const [updateBlog, { isLoading: isUpdating }] = useUpdateBlogMutation();
  const [deleteBlog, { isLoading: isDeleting }] = useDeleteBlogMutation();
  const [uploadMedia, { isLoading: isUploadingCover }] = useUploadBlogMediaMutation();

  const blogs: BlogItem[] = Array.isArray(apiResponse?.data) ? apiResponse.data : [];
  const isSaving = isCreating || isUpdating;

  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);

  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  const coverFileRef = useRef<HTMLInputElement>(null);

  const openCreateModal = () => {
    setEditingBlog(null);
    setTitle("");
    setShortDescription("");
    setCoverImage("");
    setContent("");
    setTagsInput("");
    setMetaTitle("");
    setMetaDescription("");
    setIsPublished(true);
    setIsModalOpen(true);
  };

  const openEditModal = (blog: BlogItem) => {
    setEditingBlog(blog);
    setTitle(blog?.title || "");
    setShortDescription(blog?.shortDescription || "");
    setCoverImage(blog?.coverImage || "");
    setContent(blog?.content || "");
    setTagsInput((blog?.tags || []).join(", "));
    setMetaTitle(blog?.metaTitle || "");
    setMetaDescription(blog?.metaDescription || "");
    setIsPublished(blog?.isPublished ?? true);
    setIsModalOpen(true);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPG, PNG, WebP)");
      e.target.value = "";
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadMedia(formData).unwrap();
      if (res?.data?.mediaUrl) {
        setCoverImage(res.data.mediaUrl);
        toast.success("Cover image uploaded!");
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to upload cover image"));
    } finally {
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || isUploadingCover) return;

    if (!title.trim() || title.trim().length < 3) {
      toast.error("Blog title must be at least 3 characters");
      return;
    }
    if (!shortDescription.trim() || shortDescription.trim().length < 10) {
      toast.error("Short description must be at least 10 characters");
      return;
    }
    if (!coverImage.trim()) {
      toast.error("Please upload a blog cover image");
      return;
    }
    if (!content.trim() || content.replace(/<[^>]+>/g, "").trim().length < 5) {
      toast.error("Please write some blog content");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      if (editingBlog) {
        await updateBlog({
          id: editingBlog.id,
          title: title.trim(),
          shortDescription: shortDescription.trim(),
          coverImage: coverImage.trim(),
          content,
          tags,
          metaTitle: metaTitle.trim() || null,
          metaDescription: metaDescription.trim() || null,
          isPublished,
        }).unwrap();
        toast.success("Blog post updated successfully!");
      } else {
        await createBlog({
          title: title.trim(),
          shortDescription: shortDescription.trim(),
          coverImage: coverImage.trim(),
          content,
          tags,
          metaTitle: metaTitle.trim() || null,
          metaDescription: metaDescription.trim() || null,
          isPublished,
        }).unwrap();
        toast.success("Blog post published successfully!");
      }
      refetch();
      setIsModalOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save blog post"));
    }
  };

  const confirmDeleteBlog = async () => {
    if (!deleteTarget || isDeleting) return;
    try {
      await deleteBlog(deleteTarget.id).unwrap();
      toast.success("Blog post deleted");
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete blog post"));
    }
  };

  const handleTogglePublish = async (blog: BlogItem) => {
    try {
      await updateBlog({
        id: blog.id,
        isPublished: !blog.isPublished,
      }).unwrap();
      toast.success(`Blog marked as ${!blog.isPublished ? "Published" : "Draft"}`);
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update status"));
    }
  };

  const filteredBlogs = blogs.filter(
    (b) =>
      !searchTerm.trim() ||
      (b?.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b?.shortDescription || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white border border-neutral-200/90 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#166534]">
            SEO Content &amp; Editorial
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight uppercase mt-0.5 flex items-center gap-2">
            <FileText size={22} />
            <span>Blog Management ({filteredBlogs.length})</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1 font-medium">
            Publish SEO-optimized announcements, product drops, lookbooks, and brand stories with rich HTML media.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="bg-[#166534] hover:bg-[#14532d] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 transition-colors flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
        >
          <Plus size={16} />
          <span>Write New Blog</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-neutral-200/90 p-4 flex items-center justify-between gap-3 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search blogs by title or summary..."
            className="w-full bg-[#fbf9f6] border border-neutral-200 pl-9 pr-4 py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
          />
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <TableSkeleton rows={5} columns={5} hasThumbnails={true} />
      ) : filteredBlogs.length === 0 ? (
        <div className="bg-white border border-neutral-200/90 py-16 text-center text-neutral-500">
          <FileText size={36} className="mx-auto mb-2 opacity-40" />
          <p className="text-sm font-semibold text-neutral-800">No Blog Posts Yet</p>
          <p className="text-xs text-neutral-500 mt-1">
            Click &ldquo;Write New Blog&rdquo; to publish your first SEO article.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200/90 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#faf6f2] text-neutral-600 uppercase tracking-wider text-[10px] font-bold border-b border-neutral-200">
                <tr>
                  <th className="py-3.5 px-4">Article</th>
                  <th className="py-3.5 px-4">Tags</th>
                  <th className="py-3.5 px-4">Published Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredBlogs.map((blog) => (
                  <tr key={blog.id} className="hover:bg-neutral-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-16 h-12 bg-neutral-100 shrink-0 border border-neutral-200 overflow-hidden">
                          <img
                            src={getImageUrl(blog?.coverImage || "")}
                            alt={blog?.title || "Blog cover"}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="max-w-sm">
                          <div className="font-bold text-neutral-900 line-clamp-1">
                            {blog?.title}
                          </div>
                          <div className="text-[11px] text-neutral-500 line-clamp-1 mt-0.5">
                            {blog?.shortDescription}
                          </div>
                          <div className="text-[10px] font-mono text-neutral-400 mt-0.5">
                            /blogs/{blog?.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {(blog?.tags || []).length > 0 ? (
                          blog.tags!.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="bg-neutral-100 text-neutral-700 text-[10px] font-semibold px-2 py-0.5 rounded"
                            >
                              #{tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-neutral-400">—</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-neutral-600">
                      {blog?.createdAt
                        ? new Date(blog.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleTogglePublish(blog)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-colors ${
                          blog?.isPublished
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                        }`}
                      >
                        <CheckCircle2 size={12} />
                        <span>{blog?.isPublished ? "Published" : "Draft"}</span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      {blog?.isPublished && (
                        <Link
                          href={`/blogs/${blog.slug}`}
                          target="_blank"
                          className="inline-flex p-1.5 text-neutral-500 hover:text-[#166534] hover:bg-emerald-50 rounded transition-colors"
                          title="View Live Blog"
                        >
                          <ExternalLink size={15} />
                        </Link>
                      )}
                      <button
                        onClick={() => openEditModal(blog)}
                        className="p-1.5 text-neutral-500 hover:text-black hover:bg-neutral-100 rounded transition-colors cursor-pointer"
                        title="Edit Blog"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget({ id: blog.id, title: blog.title })}
                        className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                        title="Delete Blog"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Blog Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 max-w-4xl w-full p-6 sm:p-8 shadow-2xl max-h-[94vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100 mb-6">
              <h3 className="text-base font-extrabold uppercase tracking-tight text-neutral-900">
                {editingBlog ? "Edit Blog Post" : "Publish New SEO Blog Post"}
              </h3>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setIsModalOpen(false)}
                className="text-neutral-400 hover:text-black p-1 disabled:opacity-40 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Blog Title */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1">
                  Blog Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. XOVAAR Winter Drop 2026: Heavyweight Fleece Hoodies"
                  className="w-full bg-[#fbf9f6] border border-neutral-200 px-3.5 py-2.5 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
                />
              </div>

              {/* Short Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1">
                  Short Description (Shown on All Blogs &amp; SEO Meta) *
                </label>
                <textarea
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Write a concise 1-2 sentence summary for readers and search engines..."
                  className="w-full bg-[#fbf9f6] border border-neutral-200 px-3.5 py-2 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900 resize-none"
                />
              </div>

              {/* Cover Image + Tags + Publish */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1">
                    Cover Image *
                  </label>
                  <input
                    ref={coverFileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCoverUpload}
                    className="hidden"
                  />
                  {coverImage ? (
                    <div className="relative w-full h-36 bg-neutral-100 border border-neutral-200 overflow-hidden group">
                      <img
                        src={getImageUrl(coverImage)}
                        alt="Blog cover"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          type="button"
                          disabled={isUploadingCover}
                          onClick={() => coverFileRef.current?.click()}
                          className="bg-white text-neutral-900 text-[11px] font-bold uppercase px-3 py-1.5 rounded cursor-pointer"
                        >
                          {isUploadingCover ? "Uploading..." : "Change Cover"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isUploadingCover}
                      onClick={() => coverFileRef.current?.click()}
                      className="w-full h-36 border-2 border-dashed border-neutral-300 hover:border-[#166534] flex flex-col items-center justify-center gap-2 text-xs font-bold text-neutral-700 cursor-pointer"
                    >
                      {isUploadingCover ? (
                        <Loader2 size={20} className="animate-spin text-[#166534]" />
                      ) : (
                        <Upload size={20} className="text-[#166534]" />
                      )}
                      <span>
                        {isUploadingCover ? "Uploading Cover..." : "Upload Cover Image"}
                      </span>
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1">
                      Tags (Comma Separated)
                    </label>
                    <input
                      type="text"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="e.g. Streetwear, New Drop, Hoodie, Event"
                      className="w-full bg-[#fbf9f6] border border-neutral-200 px-3 py-2 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1">
                      SEO Meta Title (Optional)
                    </label>
                    <input
                      type="text"
                      value={metaTitle}
                      onChange={(e) => setMetaTitle(e.target.value)}
                      placeholder="Defaults to Blog Title"
                      className="w-full bg-[#fbf9f6] border border-neutral-200 px-3 py-2 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      className="w-4 h-4 accent-[#166534]"
                    />
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                      Publish Immediately (Visible on /blogs &amp; Sitemap)
                    </span>
                  </label>
                </div>
              </div>

              {/* SEO Meta Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1">
                  SEO Meta Description (Optional)
                </label>
                <input
                  type="text"
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Defaults to Short Description"
                  className="w-full bg-[#fbf9f6] border border-neutral-200 px-3.5 py-2 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
                />
              </div>

              {/* Blog Rich Text Editor */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1.5">
                  Blog Details &amp; Media (Rich Text HTML Editor) *
                </label>
                <BlogRichTextEditor value={content} onChange={setContent} />
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-neutral-100">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-neutral-300 text-xs font-bold uppercase tracking-wider text-neutral-700 hover:bg-neutral-100 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isUploadingCover}
                  className="px-6 py-2 bg-[#166534] hover:bg-[#14532d] text-xs font-bold uppercase tracking-wider text-white transition-colors inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {isSaving && <Loader2 size={14} className="animate-spin" />}
                  <span>
                    {isSaving
                      ? "Saving..."
                      : editingBlog
                        ? "Update Blog"
                        : "Publish Blog"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Blog Post?"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title || ""}"?`}
        isLoading={isDeleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteBlog}
      />
    </div>
  );
}
