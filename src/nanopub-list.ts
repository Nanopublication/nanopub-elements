import { NanopubClient } from '@nanopub/nanopub-js';
import DOMPurify from 'dompurify';
import { resolveEndpoints } from './endpoints.js';
import { applyBindings, type Row } from './bindings.js';

// Merges rows sharing a key value, keeping each field's distinct values newline-separated for data-bind-each.
// Fields in `single` (title, date, link) keep their first value so sorting, year headings and links stay valid.
function mergeRows(rows: Row[], key: string, single: Set<string>): Row[] {
  const groups = new Map<string, Map<string, Set<string>>>();
  const ordered: (Row | Map<string, Set<string>>)[] = [];
  for (const row of rows) {
    const id = row[key];
    if (!id) {
      ordered.push(row);
      continue;
    }
    let fields = groups.get(id);
    if (!fields) {
      fields = new Map();
      groups.set(id, fields);
      ordered.push(fields);
    }
    for (const [field, value] of Object.entries(row)) {
      if (!value) continue;
      const values = fields.get(field) ?? new Set<string>();
      if (single.has(field) && values.size) continue;
      fields.set(field, values.add(value));
    }
  }
  return ordered.map(entry => entry instanceof Map
    ? Object.fromEntries([...entry].map(([field, values]) => [field, [...values].join('\n')]))
    : entry);
}

export class NanopubList extends HTMLElement {
  static observedAttributes = [
    'query-template',
    'query',
    'params',
    'endpoint',
    'title-field',
    'date-field',
    'link-field',
    'sort',
    'limit',
    'group-by-year',
    'merge-by',
    'link-target',
  ];

  #ac: AbortController | null = null;

  connectedCallback() {
    // Defer so children (e.g. <template>) are parsed before we read them
    setTimeout(() => this.#load());
  }

  attributeChangedCallback() {
    if (this.isConnected) this.#load();
  }

  // Replace non-template children with node, leaving <template> children untouched.
  #setContent(node: Node | null) {
    Array.from(this.childNodes).forEach(child => {
      if (!(child instanceof HTMLTemplateElement)) child.remove();
    });
    if (node) this.appendChild(node);
  }

  disconnectedCallback() {
    this.#ac?.abort();
  }

  async #load() {
    this.#ac?.abort();
    const ac = new AbortController();
    this.#ac = ac;

    const queryTemplateId = this.getAttribute('query-template');
    const query = this.getAttribute('query');
    if (!queryTemplateId && !query) return;

    const endpoints = resolveEndpoints(this.getAttribute('endpoint'));
    const titleField = this.getAttribute('title-field') ?? 'label';
    const dateField = this.getAttribute('date-field');
    const linkField = this.getAttribute('link-field');
    const sort = this.getAttribute('sort') ?? 'desc';
    const limit = this.hasAttribute('limit')
      ? parseInt(this.getAttribute('limit')!, 10)
      : null;
    const groupByYear = this.hasAttribute('group-by-year');

    let params: Record<string, string> = {};
    const rawParams = this.getAttribute('params');
    if (rawParams) {
      try {
        params = JSON.parse(rawParams);
      } catch {
        // ignore malformed params
      }
    }

    // TODO: allow customizing the loading message/element via attribute
    this.#setContent(Object.assign(document.createElement('p'), { textContent: 'Loading…' }));

    const client = new NanopubClient({ endpoints });
    let rows: Row[] = [];

    try {
      if (queryTemplateId) {
        for await (const row of client.runQueryTemplate(queryTemplateId, params)) {
          if (ac.signal.aborted) return;
          rows.push(row);
        }
      } else {
        // TODO: querySparql returns [] on a 4xx, so a malformed query shows as "No items found."
        rows.push(...(await client.querySparql(query!)) as Row[]);
      }
    } catch (err) {
      if (ac.signal.aborted) return;
      // TODO: allow customizing the error message/element via attribute
      this.#setContent(Object.assign(document.createElement('p'), { textContent: 'Failed to load.' }));
      console.error('[nanopub-list]', err);
      return;
    }

    if (ac.signal.aborted) return;

