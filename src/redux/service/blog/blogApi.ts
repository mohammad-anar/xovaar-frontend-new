/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "@/redux/api/baseApi";

export interface BlogItem {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  coverImage: string;
  content?: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  tags?: string[];
  isPublished: boolean;
  authorName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetBlogsParams {
  search?: string;
  tag?: string;
  page?: number;
  limit?: number;
}

export const blogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBlogs: builder.query<
      { success: boolean; data: BlogItem[]; meta?: { page: number; limit: number; total: number; totalPage: number } },
      GetBlogsParams | void
    >({
      query: (params) => ({
        url: "/blogs",
        method: "GET",
        params: params || {},
      }),
      providesTags: ["blogs"],
    }),

    getAllBlogsAdmin: builder.query<{ success: boolean; data: BlogItem[] }, void>({
      query: () => ({
        url: "/blogs/admin/all",
        method: "GET",
      }),
      providesTags: ["blogs"],
    }),

    getBlogBySlugOrId: builder.query<{ success: boolean; data: BlogItem }, string>({
      query: (slugOrId) => ({
        url: `/blogs/${slugOrId}`,
        method: "GET",
      }),
      providesTags: (_res, _err, id) => [{ type: "blogs", id }],
    }),

    createBlog: builder.mutation<{ success: boolean; data: BlogItem }, Partial<BlogItem>>({
      query: (body) => ({
        url: "/blogs",
        method: "POST",
        body,
      }),
      invalidatesTags: ["blogs"],
    }),

    updateBlog: builder.mutation<
      { success: boolean; data: BlogItem },
      { id: string } & Partial<BlogItem>
    >({
      query: ({ id, ...body }) => ({
        url: `/blogs/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["blogs"],
    }),

    deleteBlog: builder.mutation<{ success: boolean; data: BlogItem }, string>({
      query: (id) => ({
        url: `/blogs/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["blogs"],
    }),

    uploadBlogMedia: builder.mutation<
      { success: boolean; data: { mediaUrl: string; imageUrl: string; mimeType: string } },
      FormData
    >({
      query: (body) => ({
        url: "/blogs/upload-media",
        method: "POST",
        body,
      }),
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetBlogsQuery,
  useGetAllBlogsAdminQuery,
  useGetBlogBySlugOrIdQuery,
  useCreateBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogMutation,
  useUploadBlogMediaMutation,
} = blogApi;

export default blogApi;
