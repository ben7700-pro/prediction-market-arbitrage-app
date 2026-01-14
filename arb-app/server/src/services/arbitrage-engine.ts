import { PolymarketService } from './polymarket';
import { KalshiService } from './kalshi';
import { MarketMatcher, MatchedPair } from './market-matcher';
import { ArbitrageOpportunity, Market, Outcome } from '../types';
import { EventEmitter } from 'events';

export class ArbitrageEngine extends EventEmitter {
    private polyService: PolymarketService;
    private kalshiService: KalshiService;
    private matcher: MarketMatcher;
    private pairs: MatchedPair[] = [];
    private isRunning: boolean = false;
    private opportunities: Map<string, ArbitrageOpportunity> = new Map();
    private popularMarkets: Market[] = [];

    constructor() {
        super();
        this.polyService = new PolymarketService();
        this.kalshiService = new KalshiService();
        this.matcher = new MarketMatcher();

        // Setup listeners
        this.polyService.on('priceUpdate', (update) => this.handlePriceUpdate('polymarket', update));
        // Kalshi WS not implemented yet, so we rely on polling or future implementation
    }

    async start() {
        if (this.isRunning) return;
        this.isRunning = true;
        console.log('Starting Arbitrage Engine...');

        // Connect to WS
        this.polyService.connectWebSocket();
        this.kalshiService.connectWebSocket();

        // Initial Market Fetch & Match
        await this.refreshMarkets();

        // Poll for new markets every minute
        setInterval(() => this.refreshMarkets(), 60 * 1000);
    }

    async refreshMarkets() {
        try {
            console.log('Fetching markets...');
            const [polyMarkets, kalshiMarkets] = await Promise.all([
                this.polyService.getMarkets(300),
                this.kalshiService.getMarkets(500)
            ]);

            console.log(`Fetched ${polyMarkets.length} Polymarket / ${kalshiMarkets.length} Kalshi markets`);

            // Update Popular Markets (Top 10 by liquidity from each)
            const topPoly = [...polyMarkets].sort((a, b) => b.liquidity - a.liquidity).slice(0, 10);
            const topKalshi = [...kalshiMarkets].sort((a, b) => b.liquidity - a.liquidity).slice(0, 10);
            this.popularMarkets = [...topPoly, ...topKalshi];

            if (polyMarkets.length > 0) console.log('Sample Poly:', polyMarkets.slice(0, 3).map(m => m.title));
            if (kalshiMarkets.length > 0) console.log('Sample Kalshi:', kalshiMarkets.slice(0, 3).map(m => m.title));

            this.pairs = this.matcher.matchMarkets(polyMarkets, kalshiMarkets);
            console.log(`Found ${this.pairs.length} matched pairs`);

            // Subscribe to updates for matched pairs
            const polyAssetIds = this.pairs.flatMap(p => p.polymarket.outcomes.map(o => o.id));
            this.polyService.subscribeToPriceUpdates(polyAssetIds);

            // Also subscribe to popular markets updates if possible/needed
            // const popularPolyIds = topPoly.flatMap(p => p.outcomes.map(o => o.id));
            // this.polyService.subscribeToPriceUpdates(popularPolyIds);

            // Emit Status
            this.emit('status', {
                polymarketCount: polyMarkets.length,
                kalshiCount: kalshiMarkets.length,
                lastUpdate: new Date().toISOString(),
                matchCount: this.pairs.length,
                sampleKalshi: kalshiMarkets.slice(0, 5).map(m => m.title),
                samplePoly: polyMarkets.slice(0, 5).map(m => m.title)
            });

            // Emit Popular Markets
            this.emit('popular_markets', this.popularMarkets);

            // Check for arbitrage immediately
            this.checkArbitrage();
        } catch (error) {
            console.error('Error refreshing markets:', error);
        }
    }

