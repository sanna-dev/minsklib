import React from 'react';

interface BrandLogoProps {
  title: string;
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ title, onClick }) => {
  return (
    <a
      href="#home"
      onClick={(e) => {
        e.preventDefault();
        onClick?.();
      }}
      className="inline-flex items-center gap-2 sm:gap-2.5 text-left whitespace-nowrap shrink-0 group focus-visible:outline-2 focus-visible:outline-ochre rounded-md py-1"
      aria-label={title}
    >
      <img
        src="/assets/logo.svg"
        alt=""
        width={36}
        height={36}
        aria-hidden="true"
        className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 transition-transform duration-200 group-hover:scale-105"
      />
      <span className="font-display text-base sm:text-lg font-bold tracking-tight text-ink group-hover:text-ochre transition-colors whitespace-nowrap">
        {title}
      </span>
    </a>
  );
};
