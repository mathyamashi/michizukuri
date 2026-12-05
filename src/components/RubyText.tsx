import React from 'react';
import { Difficulty } from '../types/puzzle';

interface RubyProps {
  rtClassName?: string;
}

export const MonRuby: React.FC<RubyProps> = ({ rtClassName = 'text-[9px] font-bold leading-none' }) => (
  <ruby>
    問<rp>(</rp>
    <rt className={rtClassName}>もん</rt>
    <rp>)</rp>
  </ruby>
);

export const DifficultyRuby: React.FC<RubyProps & { difficulty: Difficulty }> = ({
  difficulty,
  rtClassName = 'text-[9px] font-bold leading-none',
}) => {
  const firstReading =
    difficulty === 'beginner' ? 'しょ' : difficulty === 'intermediate' ? 'ちゅう' : 'じょう';
  const firstKanji =
    difficulty === 'beginner' ? '初' : difficulty === 'intermediate' ? '中' : '上';

  return (
    <ruby>
      {firstKanji}
      <rp>(</rp>
      <rt className={rtClassName}>{firstReading}</rt>
      <rp>)</rp>級<rp>(</rp>
      <rt className={rtClassName}>きゅう</rt>
      <rp>)</rp>
    </ruby>
  );
};
