"use client";

import React from "react";
import { FiShield, FiRefreshCw, FiCheck } from "react-icons/fi";

const OrderSummary = ({ selectedPlan, billingCycle = "monthly" }) => {
    if (!selectedPlan) {
        return (
            <div className="rounded-[24px] border border-white/30 bg-white/50 backdrop-blur-sm p-6 sm:p-8 text-center">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-tertiary/10 flex items-center justify-center mb-4">
                    <svg className="w-7 h-7 text-tertiary/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                </div>
                <h3 className="text-lg font-bold text-dark/70">No Plan Selected</h3>
                <p className="mt-2 text-sm text-dark/45 leading-6">
                    Choose a plan above to see your order summary here.
                </p>
            </div>
        );
    }

    const isYearly = billingCycle === "yearly";
    const price = isYearly
        ? (selectedPlan.yearlyPrice !== undefined && selectedPlan.yearlyPrice !== null ? Number(selectedPlan.yearlyPrice) : (selectedPlan.yearly_price !== undefined && selectedPlan.yearly_price !== null ? Number(selectedPlan.yearly_price) : Number(selectedPlan.price || 0) * 12))
        : Number(selectedPlan.price || 0);

    const oldPriceRaw = isYearly
        ? (selectedPlan.yearlyOldPrice !== undefined && selectedPlan.yearlyOldPrice !== null ? selectedPlan.yearlyOldPrice : (selectedPlan.yearly_old_price !== undefined && selectedPlan.yearly_old_price !== null ? selectedPlan.yearly_old_price : null))
        : (selectedPlan.oldPrice || selectedPlan.old_price);

    const originalPrice = oldPriceRaw
        ? (typeof oldPriceRaw === "string" ? parseInt(oldPriceRaw.replace(/[৳,]/g, "")) : Number(oldPriceRaw))
        : (isYearly && (selectedPlan.oldPrice || selectedPlan.old_price) ? Number(selectedPlan.oldPrice || selectedPlan.old_price) * 12 : price);
    const discount = originalPrice > price ? originalPrice - price : 0;

    return (
        <div className="rounded-[24px] border border-white/30 bg-white/60 backdrop-blur-sm overflow-hidden shadow-lg shadow-dark/5">
            {/* Header */}
            <div className="bg-white px-6 py-4 flex items-center justify-between border-b border-slate-200">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <svg className="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    অর্ডার সামারি (Order Summary)
                </h3>
            </div>

            <div className="p-6 bg-white">
                {/* Selected plan */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                    <div>
                        <p className="text-sm font-bold text-slate-900">{selectedPlan.name} Plan</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {isYearly ? "বাৎসরিক (Yearly - 365 Days)" : (selectedPlan.duration || "মাসিক (Monthly - 30 Days)")}
                        </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-50 text-blue-700 border border-blue-200">
                            {isYearly ? "Yearly" : "Monthly"}
                        </span>
                        {selectedPlan.badge && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 text-white">
                                {selectedPlan.badge}
                            </span>
                        )}
                    </div>
                </div>

                {/* Price breakdown */}
                <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Subtotal</span>
                        <span className="font-semibold text-slate-900">
                            ৳{originalPrice.toLocaleString()}
                        </span>
                    </div>

                    {discount > 0 && (
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-600">Discount</span>
                            <span className="font-semibold text-slate-900">
                                -৳{discount.toLocaleString()}
                            </span>
                        </div>
                    )}

                    <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                        <span className="text-base font-bold text-slate-900">Total</span>
                        <span className="text-2xl font-black text-slate-900">
                            ৳{price.toLocaleString()}
                        </span>
                    </div>
                </div>

                {/* Features included */}
                {selectedPlan.features && Array.isArray(selectedPlan.features) && (
                    <div className="mt-6 pt-5 border-t border-dark/8">
                        <p className="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">
                            What's Included
                        </p>
                        <ul className="space-y-2">
                            {selectedPlan.features.slice(0, 5).map((feat) => (
                                <li key={feat} className="flex items-center gap-2 text-xs text-dark/65">
                                    <FiCheck className="h-3.5 w-3.5 text-tertiary shrink-0 stroke-[3]" />
                                    <span className="font-medium">{feat}</span>
                                </li>
                            ))}
                            {selectedPlan.features.length > 5 && (
                                <li className="text-xs text-tertiary font-semibold pl-5">
                                    +{selectedPlan.features.length - 5} more features
                                </li>
                            )}
                        </ul>
                    </div>
                )}

                {/* Trust badges */}
                <div className="mt-6 pt-5 border-t border-dark/8 flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-dark/40">
                        <FiShield className="h-3.5 w-3.5 text-green-500" />
                        SSL Secure
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-dark/40">
                        <FiRefreshCw className="h-3.5 w-3.5 text-tertiary" />
                        Money-Back
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderSummary;
