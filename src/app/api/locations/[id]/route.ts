import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth-guard";
import { parseAndValidateCoordinates } from "@/lib/coordinates";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const location = await prisma.location.findUnique({
            where: { id },
            include: {
                timeSlots: true,
            },
        });

        if (!location) {
            return NextResponse.json(
                { error: "Ubicación no encontrada" },
                { status: 404 }
            );
        }

        revalidatePath("/services");
        return NextResponse.json(location);
    } catch (error) {
        return NextResponse.json(
            { error: "Error al obtener ubicación" },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireAuth();

        const { id } = await params;
        const body = await request.json();
        const { name, address, latitude: rawLatitude, longitude: rawLongitude } = body;

        const { latitude, longitude, error: coordError } = parseAndValidateCoordinates(
            rawLatitude,
            rawLongitude
        );
        if (coordError) {
            return NextResponse.json({ error: coordError }, { status: 400 });
        }

        const location = await prisma.location.update({
            where: { id },
            data: {
                name,
                address,
                latitude,
                longitude,
            },
        });

        revalidatePath("/services");
        return NextResponse.json(location);
    } catch (error) {
        if (error instanceof Error && error.message.includes("autenticado")) {
            return NextResponse.json(
                { error: "No autorizado. Se requiere autenticación de admin." },
                { status: 401 }
            );
        }
        return NextResponse.json(
            { error: "Error al actualizar ubicación" },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireAuth();

        const { id } = await params;

        await prisma.$transaction([
            prisma.shift.deleteMany({
                where: { locationId: id },
            }),
            prisma.timeSlot.deleteMany({
                where: { locationId: id },
            }),
            prisma.unavailableDate.deleteMany({
                where: { locationId: id },
            }),
            prisma.location.delete({
                where: { id },
            }),
        ]);

        revalidatePath("/services");
        return NextResponse.json({ success: true });
    } catch (error) {
        if (error instanceof Error && error.message.includes("autenticado")) {
            return NextResponse.json(
                { error: "No autorizado. Se requiere autenticación de admin." },
                { status: 401 }
            );
        }
        return NextResponse.json(
            { error: "Error al eliminar ubicación" },
            { status: 500 }
        );
    }
}

