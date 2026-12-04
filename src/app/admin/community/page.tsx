"use client";

import React, { useState, useRef } from "react";
import {
  Camera,
  Plus,
  Trash2,
  Edit2,
  Upload,
  Loader2,
  X,
  CheckCircle2,
  Image as ImageIcon,
} from "lucide-react";
import {
  useGetAllCommunityAdminQuery,
  useCreateCommunityPostMutation,
  useUpdateCommunityPostMutation,
  useDeleteCommunityPostMutation,
  useUploadCommunityImageMutation,
  CommunityPostItem,
} from "@/redux/service/community/communityApi";
import TableSkeleton from "@/components/skeleton/TableSkeleton";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { getImageUrl, getErrorMessage } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminCommunityPage() {
  const { data: apiResponse, isLoading, refetch } = useGetAllCommunityAdminQuery();
  const [createPost, { isLoading: isCreating }] = useCreateCommunityPostMutation();
  const [updatePost, { isLoading: isUpdating }] = useUpdateCommunityPostMutation();
  const [deletePost, { isLoading: isDeleting }] = useDeleteCommunityPostMutation();
  const [uploadImage, { isLoading: isUploading }] = useUploadCommunityImageMutation();

  const posts: CommunityPostItem[] = Array.isArray(apiResponse?.data) ? apiResponse.data : [];
  const isSaving = isCreating || isUpdating;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<CommunityPostItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title?: string | null } | null>(null);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [order, setOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const openCreateModal = () => {
    setEditingPost(null);
    setTitle("");
    setSubtitle("");
    setImageUrl("");
    setOrder(posts.length);
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (post: CommunityPostItem) => {
    setEditingPost(post);
    setTitle(post?.title || "");
    setSubtitle(post?.subtitle || "");
    setImageUrl(post?.imageUrl || "");
    setOrder(post?.order ?? 0);
    setIsActive(post?.isActive ?? true);
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file (JPG, PNG, WebP)");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await uploadImage(formData).unwrap();
      if (res?.data?.imageUrl) {
        setImageUrl(res.data.imageUrl);
        toast.success("Community image uploaded!");
      }
    } catch (err: any) {
      toast.error(getErrorMessage(err, "Image upload failed"));
    } finally {
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || isUploading) return;

    if (!imageUrl.trim()) {
      toast.error("Please upload a community image");
      return;
    }

    try {
      if (editingPost) {
        await updatePost({
          id: editingPost.id,
          title: title.trim() || null,
          subtitle: subtitle.trim() || null,
          imageUrl: imageUrl.trim(),
          order: Number(order) || 0,
          isActive,
        }).unwrap();
        toast.success("Community post updated!");
      } else {
        await createPost({
          title: title.trim() || null,
          subtitle: subtitle.trim() || null,
          imageUrl: imageUrl.trim(),
          order: Number(order) || 0,
          isActive,
        }).unwrap();
        toast.success("Community post added!");
      }
      refetch();
      setIsModalOpen(false);
    } catch (err: any) {
      toast.error(getErrorMessage(err, "Failed to save community post"));
    }
  };

  const handleDelete = (id: string, postTitle?: string | null) => {
    setDeleteTarget({ id, title: postTitle });
  };

  const confirmDeletePost = async () => {
    if (!deleteTarget || isDeleting) return;
    try {
      await deletePost(deleteTarget.id).unwrap();
      toast.success("Community post deleted");
      setDeleteTarget(null);
      refetch();
    } catch (err: any) {
      toast.error(getErrorMessage(err, "Failed to delete community post"));
    }
  };

  const handleToggleActive = async (post: CommunityPostItem) => {
    try {
      await updatePost({
        id: post.id,
        isActive: !post.isActive,
      }).unwrap();
      toast.success(`Post marked as ${!post.isActive ? "Active" : "Inactive"}`);
      refetch();
    } catch (err: any) {
      toast.error(getErrorMessage(err, "Failed to update status"));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-neutral-200/90 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#166534]">
            Community Gallery
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight uppercase mt-0.5 flex items-center gap-2">
            <Camera size={22} />
            <span>Xovaar Community ({posts.length})</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1 font-medium">
            Upload, edit, reorder, and manage photos shown in the homepage Xovaar Community slider.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="bg-[#166534] hover:bg-[#14532d] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 transition-colors flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
        >
          <Plus size={16} />
          <span>Add Community Photo</span>
        </button>
      </div>

      {/* Table */}
      {isLoading ? (
        <TableSkeleton rows={5} columns={5} hasThumbnails={true} />
      ) : posts.length === 0 ? (
        <div className="bg-white border border-neutral-200/90 py-16 text-center text-neutral-500">
          <ImageIcon size={36} className="mx-auto mb-2 opacity-40" />
          <p className="text-sm font-semibold text-neutral-800">No Community Photos Yet</p>
          <p className="text-xs text-neutral-500 mt-1">
            Add your first community photo to display it on the homepage slider.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200/90 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#faf6f2] text-neutral-600 uppercase tracking-wider text-[10px] font-bold border-b border-neutral-200">
                <tr>
                  <th className="py-3.5 px-4">Photo</th>
                  <th className="py-3.5 px-4">Title / Caption</th>
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-neutral-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="relative w-14 h-18 bg-neutral-100 border border-neutral-200 overflow-hidden">
                        <img
                          src={getImageUrl(post?.imageUrl || "")}
                          alt={post?.title || "Community photo"}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-neutral-900">
                        {post?.title || "—"}
                      </div>
                      {post?.subtitle && (
                        <div className="text-[11px] text-neutral-500 mt-0.5 line-clamp-1">
                          {post.subtitle}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-neutral-600">
                      {post?.order ?? 0}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleActive(post)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-colors ${
                          post?.isActive
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                        }`}
                      >
                        <CheckCircle2 size={12} />
                        <span>{post?.isActive ? "Active" : "Inactive"}</span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(post)}
                        className="p-1.5 text-neutral-500 hover:text-black hover:bg-neutral-100 rounded transition-colors cursor-pointer"
                        title="Edit"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(post.id, post?.title)}
                        className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                        title="Delete"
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

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100 mb-5">
              <h3 className="text-base font-extrabold uppercase tracking-tight text-neutral-900">
                {editingPost ? "Edit Community Photo" : "Add Community Photo"}
              </h3>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setIsModalOpen(false)}
                className="text-neutral-400 hover:text-black p-1 disabled:opacity-40"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Image Upload */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1.5">
                  Community Image *
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                {imageUrl ? (
                  <div className="relative w-40 aspect-[3/4] bg-neutral-100 border border-neutral-200 overflow-hidden group">
                    <img
                      src={getImageUrl(imageUrl)}
                      alt="Community preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        disabled={isUploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-white text-neutral-900 text-[10px] font-bold uppercase px-2.5 py-1 rounded cursor-pointer"
                      >
                        {isUploading ? "Uploading..." : "Change"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-8 border-2 border-dashed border-neutral-300 hover:border-[#166534] flex flex-col items-center justify-center gap-2 text-xs font-bold text-neutral-700 cursor-pointer"
                  >
                    {isUploading ? (
                      <Loader2 size={20} className="animate-spin text-[#166534]" />
                    ) : (
                      <Upload size={20} className="text-[#166534]" />
                    )}
                    <span>{isUploading ? "Uploading to /uploads..." : "Upload Image"}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1">
                    Name / Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Anarul Islam"
                    className="w-full bg-[#fbf9f6] border border-neutral-200 px-3 py-2 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1">
                    Subtitle / Role (Optional)
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Dhaka HQ"
                    className="w-full bg-[#fbf9f6] border border-neutral-200 px-3 py-2 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={order}
                    onChange={(e) => setOrder(Number(e.target.value))}
                    className="w-full bg-[#fbf9f6] border border-neutral-200 px-3 py-2 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
                  />
                </div>

                <label className="flex items-center gap-2 cursor-pointer pt-5">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 accent-[#166534]"
                  />
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                    Active
                  </span>
                </label>
              </div>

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
                  disabled={isSaving || isUploading}
                  className="px-6 py-2 bg-[#166534] hover:bg-[#14532d] text-xs font-bold uppercase tracking-wider text-white transition-colors inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {isSaving && <Loader2 size={14} className="animate-spin" />}
                  <span>
                    {isSaving
                      ? "Saving..."
                      : isUploading
                        ? "Uploading..."
                        : editingPost
                          ? "Save Changes"
                          : "Add Photo"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Community Photo?"
        description={`Are you sure you want to delete community photo "${deleteTarget?.title || deleteTarget?.id || ""}"?`}
        isLoading={isDeleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeletePost}
      />
    </div>
  );
}
