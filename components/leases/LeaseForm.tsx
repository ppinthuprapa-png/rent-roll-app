"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createLease } from "@/lib/db";

interface LeaseFormProps {
    onCancel: () => void;
    onSuccess: () => void;
}

export function LeaseForm({ onCancel, onSuccess }: LeaseFormProps) {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        const formData = new FormData(e.currentTarget);
        const data = {
            tenantName: formData.get('tenantName') as string,
            industry: formData.get('industry') as string,
            unitNumber: formData.get('unitNumber') as string,
            floor: formData.get('floor') as string,
            areaSqm: formData.get('areaSqm') as string,
            startDate: formData.get('startDate') as string,
            endDate: formData.get('endDate') as string,
            rentalFee: formData.get('rentalFee') as string,
            serviceFee: formData.get('serviceFee') as string,
            securityDeposit: formData.get('securityDeposit') as string,
        };

        try {
            await createLease(data);
            setMessage({ type: 'success', text: 'Lease created successfully!' });
            setTimeout(() => {
                onSuccess();
            }, 1000);
        } catch (error) {
            setMessage({ type: 'error', text: 'Something went wrong. Please try again.' });
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Add New Lease</h2>

            {message && (
                <div className={`p-4 mb-4 rounded-lg text-sm ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                    {message.text}
                </div>
            )}

            <form onSubmit={onSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Tenant Details */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Tenant Info</h3>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Tenant Name</label>
                            <input name="tenantName" required type="text" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all" placeholder="e.g. Acme Corp" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Industry</label>
                            <select name="industry" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none">
                                <option value="Logistics">Logistics</option>
                                <option value="Tech">Tech</option>
                                <option value="Finance">Finance</option>
                                <option value="Retail">Retail</option>
                                <option value="F&B">F&B</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    {/* Unit Details */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Unit & Terms</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Unit Number</label>
                                <input name="unitNumber" required type="text" className="w-full px-3 py-2 border border-slate-200 rounded-lg" placeholder="e.g. 101" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Floor</label>
                                <input name="floor" required type="text" className="w-full px-3 py-2 border border-slate-200 rounded-lg" placeholder="e.g. 5" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Unit Area (sqm)</label>
                            <input name="areaSqm" required type="number" min="1" className="w-full px-3 py-2 border border-slate-200 rounded-lg" placeholder="e.g. 350" />
                            <p className="text-xs text-slate-400 mt-1">Used to calculate rate per sqm</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                                <input name="startDate" required type="date" className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                                <input name="endDate" required type="date" className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                            </div>
                        </div>
                    </div>

                    {/* Financials */}
                    <div className="col-span-full space-y-4 pt-4 border-t border-slate-100">
                        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Financials (Monthly)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Rental Fee (THB)</label>
                                <input name="rentalFee" required type="number" min="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg" placeholder="100000" />
                                <p className="text-xs text-slate-400 mt-1">Excl. VAT (WHT 5%)</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Service Fee (THB)</label>
                                <input name="serviceFee" required type="number" min="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg" placeholder="15000" />
                                <p className="text-xs text-slate-400 mt-1">Excl. VAT (WHT 3%)</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Security Deposit</label>
                                <input name="securityDeposit" required type="number" min="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg" placeholder="300000" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-6">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
                    >
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        {loading ? 'Saving...' : 'Create Contract'}
                    </button>
                </div>
            </form>
        </div>
    );
}
