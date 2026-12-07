import type {
  AgeRating,
  Book,
  BookAvailability,
  Branch,
  LibraryEvent,
  LocalizedText,
  NewsItem,
  ServiceItem,
  TranslationMap,
  WeekdayKey,
} from '../types/library';

export interface SimpleXmlNode {
  tagName: string;
  attributes: Record<string, string>;
  textContent: string;
  children: SimpleXmlNode[];
}

function decodeXmlEntities(value: string): string {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function parseAttributes(attrString: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([A-Za-z0-9_:-]+)\s*=\s*"([^"]*)"/g;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(attrString)) !== null) {
    attrs[match[1]] = decodeXmlEntities(match[2]);
  }
  return attrs;
}

/**
 * Parses an XML string using browser DOMParser when available,
 * or a lightweight deterministic XML tree parser in Node test environments.
 */
export function parseXmlToTree(xmlString: string): SimpleXmlNode {
  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, 'application/xml');
    const parserError = doc.querySelector('parsererror');
    if (parserError) {
      throw new Error(`XML parse error: ${parserError.textContent ?? 'Invalid XML'}`);
    }
    const mapElement = (el: Element): SimpleXmlNode => {
      const attributes: Record<string, string> = {};
      for (let i = 0; i < el.attributes.length; i += 1) {
        const attr = el.attributes[i];
        attributes[attr.name] = attr.value;
      }
      const children: SimpleXmlNode[] = [];
      for (let i = 0; i < el.children.length; i += 1) {
        children.push(mapElement(el.children[i]));
      }
      return {
        tagName: el.tagName,
        attributes,
        textContent: (el.textContent ?? '').trim(),
        children,
      };
    };
    if (!doc.documentElement) {
      throw new Error('Empty XML document');
    }
    return mapElement(doc.documentElement);
  }

  // Fallback lightweight XML parser for Node unit tests
  const cleaned = xmlString
    .replace(/<\?xml[\s\S]*?\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();

  const stack: SimpleXmlNode[] = [];
  let root: SimpleXmlNode | null = null;
  const tokenRegex = /<\/?[^>]+>|[^<]+/g;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(cleaned)) !== null) {
    const token = match[0];
    if (token.startsWith('</')) {
      const closingTag = token.slice(2, -1).trim();
      const finished = stack.pop();
      if (!finished || finished.tagName !== closingTag) {
        throw new Error(`Mismatched XML closing tag: </${closingTag}>`);
      }
      if (stack.length === 0) {
        root = finished;
      } else {
        stack[stack.length - 1].children.push(finished);
      }
    } else if (token.startsWith('<')) {
      const selfClosing = token.endsWith('/>');
      const inner = token.slice(1, selfClosing ? -2 : -1).trim();
      const spaceIdx = inner.search(/\s/);
      const tagName = spaceIdx === -1 ? inner : inner.slice(0, spaceIdx);
      const attrPart = spaceIdx === -1 ? '' : inner.slice(spaceIdx + 1);
      const node: SimpleXmlNode = {
        tagName,
        attributes: parseAttributes(attrPart),
        textContent: '',
        children: [],
      };
      if (selfClosing) {
        if (stack.length === 0) {
          root = node;
        } else {
          stack[stack.length - 1].children.push(node);
        }
      } else {
        stack.push(node);
      }
    } else if (stack.length > 0) {
      stack[stack.length - 1].textContent += decodeXmlEntities(token);
    }
  }

  if (!root) {
    throw new Error('Failed to parse XML root element');
  }
  const trimTree = (n: SimpleXmlNode): void => {
    n.textContent = n.textContent.trim();
    n.children.forEach(trimTree);
  };
  trimTree(root);
  return root;
}

function getChild(node: SimpleXmlNode, tagName: string): SimpleXmlNode | undefined {
  return node.children.find((child) => child.tagName === tagName);
}

function getChildText(node: SimpleXmlNode, tagName: string): string {
  return getChild(node, tagName)?.textContent ?? '';
}

function getLocalizedChild(node: SimpleXmlNode, tagName: string): LocalizedText {
  const child = getChild(node, tagName);
  if (!child) {
    return { ru: '', be: '' };
  }
  return {
    ru: getChildText(child, 'ru'),
    be: getChildText(child, 'be'),
  };
}

