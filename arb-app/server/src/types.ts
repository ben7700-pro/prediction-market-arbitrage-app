export interface Market {
    id: string; // Internal ID or specific platform ID
    platform: 'polymarket' | 'kalshi';
    ticker: string; // e.g., "Trump vs Harris"
    title: string;
    subtitle?: string;
    category?: string;
    liquidity: number;
    outcomes: Outcome[];
    expirationDate?: string;
}

export interface Outcome {
    id: string; // asset_id or similar
    label: string; // "Yes", "No", "Trump", etc.
    price: number; // 0.00 - 1.00
    probability?: number; // Usually same as price
}

export interface ArbitrageOpportunity {
    id: string;
    marketName: string;
    buyYes: {
        platform: 'polymarket' | 'kalshi';
        price: number;
        url?: string;
    };
    buyNo: {
        platform: 'polymarket' | 'kalshi';
        price: number;
        url?: string;
    };
    spread: number; // e.g. 0.02 for 2%
    profitability: number; // after fees
    minLiquidity?: number;
}
