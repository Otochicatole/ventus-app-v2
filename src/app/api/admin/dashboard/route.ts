import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";
import { getFixedExpenseOccurrences } from "@/features/expenses/domain/finance";

function getRange(period: string): { start: Date; end: Date; label: string } {
    const now = new Date();
    const start = new Date(now);
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);

    switch (period) {
        case "today":
            start.setHours(0, 0, 0, 0);
            return { start, end, label: "Hoy" };
        case "week": {
            const day = now.getDay();
            start.setDate(now.getDate() - day);
            start.setHours(0, 0, 0, 0);
            end.setDate(start.getDate() + 6);
            end.setHours(23, 59, 59, 999);
            return { start, end, label: "Esta semana" };
        }
        case "month":
            start.setDate(1);
            start.setHours(0, 0, 0, 0);
            end.setMonth(end.getMonth() + 1, 0);
            end.setHours(23, 59, 59, 999);
            return { start, end, label: "Este mes" };
        case "quarter": {
            const q = Math.floor(now.getMonth() / 3);
            start.setMonth(q * 3, 1);
            start.setHours(0, 0, 0, 0);
            end.setMonth(q * 3 + 3, 0);
            end.setHours(23, 59, 59, 999);
            return { start, end, label: "Este trimestre" };
        }
        case "year":
            start.setMonth(0, 1);
            start.setHours(0, 0, 0, 0);
            end.setMonth(11, 31);
            end.setHours(23, 59, 59, 999);
            return { start, end, label: "Este año" };
        default:
            // Last 30 days
            start.setDate(now.getDate() - 29);
            start.setHours(0, 0, 0, 0);
            return { start, end, label: "Últimos 30 días" };
    }
}

/** Returns an array of YYYY-MM-DD strings between start and end inclusive */
function getDaysBetween(start: Date, end: Date): string[] {
    const days: string[] = [];
    const cur = new Date(start);
    cur.setHours(0, 0, 0, 0);
    const endMidnight = new Date(end);
    endMidnight.setHours(0, 0, 0, 0);
    while (cur <= endMidnight) {
        days.push(cur.toISOString().split("T")[0]);
        cur.setDate(cur.getDate() + 1);
    }
    return days;
}

