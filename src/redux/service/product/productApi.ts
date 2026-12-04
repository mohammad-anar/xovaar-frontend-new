import { baseApi } from "@/redux/api/baseApi";

export interface ProductItem {
  id: string;
  title: string;
  slug?: string;
  sku?: string | null;
  price: number;
  originalPrice?: number | null;
  imageUrl: string;
  images: string[];
  category: string;
  categoryId?: string;
  subCategory: "Drop-Shoulder T-Shirt" | "Sweat Shirt" | "Sweet T-Shirt" | "Hoodie" | string;
  inStock?: boolean;
  stockQuantity?: number;
  freeDelivery?: boolean;
  description?: string;
  sizes?: string[];
  isDeleted?: boolean;
  fabricComposition?:
    | string
    | {
        mainFabric?: string;
        weight?: string;
        material?: string;
        lining?: string;
        cuffs?: string;
        detailing?: string;
        zipper?: string;
        stitching?: string;
        silhouette?: string;
      };
}

export interface GetProductsParams {
  category?: string;
  search?: string;
  sort?: string;
  sub?: string;
}


export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNewArrivals: builder.query<{ success: boolean; data: ProductItem[] }, void>({
      query: () => ({
        url: "/products/new-arrivals",
        method: "GET",
      }),
      providesTags: ["products"],
    }),
    getProducts: builder.query<
      { success: boolean; data: ProductItem[] },
      GetProductsParams | void
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.category) queryParams.set("category", params.category);
        if (params?.sub) queryParams.set("sub", params.sub);
        if (params?.search) queryParams.set("search", params.search);
        if (params?.sort) queryParams.set("sort", params.sort);
        const queryStr = queryParams.toString();
        return {
          url: `/products${queryStr ? `?${queryStr}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["products"],
    }),
    getProductById: builder.query<{ success: boolean; data: ProductItem }, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "products", id }],
    }),
    getProductBySlugOrId: builder.query<{ success: boolean; data: ProductItem }, string>({
      query: (slugOrId) => ({
        url: `/products/${slugOrId}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "products", id }],
    }),
    createProduct: builder.mutation<{ success: boolean; data: ProductItem }, any>({
      query: (body) => ({
        url: "/products",
        method: "POST",
        body,
      }),
      invalidatesTags: ["products", "categories", "analytics"],
    }),
    updateProduct: builder.mutation<{ success: boolean; data: ProductItem }, { id: string } & any>({
      query: ({ id, ...body }) => ({
        url: `/products/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["products", "categories", "analytics"],
    }),
    deleteProduct: builder.mutation<{ success: boolean; data: ProductItem }, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["products", "categories", "analytics"],
    }),
    uploadProductImage: builder.mutation<{ success: boolean; data: { imageUrl: string } }, FormData>({
      query: (body) => ({
        url: "/products/upload-image",
        method: "POST",
        body,
      }),
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetNewArrivalsQuery,
  useGetProductsQuery,
  useGetProductByIdQuery,
  useGetProductBySlugOrIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useUploadProductImageMutation,
} = productApi;
