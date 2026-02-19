// Utility to generate Jigsaw Puzzle Piece Paths

export interface JigsawPiece {
    id: number;
    d: string; // SVG path data
    x: number; // Grid coordinates
    y: number;
    width: number;
    height: number;
    topTab: number; // -1 (hole), 0 (flat), 1 (tab)
    rightTab: number;
    bottomTab: number;
    leftTab: number;
    
    // Metadata for Logic
    isEdge: boolean;
    isCorner: boolean;
    distFromCenter: number; // 0 to 1 (normalized)
}

// Pseudo-random number generator for consistent shapes per image
const seededRandom = (seed: number) => {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
};

export const generateJigsawGrid = (
    columns: number, 
    rows: number, 
    viewWidth: number, 
    viewHeight: number
): JigsawPiece[] => {
    const pieces: JigsawPiece[] = [];
    const pieceWidth = viewWidth / columns;
    const pieceHeight = viewHeight / rows;
    
    // Center point for distance calc
    const cx = columns / 2;
    const cy = rows / 2;

    const tabSize = Math.min(pieceWidth, pieceHeight) * 0.25; 

    // Helper to generate tab/hole curves
    const getTabPath = (width: number, type: number) => {
        if (type === 0) return `L ${width} 0`; // Flat
        
        const dir = type; // 1 or -1
        const mid = width / 2;
        const neck = tabSize * 0.4;
        const head = tabSize;
        
        return `L ${mid - neck} 0 
                C ${mid - neck} ${dir * head * 0.2}, ${mid - head * 0.8} ${dir * head}, ${mid} ${dir * head}
                C ${mid + head * 0.8} ${dir * head}, ${mid + neck} ${dir * head * 0.2}, ${mid + neck} 0
                L ${width} 0`;
    };

    let seed = 1234;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns; c++) {
            const index = r * columns + c;
            
            // Logic Properties
            const isTop = r === 0;
            const isBottom = r === rows - 1;
            const isLeft = c === 0;
            const isRight = c === columns - 1;
            const isEdge = isTop || isBottom || isLeft || isRight;
            const isCorner = (isTop && isLeft) || (isTop && isRight) || (isBottom && isLeft) || (isBottom && isRight);
            
            // Distance from center (0 = center, 1 = corner)
            const dx = (c - cx + 0.5) / (columns / 2);
            const dy = (r - cy + 0.5) / (rows / 2);
            const distFromCenter = Math.sqrt(dx*dx + dy*dy) / Math.sqrt(2); // Normalize

            // Tabs
            let top = 0;
            if (r > 0) top = -pieces[(r - 1) * columns + c].bottomTab;
            
            let left = 0;
            if (c > 0) left = -pieces[index - 1].rightTab;
            
            let right = isRight ? 0 : (seededRandom(seed++) > 0.5 ? 1 : -1);
            let bottom = isBottom ? 0 : (seededRandom(seed++) > 0.5 ? 1 : -1);

            // Path Generation
            let d = `M 0 0`;
            
            // Top
            d += getTabPath(pieceWidth, top);
            
            // Right
            const rMid = pieceHeight / 2;
            const rNeck = tabSize * 0.4;
            const rHead = tabSize;
            const rDir = right;
            if (right === 0) {
                d += ` L ${pieceWidth} ${pieceHeight}`;
            } else {
                 d += ` L ${pieceWidth} ${rMid - rNeck} 
                        C ${pieceWidth + rDir * rHead * 0.2} ${rMid - rNeck}, ${pieceWidth + rDir * rHead} ${rMid - rHead * 0.8}, ${pieceWidth + rDir * rHead} ${rMid}
                        C ${pieceWidth + rDir * rHead} ${rMid + rHead * 0.8}, ${pieceWidth + rDir * rHead * 0.2} ${rMid + rNeck}, ${pieceWidth} ${rMid + rNeck}
                        L ${pieceWidth} ${pieceHeight}`;
            }

            // Bottom
            if (bottom === 0) {
                 d += ` L 0 ${pieceHeight}`;
            } else {
                 // For bottom/left we are drawing right-to-left or bottom-to-top, so we might need relative commands or careful absolute ones.
                 // Actually the SVG path logic used here assumes relative M 0 0 for *each piece* rendered independently? 
                 // Wait, let's check how it's used in HabitCard/PuzzleBoard.
                 // <path transform={translate(x, y)} d={p.d} />
                 // So p.d must be relative to 0,0 of the piece.
                 // So we need to trace back to 0, pieceHeight, then back to 0,0.
                 
                 // Bottom Tab
                 const bMid = pieceWidth / 2;
                 const bNeck = tabSize * 0.4;
                 const bHead = tabSize;
                 const bDir = bottom;
                 
                 d += ` L ${bMid + bNeck} ${pieceHeight}
                        C ${bMid + bNeck} ${pieceHeight + bDir * bHead * 0.2}, ${bMid + bHead * 0.8} ${pieceHeight + bDir * bHead}, ${bMid} ${pieceHeight + bDir * bHead}
                        C ${bMid - bHead * 0.8} ${pieceHeight + bDir * bHead}, ${bMid - bNeck} ${pieceHeight + bDir * bHead * 0.2}, ${bMid - bNeck} ${pieceHeight}
                        L 0 ${pieceHeight}`;
            }

            // Left
            if (left === 0) {
                 d += ` L 0 0`;
            } else {
                const lMid = pieceHeight / 2;
                const lNeck = tabSize * 0.4;
                const lHead = tabSize;
                const lDir = left;
                
                d += ` L 0 ${lMid + lNeck}
                       C ${lDir * lHead * 0.2} ${lMid + lNeck}, ${lDir * lHead} ${lMid + lHead * 0.8}, ${lDir * lHead} ${lMid}
                       C ${lDir * lHead} ${lMid - lHead * 0.8}, ${lDir * lHead * 0.2} ${lMid - lNeck}, 0 ${lMid - lNeck}
                       L 0 0`;
            }

            d += " Z";

            pieces.push({
                id: index,
                d,
                x: c * pieceWidth,
                y: r * pieceHeight,
                width: pieceWidth,
                height: pieceHeight,
                topTab: top,
                rightTab: right,
                bottomTab: bottom,
                leftTab: left,
                isCorner,
                isEdge,
                distFromCenter
            });
        }
    }
    
    return pieces;
};
