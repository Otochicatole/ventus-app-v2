"use client";

import { useState } from "react";
import type { DeleteTarget } from "../domain/expenses.types";
import {
    useDeleteExpenseMutation,
    useDeleteFixedExpenseMutation,
} from "@/store/api/finance-api";
import { getApiErrorMessage } from "@/store/api/error-utils";

export function useExpenseDelete() {
    const [target, setTarget] = useState<DeleteTarget | null>(null);
    const [deleteExpense, { isLoading: deletingExpense }] = useDeleteExpenseMutation();
    const [deleteFixedExpense, { isLoading: deletingFixed }] = useDeleteFixedExpenseMutation();
    const submitting = deletingExpense || deletingFixed;

    const requestDelete = (id: string, type: "expense" | "fixed", label: string) => {
        setTarget({ id, type, label });
    };

    const cancel = () => setTarget(null);

    const confirm = async (): Promise<string> => {
        if (!target) {
            throw new Error("No hay registro para eliminar");
        }

        try {
            if (target.type === "fixed") {
                await deleteFixedExpense(target.id).unwrap();
            } else {
                await deleteExpense(target.id).unwrap();
            }

            const message = target.type === "fixed" ? "Gasto fijo eliminado" : "Gasto eliminado";
            setTarget(null);
            return message;
        } catch (error) {
            throw new Error(getApiErrorMessage(error, "Error al eliminar el gasto"));
        }
    };

    return { target, submitting, requestDelete, cancel, confirm };
}
