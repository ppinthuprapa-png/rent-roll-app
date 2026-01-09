"use client";

import { AlertCircle, CheckCircle, Clock } from "lucide-react";
import { useState } from "react";
import { LeaseForm } from "../leases/LeaseForm";
import type { Lease, Tenant, Unit } from "@/lib/db";

type LeaseWithDetails = Lease & {
    tenant: Tenant;
    unit: Unit;
    financials: { rentalFee: number; serviceFee: number };
};

interface RentRollTableProps {
    leases: LeaseWithDetails[];
}

export function RentRollTable({ leases }: RentRollTableProps) {
    const formatDate = (date: Date | string) =>
        new Date(date).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', minimumFractionDigits: 0 }).format(amount);

    const getStatusBadge = (endDate: Date | string, status: string) => {
        if (status !== 'ACTIVE') return <span className="text-slate-400">Inactive</span>;

        const daysRemaining = Math.ceil((new Date(endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

        if (daysRemaining < 90) {
            return (
                <span className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded-full text-xs font-medium">
                    <AlertCircle className="w-3 h-3" /> Critical ({daysRemaining}d)
                </span>
            );
        }
        if (daysRemaining < 180) {
            return (
                <span className="flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded-full text-xs font-medium">
                    <Clock className="w-3 h-3" /> Upcoming ({Math.ceil(daysRemaining / 30)}mo)
                </span>
            );
        }
        return (
            <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full text-xs font-medium">
                <CheckCircle className="w-3 h-3" /> Active
            </span>
        );
    };

    const [isFormOpen, setIsFormOpen] = useState(false);

    return (
        <>
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-800">Rent Roll</h3>
                    <button
                        onClick={() => setIsFormOpen(true)}
                        className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
                    >
                        Add Contract
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500 font-medium">
                            <tr>
                                <th className="px-6 py-3">Unit</th>
                                <th className="px-6 py-3">Tenant</th>
                                <th className="px-6 py-3">Lease Term</th>
                                <th className="px-6 py-3 text-right">Size (sqm)</th>
                                <th className="px-6 py-3 text-right">Rate/sqm</th>
                                <th className="px-6 py-3 text-right">Total Rent</th>
                                <th className="px-6 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {leases.map((lease) => (
                                <tr key={lease.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-slate-900">{lease.unit.unitNumber}</td>
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-900">{lease.tenant.name}</div>
                                        <div className="text-xs text-slate-400">{lease.tenant.industry}</div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600">
                                        {formatDate(lease.startDate)} - {formatDate(lease.endDate)}
                                    </td>
                                    <td className="px-6 py-4 text-right">{lease.unit.areaSqm}</td>
                                    <td className="px-6 py-4 text-right text-slate-600">
                                        ฿{lease.unit.areaSqm > 0 ? Math.round((lease.financials?.rentalFee || 0) / lease.unit.areaSqm).toLocaleString() : 0}/sqm
                                    </td>
                                    <td className="px-6 py-4 text-right font-medium text-slate-900">
                                        {formatCurrency((lease.financials?.rentalFee || 0) + (lease.financials?.serviceFee || 0))}
                                    </td>
                                    <td className="px-6 py-4">
                                        {getStatusBadge(lease.endDate, lease.status)}
                                    </td>
                                </tr>
                            ))}
                            {leases.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                                        No active leases found. Click &quot;Add Contract&quot; to create one.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <LeaseForm
                            onCancel={() => setIsFormOpen(false)}
                            onSuccess={() => {
                                setIsFormOpen(false);
                                // Data updates automatically via useLiveQuery
                            }}
                        />
                    </div>
                </div>
            )}
        </>
    );
}
