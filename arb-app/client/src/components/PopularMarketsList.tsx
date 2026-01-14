import React from 'react';
import type { Market } from '../types';
import { MarketCard } from './MarketCard';

interface PopularMarketsListProps {
    markets: Market[];
}

export function PopularMarketsList({ markets }: PopularMarketsListProps) {
    if (!markets || markets.length === 0) {
        return (
            <div className="text-center py-12 text-muted-foreground border-2 border-dashed border-border rounded-xl">
                <p>No popular markets loaded currently.</p>
            </div>
        );
    }

    // Separate markets by platform
    const polymarkets = markets.filter(m => m.platform === 'polymarket');
    const kalshiMarkets = markets.filter(m => m.platform === 'kalshi');

    return (
        <div className="space-y-8">
            {/* Polymarket Section */}
            {polymarkets.length > 0 && (
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center text-white text-xs font-bold">PM</div>
                        <h2 className="text-lg font-bold text-slate-800">Polymarket - Top Liquid Markets</h2>
                        <span className="text-slate-400 text-sm">({polymarkets.length})</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {polymarkets.map((market) => (
                            <MarketCard key={market.id} market={market} />
                        ))}
                    </div>
                </div>
            )}

            {/* Kalshi Section */}
            {kalshiMarkets.length > 0 && (
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-6 h-6 rounded bg-green-600 flex items-center justify-center text-white text-xs font-bold">KL</div>
                        <h2 className="text-lg font-bold text-slate-800">Kalshi - Top Liquid Markets</h2>
                        <span className="text-slate-400 text-sm">({kalshiMarkets.length})</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {kalshiMarkets.map((market) => (
                            <MarketCard key={market.id} market={market} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
