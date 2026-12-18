"use client";

import { ReactNode, useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

interface DialogProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    maxWidth?: "sm" | "md" | "lg";
    children: ReactNode;
}

export default function Dialog({ open, onClose, title, maxWidth = "md", children }: DialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const onCloseRef = useRef(onClose);
    const titleId = useId();

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (!open) return;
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
    }, [open]);

    if (!open) return null;

    const maxWidthClasses = {
        sm: "max-w-md",
        md: "max-w-lg",
        lg: "max-w-2xl",
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={title ? titleId : undefined}
            aria-label={title ? undefined : "Diálogo"}
            {...({ closedby: "any" } as Record<string, string>)}
            className={`app-dialog bg-white text-stone-900 border border-stone-200 rounded-xl w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] ${maxWidthClasses[maxWidth]} shadow-2xl open:flex flex-col overflow-hidden`}
        >
            {title && (
                <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between shrink-0 bg-stone-50/50">
                    <h1 id={titleId} className="text-lg sm:text-xl font-bold text-stone-900 tracking-tight">
                        {title}
                    </h1>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar modal"
                        className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>
            )}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
                {children}
            </div>
        </dialog>
    );
}

export function DialogContent({ children, className = "" }: { children: ReactNode; className?: string }) {
    return <div className={`p-5 sm:p-6 ${className}`}>{children}</div>;
}

export function DialogActions({ children, className = "" }: { children: ReactNode; className?: string }) {
    return (
        <div className={`px-6 py-3.5 border-t border-stone-100 flex justify-end gap-3 bg-stone-50/50 ${className}`}>
            {children}
        </div>
    );
}