    const mergeBy = this.getAttribute('merge-by');
    if (mergeBy) {
      const single = new Set([titleField, dateField, linkField].filter((f): f is string => !!f));
      rows = mergeRows(rows, mergeBy, single);
    }

    if (dateField) {
      rows.sort((a, b) => {
        const da = a[dateField] ? new Date(a[dateField]).getTime() : 0;
        const db = b[dateField] ? new Date(b[dateField]).getTime() : 0;
        return sort === 'asc' ? da - db : db - da;
      });
    }

    const items = limit != null ? rows.slice(0, limit) : rows;

    // Read template after fetch — it's still in the DOM because #setContent preserves it
    const itemTemplate = this.querySelector('template');

    // TODO: allow customizing the "no items" message/element via attribute
    if (!items.length) {
      this.#setContent(Object.assign(document.createElement('p'), { textContent: 'No items found.' }));
      return;
    }

    if (groupByYear && dateField) {
      this.#setContent(null);
      this.#renderGroupedByYear(items, dateField, sort, titleField, linkField, itemTemplate);
    } else {
      this.#setContent(
        itemTemplate
          ? this.#buildListFromTemplate(items, itemTemplate)
          : this.#buildList(items, titleField, dateField, linkField),
      );
    }

    this.#applyLinkTarget();
  }

  // If link-target is set, apply it (and a safe rel) to every rendered link.
  // Runs on the live DOM after render, so it covers built-in links, template
  // links, and anchors parsed from HTML literals alike. <template> contents are
  // inert and not descendants, so the template definition is left untouched.
  #applyLinkTarget() {
    const target = this.getAttribute('link-target');
    if (!target) return;
    this.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(a => {
      a.target = target;
      a.rel = 'noopener noreferrer';
    });
  }

  #renderGroupedByYear(
    items: Row[],
    dateField: string,
    sort: string,
    titleField: string,
    linkField: string | null,
    itemTemplate: HTMLTemplateElement | null,
  ) {
    const byYear = new Map<number, Row[]>();
    for (const row of items) {
      const year = row[dateField] ? new Date(row[dateField]).getFullYear() : 0;
      const bucket = byYear.get(year) ?? [];
      bucket.push(row);
      byYear.set(year, bucket);
    }

    const years = [...byYear.keys()].sort((a, b) =>
      sort === 'asc' ? a - b : b - a,
    );

    for (const year of years) {
      const section = document.createElement('section');
      section.dataset.year = String(year);

      const h3 = document.createElement('h3');
      h3.textContent = String(year);
      section.appendChild(h3);

      const list = itemTemplate
        ? this.#buildListFromTemplate(byYear.get(year)!, itemTemplate)
        : this.#buildList(byYear.get(year)!, titleField, dateField, linkField);

      section.appendChild(list);
      this.appendChild(section);
    }
  }

  #buildListFromTemplate(rows: Row[], template: HTMLTemplateElement): HTMLUListElement {
    const ul = document.createElement('ul');
    for (const row of rows) {
      const clone = template.content.cloneNode(true) as DocumentFragment;
      applyBindings(clone, row);
      ul.appendChild(clone);
    }
    return ul;
  }

  #buildList(
    rows: Row[],
    titleField: string,
    dateField: string | null,
    linkField: string | null,
  ): HTMLUListElement {
    const ul = document.createElement('ul');
    for (const row of rows) {
      ul.appendChild(this.#buildItem(row, titleField, dateField, linkField));
    }
    return ul;
  }

  #buildItem(
    row: Row,
    titleField: string,
    dateField: string | null,
    linkField: string | null,
  ): HTMLLIElement {
    const li = document.createElement('li');

    if (dateField && row[dateField]) li.dataset.date = row[dateField];

    const titleText = row[titleField] ?? '';
    if (titleText) {
      const span = document.createElement('span');
      span.innerHTML = DOMPurify.sanitize(titleText);
      li.appendChild(span);
    }

    if (linkField && row[linkField]) {
      const a = document.createElement('a');
      a.href = row[linkField];
      a.textContent = row[linkField];
      li.appendChild(a);
    }

    if (dateField && row[dateField]) {
      const time = document.createElement('time');
      time.dateTime = row[dateField];
      time.textContent = row[dateField];
      li.appendChild(time);
    }

    return li;
  }
}
