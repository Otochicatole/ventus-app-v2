import { ventusApi } from "./ventus-api";

export type LocationItem = {
    id: string;
    name: string;
    address: string;
    latitude: number | null;
    longitude: number | null;
    createdAt: string;
    updatedAt: string;
    _count?: {
        shifts?: number;
        timeSlots?: number;
    };
};

export type LocationMutationPayload = {
    name: string;
    address: string;
    latitude: number | null;
    longitude: number | null;
};

export type ServiceItem = {
    id: string;
    name: string;
    description: string | null;
    price: number;
    duration: number;
    active: boolean;
    createdAt?: string;
    updatedAt?: string;
};

export type ServiceMutationPayload = {
    name: string;
    description: string;
    price: string | number;
    duration: string | number;
    active: boolean;
};

export type ProductItem = {
    id: string;
    name: string;
    description: string | null;
    price: number;
    stock: number | null;
    active: boolean;
    createdAt?: string;
    updatedAt?: string;
};

export type ProductMutationPayload = {
    name: string;
    description: string;
    price: string | number;
    stock?: string | number;
    active: boolean;
};

export type ReviewItem = {
    id: string;
    author: string;
    rating: number;
    comment: string;
    createdAt: string;
};

export type CreateReviewPayload = {
    author: string;
    rating: number;
    comment: string;
};

export const catalogApi = ventusApi.injectEndpoints({
    endpoints: (builder) => ({
        getLocations: builder.query<LocationItem[], void>({
            query: () => "/locations",
            providesTags: ["Locations"],
        }),
        getLocationById: builder.query<LocationItem, string>({
            query: (id) => `/locations/${id}`,
            providesTags: (_result, _error, id) => [{ type: "Locations", id }, "Locations"],
        }),
        createLocation: builder.mutation<LocationItem, LocationMutationPayload>({
            query: (body) => ({
                url: "/locations",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Locations", "Dashboard"],
        }),
        updateLocation: builder.mutation<LocationItem, { id: string; body: LocationMutationPayload }>({
            query: ({ id, body }) => ({
                url: `/locations/${id}`,
                method: "PUT",
                body,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: "Locations", id },
                "Locations",
                "Dashboard",
            ],
        }),
        deleteLocation: builder.mutation<{ success: boolean }, string>({
            query: (id) => ({
                url: `/locations/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Locations", "Shifts", "TimeSlots", "UnavailableDates", "Dashboard"],
        }),

        getServices: builder.query<ServiceItem[], void>({
            query: () => "/services",
            providesTags: ["Services"],
        }),
        createService: builder.mutation<ServiceItem, ServiceMutationPayload>({
            query: (body) => ({
                url: "/services",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Services", "Dashboard"],
        }),
        updateService: builder.mutation<ServiceItem, { id: string; body: ServiceMutationPayload }>({
            query: ({ id, body }) => ({
                url: `/services/${id}`,
                method: "PUT",
                body,
            }),
            invalidatesTags: ["Services", "Dashboard"],
        }),
        deleteService: builder.mutation<{ success: boolean }, string>({
            query: (id) => ({
                url: `/services/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Services", "Dashboard"],
        }),

        getProducts: builder.query<ProductItem[], void>({
            query: () => "/products",
            providesTags: ["Products"],
        }),
        createProduct: builder.mutation<ProductItem, ProductMutationPayload>({
            query: (body) => ({
                url: "/products",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Products", "Dashboard"],
        }),
        updateProduct: builder.mutation<ProductItem, { id: string; body: ProductMutationPayload }>({
            query: ({ id, body }) => ({
                url: `/products/${id}`,
                method: "PUT",
                body,
            }),
            invalidatesTags: ["Products", "Dashboard"],
        }),
        deleteProduct: builder.mutation<{ success: boolean }, string>({
            query: (id) => ({
                url: `/products/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Products", "Dashboard"],
        }),

        getReviews: builder.query<ReviewItem[], void>({
            query: () => "/reviews",
            providesTags: ["Reviews"],
        }),
        createReview: builder.mutation<ReviewItem, CreateReviewPayload>({
            query: (body) => ({
                url: "/reviews",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Reviews", "Dashboard"],
        }),
    }),
});

export const {
    useGetLocationsQuery,
    useGetLocationByIdQuery,
    useCreateLocationMutation,
    useUpdateLocationMutation,
    useDeleteLocationMutation,
    useGetServicesQuery,
    useCreateServiceMutation,
    useUpdateServiceMutation,
    useDeleteServiceMutation,
    useGetProductsQuery,
    useCreateProductMutation,
    useUpdateProductMutation,
    useDeleteProductMutation,
    useGetReviewsQuery,
    useCreateReviewMutation,
} = catalogApi;
