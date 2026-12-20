import './style.css';
import { artworkFor } from './artwork.ts';
import { demos, filterDemos } from './demos.ts';
import type { Demo, DemoFilter } from './demos.ts';

function required<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Hub element not found: ${selector}`);
  return element;
}

const grid = required<HTMLDivElement>('#demo-grid');
const search = required<HTMLInputElement>('#demo-search');
const clearSearch = required<HTMLButtonElement>('#search-clear');
const resultCount = required<HTMLParagraphElement>('#result-count');
const emptyState = required<HTMLDivElement>('#empty-state');
const filterButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-filter]'));
const validFilters = new Set<string>(['all', 'studio', 'wasm', '3d', 'physics', 'ai']);

let activeFilter: DemoFilter = 'all';
let query = '';
let renderFrame = 0;

const arrowIcon = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function cardTemplate(demo: Demo): string {
  const tags = demo.tags.slice(0, 3)
    .map(tag => `<li>${tag}</li>`)
    .join('');
  return `
    <a class="demo-card${demo.featured ? ' featured' : ''}" href="${demo.href}" style="--accent:${demo.accent}" aria-label="Open ${demo.title}">
      <div class="demo-art">
        ${artworkFor(demo)}
        <span class="demo-label">${demo.label}</span>
        ${demo.featured ? '<span class="featured-chip">Editor’s pick</span>' : ''}
      </div>
      <div class="demo-body">
        <div class="demo-title-row">
          <h3>${demo.title}</h3>
          <span class="card-arrow">${arrowIcon}</span>
        </div>
        <p>${demo.description}</p>
        <div class="demo-card-footer">
          <ul class="demo-tags" aria-label="Topics">${tags}</ul>
          <span class="demo-cta">Open ${arrowIcon}</span>
        </div>
      </div>
    </a>`;
}

function render(): void {
  const visibleDemos = filterDemos(query, activeFilter);
  grid.innerHTML = visibleDemos.map(cardTemplate).join('');
  grid.hidden = visibleDemos.length === 0;
  emptyState.hidden = visibleDemos.length !== 0;
  resultCount.textContent = visibleDemos.length === demos.length
    ? `${demos.length} experiences`
    : `${visibleDemos.length} of ${demos.length} experiences`;
  clearSearch.hidden = query.length === 0;
}

function scheduleRender(): void {
  if (renderFrame !== 0) return;
  renderFrame = requestAnimationFrame(() => {
    renderFrame = 0;
    render();
  });
}

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter ?? 'all';
    if (!validFilters.has(filter)) return;
    activeFilter = filter as DemoFilter;
    filterButtons.forEach(item => {
      const selected = item === button;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    scheduleRender();
  });
});

search.addEventListener('input', () => {
  query = search.value;
  scheduleRender();
});

clearSearch.addEventListener('click', () => {
  query = '';
  search.value = '';
  search.focus();
  scheduleRender();
});
	emptyState.querySelector('button')?.addEventListener('click', () => {
  query = '';
  search.value = '';
  activeFilter = 'all';
  filterButtons.forEach(item => {
    const selected = item.dataset.filter === 'all';
    item.classList.toggle('active', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  scheduleRender();
  search.focus();
});

document.addEventListener('keydown', event => {
  const target = event.target as HTMLElement | null;
  const isTyping = target?.matches('input, textarea, select, [contenteditable="true"]');
  if (event.key === '/' && !isTyping) {
    event.preventDefault();
    search.focus();
  } else if (event.key === 'Escape' && document.activeElement === search) {
    query = '';
    search.value = '';
    scheduleRender();
  }
});

document.querySelectorAll<HTMLElement>('[data-demo-count]').forEach(element => {
  element.textContent = String(demos.length);
});
const year = document.querySelector<HTMLSpanElement>('#year');
if (year) year.textContent = String(new Date().getFullYear());

render();