    private handlePriceUpdate(platform: 'polymarket' | 'kalshi', update: any) {
        // update local state of pairs
        // Logic: find pair containing assetId and update price
        // Then re-check arbitrage for that pair
        // Implementation simplified for MVP:
        // We need to map assetId to pair. 
        // For now, let's just re-check all or assume update object helps us find it.
    }

    private checkArbitrage() {
        this.pairs.forEach(pair => {
            // Logic:
            // Buy YES on A + Buy NO on B < 1.00 ??
            // Assume mapping of outcomes is index 0 -> Yes, index 1 -> No (usually)
            // We need to ensure we are comparing Yes vs No correctly.

            const polyYes = pair.polymarket.outcomes.find(o => o.label.toLowerCase() === 'yes');
            const polyNo = pair.polymarket.outcomes.find(o => o.label.toLowerCase() === 'no');
            const kalshiYes = pair.kalshi.outcomes.find(o => o.label.toLowerCase() === 'yes');
            const kalshiNo = pair.kalshi.outcomes.find(o => o.label.toLowerCase() === 'no');

            if (!polyYes || !polyNo || !kalshiYes || !kalshiNo) return;

            // Check arb type 1: Poly Yes + Kalshi No
            // Prices are likely 0.0-1.0 or 0-100. Let's normalize to 0.00-1.00
            // Reference: Kalshi usually cents (1-99). Poly usually probability (0-1).
            // KalshiService returns cents? Code says `m.yes_bid`. 
            // Let's assume KalshiService normalized to 0-1 or we normalize here.
            // In `kalshi.ts`: `price: m.yes_bid || 0`. Usually 1-99 cents.

            const pYesPrice = Number(polyYes.price); // 0.55
            const kNoPrice = Number(kalshiNo.price) / 100; // 40 cents -> 0.40

            if (pYesPrice + kNoPrice < 0.98) { // 2% margin threshold
                this.addOpportunity(pair, 'Poly Yes + Kalshi No', pYesPrice, kNoPrice, 'polymarket', 'kalshi');
            }

            // Check arb type 2: Kalshi Yes + Poly No
            const kYesPrice = Number(kalshiYes.price) / 100;
            const pNoPrice = Number(polyNo.price);

            if (kYesPrice + pNoPrice < 0.98) {
                this.addOpportunity(pair, 'Kalshi Yes + Poly No', kYesPrice, pNoPrice, 'kalshi', 'polymarket');
            }
        });

        // Emit opportunities
        this.emit('opportunities', Array.from(this.opportunities.values()));

        // Emit Status
        this.emit('status', {
            polymarketCount: this.pairs.length > 0 ? this.pairs.length * 2 : 50, // rough estimate or track real size
            kalshiCount: 100, // based on fetch limit
            lastUpdate: new Date().toISOString()
        });
    }

    private addOpportunity(pair: MatchedPair, type: string, buyPriceA: number, buyPriceB: number, platformA: string, platformB: string) {
        const totalCost = buyPriceA + buyPriceB;
        const profit = 1.0 - totalCost; // Gross profit
        // Fees: Kalshi ~7% on profit? Poly ~0?
        // Net profit estimate needed.

        const opp: ArbitrageOpportunity = {
            id: pair.id + '-' + type.replace(/\s/g, ''),
            marketName: pair.polymarket.title,
            buyYes: {
                platform: platformA as any,
                price: buyPriceA
            },
            buyNo: {
                platform: platformB as any,
                price: buyPriceB
            },
            spread: profit,
            profitability: profit, // Net profit TODO
            minLiquidity: Math.min(pair.polymarket.liquidity, pair.kalshi.liquidity)
        };

        this.opportunities.set(opp.id, opp);
        console.log(`Arb Found: ${pair.polymarket.title} (${type}) Spread: ${(profit * 100).toFixed(2)}%`);
    }

    getOpportunities() {
        return Array.from(this.opportunities.values());
    }

    getPopularMarkets() {
        return this.popularMarkets;
    }
}
