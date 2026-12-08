"use client";

import React, { useState, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
import { Code, Eye, FileText, ImagePlus, Video, Loader2 } from "lucide-react";
import { useUploadBlogMediaMutation } from "@/redux/service/blog/blogApi";
import { getImageUrl, getErrorMessage } from "@/lib/utils";
import { toast } from "sonner";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="h-64 w-full bg-[#fbf9f6] animate-pulse border border-neutral-300 rounded flex items-center justify-center text-xs text-neutral-400">
      Loading Blog Editor...
    </div>
  ),
});

interface BlogRichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

const QUILL_FORMATS = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "blockquote",
  "list",
  "link",
  "image",
  "video",
];

export default function BlogRichTextEditor({
  value,
  onChange,
  placeholder = "Write your SEO-friendly blog article here...",
}: BlogRichTextEditorProps) {
  const [activeTab, setActiveTab] = useState<"quill" | "html" | "preview">("quill");
  const [uploadMedia, { isLoading: isUploadingMedia }] = useUploadBlogMediaMutation();

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [2, 3, 4, false] }],
          ["bold", "italic", "underline", "strike"],
          ["blockquote", { list: "bullet" }, { list: "ordered" }],
          ["link", "image", "video"],
          ["clean"],
        ],
        handlers: {
          image: () => {
            imageInputRef.current?.click();
          },
        },
      },
    }),
    []
  );

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        const fullUrl = getImageUrl(res.data.mediaUrl);
        const imgTag = `<p><img src="${fullUrl}" alt="${file.name.replace(/"/g, "")}" /></p>`;
        onChange(`${value || ""}${imgTag}`);
        toast.success("Image uploaded & inserted into blog!");
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to upload image"));
    } finally {
      e.target.value = "";
    }
  };

  const handleUploadVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      toast.error("Please select a valid video file (MP4, WebM, MOV)");
      e.target.value = "";
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadMedia(formData).unwrap();
      if (res?.data?.mediaUrl) {
        const fullUrl = getImageUrl(res.data.mediaUrl);
        const videoTag = `<p><video controls src="${fullUrl}" style="width:100%;max-height:480px;border-radius:8px;"></video></p>`;
        onChange(`${value || ""}${videoTag}`);
        toast.success("Video uploaded & inserted into blog HTML!");
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to upload video"));
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="w-full border border-neutral-300 rounded bg-white overflow-hidden shadow-2xs">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleUploadImage}
        className="hidden"
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        onChange={handleUploadVideo}
        className="hidden"
      />

      {/* Top Toolbar / Mode Switcher */}
      <div className="bg-[#faf8f5] border-b border-neutral-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isUploadingMedia}
            onClick={() => imageInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-neutral-300 hover:border-neutral-900 text-[11px] font-bold text-neutral-800 rounded cursor-pointer disabled:opacity-50"
          >
            {isUploadingMedia ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <ImagePlus size={12} />
            )}
            <span>Insert Image</span>
          </button>
          <button
            type="button"
            disabled={isUploadingMedia}
            onClick={() => videoInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-neutral-300 hover:border-neutral-900 text-[11px] font-bold text-neutral-800 rounded cursor-pointer disabled:opacity-50"
          >
            {isUploadingMedia ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <Video size={12} />
            )}
            <span>Upload Video</span>
          </button>
        </div>

        <div className="flex items-center gap-1 bg-neutral-200/80 p-0.5 rounded text-[10px] font-bold">
          <button
            type="button"
            onClick={() => setActiveTab("quill")}
            className={`px-2.5 py-1 rounded transition-all cursor-pointer flex items-center gap-1 ${
              activeTab === "quill"
                ? "bg-white text-neutral-900 shadow-2xs font-extrabold"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            <FileText size={11} />
            <span>Editor</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("html")}
            className={`px-2.5 py-1 rounded transition-all cursor-pointer flex items-center gap-1 ${
              activeTab === "html"
                ? "bg-white text-neutral-900 shadow-2xs font-extrabold"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            <Code size={11} />
            <span>HTML</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={`px-2.5 py-1 rounded transition-all cursor-pointer flex items-center gap-1 ${
              activeTab === "preview"
                ? "bg-white text-neutral-900 shadow-2xs font-extrabold"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            <Eye size={11} />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {activeTab === "quill" && (
        <div className="blog-quill-wrapper bg-white">
          <style>{`
            .blog-quill-wrapper .ql-toolbar.ql-snow {
              border: none;
              border-bottom: 1px solid #e5e5e5;
              background: #fbf9f6;
            }
            .blog-quill-wrapper .ql-container.ql-snow {
              border: none;
              min-height: 260px;
              font-size: 14px;
            }
            .blog-quill-wrapper .ql-editor {
              min-height: 260px;
              line-height: 1.7;
            }
            .blog-quill-wrapper .ql-editor img {
              max-width: 100%;
              border-radius: 6px;
              margin: 8px 0;
            }
          `}</style>
          <ReactQuill
            theme="snow"
            value={value}
            onChange={onChange}
            modules={modules}
            formats={QUILL_FORMATS}
            placeholder={placeholder}
          />
        </div>
      )}

      {activeTab === "html" && (
        <textarea
          rows={12}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="<h2>Headline</h2><p>Article HTML...</p>"
          className="w-full p-3.5 text-xs font-mono text-neutral-800 bg-[#fbf9f6] focus:outline-none resize-y"
        />
      )}

      {activeTab === "preview" && (
        <div className="p-5 min-h-[260px] bg-white prose prose-neutral max-w-none text-sm leading-relaxed [&_img]:rounded-lg [&_img]:max-w-full [&_video]:rounded-lg [&_video]:w-full">
          <div dangerouslySetInnerHTML={{ __html: value || "<p>Nothing to preview yet.</p>" }} />
        </div>
      )}
    </div>
  );
}
