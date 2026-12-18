import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const ventusApi = createApi({
    reducerPath: "ventusApi",
    baseQuery: fetchBaseQuery({
        baseUrl: "/api",
        credentials: "same-origin",
    }),
    keepUnusedDataFor: 120,
    refetchOnReconnect: true,
    tagTypes: [
        "Locations",
        "Services",
        "Products",
        "Reviews",
        "ConfirmedShifts",
        "Shifts",
        "TimeSlots",
        "UnavailableDates",
        "Payments",
        "Expenses",
        "FixedExpenses",
        "FinanceSummary",
        "Dashboard",
    ] as const,
    endpoints: () => ({}),
});
