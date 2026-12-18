import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { getPresetDateRange, getTodayDateInput, type BudgetPeriod } from "@/features/expenses/domain/finance";

export type DashboardPeriod = "today" | "week" | "month" | "quarter" | "year";
export type ShiftStatusFilter = "all" | "confirmed" | "pending";
export type SortOrder = "desc" | "asc";

interface CmsUiState {
    dashboardPeriod: DashboardPeriod;
    payments: {
        dateFilter: string;
        showAll: boolean;
        sortOrder: SortOrder;
    };
    expenses: {
        selectedPreset: BudgetPeriod | "custom";
        startDate: string;
        endDate: string;
    };
    shifts: {
        statusFilter: ShiftStatusFilter;
        dateFilter: string;
    };
    selectedLocationId: string;
}

function createInitialState(): CmsUiState {
    const defaultRange = getPresetDateRange("month");
    return {
        dashboardPeriod: "month",
        payments: {
            dateFilter: getTodayDateInput(),
            showAll: false,
            sortOrder: "desc",
        },
        expenses: {
            selectedPreset: "month",
            startDate: defaultRange.startDate,
            endDate: defaultRange.endDate,
        },
        shifts: {
            statusFilter: "all",
            dateFilter: "",
        },
        selectedLocationId: "",
    };
}

const cmsUiSlice = createSlice({
    name: "cmsUi",
    initialState: createInitialState,
    reducers: {
        setDashboardPeriod(state, action: PayloadAction<DashboardPeriod>) {
            state.dashboardPeriod = action.payload;
        },
        setPaymentsDateFilter(state, action: PayloadAction<string>) {
            state.payments.dateFilter = action.payload;
            state.payments.showAll = false;
        },
        setPaymentsShowAll(state, action: PayloadAction<boolean>) {
            state.payments.showAll = action.payload;
        },
        togglePaymentsSortOrder(state) {
            state.payments.sortOrder = state.payments.sortOrder === "desc" ? "asc" : "desc";
        },
        setExpensesPreset(state, action: PayloadAction<BudgetPeriod>) {
            const range = getPresetDateRange(action.payload);
            state.expenses.selectedPreset = action.payload;
            state.expenses.startDate = range.startDate;
            state.expenses.endDate = range.endDate;
        },
        setExpensesStartDate(state, action: PayloadAction<string>) {
            state.expenses.selectedPreset = "custom";
            state.expenses.startDate = action.payload;
        },
        setExpensesEndDate(state, action: PayloadAction<string>) {
            state.expenses.selectedPreset = "custom";
            state.expenses.endDate = action.payload;
        },
        setExpensesCustomPreset(state) {
            state.expenses.selectedPreset = "custom";
        },
        setShiftsStatusFilter(state, action: PayloadAction<ShiftStatusFilter>) {
            state.shifts.statusFilter = action.payload;
        },
        setShiftsDateFilter(state, action: PayloadAction<string>) {
            state.shifts.dateFilter = action.payload;
        },
        setSelectedLocationId(state, action: PayloadAction<string>) {
            state.selectedLocationId = action.payload;
        },
    },
});

export const {
    setDashboardPeriod,
    setPaymentsDateFilter,
    setPaymentsShowAll,
    togglePaymentsSortOrder,
    setExpensesPreset,
    setExpensesStartDate,
    setExpensesEndDate,
    setExpensesCustomPreset,
    setShiftsStatusFilter,
    setShiftsDateFilter,
    setSelectedLocationId,
} = cmsUiSlice.actions;

export default cmsUiSlice.reducer;
