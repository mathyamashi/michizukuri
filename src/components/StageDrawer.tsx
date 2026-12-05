import React, { useState } from 'react';
import { Check, RotateCcw, Sparkles, X } from 'lucide-react';
import { Difficulty, ProgressMap, PuzzleDefinition } from '../types/puzzle';
import { DifficultyRuby, MonRuby } from './RubyText';

interface StageDrawerProps {
  open: boolean;
  puzzles: PuzzleDefinition[];
  currentPuzzleId: string;
  progress: ProgressMap;
  onSelectPuzzle: (puzzle: PuzzleDefinition) => void;
  onGenerateRandom: (difficulty: Difficulty) => void;
  onClearChecks: (difficulty: 'all' | Difficulty) => void;
  onClose: () => void;
}

export const StageDrawer: React.FC<StageDrawerProps> = ({
  open,
  puzzles,
  currentPuzzleId,
  progress,
  onSelectPuzzle,
  onGenerateRandom,
  onClearChecks,
  onClose,
}) => {
  const [filter, setFilter] = useState<'all' | Difficulty>('all');

  if (!open) return null;

  const filtered =
    filter === 'all' ? puzzles : puzzles.filter((p) => p.difficulty === filter);

  const clearedCount = puzzles.filter((p) => progress[p.id]?.cleared).length;
  const hasClearedInFilter = filtered.some((p) => progress[p.id]?.cleared);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B3252]/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="stage-drawer-title"
    >
      <div
        className="animate-gentle-pop flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border-2 border-[#B8DCF8] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DCEEFF] px-6 py-4">
          <div>
            <h2 id="stage-drawer-title" className="font-display text-lg font-bold text-[#1B3252]">
              もんだい いちらん
            </h2>
            <p className="mt-0.5 text-xs text-[#4B6584] tabular-nums">
              クリア：{clearedCount} / {puzzles.length} <MonRuby rtClassName="text-[8px] font-bold leading-none" />
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4B6584] transition-colors hover:bg-[#EAF7FF] hover:text-[#1B3252]"
            aria-label="とじる"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Difficulty Filter Tabs + Uncheck Button */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#DCEEFF] bg-[#F4FAFF] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-[#E0F0FF] p-1">
              {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((tabId) => (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => setFilter(tabId)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 pt-1.5 pb-1 font-display text-xs font-bold leading-snug transition-colors ${
                    filter === tabId
                      ? 'bg-white text-[#1B3252] shadow-sm'
                      : 'text-[#4B6584] hover:text-[#1B3252]'
                  }`}
                >
                  {tabId === 'all' ? 'すべて' : <DifficultyRuby difficulty={tabId} />}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onClearChecks(filter)}
              disabled={!hasClearedInFilter}
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-[#CBE4F9] bg-white px-3 py-1.5 font-display text-xs font-bold text-[#4B6584] transition-colors hover:border-[#FF5A7A]/60 hover:bg-[#FFF0F4] hover:text-[#D6335C] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>チェックを外す</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onGenerateRandom(filter === 'all' ? 'beginner' : filter);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#FF5A7A] px-3.5 py-2 font-display text-xs font-bold text-white transition-colors hover:bg-[#E84365]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>ランダム問題をつくる</span>
          </button>
        </div>

        {/* Stage List */}
        <div className="grid grid-cols-1 gap-3 overflow-y-auto p-6 sm:grid-cols-2">
          {filtered.map((p) => {
            const rec = progress[p.id];
            const isCurrent = p.id === currentPuzzleId;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelectPuzzle(p);
                  onClose();
                }}
                className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all ${
                  isCurrent
                    ? 'border-[#FF5A7A] bg-[#FFF0F4] shadow-sm'
                    : 'border-[#D5EAFC] bg-white hover:border-[#60A5FA] hover:bg-[#F7FBFF]'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-display text-sm font-extrabold leading-snug text-[#FF5A7A]">
                    <DifficultyRuby difficulty={p.difficulty} /> {p.numberLabel}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-[#4B6584]">
                    <span className="tabular-nums">
                      {p.rows}×{p.cols}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">ペンギン {p.obstacles.length}ひき</span>
                  </div>
                </div>

                {rec?.cleared && (
                  <div className="shrink-0" title="クリアずみ">
                    <Check
                      className="h-5 w-5 text-[#15803D] stroke-[2.75]"
                      aria-label="クリアずみ"
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
