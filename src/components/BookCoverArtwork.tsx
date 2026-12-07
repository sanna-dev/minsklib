import React, { useState } from 'react';
import type { Book, Language } from '../types/library';
import { getText } from '../utils/filters';

interface BookCoverArtworkProps {
  book: Book;
  lang: Language;
  className?: string;
  mini?: boolean;
}

const toneClasses: Record<
  Book['coverTone'],
  { bg: string; border: string; accent: string; text: string; subtext: string }
> = {
  emerald: {
    bg: 'bg-[#2E5E4E]',
    border: 'border-[#C69749]/60',
    accent: '#C69749',
    text: 'text-[#FAF7F2]',
    subtext: 'text-[#E6E0D4]',
  },
  ochre: {
    bg: 'bg-[#C69749]',
    border: 'border-[#2B2A29]/25',
    accent: '#2B2A29',
    text: 'text-[#2B2A29]',
    subtext: 'text-[#2B2A29]/80',
  },
  linen: {
    bg: 'bg-[#F3EFE7]',
    border: 'border-[#2E5E4E]/30',
    accent: '#2E5E4E',
    text: 'text-[#2B2A29]',
    subtext: 'text-[#6B655E]',
  },
  graphite: {
    bg: 'bg-[#2B2A29]',
    border: 'border-[#C69749]/50',
    accent: '#C69749',
    text: 'text-[#FAF7F2]',
    subtext: 'text-[#E6E0D4]/80',
  },
};

export const BookCoverArtwork: React.FC<BookCoverArtworkProps> = ({
  book,
  lang,
  className = '',
  mini = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const title = getText(book.title, lang);
  const author = getText(book.author, lang);
  const palette = toneClasses[book.coverTone] ?? toneClasses.emerald;

  if (book.coverImage && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-sand ${className}`}>
        <img
          src={book.coverImage}
          alt={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (mini) {
    return (
      <div
        className={`relative flex items-center justify-center p-1.5 ${palette.bg} ${palette.text} overflow-hidden select-none ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-black/15"
        />
        <div
          className={`flex h-full w-full items-center justify-center border ${palette.border}`}
        >
          <span className="font-display text-[11px] font-bold tracking-tight">
            {title.slice(0, 1).toUpperCase()}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col justify-between p-5 ${palette.bg} ${palette.text} overflow-hidden select-none ${className}`}
    >
      {/* Book spine binding shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/15 to-transparent"
      />
      {/* Fine-press double frame */}
      <div
        className={`relative z-10 flex h-full flex-col justify-between border ${palette.border} p-4`}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[11px] font-medium tracking-wider uppercase ${palette.subtext}`}
          >
            {author}
          </span>
        </div>

        <div className="my-auto py-3">
          <h4
            className={`font-display text-base font-bold leading-snug line-clamp-3 ${palette.text}`}
          >
            {title}
          </h4>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-current/15">
          <svg
            width="20"
            height="16"
            viewBox="0 0 24 18"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 3C5.5 1.8 9.2 2.2 12 4C14.8 2.2 18.5 1.8 22 3V15C18.5 13.8 14.8 14.2 12 16C9.2 14.2 5.5 13.8 2 15V3Z"
              stroke={palette.accent}
              strokeWidth="1.5"
            />
            <path d="M12 4V16" stroke={palette.accent} strokeWidth="1.5" />
          </svg>
          <span className={`text-[11px] ${palette.subtext}`}>
            {getText(book.genre, lang)}
          </span>
        </div>
      </div>
    </div>
  );
};
