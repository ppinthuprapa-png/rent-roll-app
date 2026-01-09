import { Wallet, Clock } from "lucide-react";

interface FinancialMetricsProps {
    waleYears: number;
    avgContractRentalRate: number;
}

export function FinancialMetrics({ waleYears, avgContractRentalRate }: FinancialMetricsProps) {
    const formatCurrency = (val: number) =>
        new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', minimumFractionDigits: 0 }).format(val);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* WALE Card */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-xl p-6 shadow-lg flex flex-col justify-between relative overflow-hidden">
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2 text-slate-300">
                        <Clock className="w-5 h-5" />
                        <span className="text-sm font-medium">WALE (Weighted Avg Lease Expiry)</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-4xl font-bold">{waleYears}</h3>
                        <span className="text-lg text-slate-400">Years</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2 max-w-[80%]">
                        Weighted by revenue contribution. Higher is better for stability.
                    </p>
                </div>
                {/* Decorative Circle */}
                <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
            </div>

            {/* Average Rate Card */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
                <div className="flex items-center gap-2 mb-2 text-slate-500">
                    <Wallet className="w-5 h-5 text-emerald-600" />
                    <span className="text-sm font-medium">Avg. Effective Rental Rate</span>
                </div>
                <div>
                    <h3 className="text-3xl font-bold text-slate-900">{formatCurrency(avgContractRentalRate)}</h3>
                    <p className="text-sm text-slate-400">per sqm / month</p>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100">
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Face Rent Avg</span>
                        <span className="font-medium text-slate-700">{formatCurrency(avgContractRentalRate * 1.05)}</span>
                        {/* Mocking face rent slightly higher for demo if not strictly calculated yet */}
                    </div>
                </div>
            </div>
        </div>
    );
}
