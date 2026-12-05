import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  List,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Difficulty, ProgressMap, PuzzleDefinition } from '../types/puzzle';
import { PenguinSvg } from './PenguinSvg';
import { DifficultyRuby, MonRuby } from './RubyText';

interface HomeScreenProps {
  puzzles: PuzzleDefinition[];
  progress: ProgressMap;
  resumePuzzle: PuzzleDefinition | null;
  muted: boolean;
  onStartFromBeginning: () => void;
  onContinue: () => void;
  onSelectLevel: (difficulty: Difficulty) => void;
  onOpenStages: () => void;
  onOpenExample: () => void;
  onToggleMute: () => void;
}

const LEVEL_CARDS: Array<{
  difficulty: Difficulty;
  label: string;
  sizeText: string;
  desc: string;
  accentText: string;
  borderClass: string;
  bgClass: string;
  badgeBg: string;
}> = [
  {
    difficulty: 'beginner',
    label: '初級',
    sizeText: '4×4 〜 5×5',
    desc: 'まずはここから',
    accentText: 'text-[#047857]',
    borderClass: 'border-[#A7F3D0] hover:border-[#10B981]',
    bgClass: 'bg-[#ECFDF5]/70 hover:bg-[#ECFDF5]',
    badgeBg: 'bg-[#10B981] text-white',
  },
  {
    difficulty: 'intermediate',
    label: '中級',
    sizeText: '6×6',
    desc: 'ちょっとチャレンジ',
    accentText: 'text-[#1D4ED8]',
    borderClass: 'border-[#BFDBFE] hover:border-[#3B82F6]',
    bgClass: 'bg-[#EFF6FF]/75 hover:bg-[#EFF6FF]',
    badgeBg: 'bg-[#3B82F6] text-white',
  },
  {
    difficulty: 'advanced',
    label: '上級',
    sizeText: '7×7',
    desc: 'じっくり考える',
    accentText: 'text-[#B45309]',
    borderClass: 'border-[#FDE68A] hover:border-[#F59E0B]',
    bgClass: 'bg-[#FFFBEB]/80 hover:bg-[#FFFBEB]',
    badgeBg: 'bg-[#F59E0B] text-white',
  },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  puzzles,
  progress,
  resumePuzzle,
  muted,
  onStartFromBeginning,
  onContinue,
  onSelectLevel,
  onOpenStages,
  onOpenExample,
  onToggleMute,
}) => {
  const totalCleared = puzzles.filter((p) => progress[p.id]?.cleared).length;

  return (
    <div className="min-h-[100dvh] bg-[#EAF7FF] text-[#1B3252] flex flex-col">
      {/* Compact Top Bar */}
      <header className="shrink-0 border-b border-[#CBE4F9] bg-white">
        <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#1B3252]">
            道づくりパズル
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenExample}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CBE4F9] bg-[#F4FAFF] px-2.5 py-1.5 font-display text-xs font-bold text-[#1B3252] transition-colors hover:bg-[#E0F0FF]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#3B82F6]" />
              <span>あそびかた</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#CBE4F9] bg-white px-2.5 py-1.5 font-display text-xs font-bold text-[#1B3252] transition-colors hover:bg-[#F4FAFF]"
              aria-label={muted ? 'おとをオンにする' : 'おとをオフにする'}
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5 text-[#4B6584]" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#3B82F6]" />
              )}
              <span>{muted ? '無音' : 'おと'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Home Card */}
      <main className="mx-auto flex w-full max-w-[920px] flex-1 flex-col justify-center px-3 py-3 sm:px-6 sm:py-6">
        <div className="workbook-sheet animate-gentle-pop rounded-2xl border-2 border-[#B8DCF8] p-4 sm:p-7 md:p-8 shadow-[0_14px_34px_rgba(37,99,235,0.09)]">
          {/* Hero Title Row */}
          <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:justify-between sm:text-left gap-3 sm:gap-5 border-b border-[#DCEEFF] pb-4 sm:pb-5">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#CBE4F9] bg-[#F4FAFF] shadow-sm">
                <PenguinSvg className="h-11 w-11 sm:h-12 sm:w-12" />
              </div>
              <div>
                <h1 className="font-display text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[#1B3252]">
                  道づくりパズル
                </h1>
                <p className="mt-0.5 text-xs sm:text-sm text-[#4B6584]">
                  ペンギンをよけて、すべてのマスを 1かいずつ 通ろう！
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBE4F9] bg-[#F4FAFF] px-3 py-1.5 text-xs sm:text-sm font-display font-bold text-[#1B3252] tabular-nums shrink-0">
              <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
              <span>
                クリア {totalCleared} / {puzzles.length} <MonRuby />
              </span>
            </div>
          </div>

          {/* Start / Continue Primary Buttons */}
          <div className="mt-4 sm:mt-6">
            {resumePuzzle ? (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                <button
                  type="button"
                  onClick={onContinue}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#FF5A7A] px-4 py-3.5 sm:px-5 sm:py-4 text-left text-white shadow-sm transition-colors hover:bg-[#E84365] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A7A]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/20">
                      <Play className="h-5 w-5 fill-current" />
                    </span>
                    <div className="min-w-0">
                      <span className="block pt-0.5 font-display text-base sm:text-lg font-extrabold leading-snug">
                        <ruby>
                          続<rp>(</rp>
                          <rt className="text-[10px] font-bold">つづ</rt>
                          <rp>)</rp>
                        </ruby>
                        きから
                      </span>
                      <span className="mt-0.5 block text-xs font-medium text-white/90 truncate">
                        <DifficultyRuby
                          difficulty={resumePuzzle.difficulty}
                          rtClassName="text-[8px] font-bold leading-none"
                        />{' '}
                        {resumePuzzle.numberLabel}（{resumePuzzle.rows}×{resumePuzzle.cols}）から
                      </span>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onStartFromBeginning}
                  className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#CBE4F9] bg-white px-4 py-3.5 sm:px-5 sm:py-4 text-left text-[#1B3252] transition-colors hover:border-[#60A5FA] hover:bg-[#F4FAFF]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF7FF] text-[#3B82F6]">
                      <RotateCcw className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <span className="block pt-0.5 font-display text-base sm:text-lg font-extrabold leading-snug">
                        <ruby>
                          最<rp>(</rp>
                          <rt className="text-[10px] font-bold">さい</rt>
                          <rp>)</rp>初<rp>(</rp>
                          <rt className="text-[10px] font-bold">しょ</rt>
                          <rp>)</rp>
                        </ruby>
                        から
                      </span>
                      <span className="mt-0.5 block text-xs font-medium text-[#4B6584]">
                        <DifficultyRuby
                          difficulty="beginner"
                          rtClassName="text-[8px] font-bold leading-none"
                        />{' '}
                        1（4×4）からあそぶ
                      </span>
                    </div>
                  </div>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onStartFromBeginning}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#FF5A7A] px-5 py-3.5 sm:py-4 text-white shadow-sm transition-colors hover:bg-[#E84365] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A7A]"
              >
                <Play className="h-5 w-5 fill-current" />
                <span className="pt-0.5 font-display text-base sm:text-lg font-extrabold leading-snug">
                  <ruby>
                    最<rp>(</rp>
                    <rt className="text-[10px] font-bold">さい</rt>
                    <rp>)</rp>初<rp>(</rp>
                    <rt className="text-[10px] font-bold">しょ</rt>
                    <rp>)</rp>
                  </ruby>
                  から はじめる（<DifficultyRuby difficulty="beginner" /> 1）
                </span>
              </button>
            )}
          </div>

          {/* Level Selection */}
          <div className="mt-4 sm:mt-6">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-display text-xs sm:text-sm font-bold text-[#4B6584]">
                レベルをえらんで はじめる
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
              {LEVEL_CARDS.map((card) => {
                const levelPuzzles = puzzles.filter((p) => p.difficulty === card.difficulty);
                const levelCleared = levelPuzzles.filter((p) => progress[p.id]?.cleared).length;
                const allLevelCleared =
                  levelPuzzles.length > 0 && levelCleared === levelPuzzles.length;

                return (
                  <button
                    key={card.difficulty}
                    type="button"
                    onClick={() => onSelectLevel(card.difficulty)}
                    className={`flex sm:flex-col items-center sm:items-start justify-between gap-2 rounded-xl border-2 px-3.5 py-2.5 sm:p-4 text-left transition-all ${card.borderClass} ${card.bgClass}`}
                  >
                    <div className="flex sm:w-full items-center sm:justify-between gap-2.5">
                      <span
                        className={`inline-flex items-center justify-center rounded-lg px-2.5 pt-1.5 pb-1 font-display text-xs sm:text-sm font-extrabold leading-snug ${card.badgeBg}`}
                      >
                        <DifficultyRuby difficulty={card.difficulty} />
                      </span>
                      <span className="text-xs font-medium text-[#4B6584] tabular-nums">
                        {card.sizeText}
                      </span>
                    </div>

                    <div className="flex sm:w-full items-center justify-between gap-2 sm:mt-1">
                      <span className={`hidden sm:inline text-xs font-bold ${card.accentText}`}>
                        {card.desc}
                      </span>
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          allLevelCleared ? 'text-[#15803D]' : 'text-[#4B6584]'
                        }`}
                      >
                        {levelCleared} / {levelPuzzles.length} クリア
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secondary Actions */}
          <div className="mt-4 sm:mt-5 flex items-center justify-center sm:justify-start border-t border-[#DCEEFF] pt-3.5 sm:pt-4">
            <button
              type="button"
              onClick={onOpenStages}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-[#CBE4F9] bg-white px-4 py-2 font-display text-xs sm:text-sm font-bold text-[#1B3252] transition-colors hover:border-[#60A5FA] hover:bg-[#F4FAFF]"
            >
              <List className="h-4 w-4 text-[#3B82F6]" />
              <span>もんだい一覧からえらぶ</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
