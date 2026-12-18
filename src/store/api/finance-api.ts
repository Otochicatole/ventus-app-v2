import { ventusApi } from "./ventus-api";
import type {
    ExpenseFormState,
    ExpenseRecord,
    FixedExpenseFormState,
    FixedExpenseRecord,
    SummaryResponse,
} from "@/features/expenses/domain/expenses.types";
import type { PaymentMethodEntry } from "@/lib/payment-methods";

export type PaymentRecord = {
    id: string;
    fullName: string;
    payment: number;
    description: string | null;
    servicesPerformed: string[];
    productsBought?: string[];
    paymentMethods?: PaymentMethodEntry[] | null;
    paidAt: string;
    createdAt: string;
    updatedAt: string;
};

export type PaymentMutationPayload = {
    fullName: string;
    payment: string;
    description: string;
    servicesPerformed: string[];
    productsBought: string[];
    paymentMethods: PaymentMethodEntry[];
    paidAt: string;
};

export const financeApi = ventusApi.injectEndpoints({
    endpoints: (builder) => ({
        getPayments: builder.query<PaymentRecord[], { date?: string; showAll?: boolean }>({
            query: ({ date, showAll }) =>
                showAll || !date
                    ? "/client-paid-services"
                    : `/client-paid-services?date=${encodeURIComponent(date)}`,
            providesTags: ["Payments"],
        }),
        createPayment: builder.mutation<PaymentRecord, PaymentMutationPayload>({
            query: (body) => ({
                url: "/client-paid-services",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Payments", "Dashboard", "FinanceSummary"],
        }),
        updatePayment: builder.mutation<PaymentRecord, { id: string; body: PaymentMutationPayload }>({
            query: ({ id, body }) => ({
                url: `/client-paid-services/${id}`,
                method: "PUT",
                body,
            }),
            invalidatesTags: ["Payments", "Dashboard", "FinanceSummary"],
        }),
        deletePayment: builder.mutation<{ success: boolean }, string>({
            query: (id) => ({
                url: `/client-paid-services/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Payments", "Dashboard", "FinanceSummary"],
        }),

        getExpenses: builder.query<ExpenseRecord[], { startDate: string; endDate: string }>({
            query: ({ startDate, endDate }) =>
                `/expenses?${new URLSearchParams({ startDate, endDate }).toString()}`,
            providesTags: ["Expenses"],
        }),
        createExpense: builder.mutation<ExpenseRecord, ExpenseFormState>({
            query: (body) => ({
                url: "/expenses",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Expenses", "Dashboard", "FinanceSummary"],
        }),
        updateExpense: builder.mutation<ExpenseRecord, { id: string; body: ExpenseFormState }>({
            query: ({ id, body }) => ({
                url: `/expenses/${id}`,
                method: "PUT",
                body,
            }),
            invalidatesTags: ["Expenses", "Dashboard", "FinanceSummary"],
        }),
        deleteExpense: builder.mutation<{ success?: boolean }, string>({
            query: (id) => ({
                url: `/expenses/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Expenses", "Dashboard", "FinanceSummary"],
        }),

        getFixedExpenses: builder.query<FixedExpenseRecord[], void>({
            query: () => "/fixed-expenses",
            providesTags: ["FixedExpenses"],
        }),
        createFixedExpense: builder.mutation<FixedExpenseRecord, FixedExpenseFormState>({
            query: (body) => ({
                url: "/fixed-expenses",
                method: "POST",
                body,
            }),
            invalidatesTags: ["FixedExpenses", "Dashboard", "FinanceSummary"],
        }),
        updateFixedExpense: builder.mutation<FixedExpenseRecord, { id: string; body: FixedExpenseFormState }>({
            query: ({ id, body }) => ({
                url: `/fixed-expenses/${id}`,
                method: "PUT",
                body,
            }),
            invalidatesTags: ["FixedExpenses", "Dashboard", "FinanceSummary"],
        }),
        deleteFixedExpense: builder.mutation<{ success?: boolean }, string>({
            query: (id) => ({
                url: `/fixed-expenses/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["FixedExpenses", "Dashboard", "FinanceSummary"],
        }),

        getFinanceSummary: builder.query<SummaryResponse, { startDate: string; endDate: string }>({
            query: ({ startDate, endDate }) =>
                `/finance/summary?${new URLSearchParams({ startDate, endDate }).toString()}`,
            providesTags: ["FinanceSummary"],
        }),
    }),
});

export const {
    useGetPaymentsQuery,
    useCreatePaymentMutation,
    useUpdatePaymentMutation,
    useDeletePaymentMutation,
    useGetExpensesQuery,
    useCreateExpenseMutation,
    useUpdateExpenseMutation,
    useDeleteExpenseMutation,
    useGetFixedExpensesQuery,
    useCreateFixedExpenseMutation,
    useUpdateFixedExpenseMutation,
    useDeleteFixedExpenseMutation,
    useGetFinanceSummaryQuery,
} = financeApi;
