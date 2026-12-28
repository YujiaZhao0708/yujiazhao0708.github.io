'use strict';
const navToggle = document.querySelector('.toggle');
const moreLinks = document.querySelector('#extra-nav');
navToggle.hidden = false;
function closeMenu() {
  navToggle.setAttribute('aria-expanded', 'false');
}
navToggle.addEventListener('click', () => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!expanded));
});
document.addEventListener('click', event => {
  if (!navToggle.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    navToggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!moreLinks.contains(event.target) && event.target !== navToggle) closeMenu();
});
window.matchMedia('(min-width: 800px)').addEventListener('change', closeMenu);

const viewer = document.querySelector('#image-viewer');
const figure = viewer.querySelector('img');
const caption = viewer.querySelector('h2');
if (typeof viewer.showModal === 'function') {
  document.querySelectorAll('.paper-figure').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      figure.src = link.href;
      figure.alt = link.querySelector('img').alt;
      figure.classList.remove('zoom');
      caption.textContent = link.closest('article').querySelector('h3').textContent;
      viewer.showModal();
      figure.parentElement.scrollTo(0,0);
    });
  });
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  figure.addEventListener('click', event => {
    const rect = figure.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    if (figure.classList.toggle('zoom')) {
      const pane = figure.parentElement;
      pane.scrollTo(x * figure.offsetWidth - pane.clientWidth / 2, y * figure.offsetHeight - pane.clientHeight / 2);
    }
  });
}

// Keep news links working even when the target is outside the active filter.
const publications = document.querySelector('#selected-publications');
const filters = Array.from(publications.querySelectorAll('[data-filter]'));
const papers = Array.from(publications.querySelectorAll('article[data-venue]'));
const matches = (paper, key) => key === 'all' || (key === 'first'
  ? paper.hasAttribute('data-first') || paper.hasAttribute('data-advisor-first')
  : paper.dataset.venue === key);
function showPapers(key) {
  const visible = papers.filter(item => matches(item, key));
  for (const item of papers) item.hidden = !visible.includes(item);
  for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.filter === key));
  document.querySelector('#pub-status').textContent =
    'Showing ' + visible.length + ' of ' + papers.length + ' papers.';
}
for (const filter of filters) {
  const key = filter.dataset.filter;
  const count = papers.filter(paper => matches(paper, key)).length;
  if (key === 'first') {
    const advisorFirst = papers.filter(paper => paper.hasAttribute('data-advisor-first')).length;
    filter.textContent = 'First author (' + count + ')';
    filter.title = advisorFirst
      ? (count - advisorFirst) + ' as first author, ' + advisorFirst + ' as first student author (advisor listed first).'
      : 'First-author publications';
  } else {
    filter.textContent = filter.textContent.replace(/\(\d+\)$/, '(' + count + ')');
  }
  filter.addEventListener('click', () => {
    if (location.hash === '#preprints' || papers.some(item => '#' + item.id === location.hash)) {
      history.replaceState(null, '', '#selected-publications');
    }
    showPapers(key);
    publications.scrollIntoView({block: "start"});
  });
}
function revealLinkedPaper(hash, scroll) {
  // Old links to the separate section now open its filter in the unified list.
  if (hash === '#preprints') {
    showPapers('preprint');
    publications.scrollIntoView({block: 'start'});
    return;
  }
  const paper = papers.find(item => '#' + item.id === hash);
  if (paper && paper.hidden) {
    showPapers('all');
    if (scroll) paper.scrollIntoView({block: 'start'});
  } else if (hash === '#selected-publications') {
    showPapers('all');
  }
}
document.addEventListener('click', event => {
  const anchor = event.target.closest('a[href^="#"]');
  if (anchor && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    revealLinkedPaper(anchor.hash, false);
  }
});
window.addEventListener('hashchange', () => revealLinkedPaper(location.hash, true));
if (location.hash === '#preprints') revealLinkedPaper(location.hash, true);
