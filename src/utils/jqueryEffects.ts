import $ from 'jquery';
import type { Language } from '../types/library';

export function scrollPageToTopWithJquery(duration = 400): void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    $(window).scrollTop(0);
    return;
  }

  $('html, body').stop(true).animate({ scrollTop: 0 }, duration);
}

export function syncDocumentLangAndTitleWithJquery(
  lang: Language,
  title: string
): void {
  $('html').attr('lang', lang);
  $(document).prop('title', title);
}

export function bindScrollTrackerWithJquery(): () => void {
  const updateScrollState = () => {
    const scrolled = ($(window).scrollTop() ?? 0) > 12;
    $('body').toggleClass('is-scrolled', scrolled);
  };
  updateScrollState();
  $(window).on('scroll.minsklib', updateScrollState);
  return () => {
    $(window).off('scroll.minsklib');
  };
}
