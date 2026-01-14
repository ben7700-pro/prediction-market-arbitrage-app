import React from 'react';
import type { ArbitrageOpportunity } from '../types';
import { TrendingUp, ExternalLink } from 'lucide-react';
import { cn } from '../lib/utils';

interface Props {
    opportunity: ArbitrageOpportunity;
}

export function OpportunityCard({ opportunity }: Props) {
    const profitPercentage = (opportunity.profitability * 100).toFixed(2);
    const isHighProfit = opportunity.profitability > 0.05;

    const yesPrice = Math.round(opportunity.buyYes.price * 100);
    const noPrice = Math.round(opportunity.buyNo.price * 100);

    return (
        <div className='group bg-card rounded-2xl p-5 shadow-premium hover:shadow-xl transition-all duration-300 border border-slate-100'>
            {/* Header */}
            <div className="flex justify-between items-start mb-6 gap-4">
                <div className="flex-1">
                    <h3 className="text-xl font-bold text-slate-800 leading-tight mb-2 line-clamp-2">
                        {opportunity.marketName}
                    </h3>
                    <div className="flex items-center gap-2">
                        <span className={cn(
                            "px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider",
                            isHighProfit ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"
                        )}>
                            {isHighProfit ? 'High Return' : 'Arbitrage'}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">
                            Implied Cost: {yesPrice + noPrice}¢
                        </span>
                    </div>
                </div>

                {/* Profit Badge */}
                <div className="flex flex-col items-end">
                    <div className={cn(
                        "flex items-center gap-1.5 text-lg font-black tracking-tight",
                        isHighProfit ? "text-emerald-500" : "text-blue-600"
                    )}>
                        <TrendingUp className="w-5 h-5" strokeWidth={3} />
                        {profitPercentage}%
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Profit</span>
                </div>
            </div>

            {/* Action Buttons - Solid Colors */}
            <div className="grid grid-cols-2 gap-3">
                {/* Buy YES - Green Solid */}
                <button className="relative overflow-hidden group/btn flex flex-col items-center justify-center bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] transition-all duration-200 rounded-xl py-3 px-2 text-white shadow-lg shadow-emerald-500/20">
                    <div className="text-[10px] font-bold uppercase tracking-wider opacity-90 mb-0.5">
                        Buy Yes
                    </div>
                    <div className="text-2xl font-black tracking-tight">
                        {yesPrice}¢
                    </div>
                    <div className="absolute top-2 right-2 opacity-50">
                        {opportunity.buyYes.platform === 'polymarket' ? 'PM' : 'KL'}
                    </div>
                    <div className="text-[10px] font-medium opacity-75 mt-1 bg-black/10 px-2 py-0.5 rounded-full">
                        on {opportunity.buyYes.platform}
                    </div>
                </button>

                {/* Buy NO - Red Solid */}
                <button className="relative overflow-hidden group/btn flex flex-col items-center justify-center bg-rose-500 hover:bg-rose-600 active:scale-[0.98] transition-all duration-200 rounded-xl py-3 px-2 text-white shadow-lg shadow-rose-500/20">
                    <div className="text-[10px] font-bold uppercase tracking-wider opacity-90 mb-0.5">
                        Buy No
                    </div>
                    <div className="text-2xl font-black tracking-tight">
                        {noPrice}¢
                    </div>
                    <div className="absolute top-2 right-2 opacity-50">
                        {opportunity.buyNo.platform === 'polymarket' ? 'PM' : 'KL'}
                    </div>
                    <div className="text-[10px] font-medium opacity-75 mt-1 bg-black/10 px-2 py-0.5 rounded-full">
                        on {opportunity.buyNo.platform}
                    </div>
                </button>
            </div>

            <div className="mt-4 flex justify-between items-center text-xs text-slate-400 font-medium px-1">
                <span>Spread captured instantly</span>
                <span className="flex items-center gap-1 hover:text-primary cursor-pointer transition-colors">
                    Analyze <ExternalLink className="w-3 h-3" />
                </span>
            </div>
        </div>
    );
}
