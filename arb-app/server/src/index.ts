import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import { ArbitrageEngine } from './services/arbitrage-engine';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const engine = new ArbitrageEngine();

// API Routes
app.get('/api/opportunities', (req, res) => {
    res.json(engine.getOpportunities());
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// WebSocket for Real-time Frontend Updates
wss.on('connection', (ws: WebSocket) => {
    console.log('Client connected');

    // Send initial data
    ws.send(JSON.stringify({ type: 'opportunities', data: engine.getOpportunities() }));
    ws.send(JSON.stringify({ type: 'popular_markets', data: engine.getPopularMarkets() }));

    ws.on('message', (message: string) => {
        console.log('Received:', message);
    });
});

// Broadcast updates when engine finds new arbs
engine.on('opportunities', (opps) => {
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ type: 'opportunities', data: opps }));
        }
    });
});

engine.on('popular_markets', (markets) => {
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ type: 'popular_markets', data: markets }));
        }
    });
});

engine.on('status', (status) => {
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ type: 'status', data: status }));
        }
    });
});

server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);

    // Start the engine
    engine.start();
});

export { wss };
