/* The guide remains fully readable without JavaScript. No saved or remote data. */
(() => {
  'use strict';
  const sections = [...document.querySelectorAll('main section[id]')];
  const links = [...document.querySelectorAll('.contents nav a')];
  const contents = document.querySelector('.contents');
  const search = document.querySelector('#guide-search');
  const results = document.querySelector('#search-results');
  const status = document.querySelector('#search-status');
  const clear = document.querySelector('#search-clear');
  const normalise = value => value.toLocaleLowerCase('en-GB').normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

  if (window.matchMedia) {
    const narrow = window.matchMedia('(max-width: 800px)');
    if (narrow.matches) contents.open = false;
    const expandDesktopContents = event => { if (!event.matches) contents.open = true; };
    if (narrow.addEventListener) narrow.addEventListener('change', expandDesktopContents);
    window.addEventListener('pagehide', () => {
      if (narrow.removeEventListener) narrow.removeEventListener('change', expandDesktopContents);
    });
    window.addEventListener('pageshow', event => {
      if (event.persisted && narrow.addEventListener) narrow.addEventListener('change', expandDesktopContents);
    });
  }

  // Preserve table labels when the mobile layout stacks cells; no content is lost.
  document.querySelectorAll('table').forEach(table => {
    const headers = [...table.querySelectorAll('thead th')].map(cell => cell.textContent.trim());
    table.querySelectorAll('tbody tr').forEach(row => {
      [...row.children].forEach((cell, index) => {
        if (cell.tagName === 'TD') cell.dataset.label = headers[index] || '';
      });
    });
  });

  const setCurrent = id => links.forEach(link => {
    if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const scrollToSection = id => {
    const target = document.getElementById(id);
    if (!target) return;
    setCurrent(id);
    const heading = target.querySelector('h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  };
  links.forEach(link => link.addEventListener('click', () => scrollToSection(link.getAttribute('href').slice(1))));
  window.addEventListener('hashchange', () => scrollToSection(location.hash.slice(1)));
  setCurrent(location.hash.slice(1) || sections[0].id);

  if ('IntersectionObserver' in window) {
    const visible = new Map();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => visible.set(entry.target.id, entry.isIntersecting));
      const first = sections.find(section => visible.get(section.id));
      if (first) setCurrent(first.id);
    }, { rootMargin: '-12% 0px -55% 0px', threshold: 0 });
    sections.forEach(section => observer.observe(section));
    window.addEventListener('pagehide', () => observer.disconnect());
    window.addEventListener('pageshow', event => {
      if (event.persisted) sections.forEach(section => observer.observe(section));
    });
  }

  const searchable = sections.map(section => ({
    id: section.id,
    title: section.querySelector('h2').textContent.trim(),
    label: section.querySelector('.section-label').textContent.trim().replace(/\s+/g, ' '),
    // Do not expose the closed spoiler synopsis in search snippets or matches.
    text: normalise(section.dataset.search + ' ' + [...section.querySelectorAll('h2,h3,h4,p,td,th,li,summary')].filter(node => !node.closest('.spoiler')).map(node => node.textContent).join(' '))
  }));
  function updateSearch() {
    const query = normalise(search.value.trim());
    results.replaceChildren();
    clear.hidden = !query;
    results.hidden = !query;
    if (!query) { status.textContent = ''; return; }
    const words = query.split(/\s+/).filter(Boolean);
    const matches = searchable.filter(section => words.every(word => section.text.includes(word)));
    status.textContent = matches.length ? `${matches.length} matching ${matches.length === 1 ? 'section' : 'sections'}.` : 'No matching sections. Try “controls”, “story” or “save”.';
    matches.forEach(section => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      const label = document.createElement('span');
      link.href = '#' + section.id;
      link.textContent = section.title;
      label.textContent = section.label;
      link.append(label);
      link.addEventListener('click', () => scrollToSection(section.id));
      item.append(link);
      results.append(item);
    });
  }
  search.addEventListener('input', updateSearch);
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape') { search.value = ''; updateSearch(); }
  });
  document.querySelector('.search').addEventListener('submit', event => {
    event.preventDefault();
    const first = results.querySelector('a');
    if (first) { location.hash = first.getAttribute('href'); scrollToSection(first.getAttribute('href').slice(1)); }
  });
  clear.addEventListener('click', () => { search.value = ''; updateSearch(); search.focus(); });
  document.querySelector('#print-guide').addEventListener('click', () => window.print());
})();
