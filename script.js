// Enhanced scroll animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, observerOptions);

// Observe all animation elements
document.querySelectorAll('.fade-up, .fade-left, .fade-right, .scale-in').forEach(el => {
  observer.observe(el);
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Navbar scroll animation: blur, background, shadow, and compact height
window.addEventListener('scroll', function() {
  const header = document.querySelector('header');
  if (!header) return;
  if (window.scrollY > 10) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
});

// Lightbox for project images
document.addEventListener('DOMContentLoaded', function () {
  // Theme: init and toggle
  const body = document.body;
  const themeToggle = document.getElementById('theme-toggle');
  const themeToggleMobile = document.getElementById('theme-toggle-mobile');
  const iconMoon = document.getElementById('icon-moon');
  const iconSun = document.getElementById('icon-sun');
  const iconMoonMobile = document.getElementById('icon-moon-mobile');
  const iconSunMobile = document.getElementById('icon-sun-mobile');

  function applyIconState(isDark) {
    if (iconMoon && iconSun) {
      iconMoon.classList.toggle('hidden', isDark);
      iconSun.classList.toggle('hidden', !isDark);
    }
    if (iconMoonMobile && iconSunMobile) {
      iconMoonMobile.classList.toggle('hidden', isDark);
      iconSunMobile.classList.toggle('hidden', !isDark);
    }
    // Refresh Lucide after icon visibility changes
    if (window.lucide?.createIcons) {
      window.lucide.createIcons();
    }
  }

  function setTheme(theme) {
    const isDark = theme === 'dark';
    body.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    applyIconState(isDark);
  }

  // Detect initial theme from localStorage or OS
  const storedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  setTheme(storedTheme ? storedTheme : (prefersDark ? 'dark' : 'light'));

  themeToggle?.addEventListener('click', () => {
    setTheme(body.classList.contains('dark') ? 'light' : 'dark');
  });

  themeToggleMobile?.addEventListener('click', () => {
    setTheme(body.classList.contains('dark') ? 'light' : 'dark');
  });
  const lightbox = document.getElementById('image-lightbox');
  const lightboxImg = document.getElementById('image-lightbox-img');
  const lightboxCaption = document.getElementById('image-lightbox-caption');
  const lightboxClose = document.getElementById('image-lightbox-close');

  if (!lightbox || !lightboxImg) return;

  // Open on any project card image or zoom overlay trigger
  function openFromCard(card) {
    const img = card.querySelector('img');
    if (!img) return;
    lightboxImg.src = img.src;
    const title = card.querySelector('h3')?.textContent || '';
    const subtitle = card.querySelector('p')?.textContent || '';
    lightboxCaption.textContent = [title, subtitle].filter(Boolean).join(' — ');
    lightbox.classList.add('show');
  }

  document.querySelectorAll('#projects .group').forEach((card) => {
    const img = card.querySelector('img');
    if (img) img.style.cursor = 'pointer';
    img?.addEventListener('click', () => openFromCard(card));
    card.querySelector('.project-zoom-trigger')?.addEventListener('click', () => openFromCard(card));
    card.querySelector('.project-zoom-trigger')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openFromCard(card);
      }
    });
  });

  // Close controls
  function closeLightbox() {
    lightbox.classList.remove('show');
    lightboxImg.classList.remove('zoomed');
    lightboxImg.style.transform = 'translate(0,0) scale(1)';
  }
  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // Zoom & drag
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let currentX = 0;
  let currentY = 0;

  function updateTransform(scale) {
    lightboxImg.style.transform = `translate(${currentX}px, ${currentY}px) scale(${scale})`;
  }

  let zoomed = false;
  const ZOOM_SCALE = 2.5;
  lightboxImg.addEventListener('click', () => {
    zoomed = !zoomed;
    lightboxImg.classList.toggle('zoomed', zoomed);
    if (!zoomed) {
      currentX = 0; currentY = 0;
      updateTransform(1);
    } else {
      updateTransform(ZOOM_SCALE);
    }
  });

  function onPointerDown(e) {
    if (!zoomed) return;
    isDragging = true;
    startX = (e.clientX || e.touches?.[0]?.clientX) - currentX;
    startY = (e.clientY || e.touches?.[0]?.clientY) - currentY;
    e.preventDefault();
  }
  function onPointerMove(e) {
    if (!isDragging) return;
    const x = e.clientX || e.touches?.[0]?.clientX;
    const y = e.clientY || e.touches?.[0]?.clientY;
    currentX = x - startX;
    currentY = y - startY;
    updateTransform(ZOOM_SCALE);
  }
  function onPointerUp() {
    isDragging = false;
  }

  lightboxImg.addEventListener('mousedown', onPointerDown);
  lightboxImg.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);

  lightboxImg.addEventListener('touchstart', onPointerDown, { passive: false });
  lightboxImg.addEventListener('touchmove', onPointerMove, { passive: false });
  window.addEventListener('touchend', onPointerUp);
});
