/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "@/redux/api/baseApi";

export interface CommunityPostItem {
  id: string;
  title?: string | null;
  subtitle?: string | null;
  imageUrl: string;
  isActive: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export const communityApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCommunityPosts: builder.query<{ success: boolean; data: CommunityPostItem[] }, void>({
      query: () => ({
        url: "/xovaar-community",
        method: "GET",
      }),
      providesTags: ["community"],
    }),

    getAllCommunityAdmin: builder.query<{ success: boolean; data: CommunityPostItem[] }, void>({
      query: () => ({
        url: "/xovaar-community/admin/all",
        method: "GET",
      }),
      providesTags: ["community"],
    }),

    createCommunityPost: builder.mutation<
      { success: boolean; data: CommunityPostItem },
      Partial<CommunityPostItem>
    >({
      query: (body) => ({
        url: "/xovaar-community",
        method: "POST",
        body,
      }),
      invalidatesTags: ["community"],
    }),

    updateCommunityPost: builder.mutation<
      { success: boolean; data: CommunityPostItem },
      { id: string } & Partial<CommunityPostItem>
    >({
      query: ({ id, ...body }) => ({
        url: `/xovaar-community/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["community"],
    }),

    deleteCommunityPost: builder.mutation<{ success: boolean; data: CommunityPostItem }, string>({
      query: (id) => ({
        url: `/xovaar-community/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["community"],
    }),

    uploadCommunityImage: builder.mutation<
      { success: boolean; data: { imageUrl: string } },
      FormData
    >({
      query: (body) => ({
        url: "/xovaar-community/upload-image",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useGetCommunityPostsQuery,
  useGetAllCommunityAdminQuery,
  useCreateCommunityPostMutation,
  useUpdateCommunityPostMutation,
  useDeleteCommunityPostMutation,
  useUploadCommunityImageMutation,
} = communityApi;

export default communityApi;
