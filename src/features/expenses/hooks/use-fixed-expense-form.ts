"use client";

import { useState } from "react";
import type { FixedExpenseFormState, FixedExpenseRecord } from "../domain/expenses.types";
import { getTodayDateInput } from "../domain/finance";
import {
    useCreateFixedExpenseMutation,
    useUpdateFixedExpenseMutation,
} from "@/store/api/finance-api";
import { getApiErrorMessage } from "@/store/api/error-utils";

function defaultForm(): FixedExpenseFormState {
    return { name: "", amount: "", description: "", startsAt: getTodayDateInput() };
}

export function useFixedExpenseForm() {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<FixedExpenseRecord | null>(null);
    const [form, setForm] = useState<FixedExpenseFormState>(defaultForm);
    const [createFixedExpense, { isLoading: creating }] = useCreateFixedExpenseMutation();
    const [updateFixedExpense, { isLoading: updating }] = useUpdateFixedExpenseMutation();
    const submitting = creating || updating;

    const open = (fixedExpense?: FixedExpenseRecord) => {
        if (fixedExpense) {
            setEditing(fixedExpense);
            setForm({
                name: fixedExpense.name,
                amount: fixedExpense.amount.toString(),
                description: fixedExpense.description ?? "",
                startsAt: fixedExpense.startsAt.split("T")[0],
            });
        } else {
            setEditing(null);
            setForm(defaultForm());
        }

        setDialogOpen(true);
    };

    const close = () => {
        setDialogOpen(false);
        setEditing(null);
        setForm(defaultForm());
    };

    const updateField = (field: keyof FixedExpenseFormState, value: string) => {
        setForm((current) => ({ ...current, [field]: value }));
    };

    const submit = async (): Promise<string> => {
        try {
            if (editing) {
                await updateFixedExpense({ id: editing.id, body: form }).unwrap();
                close();
                return "Gasto fijo actualizado";
            }

            await createFixedExpense(form).unwrap();
            close();
            return "Gasto fijo agregado";
        } catch (error) {
            throw new Error(getApiErrorMessage(error, "Error al guardar gasto fijo"));
        }
    };

    return { dialogOpen, editing, form, submitting, open, close, updateField, submit };
}
