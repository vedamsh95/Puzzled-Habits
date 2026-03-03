import { JigsawPiece } from './jigsaw';

/**
 * 1. Adaptive Resolution: Calculate puzzle size from duration
 * Sprint (≤30 days): 10 pieces/day → fast progress
 * Marathon (>30 days): Fixed 300 pieces cap → lower daily friction
 */
export const calculateTotalPieces = (durationInDays: number): number => {
    if (durationInDays <= 30) {
        return durationInDays * 10;
    }
    return 300;
};

export const getPuzzleGridDimensions = (totalPieces: number): { columns: number; rows: number } => {
    const safeTotal = Math.max(1, Math.floor(totalPieces));

    const squareRoot = Math.floor(Math.sqrt(safeTotal));
    for (let rows = squareRoot; rows >= 1; rows--) {
        if (safeTotal % rows === 0) {
            const columns = safeTotal / rows;
            return { columns, rows };
        }
    }

    return { columns: safeTotal, rows: 1 };
};

/**
 * 2. Heartbeat Distribution: Calculate pieces for a specific day
 * Creates dopamine spikes instead of flat-line rewards.
 */
export const calculateDailyPieces = (
    dayNumber: number,
    totalDays: number,
    totalPieces: number,
    alreadyUnlocked: number // pieces already unlocked so far
): number => {
    if (totalDays <= 0) return 1;

    const remaining = totalPieces - alreadyUnlocked;
    if (remaining <= 0) return 0;

    const baseRate = totalPieces / totalDays;
    const spikeInterval = totalDays <= 10 ? 3 : 7;

    // Phase detection
    const progress = dayNumber / totalDays;
    const isSpike = dayNumber % spikeInterval === 0;
    const isWarmup = progress <= 0.1;
    const isPreFinale = progress > 0.8 && progress < 1;
    const isFinale = dayNumber >= totalDays;

    // Finale: give all remaining pieces
    if (isFinale) return remaining;

    let multiplier = 0.8; // The Grind (default)

    if (isWarmup) {
        multiplier = 0.5;        // Easy start — low friction
    } else if (isSpike) {
        multiplier = 2.5;        // Jackpot — dopamine spike
    } else if (isPreFinale) {
        multiplier = 1.5;        // Extra push — motivate for finish
    }

    let count = Math.round(baseRate * multiplier);

    // Safety: always give at least 1, never more than remaining
    return Math.max(1, Math.min(count, remaining));
};

/**
 * 3. Zone Classification: categorize pieces by position
 */
type PieceZone = 'edge' | 'mid' | 'center';

const classifyZone = (piece: JigsawPiece): PieceZone => {
    if (piece.isEdge || piece.isCorner) return 'edge';
    if (piece.distFromCenter > 0.4) return 'mid';
    return 'center';
};

/**
 * 4. Smart Match Piece Selection
 *
 * Algorithm:
 * - Days 1–70%: Only edge + mid pieces (random). Center stays locked.
 * - Days 70–100%: Center pieces start unlocking.
 * - Sprint Spike exception: On spike days, 10% of pieces can be center.
 * - Always randomize within the eligible pool.
 */
export const selectPiecesToUnlock = (
    allPieces: JigsawPiece[],
    placedIndices: number[],
    unlockedIndices: number[],
    countToUnlock: number,
    dayNumber: number,
    totalDays: number
): number[] => {
    // 1. Get available pieces (not placed, not in inventory)
    const available = allPieces.filter(p =>
        !placedIndices.includes(p.id) && !unlockedIndices.includes(p.id)
    );

    if (available.length === 0) return [];
    if (countToUnlock >= available.length) {
        return shuffleArray(available.map(p => p.id));
    }

    // 2. Classify and bucket
    const progress = dayNumber / totalDays;
    const spikeInterval = totalDays <= 10 ? 3 : 7;
    const isSpike = dayNumber % spikeInterval === 0;

    const edgeMid = available.filter(p => classifyZone(p) !== 'center');
    const center = available.filter(p => classifyZone(p) === 'center');

    // 3. Build selection pool
    let pool: JigsawPiece[] = [];

    if (progress >= 0.7) {
        // Final 30%: all pieces eligible
        pool = [...available];
    } else if (isSpike && center.length > 0) {
        // Sprint spike exception: 10% center pieces allowed
        const centerAllowance = Math.max(1, Math.ceil(countToUnlock * 0.1));
        const centerPick = shuffleArray(center).slice(0, centerAllowance);
        const remaining = countToUnlock - centerPick.length;
        const edgeMidPick = shuffleArray(edgeMid).slice(0, remaining);
        return [...centerPick, ...edgeMidPick].map(p => p.id);
    } else {
        // Normal days: edge + mid only
        pool = edgeMid.length > 0 ? edgeMid : available; // fallback if no edge/mid left
    }

    // 4. Shuffle and pick
    return shuffleArray(pool).slice(0, countToUnlock).map(p => p.id);
};

/**
 * Fisher-Yates shuffle for fair randomness
 */
function shuffleArray<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}
