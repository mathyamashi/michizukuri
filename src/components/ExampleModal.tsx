import React from 'react';
import { X } from 'lucide-react';
import { EXAMPLE_PUZZLE } from '../utils/puzzleEngine';
import { PenguinSvg } from './PenguinSvg';
import { PuzzleBoard } from './PuzzleBoard';

interface ExampleModalProps {
  open: boolean;
  onClose: () => void;
}

export const ExampleModal: React.FC<ExampleModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B3252]/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="example-modal-title"
    >
      <div
        className="animate-gentle-pop relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-[#60A5FA] bg-white p-5 sm:p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 items-center justify-center rounded-lg bg-[#FFB703] px-3 font-display text-sm font-extrabold text-[#1B3252]">
              れい
            </span>
            <h2 id="example-modal-title" className="font-display text-lg font-bold text-[#1B3252]">
              あそびかたと ルール
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4B6584] transition-colors hover:bg-[#EAF7FF] hover:text-[#1B3252] focus-visible:outline-2 focus-visible:outline-[#FF5A7A]"
            aria-label="とじる"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-5">
          <PuzzleBoard
            puzzle={EXAMPLE_PUZZLE}
            path={EXAMPLE_PUZZLE.solution}
            status="PLAYING"
            readOnly
            compact
            onStepTo={() => {}}
            onRewindTo={() => {}}
          />

          <div className="w-full rounded-xl border border-[#CBE4F9] bg-[#F4FAFF] p-4">
            <p className="mb-2.5 font-display text-sm font-bold text-[#2563EB]">ルール</p>
            <ol className="space-y-2.5 text-sm leading-relaxed text-[#1B3252]">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FF5A7A] text-xs font-bold text-white">
                  1
                </span>
                <span>
                  すべての マスを <strong>1かいずつ</strong> とおって、スタートから ゴールまでの みちを つくりましょう。
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3B82F6] text-xs font-bold text-white">
                  2
                </span>
                <span className="flex flex-wrap items-center gap-1">
                  <PenguinSvg className="inline-block h-6 w-6" />
                  <span>の いる マスは とおれません。</span>
                </span>
              </li>
            </ol>
          </div>

          <div className="w-full text-xs leading-relaxed text-[#4B6584]">
            <p>
              ※ ドラッグやタップで氷の道をつなげられます。やりなおしたいときは、まえのマスをタップするか、もどすボタンをおしてね。
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-[#FF5A7A] px-5 py-2.5 font-display text-sm font-bold text-white transition-colors hover:bg-[#E84365] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A7A]"
          >
            わかった！パズルへもどる
          </button>
        </div>
      </div>
    </div>
  );
};
