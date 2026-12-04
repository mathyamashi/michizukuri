import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  List,
  RotateCcw,
  Sparkles,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ExampleModal } from './components/ExampleModal';
import { PenguinSvg } from './components/PenguinSvg';
import { PuzzleBoard } from './components/PuzzleBoard';
import { PWAInstallButton } from './components/PWAInstallButton';
import { StageDrawer } from './components/StageDrawer';
import {
  Coord,
  Difficulty,
  GameStatus,
  Impression,
  ProgressMap,
  PuzzleDefinition,
} from './types/puzzle';
import {
  coordKey,
  CURATED_PUZZLES,
  findUnreachableCells,
  generateRandomPuzzle,
  isAdjacent,
  sameCoord,
} from './utils/puzzleEngine';
import { soundFx } from './utils/sound';

const STORAGE_KEY = 'penguin_path_puzzle_progress_v1';

const CLEAR_MESSAGES = [
  'クリア！がんばったね！',
  'クリア！すごい！',
  'クリア！やったね！',
  'クリア！バッチリだね！',
  'クリア！よくできたね！',
  'クリア！さっすがー！',
];

function loadProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProgressMap) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [puzzles, setPuzzles] = useState<PuzzleDefinition[]>(() => [...CURATED_PUZZLES]);
  const [currentPuzzle, setCurrentPuzzle] = useState<PuzzleDefinition>(CURATED_PUZZLES[0]);
  const [path, setPath] = useState<Coord[]>([CURATED_PUZZLES[0].start]);
  const [status, setStatus] = useState<GameStatus>('PLAYING');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [hintCells, setHintCells] = useState<Coord[]>([]);
  const [unreachableCells, setUnreachableCells] = useState<Coord[]>([]);
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());
  const [muted, setMuted] = useState(false);
  const [showExample, setShowExample] = useState(false);
  const [showStages, setShowStages] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [stepCount, setStepCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const lastClearMsgRef = useRef<string | null>(null);

  const totalWalkable = useMemo(
    () => currentPuzzle.rows * currentPuzzle.cols - currentPuzzle.obstacles.length,
    [currentPuzzle]
  );

  // Track active solving time on the current puzzle without showing a stressful timer
  useEffect(() => {
    if (status === 'CLEARED') return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [currentPuzzle.id, status]);

  const encouragementMsg = useMemo(() => {
    if (status === 'CLEARED') return null;
    const hasStartedTrying = stepCount > 0 || retryCount > 0 || path.length > 1;
    if (!hasStartedTrying || elapsedSeconds < 60) {
      return null;
    }

    const messages = [
      'がんばれ！いろいろな みちを ためしてみよう！',
      'おしい！あとすこし！ペンギンも おうえんしてるよ！',
      'がんばれ！いろいろ ためすのが クリアへの 近道だよ！',
      'あきらめないで！ファイト！つまったら ヒントも つかってね！',
    ];

    const tier =
      elapsedSeconds >= 240
        ? 3
        : elapsedSeconds >= 180
        ? 2
        : elapsedSeconds >= 120
        ? 1
        : 0;

    return messages[tier];
  }, [status, elapsedSeconds, stepCount, retryCount, path.length]);

  // Persist progress
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const selectPuzzle = useCallback((puzzle: PuzzleDefinition) => {
    setCurrentPuzzle(puzzle);
    setPath([puzzle.start]);
    setStatus('PLAYING');
    setFeedbackMsg(null);
    setHintCells([]);
    setUnreachableCells([]);
    setRetryCount(0);
    setStepCount(0);
    setElapsedSeconds(0);
  }, []);

  const handleReset = useCallback(() => {
    soundFx.playBacktrack();
    if (path.length > 1) {
      setRetryCount((prev) => prev + 1);
    }
    setPath([currentPuzzle.start]);
    setStatus('PLAYING');
    setFeedbackMsg(null);
    setHintCells([]);
    setUnreachableCells([]);
  }, [currentPuzzle.start, path.length]);

  const evaluatePath = useCallback(
    (nextPath: Coord[], puzzle: PuzzleDefinition) => {
      const targetCount = puzzle.rows * puzzle.cols - puzzle.obstacles.length;
      const head = nextPath[nextPath.length - 1];
      const atGoal = sameCoord(head, puzzle.goal);

      if (atGoal && nextPath.length === targetCount) {
        setStatus('CLEARED');
        const candidates = CLEAR_MESSAGES.filter((m) => m !== lastClearMsgRef.current);
        const picked = candidates[Math.floor(Math.random() * candidates.length)];
        lastClearMsgRef.current = picked;
        setFeedbackMsg(picked);
        setUnreachableCells([]);
        setHintCells([]);
        soundFx.playClear();

        setProgress((prev) => ({
          ...prev,
          [puzzle.id]: {
            ...prev[puzzle.id],
            cleared: true,
            bestMoves: nextPath.length,
            clearedAt: new Date().toISOString(),
          },
        }));
        return;
      }

      if (atGoal && nextPath.length < targetCount) {
        const missing = targetCount - nextPath.length;
        setStatus('GOAL_INCOMPLETE');
        setRetryCount((prev) => prev + 1);
        setFeedbackMsg(
          `ゴールに ついたけど、まだ とおっていない マスが ${missing}こ あります！`
        );
        const trapped = findUnreachableCells(puzzle, nextPath);
        setUnreachableCells(trapped);
        soundFx.playIncomplete();
        return;
      }

      setStatus('PLAYING');
      setFeedbackMsg(null);
      setUnreachableCells([]);
    },
    []
  );

  const handleStepTo = useCallback(
    (coord: Coord) => {
      if (status === 'CLEARED') return;
      const head = path[path.length - 1];
      if (!head || !isAdjacent(head, coord)) return;
      if (currentPuzzle.obstacles.some((o) => sameCoord(o, coord))) return;
      if (path.some((p) => sameCoord(p, coord))) return;

      const nextPath = [...path, coord];
      setPath(nextPath);
      setStepCount((prev) => prev + 1);
      setHintCells([]);
      soundFx.playStep(nextPath.length - 1);
      evaluatePath(nextPath, currentPuzzle);
    },
    [status, path, currentPuzzle, evaluatePath]
  );

  const handleRewindTo = useCallback(
    (index: number) => {
      if (status === 'CLEARED') return;
      if (index < 0 || index >= path.length - 1) return;
      const nextPath = path.slice(0, index + 1);
      setPath(nextPath);
      setRetryCount((prev) => prev + 1);
      setHintCells([]);
      soundFx.playBacktrack();
      evaluatePath(nextPath, currentPuzzle);
    },
    [status, path, currentPuzzle, evaluatePath]
  );

  const handleUndo = useCallback(() => {
    if (status === 'CLEARED' || path.length <= 1) return;
    handleRewindTo(path.length - 2);
  }, [status, path.length, handleRewindTo]);

  const handleBumpObstacle = useCallback(() => {
    soundFx.playBump();
    setFeedbackMsg('ペンギンの いる マスは とおれません！');
  }, []);

  const handleHint = useCallback(() => {
    if (status === 'CLEARED') return;
    soundFx.playHint();

    const trapped = findUnreachableCells(currentPuzzle, path);
    if (trapped.length > 0) {
      setUnreachableCells(trapped);
      setFeedbackMsg(
        `とおれなくなった マス（？）が ${trapped.length}こ あります。もどってみよう！`
      );
      return;
    }

    const sol = currentPuzzle.solution;
    let matchLen = 0;
    while (
      matchLen < path.length &&
      matchLen < sol.length &&
      sameCoord(path[matchLen], sol[matchLen])
    ) {
      matchLen++;
    }

    if (matchLen === path.length && matchLen < sol.length) {
      const nextHints = sol.slice(matchLen, Math.min(matchLen + 2, sol.length));
      setHintCells(nextHints);
      setFeedbackMsg('きいろの マスへ すすんでみよう！');
    } else if (matchLen > 0) {
      const rewindCell = sol[Math.max(0, matchLen - 1)];
      const nextStep = sol[matchLen];
      setHintCells([rewindCell, nextStep]);
      setFeedbackMsg(
        `ヒント：${matchLen}マスめ付近から 別のルートを ためしてみよう！`
      );
    }
  }, [status, currentPuzzle, path]);

  const handleToggleMute = useCallback(() => {
    const next = !muted;
    setMuted(next);
    soundFx.setMuted(next);
  }, [muted]);

  const handleSetImpression = useCallback(
    (impression: Impression) => {
      setProgress((prev) => ({
        ...prev,
        [currentPuzzle.id]: {
          ...prev[currentPuzzle.id],
          cleared: prev[currentPuzzle.id]?.cleared ?? status === 'CLEARED',
          impression,
        },
      }));
    },
    [currentPuzzle.id, status]
  );

  const handleGenerateRandom = useCallback(
    (difficulty: Difficulty = currentPuzzle.difficulty) => {
      const nextNum = puzzles.filter((p) => p.difficulty === difficulty).length + 1;
      const generated = generateRandomPuzzle(difficulty, nextNum);
      setPuzzles((prev) => {
        let insertAt = prev.length;
        for (let i = prev.length - 1; i >= 0; i--) {
          if (prev[i].difficulty === difficulty) {
            insertAt = i + 1;
            break;
          }
        }
        const next = [...prev];
        next.splice(insertAt, 0, generated);
        return next;
      });
      selectPuzzle(generated);
    },
    [currentPuzzle.difficulty, puzzles, selectPuzzle]
  );

  const handleClearChecks = useCallback(
    (difficulty: 'all' | Difficulty) => {
      const targetIds = new Set(
        puzzles
          .filter((p) => difficulty === 'all' || p.difficulty === difficulty)
          .map((p) => p.id)
      );
      setProgress((prev) => {
        const next: ProgressMap = {};
        for (const [id, rec] of Object.entries(prev)) {
          if (targetIds.has(id)) {
            next[id] = {
              ...rec,
              cleared: false,
              bestMoves: undefined,
              clearedAt: undefined,
            };
          } else {
            next[id] = rec;
          }
        }
        return next;
      });
    },
    [puzzles]
  );

  const currentIndex = puzzles.findIndex((p) => p.id === currentPuzzle.id);
  const prevPuzzle = currentIndex > 0 ? puzzles[currentIndex - 1] : null;
  const nextPuzzle =
    currentIndex >= 0 && currentIndex < puzzles.length - 1
      ? puzzles[currentIndex + 1]
      : null;

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showExample || showStages) return;

      const head = path[path.length - 1];
      if (!head) return;

      let dr = 0;
      let dc = 0;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') dr = -1;
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') dr = 1;
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') dc = -1;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') dc = 1;
      else if (e.key === 'Backspace' || e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        handleUndo();
        return;
      } else if (e.key === 'r' || e.key === 'R') {
        handleReset();
        return;
      } else {
        return;
      }

      e.preventDefault();
      if (status === 'CLEARED') return;

      const nr = head.r + dr;
      const nc = head.c + dc;
      if (nr < 0 || nr >= currentPuzzle.rows || nc < 0 || nc >= currentPuzzle.cols) return;

      const target = { r: nr, c: nc };
      if (path.length >= 2 && sameCoord(path[path.length - 2], target)) {
        handleRewindTo(path.length - 2);
        return;
      }

      if (currentPuzzle.obstacles.some((o) => sameCoord(o, target))) {
        handleBumpObstacle();
        return;
      }

      if (!path.some((p) => coordKey(p) === coordKey(target))) {
        handleStepTo(target);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showExample,
    showStages,
    path,
    status,
    currentPuzzle,
    handleUndo,
    handleReset,
    handleRewindTo,
    handleBumpObstacle,
    handleStepTo,
  ]);

  const currentRecord = progress[currentPuzzle.id];
  const clearedTotal = puzzles.filter((p) => progress[p.id]?.cleared).length;
  const remainingCells = totalWalkable - path.length;

  return (
    <div className="min-h-[100dvh] bg-[#EAF7FF] text-[#1B3252] flex flex-col">
      {/* Compact single-row Top Bar across iPhone, iPad, tablet & desktop */}
      <header className="shrink-0 border-b border-[#CBE4F9] bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-2 sm:gap-6 px-3 py-2 sm:px-6 sm:py-3">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => selectPuzzle(puzzles[0])}
            className="font-display text-sm sm:text-lg font-extrabold tracking-tight text-[#1B3252] whitespace-nowrap shrink-0 text-left hover:text-[#FF5A7A] transition-colors"
          >
            道づくりパズル
          </button>

          {/* Zone 2: Nav links (desktop) */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4B6584]">
            <button
              type="button"
              onClick={() => setShowStages(true)}
              className="whitespace-nowrap shrink-0 hover:text-[#1B3252] hover:underline underline-offset-4 transition-colors"
            >
              もんだい一覧
            </button>
            <button
              type="button"
              onClick={() => setShowExample(true)}
              className="whitespace-nowrap shrink-0 hover:text-[#1B3252] hover:underline underline-offset-4 transition-colors"
            >
              れいを見る
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="whitespace-nowrap shrink-0 hover:text-[#1B3252] hover:underline underline-offset-4 transition-colors"
            >
              やりなおす
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              className="whitespace-nowrap shrink-0 hover:text-[#1B3252] hover:underline underline-offset-4 transition-colors"
            >
              {muted ? 'おと：OFF' : 'おと：ON'}
            </button>
          </nav>

          {/* Zone 3: Quick actions on mobile + Primary CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowStages(true)}
              className="md:hidden inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-[#CBE4F9] bg-[#F4FAFF] px-2.5 py-1.5 font-display text-xs font-bold text-[#1B3252]"
              aria-label="もんだい一覧"
            >
              <List className="h-3.5 w-3.5 text-[#3B82F6]" />
              <span>一覧</span>
            </button>
            <button
              type="button"
              onClick={() => setShowExample(true)}
              className="md:hidden inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-[#CBE4F9] bg-[#F4FAFF] px-2.5 py-1.5 font-display text-xs font-bold text-[#1B3252]"
              aria-label="れいを見る"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#3B82F6]" />
              <span>れい</span>
            </button>
            <button
              type="button"
              onClick={() => handleGenerateRandom(currentPuzzle.difficulty)}
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg bg-[#FF5A7A] px-2.5 py-1.5 sm:px-4 sm:py-2 font-display text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#E84365] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A7A]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">あたらしい問題</span>
              <span className="sm:hidden">新問</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Sheet fitted to single viewport */}
      <main className="mx-auto flex w-full max-w-[1160px] flex-1 flex-col justify-center px-2.5 py-2 sm:px-5 sm:py-4 lg:py-6">
        <div className="workbook-sheet flex flex-col rounded-xl sm:rounded-2xl border-2 border-[#B8DCF8] shadow-[0_12px_32px_rgba(37,99,235,0.08)] overflow-hidden">
          {/* Page Header Strip */}
          <div className="flex items-center justify-between gap-2 border-b border-[#DCEEFF] bg-[#F4FAFF] px-3 py-2 sm:px-6 sm:py-3">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <h1 className="inline-flex items-center gap-1.5 font-display text-sm sm:text-base font-extrabold text-[#FF5A7A] whitespace-nowrap shrink-0">
                <span>{currentPuzzle.difficultyLabel}</span>
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#FF5A7A] px-1.5 text-xs sm:text-sm font-extrabold text-white tabular-nums">
                  {currentPuzzle.numberLabel}
                </span>
              </h1>
              <span className="text-xs sm:text-sm font-medium text-[#4B6584] tabular-nums whitespace-nowrap">
                {currentPuzzle.rows}×{currentPuzzle.cols}
              </span>
              {currentRecord?.cleared && (
                <span className="hidden md:inline-flex items-center gap-1 text-xs font-bold text-[#10B981] whitespace-nowrap shrink-0">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>クリア</span>
                </span>
              )}
            </div>

            {/* Impression Stamp ("この パズルの かんそう") */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <span className="hidden lg:inline text-xs font-medium text-[#4B6584] whitespace-nowrap">
                この パズルの かんそう
              </span>
              <div className="flex items-center gap-1" role="group" aria-label="このパズルのかんそう">
                {(
                  [
                    { id: 'easy', label: 'かんたん', face: '😊' },
                    { id: 'fun', label: 'おもしろい', face: '😄' },
                    { id: 'hard', label: 'むずかしい', face: '😣' },
                  ] as const
                ).map((item) => {
                  const active = currentRecord?.impression === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSetImpression(item.id)}
                      title={item.label}
                      aria-label={item.label}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-[#FF5A7A] bg-[#FFF0F4] text-[#D6335C] font-bold'
                          : 'border-[#CBE4F9] bg-white text-[#4B6584] hover:border-[#60A5FA] hover:text-[#1B3252]'
                      }`}
                    >
                      <span aria-hidden="true">{item.face}</span>
                      <span className="hidden lg:inline">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mobile/Portrait compact progress bar above board (< md) */}
          <div className="flex md:hidden items-center justify-between gap-3 border-b border-[#E5F2FF] bg-white px-3 py-1.5 text-xs">
            <div className="flex items-center gap-2 font-display font-bold text-[#1B3252] tabular-nums">
              <span>とおったマス</span>
              <span className="text-sm text-[#FF5A7A]">
                {path.length} / {totalWalkable}
              </span>
            </div>
            <div className="flex-1 max-w-[140px] h-2 overflow-hidden rounded-full bg-[#E0F0FF]">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  status === 'CLEARED' ? 'bg-[#10B981]' : 'bg-[#FF5A7A]'
                }`}
                style={{ width: `${Math.round((path.length / totalWalkable) * 100)}%` }}
              />
            </div>
            <span className="text-[11px] font-medium text-[#4B6584] tabular-nums whitespace-nowrap">
              {remainingCells === 0 ? '完走' : `のこり ${remainingCells}`}
            </span>
          </div>

          {/* 2-Column Workspace */}
          <div className="grid grid-cols-1 items-center gap-2.5 p-3 sm:p-5 md:grid-cols-[1fr_280px] md:items-start md:gap-6 lg:grid-cols-[1fr_350px] lg:gap-10 lg:p-7">
            {/* Left Column: Interactive Grid */}
            <div className="flex flex-col items-center">
              <PuzzleBoard
                puzzle={currentPuzzle}
                path={path}
                status={status}
                hintCells={hintCells}
                unreachableCells={unreachableCells}
                onStepTo={handleStepTo}
                onRewindTo={handleRewindTo}
                onBumpObstacle={handleBumpObstacle}
              />

              {/* Compact Feedback Bar */}
              <div className="mt-2 sm:mt-3 min-h-[36px] sm:min-h-[44px] w-full max-w-[460px] flex items-center justify-center">
                {feedbackMsg ? (
                  <div
                    role="status"
                    className={`animate-gentle-pop flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium ${
                      status === 'CLEARED'
                        ? 'border-[#6EE7B7] bg-[#ECFDF5] text-[#065F46]'
                        : status === 'GOAL_INCOMPLETE'
                        ? 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]'
                        : 'border-[#93C5FD] bg-[#EFF6FF] text-[#1E40AF]'
                    }`}
                  >
                    <span className="leading-snug">{feedbackMsg}</span>
                    {status === 'CLEARED' && nextPuzzle && (
                      <button
                        type="button"
                        onClick={() => selectPuzzle(nextPuzzle)}
                        className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg bg-[#10B981] px-2.5 py-1 font-display text-xs font-bold text-white hover:bg-[#059669] transition-colors"
                      >
                        <span>つぎへ</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {status === 'CLEARED' && currentPuzzle.isGenerated && (
                      <button
                        type="button"
                        onClick={() => handleGenerateRandom(currentPuzzle.difficulty)}
                        className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg bg-[#10B981] px-2.5 py-1 font-display text-xs font-bold text-white hover:bg-[#059669] transition-colors"
                      >
                        <span>もう1もん</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ) : encouragementMsg ? (
                  <div
                    role="status"
                    className="animate-gentle-pop flex w-full items-center gap-2.5 rounded-xl border border-[#FBCFE8] bg-[#FFF1F6] px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold text-[#BE185D]"
                  >
                    <PenguinSvg className="h-6 w-6 shrink-0" wiggle />
                    <span className="leading-snug">{encouragementMsg}</span>
                  </div>
                ) : (
                  <p className="text-center text-[11px] sm:text-xs text-[#4B6584]">
                    スタートから なぞって（または タップして）ゴールへ つなげよう
                  </p>
                )}
              </div>
            </div>

            {/* Right Column: Controls, Progress, and Rules */}
            <aside className="flex flex-col gap-2.5 md:gap-5">
              {/* Desktop / Tablet Progress Header */}
              <div className="hidden md:block border-b border-[#DCEEFF] pb-4">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-xs font-medium text-[#4B6584]">とおった マス</span>
                  <div className="font-display text-2xl font-extrabold text-[#1B3252] tabular-nums">
                    <span>{path.length}</span>
                    <span className="mx-1 text-base font-bold text-[#93B4D8]">/</span>
                    <span className="text-base font-bold text-[#4B6584]">{totalWalkable}</span>
                  </div>
                </div>

                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E0F0FF]">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      status === 'CLEARED' ? 'bg-[#10B981]' : 'bg-[#FF5A7A]'
                    }`}
                    style={{ width: `${Math.round((path.length / totalWalkable) * 100)}%` }}
                  />
                </div>

                <div className="mt-2 flex items-center justify-between text-xs text-[#4B6584] tabular-nums">
                  <span>
                    {remainingCells === 0
                      ? 'すべてのマスを とおりました'
                      : `のこり ${remainingCells} マス`}
                  </span>
                  <span>
                    {currentPuzzle.rows}×{currentPuzzle.cols} · ペンギン{' '}
                    {currentPuzzle.obstacles.length}ひき
                  </span>
                </div>
              </div>

              {/* Action Controls */}
              <div className="grid grid-cols-4 gap-1.5 md:grid-cols-2 md:gap-2.5">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={path.length <= 1 || status === 'CLEARED'}
                  className="inline-flex min-h-[42px] md:min-h-[44px] items-center justify-center gap-1 md:gap-2 whitespace-nowrap rounded-xl border border-[#CBE4F9] bg-white px-2 py-2 md:px-4 font-display text-xs md:text-sm font-bold text-[#1B3252] transition-colors hover:bg-[#F4FAFF] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Undo2 className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                  <span className="md:hidden">もどす</span>
                  <span className="hidden md:inline">1つもどす</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={path.length <= 1}
                  className="inline-flex min-h-[42px] md:min-h-[44px] items-center justify-center gap-1 md:gap-2 whitespace-nowrap rounded-xl border border-[#CBE4F9] bg-white px-2 py-2 md:px-4 font-display text-xs md:text-sm font-bold text-[#1B3252] transition-colors hover:bg-[#F4FAFF] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <RotateCcw className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                  <span>やりなおす</span>
                </button>

                <button
                  type="button"
                  onClick={handleHint}
                  disabled={status === 'CLEARED'}
                  className="inline-flex min-h-[42px] md:min-h-[44px] items-center justify-center gap-1 md:gap-2 whitespace-nowrap rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-2 py-2 md:px-4 font-display text-xs md:text-sm font-bold text-[#92400E] transition-colors hover:bg-[#FEF3C7] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Lightbulb className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                  <span>ヒント</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="md:hidden inline-flex min-h-[42px] items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-[#CBE4F9] bg-white px-2 py-2 font-display text-xs font-bold text-[#1B3252] transition-colors hover:bg-[#F4FAFF]"
                  aria-label={muted ? 'おとをオンにする' : 'おとをオフにする'}
                >
                  {muted ? (
                    <VolumeX className="h-4 w-4 shrink-0 text-[#4B6584]" />
                  ) : (
                    <Volume2 className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                  )}
                  <span>{muted ? '無音' : 'おと'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowExample(true)}
                  className="hidden md:inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#CBE4F9] bg-white px-4 py-2 font-display text-sm font-bold text-[#1B3252] transition-colors hover:bg-[#F4FAFF]"
                >
                  <BookOpen className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                  <span>れいを見る</span>
                </button>
              </div>

              {/* Prev / Stage List / Next Controls */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => prevPuzzle && selectPuzzle(prevPuzzle)}
                  disabled={!prevPuzzle}
                  className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-bold text-[#4B6584] transition-colors hover:bg-[#E0F0FF] hover:text-[#1B3252] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>まえ</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowStages(true)}
                  className="min-h-[36px] whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#FF5A7A] transition-colors hover:bg-[#FFF0F4] tabular-nums"
                >
                  もんだい一覧 ({clearedTotal}/{puzzles.length})
                </button>

                <button
                  type="button"
                  onClick={() => nextPuzzle && selectPuzzle(nextPuzzle)}
                  disabled={!nextPuzzle}
                  className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-bold text-[#4B6584] transition-colors hover:bg-[#E0F0FF] hover:text-[#1B3252] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <span>つぎ</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Mobile Compact Single-Line Rule Strip */}
              <p className="md:hidden text-center text-[11px] leading-tight text-[#4B6584]">
                ルール：①全マス1かいずつ ②ペンギンはとおれません
              </p>

              {/* Tablet/Desktop Rules Card */}
              <section
                aria-labelledby="rules-heading"
                className="hidden md:block rounded-xl border border-[#CBE4F9] bg-[#F4FAFF] p-3.5 lg:p-4"
              >
                <div className="mb-2 flex items-center gap-2">
                  <h2 id="rules-heading" className="font-display text-sm font-bold text-[#2563EB]">
                    ルール
                  </h2>
                  <div className="h-px flex-1 bg-[#CBE4F9]" />
                </div>
                <ol className="space-y-2 text-xs lg:text-sm leading-relaxed text-[#1B3252]">
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FF5A7A] font-display text-xs font-bold text-white">
                      1
                    </span>
                    <span>
                      すべての マスを 1かいずつ とおって、スタートから ゴールまでの みちを つくりましょう。
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3B82F6] font-display text-xs font-bold text-white">
                      2
                    </span>
                    <span className="flex flex-wrap items-center gap-1">
                      <PenguinSvg className="inline-block h-5 w-5" />
                      <span>の いる マスは とおれません。</span>
                    </span>
                  </li>
                </ol>
              </section>

              <PWAInstallButton />
            </aside>
          </div>
        </div>
      </main>

      <ExampleModal open={showExample} onClose={() => setShowExample(false)} />
      <StageDrawer
        open={showStages}
        puzzles={puzzles}
        currentPuzzleId={currentPuzzle.id}
        progress={progress}
        onSelectPuzzle={selectPuzzle}
        onGenerateRandom={handleGenerateRandom}
        onClearChecks={handleClearChecks}
        onClose={() => setShowStages(false)}
      />
    </div>
  );
}