export function parseBranchesXml(xmlString: string): Branch[] {
  const root = parseXmlToTree(xmlString);
  return root.children
    .filter((node) => node.tagName === 'branch')
    .map((node) => {
      const coordsNode = getChild(node, 'coords');
      const departmentsNode = getChild(node, 'departments');
      const departments = departmentsNode
        ? departmentsNode.children
            .filter((d) => d.tagName === 'department')
            .map((d) => ({
              ru: getChildText(d, 'ru'),
              be: getChildText(d, 'be'),
            }))
        : undefined;

      return {
        id: node.attributes.id ?? '',
        isCentral: node.attributes.isCentral === 'true',
        code: node.attributes.code ?? '',
        name: getLocalizedChild(node, 'name'),
        district: getLocalizedChild(node, 'district'),
        address: getLocalizedChild(node, 'address'),
        hours: getLocalizedChild(node, 'hours'),
        phone: getChildText(node, 'phone'),
        email: getChildText(node, 'email'),
        metro: getLocalizedChild(node, 'metro'),
        bus: getChildText(node, 'bus'),
        trolleybus: getChildText(node, 'trolleybus'),
        tram: getChildText(node, 'tram'),
        stopName: getLocalizedChild(node, 'stopName'),
        lat: Number(coordsNode?.attributes.lat ?? 53.9),
        lng: Number(coordsNode?.attributes.lng ?? 27.56),
        mapX: Number(coordsNode?.attributes.mapX ?? 50),
        mapY: Number(coordsNode?.attributes.mapY ?? 50),
        departments,
      };
    });
}

export function parseEventsXml(xmlString: string): LibraryEvent[] {
  const root = parseXmlToTree(xmlString);
  return root.children
    .filter((node) => node.tagName === 'event')
    .map((node) => ({
      id: node.attributes.id ?? '',
      weekday: (node.attributes.weekday ?? 'mon') as WeekdayKey,
      isoDate: node.attributes.isoDate ?? '',
      time: node.attributes.time ?? '',
      branchId: node.attributes.branchId ?? 'central',
      age: (node.attributes.age ?? '0+') as AgeRating,
      seatsTotal: Number(node.attributes.seatsTotal ?? 30),
      title: getLocalizedChild(node, 'title'),
      dateLabel: getLocalizedChild(node, 'dateLabel'),
      category: getLocalizedChild(node, 'category'),
      summary: getLocalizedChild(node, 'summary'),
      description: getLocalizedChild(node, 'description'),
      image: getChildText(node, 'image'),
    }));
}

export function parseNewsXml(xmlString: string): NewsItem[] {
  const root = parseXmlToTree(xmlString);
  return root.children
    .filter((node) => node.tagName === 'news')
    .map((node) => ({
      id: node.attributes.id ?? '',
      date: node.attributes.date ?? '',
      featured: node.attributes.featured === 'true',
      category: getLocalizedChild(node, 'category'),
      title: getLocalizedChild(node, 'title'),
      summary: getLocalizedChild(node, 'summary'),
      content: getLocalizedChild(node, 'content'),
      image: getChildText(node, 'image'),
    }));
}

export function parseBooksXml(xmlString: string): Book[] {
  const root = parseXmlToTree(xmlString);
  return root.children
    .filter((node) => node.tagName === 'book')
    .map((node) => {
      const availNode = getChild(node, 'availability');
      const availability: BookAvailability[] = availNode
        ? availNode.children
            .filter((item) => item.tagName === 'item')
            .map((item) => ({
              branchId: item.attributes.branchId ?? '',
              callNumber: item.attributes.callNumber ?? '',
              copiesAvailable: Number(item.attributes.copies ?? 1),
            }))
        : [];

      return {
        id: node.attributes.id ?? '',
        year: Number(node.attributes.year ?? 2025),
        pages: Number(node.attributes.pages ?? 200),
        isbn: node.attributes.isbn ?? '',
        coverTone: (node.attributes.coverTone ?? 'emerald') as Book['coverTone'],
        isNew: node.attributes.isNew === 'true',
        title: getLocalizedChild(node, 'title'),
        author: getLocalizedChild(node, 'author'),
        genre: getLocalizedChild(node, 'genre'),
        publisher: getLocalizedChild(node, 'publisher'),
        annotation: getLocalizedChild(node, 'annotation'),
        coverImage: getChildText(node, 'coverImage'),
        availability,
      };
    });
}

export function parseServicesXml(xmlString: string): ServiceItem[] {
  const root = parseXmlToTree(xmlString);
  return root.children
    .filter((node) => node.tagName === 'service')
    .map((node) => {
      const priceNode = getChild(node, 'price');
      const categoryNode = getChild(node, 'category');
      return {
        id: node.attributes.id ?? '',
        type: (node.attributes.type === 'paid' ? 'paid' : 'free') as 'free' | 'paid',
        category: categoryNode
          ? {
              ru: getChildText(categoryNode, 'ru'),
              be: getChildText(categoryNode, 'be'),
            }
          : undefined,
        title: getLocalizedChild(node, 'title'),
        description: getLocalizedChild(node, 'description'),
        price: priceNode
          ? {
              ru: getChildText(priceNode, 'ru'),
              be: getChildText(priceNode, 'be'),
            }
          : undefined,
      };
    });
}

export function parseI18nXml(xmlString: string): TranslationMap {
  const root = parseXmlToTree(xmlString);
  const map: TranslationMap = {};
  root.children
    .filter((node) => node.tagName === 'entry')
    .forEach((node) => {
      const key = node.attributes.key;
      if (key) {
        map[key] = {
          ru: getChildText(node, 'ru'),
          be: getChildText(node, 'be'),
        };
      }
    });
  return map;
}
