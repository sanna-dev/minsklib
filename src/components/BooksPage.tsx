import React, { useMemo, useState } from 'react';
import { Heart, Search } from 'lucide-react';
import type { Book, Language, PageId, TranslationMap } from '../types/library';
import { filterBooks, getText, t } from '../utils/filters';
import { BookCoverArtwork } from './BookCoverArtwork';
import { Breadcrumbs } from './Breadcrumbs';

interface BooksPageProps {
  lang: Language;
  dict: TranslationMap;
  books: Book[];
  favoriteBookIds: string[];
  reservedBookIds: string[];
  onNavigate: (page: PageId) => void;
  onOpenBook: (book: Book) => void;
  onToggleFavoriteBook: (bookId: string) => void;
}

export const BooksPage: React.FC<BooksPageProps> = ({
  lang,
  dict,
  books,
  favoriteBookIds,
  reservedBookIds,
  onNavigate,
  onOpenBook,
  onToggleFavoriteBook,
}) => {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('all');
  const [author, setAuthor] = useState('all');

  const genres = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => set.add(getText(b.genre, lang)));
    return Array.from(set);
  }, [books, lang]);

  const authors = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => set.add(getText(b.author, lang)));
    return Array.from(set);
  }, [books, lang]);

  const filtered = useMemo(
    () => filterBooks(books, { query, genre, author }, lang),
    [books, query, genre, author, lang]
  );

  const hasActiveFilters = query !== '' || genre !== 'all' || author !== 'all';

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14 py-7 sm:py-9 space-y-6">
      <header className="space-y-2">
        <Breadcrumbs
          lang={lang}
          dict={dict}
          onNavigate={onNavigate}
          items={[{ label: t(dict, 'navBooks', lang) }]}
        />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
          {t(dict, 'navBooks', lang)}
        </h1>
      </header>

      {/* Full-width Search + Unified Filter Row (no labels above filters) */}
      <div className="space-y-3">
        <div className="w-full">
          <label htmlFor="books-search-input" className="sr-only">
            {lang === 'be' ? 'Жывы пошук' : 'Живой поиск'}
          </label>
          <div className="relative w-full">
            <Search
              className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="books-search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(dict, 'searchBooksPlaceholder', lang)}
              className="w-full rounded-md border border-border-warm bg-surface pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-ochre"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="books-genre-select" className="sr-only">
            {lang === 'be' ? 'Жанр' : 'Жанр'}
          </label>
          <select
            id="books-genre-select"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="h-9 max-w-full sm:max-w-[260px] rounded-md border border-border-warm bg-surface px-3 text-sm font-normal text-ink focus:border-ochre"
          >
            <option value="all">{t(dict, 'allGenres', lang)}</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <label htmlFor="books-author-select" className="sr-only">
            {lang === 'be' ? 'Аўтар' : 'Автор'}
          </label>
          <select
            id="books-author-select"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="h-9 max-w-full sm:max-w-[260px] rounded-md border border-border-warm bg-surface px-3 text-sm font-normal text-ink focus:border-ochre"
          >
            <option value="all">{t(dict, 'allAuthors', lang)}</option>
            {authors.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setQuery('');
              setGenre('all');
              setAuthor('all');
            }}
            disabled={!hasActiveFilters}
            className="h-9 px-3 rounded-md border border-border-warm bg-surface text-sm font-normal text-ink hover:border-ochre hover:text-ochre disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            {lang === 'be' ? 'Скінуць' : 'Сбросить'}
          </button>

          <span className="sm:ml-auto text-xs font-normal text-muted tabular-nums">
            {lang === 'be' ? 'Знойдзена выданняў:' : 'Найдено изданий:'} {filtered.length}
          </span>
        </div>
      </div>

      {/* Books Grid */}
      {filtered.length === 0 ? (
        <div className="py-10 text-center text-sm text-muted">
          {lang === 'be'
            ? 'Па вашым запыце кнігі не знойдзены. Паспрабуйце скінуць фільтры.'
            : 'По вашему запросу книги не найдены. Попробуйте сбросить фильтры.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((book) => {
            const isFav = favoriteBookIds.includes(book.id);
            const isReserved = reservedBookIds.includes(book.id);
            return (
              <article
                key={book.id}
                onClick={() => onOpenBook(book)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenBook(book);
                  }
                }}
                tabIndex={0}
                role="button"
                className="group rounded-lg border border-border-warm bg-surface overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-ochre"
              >
                <div className="relative">
                  <BookCoverArtwork book={book} lang={lang} className="aspect-[3/4]" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavoriteBook(book.id);
                    }}
                    aria-label={
                      isFav
                        ? t(dict, 'btnBookFavoriteRemove', lang)
                        : t(dict, 'btnBookFavoriteAdd', lang)
                    }
                    aria-pressed={isFav}
                    title={
                      isFav
                        ? t(dict, 'btnBookFavoriteRemove', lang)
                        : t(dict, 'btnBookFavoriteAdd', lang)
                    }
                    className={`absolute top-3 right-3 z-10 h-9 w-9 rounded-full border shadow-sm flex items-center justify-center transition-colors ${
                      isFav
                        ? 'bg-surface border-ochre/45 text-ochre'
                        : 'bg-surface/90 border-border-warm text-ink hover:text-ochre hover:bg-surface'
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="font-display text-base font-bold text-ink leading-snug line-clamp-2">
                      {getText(book.title, lang)}
                    </h2>
                    <p className="text-sm font-medium text-ink/85">{getText(book.author, lang)}</p>
                    <p className="text-xs text-muted truncate pt-0.5">{getText(book.genre, lang)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenBook(book);
                    }}
                    className={`w-full h-10 px-4 rounded-md text-sm font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap ${
                      isReserved
                        ? 'border border-library bg-library/10 text-library hover:bg-library/15'
                        : 'bg-library text-white hover:bg-library-hover'
                    }`}
                  >
                    {isReserved
                      ? lang === 'be'
                        ? 'Забраніравана'
                        : 'Забронировано'
                      : t(dict, 'btnBookReserveShort', lang, 'Забронировать')}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
