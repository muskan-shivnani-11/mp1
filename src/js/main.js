/* Your JS here. */

/* ========= Base ========= */
console.log('Hello Gift Plaza!');
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ========= Navbar resize (#4) ========= */
const header = document.getElementById('site-header');
const SCROLL_MARGIN = 80; 

function applyShrink() {
  const shouldShrink = window.scrollY > 10; // shrink once user leaves the very top
  document.body.classList.toggle('shrink', shouldShrink);
}
window.addEventListener('scroll', applyShrink, { passive: true });
window.addEventListener('load', applyShrink);

/* ========= Navbar: turn solid after leaving the hero ========= */
function applyHeaderAppearance() {
  const pastHero = window.scrollY > window.innerHeight * 0.6;
  header?.classList.toggle('scrolled', pastHero);
}
window.addEventListener('scroll', applyHeaderAppearance, { passive: true });
window.addEventListener('load', applyHeaderAppearance);

/* ========= Position Indicator (robust, accounts for shrinking header) ========= */
const navLinks = Array.from(document.querySelectorAll('header nav a'));

// Map each nav link to its target element
let navMap = [];
function buildNavMap() {
  navMap = navLinks
    .map(a => ({ a, el: document.querySelector(a.getAttribute('href')) }))
    .filter(x => !!x.el);
}
buildNavMap();

function setActive(linkEl) {
  navLinks.forEach(a => a.classList.remove('is-active'));
  if (linkEl) linkEl.classList.add('is-active');
}

function updateActiveLink() {
  if (!navMap.length) return;

  const headerH = header ? header.getBoundingClientRect().height : 0;

  const probeY = window.scrollY + Math.max(headerH, SCROLL_MARGIN) + 1;

  const doc = document.documentElement;
  if (Math.ceil(window.innerHeight + window.scrollY) >= doc.scrollHeight) {
    setActive(navMap[navMap.length - 1].a);
    return;
  }

  let active = null;
  for (let i = 0; i < navMap.length; i++) {
    const el = navMap[i].el;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (probeY >= top && probeY < bottom) { active = navMap[i].a; break; }
  }

  if (!active) {
    for (let i = navMap.length - 1; i >= 0; i--) {
      if (navMap[i].el.offsetTop <= probeY) { active = navMap[i].a; break; }
    }
  }

  setActive(active);
}

// efficient scroll handling
let ticking = false;
function onScrollOrResize() {
  if (!ticking) {
    requestAnimationFrame(() => { updateActiveLink(); ticking = false; });
    ticking = true;
  }
}
window.addEventListener('scroll', onScrollOrResize, { passive: true });
window.addEventListener('resize', () => { buildNavMap(); onScrollOrResize(); });
window.addEventListener('load', () => { buildNavMap(); updateActiveLink(); });


/* ========= Carousel (Testimonials) ========= */
const track = document.getElementById('carousel-track');
if (track) {
  const slides = Array.from(track.children);
  let index = 0;

  function go(to) {
    index = (to + slides.length) % slides.length; 
    track.style.transform = `translateX(-${index * 100}%)`;
  }

  const prev = document.querySelector('.carousel .prev');
  const next = document.querySelector('.carousel .next');
  prev?.addEventListener('click', () => go(index - 1));
  next?.addEventListener('click', () => go(index + 1));

  // optional swipe
  let startX = null;
  track.addEventListener('pointerdown', (e) => { startX = e.clientX; track.setPointerCapture(e.pointerId); });
  track.addEventListener('pointerup',   (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (dx > 40) go(index - 1);
    if (dx < -40) go(index + 1);
    startX = null;
  });

  go(0);
}

/* ========= Product Modal (Food / Drinks / Clearance) ========= */
const productModal = document.getElementById('product-modal');
const productTitle = document.getElementById('product-modal-title');
const productBody  = document.getElementById('product-modal-body');

const modalData = {
  food: {
    title: "Food Bites",
    items: [
      { img: "assets/cookie.png", label: "Cookie Box" },
      { img: "assets/savory.png", label: "Savory Mix" },
      { img: "assets/choco-bites.png", label: "Choco Bites" },
    ]
  },
  drinks: {
    title: "Drink Bites",
    items: [
      { img: "assets/soda.png", label: "Soda Minis" },
      { img: "assets/iced-tea.png", label: "Iced Tea Pack" },
      { img: "assets/sparkling-water.png", label: "Sparkling Water" },
    ]
  },
  clearance: {
    title: "Clearance Sale",
    items: [
      { img: "assets/mug.png", label: "Last-Season Mug" },
      { img: "assets/gift-set.png", label: "Gift Wrap Set" },
      { img: "assets/notebook.png", label: "Notebook Duo" },
    ]
  }
};

function openModal(el)  { el?.setAttribute('aria-hidden', 'false'); }
function closeModal(el) { el?.setAttribute('aria-hidden', 'true'); }

function openProductCategory(key) {
  const data = modalData[key];
  if (!data) return;

  productTitle.textContent = data.title;

  const cards = data.items.map(i => `
    <div class="modal-card">
      <img src="${i.img}" alt="${i.label}">
      <p>${i.label}</p>
    </div>
  `).join('');

  productBody.innerHTML = `<div class="modal-grid">${cards}</div>`;
  openModal(productModal);
}

// Open from the three feature buttons
document.querySelectorAll('.feature-more').forEach(btn => {
  btn.addEventListener('click', () => openProductCategory(btn.dataset.category));
});

document.querySelectorAll('#gallery .gallery-tile').forEach(tile => {
  tile.addEventListener('click', () => openProductCategory(tile.dataset.category));
});

// Close when clicking X (or the icon inside it) OR backdrop
productModal?.addEventListener('click', (e) => {
  const clickedClose = e.target.closest('[data-close]');
  const clickedBackdrop = e.target.classList.contains('modal__backdrop');
  if (clickedClose || clickedBackdrop) closeModal(productModal);
});

// Close on Escape
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal(productModal);
});
