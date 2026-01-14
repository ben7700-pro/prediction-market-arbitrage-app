import React from 'react';
import type { Market } from '../types';
import { TrendingUp, BarChart3 } from 'lucide-react';
import { cn } from '../lib/utils';

interface Props {
    market: Market;
}

export function MarketCard({ market }: Props) {
    // Sort outcomes by price desc
    const topOutcomes = [...market.outcomes]
        .sort((a, b) => b.price - a.price)
        .slice(0, 2);

    const volumeFormatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
        notation: 'compact',
    }).format(market.liquidity);

    return (
        <div className="group bg-card rounded-2xl p-5 shadow-premium hover:shadow-xl transition-all duration-300 border border-slate-100 cursor-pointer h-full flex flex-col">
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-2">
                    <span className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest text-white shadow-sm",
                        market.platform === 'polymarket' ? "bg-blue-600" : "bg-emerald-600"
                    )}>
                        {market.platform === 'polymarket' ? 'Poly' : 'Kalshi'}
                    </span>
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                        {market.category || 'Market'}
                    </span>
                </div>
                <div className="flex items-center text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                    <BarChart3 className="w-3 h-3 mr-1" />
                    {volumeFormatted}
                </div>
            </div>

            <h3 className="text-lg font-bold text-slate-800 mb-6 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">
                {market.title}
            </h3>

            <div className="space-y-4 mt-auto">
                {topOutcomes.map((outcome, idx) => {
                    const percentage = Math.round(outcome.price * 100);
                    // Top outcome gets the brand color, second gets neutral
                    const barColor = idx === 0
                        ? (market.platform === 'polymarket' ? 'bg-blue-600' : 'bg-emerald-600')
                        : 'bg-slate-300';

                    return (
                        <div key={outcome.id} className="relative group/outcome">
                            <div className="flex justify-between text-sm mb-1.5 z-10 relative px-1">
                                <span className="font-bold text-slate-700">{outcome.label}</span>
                                <span className={cn("font-black", idx === 0 ? "text-slate-900" : "text-slate-500")}>
                                    {percentage}%
                                </span>
                            </div>
                            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className={cn("h-full rounded-full transition-all duration-500 shadow-sm", barColor)}
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            <button className="w-full mt-5 py-2.5 rounded-xl font-bold text-sm bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center justify-center gap-2 group-hover:shadow-inner">
                Trade Instantly <TrendingUp className="w-3 h-3" />
            </button>
        </div>
    );
}
