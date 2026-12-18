"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
    setExpensesCustomPreset,
    setExpensesEndDate,
    setExpensesPreset,
    setExpensesStartDate,
} from "@/store/slices/cms-ui-slice";
import {
    useGetExpensesQuery,
    useGetFinanceSummaryQuery,
    useGetFixedExpensesQuery,
} from "@/store/api/finance-api";
import { getApiErrorMessage } from "@/store/api/error-utils";
import type { BudgetPeriod } from "../domain/finance";

export function useExpensesData() {
    const dispatch = useAppDispatch();
    const { selectedPreset, startDate, endDate } = useAppSelector(
        (state) => state.cmsUi.expenses
    );

    const isInvalidDateRange = startDate > endDate;

    const summaryQuery = useGetFinanceSummaryQuery(
        { startDate, endDate },
        { skip: isInvalidDateRange }
    );
    const expensesQuery = useGetExpensesQuery(
        { startDate, endDate },
        { skip: isInvalidDateRange }
    );
    const fixedExpensesQuery = useGetFixedExpensesQuery();

    const loading =
        !isInvalidDateRange &&
        (summaryQuery.isLoading ||
            expensesQuery.isLoading ||
            fixedExpensesQuery.isLoading);

    const firstError =
        summaryQuery.error ?? expensesQuery.error ?? fixedExpensesQuery.error;
    const fetchError = firstError
        ? getApiErrorMessage(firstError, "No se pudo cargar la información de gastos")
        : null;

    const handlePresetRange = (period: BudgetPeriod) => {
        dispatch(setExpensesPreset(period));
    };

    const handleStartDateChange = (value: string) => {
        dispatch(setExpensesStartDate(value));
    };

    const handleEndDateChange = (value: string) => {
        dispatch(setExpensesEndDate(value));
    };

    const handleCustomPreset = () => {
        dispatch(setExpensesCustomPreset());
    };

    return {
        selectedPreset,
        startDate,
        endDate,
        summary: summaryQuery.data ?? null,
        expenses: expensesQuery.data ?? [],
        fixedExpenses: fixedExpensesQuery.data ?? [],
        loading,
        fetchError,
        isInvalidDateRange,
        handlePresetRange,
        handleStartDateChange,
        handleEndDateChange,
        handleCustomPreset,
        refresh: async () => {},
    };
}
