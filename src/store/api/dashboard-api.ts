import { ventusApi } from "./ventus-api";

export interface DashboardData {
    period: { label: string; start: string; end: string };
    summary: {
        totalShifts: number;
        confirmedShifts: number;
        pendingShifts: number;
        todayShifts: number;
        totalLocations: number;
        totalServices: number;
        totalProducts: number;
        totalReviews: number;
        avgRating: number;
        income: number;
        paymentsCount: number;
        expenses: number;
        normalExpenses: number;
        expensesCount: number;
        fixedExpensesTotal: number;
        fixedOccurrencesCount: number;
        productsSoldCount: number;
        productsSoldTotal: number;
        profit: number;
    };
    shiftsChart: { date: string; total: number; confirmed: number }[];
    incomeChart: { date: string; income: number }[];
    locationChart: { name: string; turnos: number }[];
    recentReviews: { author: string; rating: number; comment: string; createdAt: string }[];
}

export const dashboardApi = ventusApi.injectEndpoints({
    endpoints: (builder) => ({
        getDashboard: builder.query<DashboardData, string>({
            query: (period) => `/admin/dashboard?period=${encodeURIComponent(period)}`,
            providesTags: (_result, _error, period) => [
                { type: "Dashboard", id: period },
                "Dashboard",
            ],
        }),
    }),
});

export const { useGetDashboardQuery } = dashboardApi;
