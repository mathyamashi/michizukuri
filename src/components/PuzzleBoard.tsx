import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Coord, GameStatus, PuzzleDefinition } from '../types/puzzle';
import { coordKey, isAdjacent, sameCoord } from '../utils/puzzleEngine';
import { IceCastleSvg } from './IceCastleSvg';
import { PenguinSvg } from './PenguinSvg';

interface PuzzleBoardProps {
  puzzle: PuzzleDefinition;
  path: Coord[];
  status: GameStatus;
  unreachableCells?: Coord[];
  readOnly?: boolean;
  compact?: boolean;
  onStepTo: (coord: Coord) => void;
  onRewindTo: (index: number) => void;
  onBumpObstacle?: (coord: Coord) => void;
}

export const PuzzleBoard: React.FC<PuzzleBoardProps> = ({
  puzzle,
  path,
  status,
  unreachableCells = [],
  readOnly = false,
  compact = false,
  onStepTo,
  onRewindTo,
  onBumpObstacle,
}) => {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [bumpedKey, setBumpedKey] = useState<string | null>(null);
  const lastPointerCellRef = useRef<string | null>(null);

  const obstacleSet = new Set(puzzle.obstacles.map(coordKey));
  const unreachableSet = new Set(unreachableCells.map(coordKey));

  const pathIndexMap = new Map<string, number>();
  path.forEach((coord, idx) => {
    pathIndexMap.set(coordKey(coord), idx);
  });

  const triggerBump = useCallback(
    (coord: Coord) => {
      const k = coordKey(coord);
      setBumpedKey(k);
      onBumpObstacle?.(coord);
      window.setTimeout(() => {
        setBumpedKey((prev) => (prev === k ? null : prev));
      }, 280);
    },
    [onBumpObstacle]
  );

  const handleCellInteract = useCallback(
    (coord: Coord, isDragMove: boolean) => {
      if (readOnly || status === 'CLEARED') return;

      const k = coordKey(coord);
      const currentHead = path[path.length - 1];

      // Ignore if still on the current head
      if (currentHead && sameCoord(currentHead, coord)) {
        return;
      }

      // Check if obstacle
      if (obstacleSet.has(k)) {
        if (!isDragMove || lastPointerCellRef.current !== k) {
          triggerBump(coord);
        }
        return;
      }

      // Check if clicking/dragging back onto an already visited cell
      const existingIdx = pathIndexMap.get(k);
      if (existingIdx !== undefined) {
        if (isDragMove) {
          // While dragging, only step back 1 square when sliding onto the immediately previous cell
          if (existingIdx === path.length - 2) {
            onRewindTo(existingIdx);
          }
        } else {
          // On direct click/tap, rewind cleanly to that cell
          onRewindTo(existingIdx);
        }
        return;
      }

      // Check if adjacent to current head -> advance path
      if (currentHead && isAdjacent(currentHead, coord)) {
        onStepTo(coord);
      }
    },
    [readOnly, status, path, obstacleSet, pathIndexMap, onRewindTo, onStepTo, triggerBump]
  );

  const getCoordFromPoint = useCallback(
    (clientX: number, clientY: number): Coord | null => {
      const el = gridRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }
      const c = Math.floor(((clientX - rect.left) / rect.width) * puzzle.cols);
      const r = Math.floor(((clientY - rect.top) / rect.height) * puzzle.rows);
      if (r < 0 || r >= puzzle.rows || c < 0 || c >= puzzle.cols) return null;
      return { r, c };
    },
    [puzzle.cols, puzzle.rows]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (readOnly || status === 'CLEARED') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const coord = getCoordFromPoint(e.clientX, e.clientY);
    if (!coord) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    lastPointerCellRef.current = coordKey(coord);
    handleCellInteract(coord, false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || readOnly || status === 'CLEARED') return;
    const coord = getCoordFromPoint(e.clientX, e.clientY);
    if (!coord) return;

    const k = coordKey(coord);
    if (lastPointerCellRef.current === k) return;
    lastPointerCellRef.current = k;
    handleCellInteract(coord, true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture already released
      }
      setIsDragging(false);
      lastPointerCellRef.current = null;
    }
  };

  // Clear drag state if window loses focus
  useEffect(() => {
    const cancel = () => {
      setIsDragging(false);
      lastPointerCellRef.current = null;
    };
    window.addEventListener('blur', cancel);
    return () => window.removeEventListener('blur', cancel);
  }, []);

  // Build SVG polyline points in percentage-mapped coordinate space (100 units per cell)
  const svgWidth = puzzle.cols * 100;
  const svgHeight = puzzle.rows * 100;
  const pointsStr = path
    .map((pt) => `${pt.c * 100 + 50},${pt.r * 100 + 50}`)
    .join(' ');

  const head = path[path.length - 1];

  return (
    <div className="relative select-none touch-none">
      {/* Pop Crisp Outer Frame */}
      <div
        ref={gridRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="grid"
        aria-label={`${puzzle.rows}かける${puzzle.cols}のパズル盤面`}
        className={`relative grid overflow-hidden rounded-xl border-[3px] border-[#1B3252] bg-white shadow-[0_10px_28px_rgba(37,99,235,0.12)] ${
          compact
            ? 'w-[240px] sm:w-[270px]'
            : 'w-[min(86vw,43dvh)] sm:w-[min(80vw,48dvh)] md:w-[min(48vw,58dvh)] lg:w-[min(44vw,62dvh)] max-w-[460px]'
        } aspect-square`}
        style={{
          gridTemplateColumns: `repeat(${puzzle.cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${puzzle.rows}, minmax(0, 1fr))`,
        }}
      >
        {/* Grid Cells */}
        {Array.from({ length: puzzle.rows }).map((_, r) =>
          Array.from({ length: puzzle.cols }).map((__, c) => {
            const coord = { r, c };
            const k = coordKey(coord);
            const isStart = sameCoord(coord, puzzle.start);
            const isGoal = sameCoord(coord, puzzle.goal);
            const isObstacle = obstacleSet.has(k);
            const pathIdx = pathIndexMap.get(k);
            const isVisited = pathIdx !== undefined;
            const isHead = head ? sameCoord(coord, head) : false;
            const isNextValid =
              !readOnly &&
              status !== 'CLEARED' &&
              !isObstacle &&
              !isVisited &&
              head &&
              isAdjacent(head, coord);
            const isUnreachable = unreachableSet.has(k);
            const isBumped = bumpedKey === k;

            return (
              <div
                key={k}
                role="gridcell"
                aria-selected={isVisited}
                className={`relative flex items-center justify-center border border-[#CBE4F9] transition-colors duration-150 ${
                  isObstacle
                    ? 'bg-[#E2F1FD]'
                    : isUnreachable
                    ? 'bg-[#FFE4B5]'
                    : isVisited
                    ? isStart
                      ? 'bg-gradient-to-br from-[#E6FCF5] to-[#CCFBF1]'
                      : isGoal
                      ? 'bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]'
                      : 'bg-gradient-to-br from-[#F2FBFF] via-[#DCF3FF] to-[#C8EAFF] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(56,189,248,0.28)]'
                    : isStart
                    ? 'bg-[#E6FCF5]'
                    : isGoal
                    ? 'bg-[#FFF7CC]'
                    : isNextValid
                    ? 'bg-white hover:bg-[#EDF9FF] cursor-pointer'
                    : 'bg-white'
                }`}
              >
                {/* Subtle diagonal ice glint on visited cells */}
                {isVisited && !isObstacle && !isStart && !isGoal && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1 left-1.5 h-1.5 w-3 -rotate-25 rounded-full bg-white/75"
                  />
                )}

                {/* Start & Goal Labels */}
                {isStart && (
                  <span
                    className={`pointer-events-none absolute top-1 left-1 z-20 rounded bg-[#10B981]/15 px-1 py-0.5 font-display font-extrabold tracking-tight text-[#047857] leading-none ${
                      compact ? 'text-[9px]' : puzzle.rows >= 7 ? 'text-[9px] sm:text-[11px]' : 'text-[10px] sm:text-xs'
                    }`}
                  >
                    スタート
                  </span>
                )}
                {isGoal && (
                  <>
                    <div className="pointer-events-none relative z-[15] mb-2 sm:mb-3 flex items-center justify-center">
                      <IceCastleSvg
                        celebrate={status === 'CLEARED'}
                        className={
                          compact
                            ? 'w-6 h-6 sm:w-8 sm:h-8'
                            : puzzle.rows >= 7
                            ? 'w-6 h-6 sm:w-8 sm:h-8'
                            : puzzle.rows === 6
                            ? 'w-7 h-7 sm:w-9 sm:h-9'
                            : 'w-8 h-8 sm:w-10 sm:h-10'
                        }
                      />
                    </div>
                    <span
                      className={`pointer-events-none absolute bottom-1 right-1 z-20 rounded bg-[#F59E0B]/20 px-1 py-0.5 font-display font-extrabold tracking-tight text-[#B45309] leading-none ${
                        compact ? 'text-[9px]' : puzzle.rows >= 7 ? 'text-[9px] sm:text-[11px]' : 'text-[10px] sm:text-xs'
                      }`}
                    >
                      ゴール
                    </span>
                  </>
                )}

                {/* Subtle next-step ice affordance dot */}
                {isNextValid && !isGoal && (
                  <span className="pointer-events-none h-2.5 w-2.5 rounded-full bg-[#38BDF8]/40 transition-transform duration-150" />
                )}

                {/* Unreachable warning marker */}
                {isUnreachable && !isVisited && (
                  <span
                    className="pointer-events-none text-xs font-bold text-[#C2410C]"
                    title="ここがとおれなくなっています"
                  >
                    ？
                  </span>
                )}

                {/* Penguin Obstacle */}
                {isObstacle && (
                  <div className="pointer-events-none flex items-center justify-center p-1">
                    <PenguinSvg
                      wiggle={isBumped}
                      className={
                        compact
                          ? 'w-7 h-7 sm:w-8 sm:h-8'
                          : puzzle.rows >= 7
                          ? 'w-7 h-7 sm:w-9 sm:h-9'
                          : puzzle.rows === 6
                          ? 'w-8 h-8 sm:w-10 sm:h-10'
                          : 'w-10 h-10 sm:w-12 sm:h-12'
                      }
                    />
                  </div>
                )}

                {/* Active Head Marker */}
                {isHead && !readOnly && (
                  <span
                    className={`pointer-events-none absolute z-20 rounded-full border-2 border-white shadow-sm transition-transform duration-150 ${
                      status === 'CLEARED'
                        ? 'h-4 w-4 bg-[#10B981]'
                        : 'h-3.5 w-3.5 bg-[#0284C7]'
                    }`}
                  />
                )}
              </div>
            );
          })
        )}

        {/* Layered Icy Crystal Path SVG Overlay */}
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          aria-hidden="true"
        >
          {path.length >= 2 && (
            <>
              {/* Crisp Ice Border */}
              <polyline
                points={pointsStr}
                fill="none"
                stroke={status === 'CLEARED' ? '#059669' : '#0284C7'}
                strokeWidth={compact ? 15 : puzzle.rows >= 7 ? 17 : 16}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-colors duration-200"
              />
              {/* Translucent Glacial Ice Body */}
              <polyline
                points={pointsStr}
                fill="none"
                stroke={status === 'CLEARED' ? '#34D399' : '#5EEAD4'}
                strokeOpacity={status === 'CLEARED' ? 1 : 0.95}
                strokeWidth={compact ? 11 : puzzle.rows >= 7 ? 13 : 12}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-colors duration-200"
              />
              {/* Frosty Ice Core */}
              <polyline
                points={pointsStr}
                fill="none"
                stroke={status === 'CLEARED' ? '#A7F3D0' : '#BAE6FD'}
                strokeWidth={compact ? 7 : puzzle.rows >= 7 ? 8.5 : 8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Glossy White Ice Reflection */}
              <polyline
                points={pointsStr}
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity={0.78}
                strokeWidth={compact ? 2.5 : 3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}
          {path.length === 1 && !readOnly && (
            <>
              <circle
                cx={path[0].c * 100 + 50}
                cy={path[0].r * 100 + 50}
                r={11}
                fill="#0284C7"
              />
              <circle
                cx={path[0].c * 100 + 50}
                cy={path[0].r * 100 + 50}
                r={7}
                fill="#BAE6FD"
              />
            </>
          )}
        </svg>
      </div>
    </div>
  );
};
