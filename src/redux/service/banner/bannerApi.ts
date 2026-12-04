/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "@/redux/api/baseApi";

export interface HeroBannerSlide {
  id: string;
  title: string;
  titleHighlight: string;
  subtitle: string;
  imageUrl: string;
  productId?: string | null;
  productTitle?: string | null;
  productPrice?: number | null;
  productImage?: string | null;
  ctaText?: string;
  ctaLink?: string;
  align?: "left" | "right";
  isActive?: boolean;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface NavCategory {
  id: string;
  label: string;
  href: string;
  badge?: string;
}

export const bannerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBanners: builder.query<{ success: boolean; data: HeroBannerSlide[] }, void>({
      query: () => ({
        url: "/banners",
        method: "GET",
      }),
      providesTags: ["banners"],
    }),

    getAllBannersAdmin: builder.query<{ success: boolean; data: HeroBannerSlide[] }, void>({
      query: () => ({
        url: "/banners/admin/all",
        method: "GET",
      }),
      providesTags: ["banners"],
    }),

    getBannerById: builder.query<{ success: boolean; data: HeroBannerSlide }, string>({
      query: (id) => ({
        url: `/banners/${id}`,
        method: "GET",
      }),
      providesTags: (_res, _err, id) => [{ type: "banners", id }],
    }),

    createBanner: builder.mutation<{ success: boolean; data: HeroBannerSlide }, Partial<HeroBannerSlide>>({
      query: (body) => ({
        url: "/banners",
        method: "POST",
        body,
      }),
      invalidatesTags: ["banners"],
    }),

    updateBanner: builder.mutation<
      { success: boolean; data: HeroBannerSlide },
      { id: string } & Partial<HeroBannerSlide>
    >({
      query: ({ id, ...body }) => ({
        url: `/banners/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["banners"],
    }),

    deleteBanner: builder.mutation<{ success: boolean; data: HeroBannerSlide }, string>({
      query: (id) => ({
        url: `/banners/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["banners"],
    }),

    uploadBannerImage: builder.mutation<{ success: boolean; data: { imageUrl: string } }, FormData>({
      query: (body) => ({
        url: "/banners/upload-image",
        method: "POST",
        body,
      }),
    }),

    // Legacy aliases
    getHeroSlides: builder.query<{ success: boolean; data: HeroBannerSlide[] }, void>({
      query: () => ({
        url: "/banners",
        method: "GET",
      }),
      providesTags: ["banners"],
    }),
    getNavCategories: builder.query<{ success: boolean; data: NavCategory[] }, void>({
      query: () => ({
        url: "/categories",
        method: "GET",
      }),
      providesTags: ["categories"],
    }),
  }),
});

export const {
  useGetBannersQuery,
  useGetAllBannersAdminQuery,
  useGetBannerByIdQuery,
  useCreateBannerMutation,
  useUpdateBannerMutation,
  useDeleteBannerMutation,
  useUploadBannerImageMutation,
  useGetHeroSlidesQuery,
  useGetNavCategoriesQuery,
} = bannerApi;

export default bannerApi;
