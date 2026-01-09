"use client";

import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { FinancialMetrics } from "@/components/dashboard/FinancialMetrics";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { OccupancyChart } from "@/components/dashboard/OccupancyChart";
import { RentRollTable } from "@/components/dashboard/RentRollTable";
import { PDFUploadStub } from "@/components/leases/PDFUploadStub";
import { db, getDashboardStats, getLeasesWithDetails, seedDemoData, forceSeedDemoData } from "@/lib/db";

export default function DashboardPage() {
    const [stats, setStats] = useState<{
        summary: { totalActiveContracts: number; totalAreaSqm: number; occupiedAreaSqm: number; vacancyRate: number };
        financials: { waleYears: number; avgContractRentalRate: number };
    } | null>(null);

    const [revenueData, setRevenueData] = useState<{ name: string; value: number; fill: string }[]>([]);
    const [isLoadingDemo, setIsLoadingDemo] = useState(false);

    const handleLoadDemoData = async () => {
        setIsLoadingDemo(true);
        try {
            await forceSeedDemoData();
            // Force refresh by reloading stats
            const dashboardStats = await getDashboardStats();
            setStats(dashboardStats);
        } finally {
            setIsLoadingDemo(false);
        }
    };

    // Live query for leases
    const leases = useLiveQuery(() => getLeasesWithDetails(), []);

    // Load data on mount
    useEffect(() => {
        async function loadData() {
            // Seed demo data if empty
            await seedDemoData();

            // Get stats
            const dashboardStats = await getDashboardStats();
            setStats(dashboardStats);

            // Calculate revenue from leases
            const activeLeases = await db.leases.where('status').equals('ACTIVE').toArray();
            const rentalTotal = activeLeases.reduce((sum, l) => sum + l.rentalFee, 0);
            const serviceTotal = activeLeases.reduce((sum, l) => sum + l.serviceFee, 0);

            setRevenueData([
                { name: 'Rental Fee', value: rentalTotal, fill: '#0f172a' },
                { name: 'Service Fee', value: serviceTotal, fill: '#334155' },
            ].filter(item => item.value > 0));
        }

        loadData();
    }, [leases]); // Re-run when leases change

    if (!stats) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-slate-400">Loading...</div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-slate-50">
            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Header */}
                <div className="mb-8 flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Command Center</h1>
                        <p className="text-slate-500 mt-1">Commercial Property Rent Roll Overview</p>
                    </div>
                    <button
                        onClick={handleLoadDemoData}
                        disabled={isLoadingDemo}
                        className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                        {isLoadingDemo ? (
                            <>
                                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Loading...
                            </>
                        ) : (
                            '🏢 Load Demo Data'
                        )}
                    </button>
                    <a
                        href="/settings"
                        className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-300 transition-colors flex items-center gap-2"
                    >
                        ⚙️ Settings
                    </a>
                </div>

                {/* Summary Cards */}
                <SummaryCards
                    totalContracts={stats.summary.totalActiveContracts}
                    totalArea={stats.summary.totalAreaSqm}
                    vacancyRate={stats.summary.vacancyRate}
                />

                {/* Main Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
                    {/* Left Column - Charts */}
                    <div className="lg:col-span-2 space-y-6">
                        <RevenueChart data={revenueData} />
                        <RentRollTable leases={leases || []} />
                    </div>

                    {/* Right Column - Metrics & Tools */}
                    <div className="space-y-6">
                        <FinancialMetrics
                            waleYears={stats.financials.waleYears}
                            avgContractRentalRate={stats.financials.avgContractRentalRate}
                        />
                        <OccupancyChart
                            totalArea={stats.summary.totalAreaSqm}
                            occupiedArea={stats.summary.occupiedAreaSqm}
                        />
                        <PDFUploadStub />
                    </div>
                </div>
            </div>
        </main>
    );
}
