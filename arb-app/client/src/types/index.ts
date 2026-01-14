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
    id: string;
    label: string;
    price: number;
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
    spread: number;
    profitability: number;
    minLiquidity?: number;
}
