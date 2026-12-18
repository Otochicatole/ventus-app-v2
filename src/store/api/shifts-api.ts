import { ventusApi } from "./ventus-api";

export type ConfirmedShiftItem = {
    id: string;
    name: string;
    lastName: string;
    maskedEmail: string;
    date: string;
    time: string;
    location: {
        name: string;
        address: string;
    };
};

export type ShiftItem = {
    id: string;
    name: string;
    lastName: string;
    email: string;
    phone: string;
    date: string;
    time: string;
    confirmed: boolean;
    notes: string | null;
    locationId?: string;
    createdAt: string;
    location: {
        id: string;
        name: string;
        address?: string;
    };
};

export type CreateShiftPayload = {
    name: string;
    lastName: string;
    email: string;
    phone: string;
    date: string;
    time: string;
    locationId: string;
    confirmed?: boolean;
    notes?: string;
};

export type TimeSlotItem = {
    id: string;
    time: string;
    locationId: string;
};

export type AvailableSlotItem = {
    id: string;
    time: string;
    locationId: string;
    pendingCount?: number;
    isHighDemand?: boolean;
};

export type UnavailableDateItem = {
    id: string;
    date: string;
    locationId: string;
};

export const shiftsApi = ventusApi.injectEndpoints({
    endpoints: (builder) => ({
        getConfirmedShifts: builder.query<ConfirmedShiftItem[], void>({
            query: () => "/public/confirmed-shifts",
            providesTags: ["ConfirmedShifts"],
        }),
        getShifts: builder.query<ShiftItem[], void>({
            query: () => "/shifts",
            providesTags: ["Shifts"],
        }),
        getShiftById: builder.query<ShiftItem, string>({
            query: (id) => `/shifts/${id}`,
            providesTags: (_result, _error, id) => [{ type: "Shifts", id }, "Shifts"],
        }),
        getTimeSlots: builder.query<TimeSlotItem[], string>({
            query: (locationId) => `/time-slots?locationId=${encodeURIComponent(locationId)}`,
            providesTags: (_result, _error, locationId) => [
                { type: "TimeSlots", id: locationId },
                "TimeSlots",
            ],
        }),
        getUnavailableDates: builder.query<UnavailableDateItem[], string>({
            query: (locationId) =>
                `/unavailable-dates?locationId=${encodeURIComponent(locationId)}`,
            providesTags: (_result, _error, locationId) => [
                { type: "UnavailableDates", id: locationId },
                "UnavailableDates",
            ],
        }),
        getAvailableSlots: builder.query<AvailableSlotItem[], { locationId: string; date: string }>({
            query: ({ locationId, date }) =>
                `/shifts/available-slots?locationId=${encodeURIComponent(locationId)}&date=${encodeURIComponent(date)}`,
            providesTags: ["Shifts", "TimeSlots", "UnavailableDates"],
        }),

        createShift: builder.mutation<ShiftItem, CreateShiftPayload>({
            query: (body) => ({
                url: "/shifts",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Shifts", "ConfirmedShifts", "Dashboard"],
        }),
        confirmShift: builder.mutation<ShiftItem, { id: string; confirmed: boolean }>({
            query: ({ id, confirmed }) => ({
                url: `/admin/shifts/${id}/confirm`,
                method: "PATCH",
                body: { confirmed },
            }),
            invalidatesTags: (_result, _error, { id }) => [
                "Shifts",
                { type: "Shifts", id },
                "ConfirmedShifts",
                "Dashboard",
            ],
        }),
        updateShiftNotes: builder.mutation<ShiftItem, { id: string; notes: string }>({
            query: ({ id, notes }) => ({
                url: `/admin/shifts/${id}/notes`,
                method: "PATCH",
                body: { notes },
            }),
            invalidatesTags: (_result, _error, { id }) => ["Shifts", { type: "Shifts", id }],
        }),
        deleteShift: builder.mutation<{ success: boolean }, string>({
            query: (id) => ({
                url: `/shifts/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Shifts", "ConfirmedShifts", "Dashboard"],
        }),

        createTimeSlot: builder.mutation<TimeSlotItem, { time: string; locationId: string }>({
            query: (body) => ({
                url: "/time-slots",
                method: "POST",
                body,
            }),
            invalidatesTags: ["TimeSlots", "Locations"],
        }),
        deleteTimeSlot: builder.mutation<{ success: boolean }, string>({
            query: (id) => ({
                url: `/time-slots/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["TimeSlots", "Locations"],
        }),

        createUnavailableDate: builder.mutation<
            UnavailableDateItem,
            { date: string; locationId: string }
        >({
            query: (body) => ({
                url: "/unavailable-dates",
                method: "POST",
                body,
            }),
            invalidatesTags: ["UnavailableDates"],
        }),
        deleteUnavailableDate: builder.mutation<{ success: boolean }, string>({
            query: (id) => ({
                url: `/unavailable-dates/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["UnavailableDates"],
        }),
    }),
});

export const {
    useGetConfirmedShiftsQuery,
    useGetShiftsQuery,
    useGetShiftByIdQuery,
    useGetTimeSlotsQuery,
    useGetUnavailableDatesQuery,
    useGetAvailableSlotsQuery,
    useCreateShiftMutation,
    useConfirmShiftMutation,
    useUpdateShiftNotesMutation,
    useDeleteShiftMutation,
    useCreateTimeSlotMutation,
    useDeleteTimeSlotMutation,
    useCreateUnavailableDateMutation,
    useDeleteUnavailableDateMutation,
} = shiftsApi;
