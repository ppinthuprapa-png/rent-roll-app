"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface OccupancyChartProps {
    totalArea: number;
    occupiedArea: number;
}

export function OccupancyChart({ totalArea, occupiedArea }: OccupancyChartProps) {
    const vacantArea = totalArea - occupiedArea;

    const data = [
        { name: 'Occupied', value: occupiedArea, fill: '#0f172a' }, // Slate 900
        { name: 'Vacant', value: vacantArea, fill: '#e2e8f0' }, // Slate 200
    ];

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-full">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Occupancy Overview</h3>
            <div className="h-[250px] w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Pie>
                        <Tooltip
                            formatter={(value: number) => `${value.toLocaleString()} sqm`}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                </ResponsiveContainer>
                {/* Center Text */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none pb-8">
                    <span className="text-3xl font-bold text-slate-800">
                        {Math.round((occupiedArea / totalArea) * 100)}%
                    </span>
                    <p className="text-xs text-slate-500 font-medium">Occupied</p>
                </div>
            </div>
        </div>
    );
}
