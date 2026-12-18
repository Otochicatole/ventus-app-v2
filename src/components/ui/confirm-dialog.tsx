"use client";

import { useEffect, useId, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import Button from "./button";

interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    loading?: boolean;
}

export default function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = "Confirmar",
    loading = false,
}: ConfirmDialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const onCloseRef = useRef(onClose);
    const titleId = useId();

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (!isOpen) return;
        const dialog = dialogRef.current;
        if (!dialog) return;

        let closingFromCleanup = false;

        if (!dialog.open) {
            dialog.showModal();
        }

        const handleClose = () => {
            dialog.returnValue = "";
            if (!closingFromCleanup) {
                onCloseRef.current();
            }
        };

        dialog.addEventListener("close", handleClose);

        let removeLightDismiss: (() => void) | undefined;
        if (!("closedBy" in HTMLDialogElement.prototype)) {
            let pressedOutside = false;
            const isOutside = (e: PointerEvent) => {
                const r = dialog.getBoundingClientRect();
                return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
            };
            const handlePointerDown = (e: PointerEvent) => {
                pressedOutside = isOutside(e);
            };
            const handlePointerUp = (e: PointerEvent) => {
                if (pressedOutside && isOutside(e) && dialog.open) {
                    dialog.close();
                }
                pressedOutside = false;
            };
            dialog.addEventListener("pointerdown", handlePointerDown);
            dialog.addEventListener("pointerup", handlePointerUp);
            removeLightDismiss = () => {
                dialog.removeEventListener("pointerdown", handlePointerDown);
                dialog.removeEventListener("pointerup", handlePointerUp);
            };
        }

        return () => {
            closingFromCleanup = true;
            dialog.removeEventListener("close", handleClose);
            removeLightDismiss?.();
            if (dialog.open) {
                dialog.close();
            }
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            {...({ closedby: "any" } as Record<string, string>)}
            className="app-dialog bg-white text-stone-900 border border-stone-200 rounded-xl w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-w-md shadow-2xl open:flex flex-col overflow-hidden"
        >
            <div className="p-6 overflow-y-auto overscroll-contain">
                <div className="flex items-start gap-3.5 mb-5">
                    <div className="flex-shrink-0 w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center border border-red-100 text-red-600">
                        <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h1 id={titleId} className="text-base sm:text-lg font-bold text-stone-900 mb-1">
                            {title}
                        </h1>
                        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{message}</p>
                    </div>
                </div>

                <div className="flex gap-3">
                    <Button
                        type="button"
                        variant="outlined"
                        color="primary"
                        fullWidth
                        onClick={onClose}
                        disabled={loading}
                        autoFocus
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        variant="contained"
                        color="error"
                        fullWidth
                        onClick={onConfirm}
                        loading={loading}
                        disabled={loading}
                    >
                        {confirmText}
                    </Button>
                </div>
            </div>
        </dialog>
    );
}
