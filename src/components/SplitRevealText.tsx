import { useMemo } from 'react';
import { splitTextIntoWords } from '../lib/heroTransition';

interface SplitRevealTextProps {
  text: string;
  mode?: 'chars' | 'words';
  className?: string;
  charClassName?: string;
  as?: 'h1' | 'h2' | 'p' | 'span';
}

/**
 * Lightweight, zero-license text splitting component built for GSAP timelines.
 * Keeps an accessible label on the semantic element while wrapping words inside
 * overflow-hidden masks so characters/words rise cleanly without layout shifts.
 */
export function SplitRevealText({
  text,
  mode = 'chars',
  className = '',
  charClassName = '',
  as = 'span',
}: SplitRevealTextProps) {
  const words = useMemo(() => splitTextIntoWords(text), [text]);
  const Tag = as;

  return (
    <Tag aria-label={text} className={className}>
      {words.map((wordObj, wIdx) => (
        <span
          key={`${wordObj.index}-${wordObj.word}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-top pb-[0.14em] -mb-[0.14em]"
        >
          {mode === 'words' ? (
            <span
              data-hero-split-token=""
              className={`inline-block will-change-transform ${charClassName}`}
            >
              {wordObj.word}
            </span>
          ) : (
            wordObj.chars.map((char, cIdx) => (
              <span
                key={`${wIdx}-${cIdx}-${char}`}
                data-hero-split-token=""
                className={`inline-block will-change-transform ${charClassName}`}
              >
                {char}
              </span>
            ))
          )}
          {wIdx < words.length - 1 ? <span className="inline-block">&nbsp;</span> : null}
        </span>
      ))}
    </Tag>
  );
}