export async function GET(request: Request) {
    try {
        await requireAuth();

        const { searchParams } = new URL(request.url);
        const period = searchParams.get("period") ?? "month";
        const { start, end, label } = getRange(period);

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date(todayStart);
        todayEnd.setHours(23, 59, 59, 999);

        const [
            shiftsInPeriod,
            todayShifts,
            locations,
            totalServices,
            catalogProducts,
            reviewStats,
            recentReviews,
            paidServicesInPeriod,
            expenseAgg,
            fixedExpenses,
        ] = await Promise.all([
            prisma.shift.findMany({
                where: { date: { gte: start, lte: end } },
                select: { date: true, confirmed: true, locationId: true },
            }),
            prisma.shift.count({ where: { date: { gte: todayStart, lte: todayEnd } } }),
            prisma.location.findMany({ select: { id: true, name: true } }),
            prisma.service.count({ where: { active: true } }),
            prisma.product.findMany({
                select: { name: true, price: true, active: true },
            }),
            prisma.review.aggregate({ _avg: { rating: true }, _count: true }),
            prisma.review.findMany({
                take: 5,
                orderBy: { createdAt: "desc" },
                select: { author: true, rating: true, comment: true, createdAt: true },
            }),
            prisma.clientPaidService.findMany({
                where: { paidAt: { gte: start, lte: end } },
                select: { paidAt: true, payment: true, productsBought: true },
            }),
            prisma.expense.aggregate({
                where: { spentAt: { gte: start, lte: end } },
                _sum: { amount: true },
                _count: true,
            }),
            prisma.fixedExpense.findMany({
                where: { startsAt: { lte: end } },
            }),
        ]);

        const days = getDaysBetween(start, end);
        const shiftsByDayMap: Record<string, { total: number; confirmed: number }> = {};
        for (const d of days) shiftsByDayMap[d] = { total: 0, confirmed: 0 };

        let confirmedShifts = 0;
        let pendingShifts = 0;
        const shiftsByLocationMap = new Map<string, number>();

        for (const s of shiftsInPeriod) {
            if (s.confirmed) confirmedShifts += 1;
            else pendingShifts += 1;

            shiftsByLocationMap.set(s.locationId, (shiftsByLocationMap.get(s.locationId) ?? 0) + 1);

            const d = s.date.toISOString().split("T")[0];
            if (shiftsByDayMap[d]) {
                shiftsByDayMap[d].total++;
                if (s.confirmed) shiftsByDayMap[d].confirmed++;
            }
        }

        const totalShifts = shiftsInPeriod.length;
        const shiftsChart = days.map((d) => ({
            date: d,
            total: shiftsByDayMap[d].total,
            confirmed: shiftsByDayMap[d].confirmed,
        }));

        const locationNameById = new Map(locations.map((loc) => [loc.id, loc.name]));
        const locationChart = Array.from(shiftsByLocationMap.entries())
            .map(([locationId, turnos]) => ({
                name: locationNameById.get(locationId) ?? "Desconocido",
                turnos,
            }))
            .sort((a, b) => b.turnos - a.turnos);

        const productPriceByName = new Map<string, number>();
        let totalProducts = 0;
        for (const product of catalogProducts) {
            if (product.active) totalProducts += 1;
            productPriceByName.set(product.name, product.price);
            productPriceByName.set(product.name.trim().toLowerCase(), product.price);
        }

        const incomeByDayMap: Record<string, number> = {};
        for (const d of days) incomeByDayMap[d] = 0;

        let income = 0;
        let productsSoldCount = 0;
        let productsSoldTotal = 0;

        for (const record of paidServicesInPeriod) {
            income += record.payment;
            const d = record.paidAt.toISOString().split("T")[0];
            if (incomeByDayMap[d] !== undefined) incomeByDayMap[d] += record.payment;

            for (const productName of record.productsBought) {
                productsSoldCount += 1;
                productsSoldTotal +=
                    productPriceByName.get(productName) ??
                    productPriceByName.get(productName.trim().toLowerCase()) ??
                    0;
            }
        }

        const incomeChart = days.map((d) => ({
            date: d,
            income: Math.round(incomeByDayMap[d] * 100) / 100,
        }));

        const fixedOccurrences = getFixedExpenseOccurrences(fixedExpenses, {
            start,
            end: new Date(end.getTime() + 1),
        });
        const fixedExpensesTotal = fixedOccurrences.reduce((sum, item) => sum + item.amount, 0);

        const normalExpenses = expenseAgg._sum.amount ?? 0;
        const expenses = normalExpenses + fixedExpensesTotal;

        return NextResponse.json({
            period: { label, start: start.toISOString(), end: end.toISOString() },
            summary: {
                totalShifts,
                confirmedShifts,
                pendingShifts,
                todayShifts,
                totalLocations: locations.length,
                totalServices,
                totalProducts,
                totalReviews: reviewStats._count,
                avgRating: Math.round((reviewStats._avg.rating ?? 0) * 10) / 10,
                income,
                paymentsCount: paidServicesInPeriod.length,
                expenses,
                normalExpenses,
                expensesCount: expenseAgg._count,
                fixedExpensesTotal,
                fixedOccurrencesCount: fixedOccurrences.length,
                productsSoldCount,
                productsSoldTotal,
                profit: income - expenses,
            },
            shiftsChart,
            incomeChart,
            locationChart,
            recentReviews,
        });
    } catch (error) {
        if (error instanceof Error && error.message.includes("autenticado")) {
            return NextResponse.json({ error: "No autorizado." }, { status: 401 });
        }
        console.error(error);
        return NextResponse.json({ error: "Error al obtener datos del dashboard" }, { status: 500 });
    }
}
