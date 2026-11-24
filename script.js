document.documentElement.classList.add('motion-ready');

document.querySelectorAll(
  'main h1, main h2, main h3, main p, main article, main .eyebrow, main .button, footer'
).forEach((element, index) => {
  if (!element.closest('.reveal') && !element.classList.contains('reveal')) {
    element.classList.add('scroll-reveal');
    element.style.setProperty('--reveal-delay', `${Math.min((index % 5) * 65, 260)}ms`);
  }
});

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pageLoader = document.createElement('div');
pageLoader.className = 'page-loader';
pageLoader.setAttribute('aria-hidden', 'true');
pageLoader.innerHTML = '<div class="page-loader-content"><span class="page-loader-rule"></span><span class="page-loader-name">KEY CEE <small>CONSTRUCTIONS</small></span><span class="page-loader-caption">BUILDING EXCELLENCE</span></div>';
document.body.appendChild(pageLoader);

function beginPageEntrance() {
  if (prefersReducedMotion) {
    pageLoader.remove();
  } else {
    document.body.classList.add('page-ready');
    window.setTimeout(() => {
      pageLoader.classList.add('is-leaving');
      window.setTimeout(() => pageLoader.remove(), 900);
    }, 420);
  }
}

requestAnimationFrame(beginPageEntrance);

const heroVideo = document.querySelector('.hero-video');
if (heroVideo && !prefersReducedMotion) {
  heroVideo.addEventListener('playing', () => heroVideo.classList.add('is-playing'), { once: true });
  heroVideo.addEventListener('error', () => {
    console.warn('Hero video could not load; the image fallback remains visible.');
  }, { once: true });

  const playback = heroVideo.play();
  if (playback) {
    playback.catch(error => {
      console.warn('Hero video autoplay was unavailable; the image fallback remains visible.', error);
    });
  }
}

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('.nav-menu');
const navLinks = [...document.querySelectorAll('.nav-menu a')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function updateHeader() {
  header.classList.toggle('is-stuck', window.scrollY > 24);
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

function closeMenu() {
  navMenu.classList.remove('is-open');
  header.classList.remove('menu-open');
  document.body.classList.remove('menu-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation menu');
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
  navMenu.classList.toggle('is-open', !isOpen);
  header.classList.toggle('menu-open', !isOpen);
  document.body.classList.toggle('menu-open', !isOpen);
});
navLinks.forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
    closeMenu();
    menuToggle.focus();
    return;
  }

  if (event.key === 'Tab' && navMenu.classList.contains('is-open')) {
    const focusableItems = [menuToggle, ...navLinks, document.querySelector('.nav-call')].filter(Boolean);
    const firstItem = focusableItems[0];
    const lastItem = focusableItems[focusableItems.length - 1];

    if (event.shiftKey && document.activeElement === firstItem) {
      event.preventDefault();
      lastItem.focus();
    } else if (!event.shiftKey && document.activeElement === lastItem) {
      event.preventDefault();
      firstItem.focus();
    }
  }
});
document.addEventListener('click', event => {
  if (!header.contains(event.target)) closeMenu();
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 760) closeMenu();
}, { passive: true });

const revealItems = document.querySelectorAll('.reveal, .scroll-reveal');
revealItems.forEach((item, index) => {
  if (!item.style.getPropertyValue('--reveal-delay')) {
    item.style.setProperty('--reveal-delay', `${Math.min((index % 4) * 90, 270)}ms`);
  }
});

if ('IntersectionObserver' in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}

const visualContainers = document.querySelectorAll(
  '.project-image, .service-card-image, .about-story-image, .service-detail-image, .work-image, .contact-location-card, .insight-image'
);
visualContainers.forEach(container => container.classList.add('image-reveal'));

const visualRevealObserver = 'IntersectionObserver' in window && !reducedMotion
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          visualRevealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 })
  : null;

visualContainers.forEach(container => {
  if (visualRevealObserver) visualRevealObserver.observe(container);
  else container.classList.add('is-visible');
});

const statValues = document.querySelectorAll('.stat strong');
if ('IntersectionObserver' in window && !reducedMotion) {
  const statObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      statObserver.unobserve(element);
      const match = element.textContent.trim().match(/^(\d+)/);
      if (!match) return;
      const target = Number(match[1]);
      const suffix = element.textContent.trim().slice(match[1].length);
      const start = performance.now();
      const duration = 900;

      function count(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) requestAnimationFrame(count);
      }
      requestAnimationFrame(count);
    });
  }, { threshold: 0.6 });
  statValues.forEach(value => statObserver.observe(value));
}

if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
  const parallaxImages = [...document.querySelectorAll(
    '.about-story-image img'
  )];
  let parallaxFrame = 0;

  function updateParallax() {
    parallaxFrame = 0;
    parallaxImages.forEach(image => {
      const rect = image.parentElement.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      const offset = Math.max(-8, Math.min(8, (progress - 0.5) * 16));
      image.style.transform = `translateY(${offset}px) scale(1.025)`;
    });
  }

  window.addEventListener('scroll', () => {
    if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateParallax);
  }, { passive: true });
  updateParallax();
}

const currentYear = document.getElementById('current-year');
if (currentYear) currentYear.textContent = new Date().getFullYear();

const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
if (contactForm && formStatus) {
  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    const formData = new FormData(contactForm);
    const name = formData.get('name').trim();
    const email = formData.get('email').trim();
    const phone = formData.get('phone').trim() || 'Not provided';
    const service = formData.get('service');
    const message = formData.get('message').trim();
    const subject = `New project enquiry from ${name}`;
    const body = [
      'New project enquiry',
      '',
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Service: ${service}`,
      '',
      'Project details:',
      message
    ].join('\n');

    formStatus.textContent = 'Opening your email app so you can send the enquiry.';
    formStatus.classList.remove('form-status-warning');
    window.location.href = `mailto:keyceeconstructionskc@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

document.querySelectorAll('.strength-list, .values-list').forEach(list => {
  const items = [...list.querySelectorAll('.accordion-item')];

  items.forEach(item => {
    const button = item.querySelector('.accordion-toggle');
    if (!button) return;

    button.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      items.forEach(otherItem => {
        otherItem.classList.remove('is-open');
        const otherButton = otherItem.querySelector('.accordion-toggle');
        if (otherButton) {
          otherButton.setAttribute('aria-expanded', 'false');
          otherButton.querySelector('.plus').textContent = '+';
        }
      });

      if (willOpen) {
        item.classList.add('is-open');
        button.setAttribute('aria-expanded', 'true');
        button.querySelector('.plus').textContent = '−';
      }
    });
  });
});

const filterButtons = [...document.querySelectorAll('.filter-button[data-filter]')];
const workCards = [...document.querySelectorAll('.work-card[data-category]')];
filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(filterButton => {
      const selected = filterButton === button;
      filterButton.classList.toggle('is-selected', selected);
      filterButton.setAttribute('aria-pressed', String(selected));
    });
    workCards.forEach(card => {
      card.hidden = filter !== 'all' && card.dataset.category !== filter;
    });
  });
});
