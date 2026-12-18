"use client";

import { useState, FormEvent } from "react";
import { useRouter, useParams } from "next/navigation";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import Alert from "@/components/ui/alert";
import { parseAndValidateCoordinates } from "@/lib/coordinates";
import {
    useGetLocationByIdQuery,
    useUpdateLocationMutation,
} from "@/store/api/catalog-api";
import { getApiErrorMessage } from "@/store/api/error-utils";

export default function EditLocationPage() {
    const router = useRouter();
    const params = useParams();
    const locationId = typeof params.id === "string" ? params.id : "";

    const { data: location, isLoading: fetching, isError: fetchFailed } = useGetLocationByIdQuery(
        locationId,
        { skip: !locationId }
    );
    const [updateLocation, { isLoading: loading }] = useUpdateLocationMutation();

    const [error, setError] = useState("");
    const [draft, setDraft] = useState<{
        name?: string;
        address?: string;
        latitude?: string;
        longitude?: string;
    }>({});

    const formData = {
        name: draft.name ?? location?.name ?? "",
        address: draft.address ?? location?.address ?? "",
        latitude: draft.latitude ?? location?.latitude?.toString() ?? "",
        longitude: draft.longitude ?? location?.longitude?.toString() ?? "",
    };

    const setFormData = (next: {
        name: string;
        address: string;
        latitude: string;
        longitude: string;
    }) => {
        setDraft(next);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");

        const { latitude, longitude, error: coordError } = parseAndValidateCoordinates(
            formData.latitude,
            formData.longitude
        );
        if (coordError) {
            setError(coordError);
            return;
        }

        try {
            await updateLocation({
                id: locationId,
                body: {
                    name: formData.name,
                    address: formData.address,
                    latitude,
                    longitude,
                },
            }).unwrap();

            router.refresh();
            router.push("/admin/cms/locations");
        } catch (err) {
            setError(getApiErrorMessage(err, "Error al actualizar ubicación"));
        }
    };

    const displayError = error || (fetchFailed ? "Error al cargar ubicación" : "");

    if (fetching) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#0b3a60] border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn pb-12">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-stone-900">Editar Ubicación</h1>
                    <p className="text-xs text-stone-500 mt-1">
                        Actualizar información de la sede física
                    </p>
                </div>
                <Button
                    type="button"
                    variant="outlined"
                    size="small"
                    onClick={() => router.back()}
                >
                    ← Volver
                </Button>
            </div>

            <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs">
                <form onSubmit={handleSubmit} className="space-y-4">
                    {displayError && (
                        <Alert severity="error">
                            {displayError}
                        </Alert>
                    )}

                    <Input
                        label="Nombre de la Sede"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        fullWidth
                    />

                    <Input
                        label="Dirección física"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        required
                        fullWidth
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        <Input
                            label="Latitud (opcional)"
                            type="text"
                            inputMode="decimal"
                            value={formData.latitude}
                            onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                            fullWidth
                            placeholder="Ej: -33.3436"
                        />
                        <Input
                            label="Longitud (opcional)"
                            type="text"
                            inputMode="decimal"
                            value={formData.longitude}
                            onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                            fullWidth
                            placeholder="Ej: -60.2067"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-5 border-t border-stone-200">
                        <Button
                            type="button"
                            variant="outlined"
                            onClick={() => router.back()}
                            disabled={loading}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            loading={loading}
                            disabled={loading}
                        >
                            {loading ? "Guardando..." : "Guardar Cambios"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
