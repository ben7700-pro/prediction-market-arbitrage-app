import { useEffect, useState } from 'react';
import type { ArbitrageOpportunity } from '../types';

const WS_URL = 'ws://localhost:3001';

export function useOpportunities() {
    const [opportunities, setOpportunities] = useState<ArbitrageOpportunity[]>([]);
    const [popularMarkets, setPopularMarkets] = useState<any[]>([]);
    const [status, setStatus] = useState<any>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const ws = new WebSocket(WS_URL);

        ws.onopen = () => {
            console.log('Connected to server');
            setIsConnected(true);
        };

        ws.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data);
                if (message.type === 'opportunities') {
                    setOpportunities(message.data);
                } else if (message.type === 'popular_markets') {
                    setPopularMarkets(message.data);
                } else if (message.type === 'status') {
                    setStatus(message.data);
                }
            } catch (e) {
                console.error('Error parsing WS message', e);
            }
        };

        ws.onclose = () => {
            console.log('Disconnected from server');
            setIsConnected(false);
            // Reconnect logic could go here
        };

        return () => {
            ws.close();
        };
    }, []);

    return { opportunities, popularMarkets, status, isConnected };
}
