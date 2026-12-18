"use client";

import dynamic from "next/dynamic";

const DashboardCharts = dynamic(() => import("./DashboardCharts"), {
    ssr: false,
    loading: () => (
        <div className="space-y-4">
            <div className="h-12 bg-white border border-stone-200 animate-pulse" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-24 bg-white border border-stone-200 animate-pulse" />
                ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-6 h-72 bg-white border border-stone-200 animate-pulse" />
                <div className="lg:col-span-6 h-72 bg-white border border-stone-200 animate-pulse" />
            </div>
        </div>
    ),
});

export default function DashboardChartsLoader() {
    return <DashboardCharts />;
}
