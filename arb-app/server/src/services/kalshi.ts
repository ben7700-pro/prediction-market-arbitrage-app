import axios from 'axios';
import WebSocket from 'ws';
import crypto from 'crypto';
import fs from 'fs';
import { Market, Outcome } from '../types';

const KALSHI_API_BASE = 'https://api.elections.kalshi.com/trade-api/v2';
const KALSHI_WS_URL = 'wss://api.elections.kalshi.com/trade-api/ws/v2';

export class KalshiService {
    private apiKeyId: string;
    private privateKey: string;
    private ws: WebSocket | null = null;

    constructor() {
        this.apiKeyId = process.env.KALSHI_API_KEY_ID || '';
        const keyPath = process.env.KALSHI_PRIVATE_KEY_PATH || '';

        if (keyPath && fs.existsSync(keyPath)) {
            this.privateKey = fs.readFileSync(keyPath, 'utf8');
        } else {
            this.privateKey = '';
            console.warn('Kalshi Private Key not found. API calls requiring auth will fail.');
        }
    }

    private signRequest(timestamp: number, method: string, path: string): string {
        if (!this.privateKey) return '';

        // Message format: timestamp + method + path
        // Path includes "/trade-api/v2" prefix according to ref code
        // But axios request URL usually contains the base. checking ref code...
        // Ref code: let full_path = format!("/trade-api/v2{}", path);
        // where path passed to get() was e.g. "/events?..."

        const msg = `${timestamp}${method}/trade-api/v2${path}`;

        const sign = crypto.createSign('SHA256');
        sign.update(msg);
        sign.end();

        const signature = sign.sign({
            key: this.privateKey,
            padding: crypto.constants.RSA_PKCS1_PSS_PADDING,
            saltLength: crypto.constants.RSA_PSS_SALTLEN_DIGEST
        }, 'base64');

        return signature;
    }

    async getMarkets(limit: number = 100): Promise<Market[]> {
        try {
            // Endpoint: /markets?limit=100&status=open
            // Ref code used /events?series_ticker=... or /markets?event_ticker=...
            // We want generic list.
            const path = '/markets?limit=' + limit + '&status=open';
            const timestamp = Date.now();
            const method = 'GET';
            const signature = this.signRequest(timestamp, method, path);

            const headers = {
                'KALSHI-ACCESS-KEY': this.apiKeyId,
                'KALSHI-ACCESS-SIGNATURE': signature,
                'KALSHI-ACCESS-TIMESTAMP': timestamp.toString(),
                'Content-Type': 'application/json'
            };

            const response = await axios.get(`${KALSHI_API_BASE}${path}`, { headers });

            if (!response.data || !response.data.markets) return [];

            return response.data.markets.map((m: any) => ({
                id: m.ticker,
                platform: 'kalshi',
                ticker: m.ticker,
                title: m.title,
                subtitle: m.category,
                category: m.category,
                liquidity: Number(m.liquidity || 0), // Adjust field if needed
                outcomes: [
                    {
                        id: m.ticker + '-yes',
                        label: 'Yes',
                        price: m.yes_ask || m.last_price || m.yes_bid || 0, // Prefer Ask (Buy), then Last, then Bid
                    },
                    {
                        id: m.ticker + '-no',
                        label: 'No',
                        price: m.no_ask || (100 - (m.last_price || 0)) || m.no_bid || 0, // Est No price
                    }
                ]
            }));

        } catch (error) {
            console.error('Error fetching Kalshi markets:', error);
            return [];
        }
    }

    // Placeholder for WS
    connectWebSocket() {
        // Kalshi WS usually requires auth message after connect.
        console.log('Kalshi WebSocket not implemented yet');
    }
}
