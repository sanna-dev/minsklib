import type {
  Book,
  Branch,
  LibraryEvent,
  NewsItem,
  ServiceItem,
  TranslationMap,
} from '../types/library';
import {
  parseBooksXml,
  parseBranchesXml,
  parseEventsXml,
  parseI18nXml,
  parseNewsXml,
  parseServicesXml,
} from './xmlParsers';

export interface PortalXmlData {
  branches: Branch[];
  events: LibraryEvent[];
  news: NewsItem[];
  books: Book[];
  services: ServiceItem[];
  i18n: TranslationMap;
}

async function fetchXmlText(path: string): Promise<string> {
  const response = await fetch(path, {
    headers: { Accept: 'application/xml, text/xml' },
  });
  if (!response.ok) {
    throw new Error(`Не удалось загрузить ${path} (${response.status})`);
  }
  return response.text();
}

export async function loadPortalXmlData(): Promise<PortalXmlData> {
  const [branchesXml, eventsXml, newsXml, booksXml, servicesXml, i18nXml] =
    await Promise.all([
      fetchXmlText('/data/branches.xml'),
      fetchXmlText('/data/events.xml'),
      fetchXmlText('/data/news.xml'),
      fetchXmlText('/data/books.xml'),
      fetchXmlText('/data/services.xml'),
      fetchXmlText('/data/i18n.xml'),
    ]);

  return {
    branches: parseBranchesXml(branchesXml),
    events: parseEventsXml(eventsXml),
    news: parseNewsXml(newsXml),
    books: parseBooksXml(booksXml),
    services: parseServicesXml(servicesXml),
    i18n: parseI18nXml(i18nXml),
  };
}
