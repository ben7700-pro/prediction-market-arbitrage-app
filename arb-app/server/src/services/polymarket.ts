import axios from 'axios';
import WebSocket from 'ws';
import { EventEmitter } from 'events';
import { Market, Outcome } from '../types';

const GAMMA_API_BASE = 'https://gamma-api.polymarket.com';
const CLOB_WS_URL = 'wss://ws-subscriptions-clob.polymarket.com/ws/market'; // Note: /market might be the path or /ws/

// Check if we need /ws/ or /ws/market.
// Web search said: wss://ws-subscriptions-clob.polymarket.com/ws/
// Reference code might have used /ws/market?
// Generic CLOB usually uses /ws/market.
// Let's stick safe with /ws/market for now or just /ws/ and subscribe.

const ACTUAL_WS_URL = 'wss://ws-subscriptions-clob.polymarket.com/ws/market';

export class PolymarketService extends EventEmitter {
    private ws: WebSocket | null = null;
    private subscribedAssetIds: Set<string> = new Set();
    private isConnected: boolean = false;

    constructor() {
        super();
    }

    async getMarkets(limit: number = 20): Promise<Market[]> {
        try {
            // Fetch events which contain markets
            // Endpoint: /events?limit=20&active=true&closed=false
            const url = `${GAMMA_API_BASE}/events?limit=${limit}&active=true&closed=false`;
            const response = await axios.get(url);

            if (!response.data) return [];

            const markets: Market[] = response.data.map((event: any) => {
                // Map Polymarket event/market to our Market interface
                // Events can have multiple markets (e.g., Super Bowl has one per team, Presidential election has one per candidate)

                const allMarkets = event.markets || [];
                if (allMarkets.length === 0) return null;

                // Check if this is a multi-market categorical event
                // Indicators: multiple markets, each with similar structure, representing different outcomes
                const activeMarkets = allMarkets.filter((m: any) => m.active && !m.closed);
                const marketsToUse = activeMarkets.length > 0 ? activeMarkets : allMarkets;

                // If event has multiple markets, aggregate them into a categorical market
                if (marketsToUse.length > 1) {
                    // Extract "Yes" probabilities from each sub-market as categorical outcomes
                    const outcomes = marketsToUse.map((m: any) => {
                        const prices = JSON.parse(m.outcomePrices || '[]');
                        const outcomeLabels = JSON.parse(m.outcomes || '[]');
                        const yesIndex = outcomeLabels.findIndex((l: string) => l.toLowerCase() === 'yes');

                        // Extract the specific outcome from the question
                        // E.g., "Will Gavin Newsom be the nominee?" -> "Gavin Newsom"
                        // Or use groupItemTitle if available
                        const label = m.groupItemTitle || m.question || m.slug;

                        return {
                            id: m.id,
                            label: label,
                            price: Number(prices[yesIndex] || 0),
                        };
                    }).filter((o: any) => o.price > 0); // Only show outcomes with non-zero probability

                    return {
                        id: event.id,
                        platform: 'polymarket',
                        ticker: event.title,
                        title: event.title,
                        subtitle: event.description,
                        category: event.tags?.[0]?.label,
                        liquidity: Number(event.volume || 0),
                        outcomes: outcomes.slice(0, 10), // Limit to top 10 to avoid clutter
                    };
                }

                // Single market event - use as-is
                const market = marketsToUse[0];
                const prices = JSON.parse(market.outcomePrices || '[]');
                const outcomes = JSON.parse(market.outcomes || '[]');

                return {
                    id: market.id,
                    platform: 'polymarket',
                    ticker: event.title,
                    title: event.title,
                    subtitle: event.description,
                    category: event.tags?.[0]?.label,
                    liquidity: Number(market.volume || event.volume || 0),
                    outcomes: outcomes.map((label: string, index: number) => ({
                        id: JSON.parse(market.clobTokenIds || '[]')[index],
                        label: label,
                        price: Number(prices[index] || 0),
                    })).filter((o: any) => o.id),
                };
            }).filter((m: any) => m !== null);

            return markets;
        } catch (error) {
            console.error('Error fetching Polymarket markets:', error);
            return [];
        }
    }

    connectWebSocket() {
        this.ws = new WebSocket(ACTUAL_WS_URL);

        this.ws.on('open', () => {
            console.log('Polymarket WS Connected');
            this.isConnected = true;
            this.resubscribe();
        });

        this.ws.on('message', (data: WebSocket.Data) => {
            try {
                const msgStr = data.toString();
                // Check for non-JSON content
                if (!msgStr.trim().startsWith('{') && !msgStr.trim().startsWith('[')) {
                    console.log('Received non-JSON from Polymarket:', msgStr);
                    return;
                }
                const message = JSON.parse(msgStr);
                // Handle price updates
                this.handleMessage(message);
            } catch (e) {
                console.error('Error parsing WS message:', e);
            }
        });

        this.ws.on('close', () => {
            console.log('Polymarket WS Closed. Reconnecting...');
            this.isConnected = false;
            setTimeout(() => this.connectWebSocket(), 5000);
        });

        this.ws.on('error', (err) => {
            console.error('Polymarket WS Error:', err);
        });
    }

    subscribeToPriceUpdates(assetIds: string[]) {
        assetIds.forEach(id => this.subscribedAssetIds.add(id));
        if (this.isConnected && this.ws) {
            const msg = {
                type: 'market',
                assets_ids: assetIds,
                // timestamp: Date.now() // sometimes required?
            };
            this.ws.send(JSON.stringify(msg));
        }
    }

    private resubscribe() {
        if (this.subscribedAssetIds.size > 0) {
            this.subscribeToPriceUpdates(Array.from(this.subscribedAssetIds));
        }
    }

    private handleMessage(msg: any) {
        // Determine message type
        // If it's a price update, emit 'priceUpdate'
        // This requires knowing exact payload structure.
        // Assuming generic update for now.
        // In CLOB, we might get 'book' snapshot or updates.

        // Example logic (to be refined via testing):
        if (msg.event_type === 'price_change') { // from code I saw earlier: event_type, price_changes
            msg.price_changes?.forEach((change: any) => {
                this.emit('priceUpdate', {
                    assetId: change.asset_id,
                    price: change.price,
                    side: change.side
                });
            });
        }
    }
}
