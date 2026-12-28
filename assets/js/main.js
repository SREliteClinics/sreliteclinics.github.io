/*==================== MOBILE NAVIGATION ====================*/
const navMenu = document.getElementById('nav-menu');
const navToggle = document.getElementById('nav-toggle');
const navToggleIcon = document.getElementById('nav-toggle-icon');
const navBackdrop = document.getElementById('nav-backdrop');
const navLinks = document.querySelectorAll('.nav__menu a');

function setMenuState(isOpen) {
  if (!navMenu || !navToggle) return;
  navMenu.classList.toggle('nav__menu--open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  document.body.classList.toggle('nav-locked', isOpen);
  if (navBackdrop) {
    navBackdrop.classList.toggle('is-open', isOpen);
  }
  if (navToggleIcon) {
    navToggleIcon.classList.toggle('ri-menu-3-line', !isOpen);
    navToggleIcon.classList.toggle('ri-close-line', isOpen);
  }
}

if (navToggle) {
  navToggle.addEventListener('click', () => {
    if (!navMenu) return;
    const isOpen = navMenu.classList.contains('nav__menu--open');
    setMenuState(!isOpen);
  });
}

if (navBackdrop) {
  navBackdrop.addEventListener('click', () => setMenuState(false));
}

navLinks.forEach((link) => {
  link.addEventListener('click', () => setMenuState(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navMenu?.classList.contains('nav__menu--open')) {
    setMenuState(false);
  }
});

/*==================== STICKY HEADER SCROLL STYLE ====================*/
const header = document.getElementById('header');
function onScrollHeader() {
  if (!header) return;
  header.classList.toggle('header--scroll', window.scrollY >= 40);
}
window.addEventListener('scroll', onScrollHeader, { passive: true });
onScrollHeader();

/*==================== ACTIVE NAV LINK ON SCROLL ====================*/
const sections = document.querySelectorAll('section[id]');
const sectionLinks = document.querySelectorAll('.nav__link');

function updateActiveLink() {
  const scrollPos = window.scrollY + 140;
  let currentId = 'hero';

  sections.forEach((section) => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    if (scrollPos >= top && scrollPos < top + height) {
      currentId = section.getAttribute('id');
    }
  });

  sectionLinks.forEach((link) => {
    const href = link.getAttribute('href');
    link.classList.toggle('active-link', href === `#${currentId}`);
  });
}

window.addEventListener('scroll', updateActiveLink, { passive: true });
updateActiveLink();

/*==================== CURRENT YEAR ====================*/
const yearSpan = document.getElementById('year');
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

/*==================== SERVICE PROGRAM FILTER TABS ====================*/
const filterTabs = document.querySelectorAll('.filter-tab');
const serviceCards = document.querySelectorAll('.service-card');

filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const selected = tab.dataset.filter;

    filterTabs.forEach((t) => {
      const isSelected = t === tab;
      t.classList.toggle('is-active', isSelected);
      t.setAttribute('aria-selected', String(isSelected));
    });

    serviceCards.forEach((card) => {
      const categories = (card.dataset.category || '').split(' ');
      const matches = selected === 'all' || categories.includes(selected);
      card.classList.toggle('is-hidden', !matches);
      if (matches) {
        card.classList.add('is-visible');
      }
    });
  });
});

/*==================== SMOOTH SCROLL REVEAL (ONCE) ====================*/
const revealElements = document.querySelectorAll('.reveal');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealElements.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach((el, index) => {
    // Tiny staggered delay for sibling cards inside the same grid
    if (el.parentElement && el.parentElement.children.length > 1) {
      const siblingIndex = Array.from(el.parentElement.children).indexOf(el);
      const delay = Math.min(siblingIndex * 70, 280);
      el.style.transitionDelay = `${delay}ms`;
    }
    revealObserver.observe(el);
  });
}

/*==================== SHARE APP QR CODE (WHATSAPP, INSTA, MAIL, ETC.) ====================*/
async function shareAppQR(btn) {
  const qrUrl = 'assets/img/sr-elite-app-qr.png';
  const shareUrl = 'https://sreliteclinics.github.io/download.html#download-now';
  const shareTitle = 'SR Elite Clinic Android App';
  const shareText =
    'SR Elite Child Development & Therapy Center App\n\n' +
    'Download Now (Direct Link):\n' +
    shareUrl +
    '\n\nOr scan the attached QR code to open the Download page.';

  const originalHtml = btn ? btn.innerHTML : '';
  if (btn) btn.disabled = true;

  try {
    // Always copy the Download Now link as well so it's ready to paste in any app (e.g. Instagram DMs)
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }

    // 1. Best experience: share QR image + clickable Download Now link via native Share Sheet
    const resp = await fetch(qrUrl);
    const blob = await resp.blob();
    const file = new File([blob], 'sr-elite-app-qr.png', { type: 'image/png' });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: shareUrl,
        files: [file],
      });
      return;
    }

    // 2. Fallback: share link + text via native Share Sheet without file
    if (navigator.share) {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: shareUrl,
      });
      return;
    }

    // 3. Desktop fallback: save QR image + copy link
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sr-elite-app-qr.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (btn) {
      btn.innerHTML = '<i class="ri-check-line"></i> QR & Link Ready!';
      setTimeout(() => {
        btn.innerHTML = originalHtml;
      }, 2500);
    }
  } catch (err) {
    // User cancelled share sheet — ignore quietly
  } finally {
    if (btn) btn.disabled = false;
  }
}

document.querySelectorAll('[data-share-qr]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    shareAppQR(btn);
  });
});

/*==================== SWIPER TESTIMONIAL SLIDER ====================*/
if (typeof Swiper !== 'undefined') {
  new Swiper('.testimonial-swiper', {
    loop: true,
    grabCursor: true,
    spaceBetween: 26,
    autoplay: {
      delay: 5500,
      disableOnInteraction: true,
      pauseOnMouseEnter: true,
    },
    pagination: {
      el: '.swiper-pagination',
      clickable: true,
    },
    navigation: {
      nextEl: '.testimonial-next',
      prevEl: '.testimonial-prev',
    },
    breakpoints: {
      0: {
        slidesPerView: 1,
      },
      768: {
        slidesPerView: 2,
      },
      1080: {
        slidesPerView: 3,
      },
    },
  });
}
