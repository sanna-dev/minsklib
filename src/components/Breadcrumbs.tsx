import React from 'react';
import type { Language, PageId, TranslationMap } from '../types/library';
import { t } from '../utils/filters';

export interface BreadcrumbItem {
  label: string;
  page?: PageId;
}

interface BreadcrumbsProps {
  lang: Language;
  dict: TranslationMap;
  items: BreadcrumbItem[];
  onNavigate: (page: PageId) => void;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  lang,
  dict,
  items,
  onNavigate,
}) => {
  return (
    <nav
      aria-label={lang === 'be' ? 'Шлях навігацыі' : 'Хлебные крошки'}
      className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted"
    >
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="text-muted hover:text-ochre transition-colors"
      >
        {t(dict, 'navHome', lang, 'Главная')}
      </button>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={item.label + idx}>
            <span aria-hidden="true" className="text-border-warm">
              /
            </span>
            {item.page && !isLast ? (
              <button
                type="button"
                onClick={() => onNavigate(item.page!)}
                className="text-muted hover:text-ochre transition-colors"
              >
                {item.label}
              </button>
            ) : (
              <span className={isLast ? 'text-muted font-normal' : 'text-muted'}>
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
