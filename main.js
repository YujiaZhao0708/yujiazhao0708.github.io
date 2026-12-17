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
