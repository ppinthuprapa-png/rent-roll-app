import { LucideIcon, Building2, Users, Scaling, Percent } from "lucide-react";

interface SummaryCardProps {
    title: string;
    value: string | number;
    subValue?: string;
    icon: LucideIcon;
    trend?: "up" | "down" | "neutral";
}

const Card = ({ title, value, subValue, icon: Icon, trend }: SummaryCardProps) => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow">
        <div>
            <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
            <h3 className="text-3xl font-bold text-slate-800">{value}</h3>
            {subValue && <p className="text-slate-400 text-xs mt-1">{subValue}</p>}
        </div>
        <div className="bg-slate-50 p-3 rounded-full">
            <Icon className="w-6 h-6 text-slate-700" />
        </div>
    </div>
);

export function SummaryCards({
    totalContracts,
    totalArea,
    vacancyRate
}: {
    totalContracts: number,
    totalArea: number,
    vacancyRate: number
}) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card
                title="Active Contracts"
                value={totalContracts}
                subValue="Total tenants"
                icon={Users}
            />
            <Card
                title="Total Leased Area"
                value={`${totalArea.toLocaleString()} sqm`}
                icon={Scaling}
            />
            <Card
                title="Vacancy Rate"
                value={`${vacancyRate}%`}
                // Simple color coding logic
                subValue={vacancyRate < 10 ? "Optimal Occupancy" : "Attention Needed"}
                icon={Percent}
            />
        </div>
    );
}
