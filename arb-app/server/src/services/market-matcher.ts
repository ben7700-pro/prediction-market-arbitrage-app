import { Market } from '../types';

export interface MatchedPair {
    id: string; // Unique ID for the pair
    polymarket: Market;
    kalshi: Market;
    matchScore: number; // 0-1 (1 = exact)
}

export class MarketMatcher {

    matchMarkets(polymarketMarkets: Market[], kalshiMarkets: Market[]): MatchedPair[] {
        const pairs: MatchedPair[] = [];
        const usedKalshiIds = new Set<string>();

        for (const polyMarket of polymarketMarkets) {
            let bestMatch: Market | null = null;
            let bestScore = 0;

            for (const kalshiMarket of kalshiMarkets) {
                if (usedKalshiIds.has(kalshiMarket.id)) continue;

                const score = this.calculateMatchScore(polyMarket, kalshiMarket);

                if (score > bestScore) {
                    bestScore = score;
                    bestMatch = kalshiMarket;
                }
            }

            // Threshold for matching
            if (bestMatch && bestScore > 0.6) {
                console.log(`Matched: "${polyMarket.title}" <-> "${bestMatch.title}" (Score: ${bestScore.toFixed(2)})`);
                usedKalshiIds.add(bestMatch.id);
                pairs.push({
                    id: `${polyMarket.id}-${bestMatch.id}`,
                    polymarket: polyMarket,
                    kalshi: bestMatch,
                    matchScore: bestScore
                });
            } else if (bestMatch) {
                // Log near misses for debug
                if (bestScore > 0.4) {
                    console.log(`Near Miss: "${polyMarket.title}" <-> "${bestMatch.title}" (Score: ${bestScore.toFixed(2)})`);
                }
            }
        }

        return pairs;
    }

    private calculateMatchScore(m1: Market, m2: Market): number {
        const t1 = this.normalize(m1.title);
        const t2 = this.normalize(m2.title);

        if (t1 === t2) return 1.0;

        // Levenshtein distance
        const dist = this.levenshtein(t1, t2);
        const maxLength = Math.max(t1.length, t2.length);

        return 1 - (dist / maxLength);
    }

    private normalize(str: string): string {
        return str.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
    }

    private levenshtein(a: string, b: string): number {
        if (a.length === 0) return b.length;
        if (b.length === 0) return a.length;

        const matrix = [];

        // increment along the first column of each row
        let i;
        for (i = 0; i <= b.length; i++) {
            matrix[i] = [i];
        }

        // increment each column in the first row
        let j;
        for (j = 0; j <= a.length; j++) {
            matrix[0][j] = j;
        }

        // Fill in the rest of the matrix
        for (i = 1; i <= b.length; i++) {
            for (j = 1; j <= a.length; j++) {
                if (b.charAt(i - 1) == a.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, // substitution
                        Math.min(matrix[i][j - 1] + 1, // insertion
                            matrix[i - 1][j] + 1)); // deletion
                }
            }
        }

        return matrix[b.length][a.length];
    }
}
