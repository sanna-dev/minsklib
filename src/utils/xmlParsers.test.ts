import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  parseBooksXml,
  parseBranchesXml,
  parseEventsXml,
  parseI18nXml,
  parseNewsXml,
  parseServicesXml,
} from './xmlParsers';

const dataDir = path.resolve(process.cwd(), 'public', 'data');

test('parses branches.xml including Central Library of Yanka Kupala and 15+ branches', () => {
  const xml = fs.readFileSync(path.join(dataDir, 'branches.xml'), 'utf8');
  const branches = parseBranchesXml(xml);
  assert.ok(branches.length >= 15);
  const central = branches.find((b) => b.isCentral);
  assert.ok(central);
  assert.equal(central.email, 'cb@publib.by');
  assert.match(central.phone, /243-44-32/);
  assert.ok(central.departments && central.departments.length >= 5);
});

test('parses books.xml with 24+ books and availability', () => {
  const xml = fs.readFileSync(path.join(dataDir, 'books.xml'), 'utf8');
  const books = parseBooksXml(xml);
  assert.ok(books.length >= 24);
  const first = books[0];
  assert.ok(first.title.ru.length > 0);
  assert.ok(first.title.be.length > 0);
  assert.ok(first.availability.length > 0);
});

test('parses expanded events.xml (14+), news.xml (18+), services.xml, and i18n.xml without em-dashes', () => {
  const eventsXml = fs.readFileSync(path.join(dataDir, 'events.xml'), 'utf8');
  const newsXml = fs.readFileSync(path.join(dataDir, 'news.xml'), 'utf8');
  const branchesXml = fs.readFileSync(path.join(dataDir, 'branches.xml'), 'utf8');
  const booksXml = fs.readFileSync(path.join(dataDir, 'books.xml'), 'utf8');
  const servicesXml = fs.readFileSync(path.join(dataDir, 'services.xml'), 'utf8');
  const i18nXml = fs.readFileSync(path.join(dataDir, 'i18n.xml'), 'utf8');

  for (const raw of [eventsXml, newsXml, branchesXml, booksXml, servicesXml, i18nXml]) {
    assert.equal(raw.includes('—'), false, 'Expected no em-dashes in XML data');
    assert.equal(raw.includes('·'), false, 'Expected no middots in XML data');
  }

  const events = parseEventsXml(eventsXml);
  assert.ok(events.length >= 14);

  const news = parseNewsXml(newsXml);
  assert.ok(news.length >= 18);
  assert.ok(news.some((n) => n.featured));
  assert.equal(news.some((n) => n.id === 'news-18'), false, 'Video news-18 should be removed');

  const services = parseServicesXml(servicesXml);
  assert.ok(services.some((s) => s.type === 'free'));
  assert.ok(services.some((s) => s.type === 'paid' && s.price));
  assert.equal(servicesXml.includes('BYN'), false, 'Expected no BYN in services.xml');

  const i18n = parseI18nXml(i18nXml);
  assert.equal(i18n.siteTitle.ru, 'МинскЛиб');
  assert.equal(i18n.siteTitle.be, 'МінскЛіб');
});
