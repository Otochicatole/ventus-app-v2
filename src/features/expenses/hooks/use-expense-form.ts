"use client";

import { useState } from "react";
import type { ExpenseFormState, ExpenseRecord } from "../domain/expenses.types";
import { getTodayDateInput } from "../domain/finance";
import {
    useCreateExpenseMutation,
    useUpdateExpenseMutation,
} from "@/store/api/finance-api";
import { getApiErrorMessage } from "@/store/api/error-utils";

function defaultForm(): ExpenseFormState {
    return { name: "", amount: "", description: "", spentAt: getTodayDateInput() };
}

export function useExpenseForm() {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<ExpenseRecord | null>(null);
    const [form, setForm] = useState<ExpenseFormState>(defaultForm);
    const [createExpense, { isLoading: creating }] = useCreateExpenseMutation();
    const [updateExpense, { isLoading: updating }] = useUpdateExpenseMutation();
    const submitting = creating || updating;

    const open = (expense?: ExpenseRecord) => {
        if (expense) {
            setEditing(expense);
            setForm({
                name: expense.name,
                amount: expense.amount.toString(),
                description: expense.description ?? "",
                spentAt: expense.spentAt.split("T")[0],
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

    const updateField = (field: keyof ExpenseFormState, value: string) => {
        setForm((current) => ({ ...current, [field]: value }));
    };

    const submit = async (): Promise<string> => {
        try {
            if (editing) {
                await updateExpense({ id: editing.id, body: form }).unwrap();
                close();
                return "Gasto actualizado";
            }

            await createExpense(form).unwrap();
            close();
            return "Gasto agregado";
        } catch (error) {
            throw new Error(getApiErrorMessage(error, "Error al guardar gasto"));
        }
    };

    return { dialogOpen, editing, form, submitting, open, close, updateField, submit };
}
