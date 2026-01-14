import React, { useMemo, useState } from 'react';
import { useOpportunities } from '../hooks/useOpportunities';
import { OpportunityCard } from './OpportunityCard';
import { PopularMarketsList } from './PopularMarketsList';
import { RefreshCw, Zap, TrendingUp, Search } from 'lucide-react';

export function Dashboard() {
    const { opportunities, popularMarkets, isConnected } = useOpportunities();
    const [activeTab, setActiveTab] = useState<'arbitrage' | 'popular'>('arbitrage');

    const sortedOpportunities = useMemo(() => {
        return [...opportunities].sort((a, b) => b.profitability - a.profitability);
    }, [opportunities]);

    return (
        <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900 pb-20">
            {/* Vibrant Background Blob */}
            <div className="fixed top-0 left-0 right-0 h-96 bg-gradient-to-b from-blue-100/50 to-transparent pointer-events-none -z-10" />

            {/* Navbar */}
            <nav className="border-b border-slate-200/60 bg-white/80 backdrop-blur-xl sticky top-0 z-50 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-black text-white text-lg shadow-lg shadow-blue-600/20 transform rotate-3">
                                A
                            </div>
                            <span className="font-bold text-xl tracking-tight text-slate-800">ArbScanner</span>
                        </div>

                        <div className="hidden md:flex items-center bg-slate-100 rounded-full px-4 py-2 w-72 focus-within:ring-2 ring-blue-500/20 transition-all">
                            <Search className="w-4 h-4 text-slate-400 mr-2" />
                            <input
                                type="text"
                                placeholder="Search markets, teams, events..."
                                className="bg-transparent border-none outline-none text-sm w-full placeholder:text-slate-400 text-slate-700"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm text-xs font-bold text-slate-600">
                            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                            <span>{isConnected ? 'System Live' : 'Connecting...'}</span>
                        </div>
                        <button className="bg-slate-900 text-white hover:bg-slate-800 px-5 py-2 rounded-full text-sm font-bold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5">
                            Connect Wallet
                        </button>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 py-8">

                {/* Header & Tabs */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100">
                        <button
                            onClick={() => setActiveTab('arbitrage')}
                            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 flex items-center gap-2 ${activeTab === 'arbitrage'
                                ? 'bg-slate-900 text-white shadow-md'
                                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                                }`}
                        >
                            <Zap className="w-4 h-4" />
                            Arbitrage
                            {opportunities.length > 0 && (
                                <span className="ml-1 flex items-center justify-center w-5 h-5 rounded-full bg-white/20 text-white text-[10px]">{opportunities.length}</span>
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab('popular')}
                            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 flex items-center gap-2 ${activeTab === 'popular'
                                ? 'bg-slate-900 text-white shadow-md'
                                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                                }`}
                        >
                            <TrendingUp className="w-4 h-4" />
                            Liquid Markets
                        </button>
                    </div>

                    {/* Filter (Visual only) */}
                    <div className="flex items-center gap-2 text-sm text-slate-500 font-medium bg-white px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm">
                        <span>Filter by:</span>
                        <span className="text-slate-900 font-bold cursor-pointer">Highest Profit</span>
                    </div>
                </div>

                {/* Content Grid */}
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {activeTab === 'arbitrage' ? (
                        opportunities.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-3xl border border-slate-100 shadow-premium mx-auto max-w-2xl">
                                {isConnected ? (
                                    <>
                                        <div className="bg-slate-50 p-6 rounded-full mb-6">
                                            <Zap className="w-10 h-10 text-slate-400" />
                                        </div>
                                        <h3 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">No Opportunities Available</h3>
                                        <p className="text-slate-500 max-w-md mx-auto text-lg leading-relaxed">
                                            Currently monitoring markets across Kalshi and Polymarket. No profitable arbitrage opportunities detected at this time.
                                        </p>
                                        <p className="text-slate-400 text-sm mt-4">
                                            New scans run every 30 seconds
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <div className="bg-blue-50 p-6 rounded-full mb-6 relative">
                                            <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-ping" />
                                            <RefreshCw className="w-10 h-10 animate-spin text-blue-600 relative z-10" />
                                        </div>
                                        <h3 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">Scanning Opportunities</h3>
                                        <p className="text-slate-500 max-w-md mx-auto text-lg leading-relaxed">
                                            Our bots are analyzing live order books across Kalshi and Polymarket...
                                        </p>
                                    </>
                                )}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {sortedOpportunities.map(opp => (
                                    <OpportunityCard key={opp.id} opportunity={opp} />
                                ))}
                            </div>
                        )
                    ) : (
                        <PopularMarketsList markets={popularMarkets} />
                    )}
                </div>
            </main>
        </div>
    );
}
