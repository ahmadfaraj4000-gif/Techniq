// The static header supplies the destinations for the full-screen mobile menu.
(() => {
  const header = document.querySelector('.studio-header');
  const toggle = header.querySelector('.studio-toggle');
  const menu = document.createElement('dialog');
  menu.id = 'studio-menu';
  menu.className = 'studio-menu';
  menu.setAttribute('aria-label', 'Main menu');
  menu.innerHTML = '<div class="studio-menu-top"><button type="button" class="studio-x" aria-label="Close menu"></button></div><div class="studio-menu-scroll"></div>';
  const close = menu.querySelector('button');
  const content = menu.querySelector('.studio-menu-scroll');
  menu.firstElementChild.prepend(header.querySelector('img').cloneNode());
  const nav = header.querySelector('nav').cloneNode(true);
  nav.className = '';
  const home = document.createElement('a');
  home.href = header.querySelector('.studio-brand').href;
  home.textContent = 'Home';
  nav.prepend(home);
  content.append(nav);
  header.querySelectorAll('.studio-book, .studio-social').forEach(link => content.append(link.cloneNode(true)));
  content.insertAdjacentHTML('beforeend', '<p class="menu-credit"><span>POWERED BY</span> <a href="https://reimagebs.com" target="_blank" rel="noopener noreferrer">REIMAGE</a></p>');
  document.body.append(menu);

  function alignClose() {
    const rect = toggle.getBoundingClientRect();
    menu.style.setProperty('--x', rect.left + rect.width / 2 + 'px');
    menu.style.setProperty('--y', rect.top + rect.height / 2 + 'px');
  }
  function dismiss() {
    menu.close();
    document.documentElement.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus({preventScroll:true});
    window.removeEventListener('resize', resizeMenu);
  }
  function resizeMenu() {
    if (getComputedStyle(toggle).display === 'none') dismiss();
    else alignClose();
  }
  toggle.addEventListener('click', () => {
    alignClose();
    menu.showModal();
    document.documentElement.classList.add('menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    close.focus({preventScroll:true});
    window.addEventListener('resize', resizeMenu);
  });
  close.addEventListener('click', dismiss);
  menu.addEventListener('cancel', event => {event.preventDefault(); dismiss()});
  menu.addEventListener('click', event => {if (event.target.closest('a')) dismiss()});
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const last = content.querySelector('.menu-credit a');
    if (event.shiftKey && document.activeElement === close) {event.preventDefault(); last.focus()}
    else if (!event.shiftKey && document.activeElement === last) {event.preventDefault(); close.focus()}
  });

  const floatingBook = document.querySelector('.floating-book-btn');
  if (floatingBook && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      floatingBook.hidden = entry.isIntersecting;
    }).observe(document.querySelector('.studio-footer'));
  }

  const compactFooter = matchMedia('(max-width:640px)');
  const groups = document.querySelectorAll('.studio-groups details');
  function adaptFooter() {
    for (const group of groups) {
      group.open = !compactFooter.matches;
      group.querySelector('summary').tabIndex = compactFooter.matches ? 0 : -1;
    }
  }
  for (const group of groups) {
    group.querySelector('summary').addEventListener('click', event => {
      if (!compactFooter.matches) event.preventDefault();
    });
  }
  adaptFooter();
  compactFooter.addEventListener('change', adaptFooter);
  document.querySelector('[data-year]').textContent = new Date().getFullYear();

  function read(key) {try {return localStorage.getItem(key)} catch {return null}}
  function save(key,value) {try {localStorage.setItem(key,value)} catch {/* Storage can be disabled. */}}
  const consent = document.createElement('aside');
  consent.className = 'studio-consent';
  consent.setAttribute('aria-label', 'Cookie choices');
  consent.innerHTML = '<p>We use browser storage for your cart, first-visit offer and cookie choice. We use no optional analytics or advertising cookies. <a href="cookie-policy.html">Cookie policy</a></p><div class="studio-choices"><button class="studio-choice" data-choice="accepted">Accept optional</button><button class="studio-choice" data-choice="essential-only">Reject optional</button></div>';
  const settings = document.querySelector('.studio-footer a[href$="#settings"]');
  let returnTo = null;
  function showChoices() {
    consent.hidden = false;
    for (const button of consent.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.choice === read('techniqCookieConsent')));
    }
  }
  consent.hidden = Boolean(read('techniqCookieConsent'));
  document.body.append(consent);
  new ResizeObserver(() => {
    document.body.style.setProperty('--consent-height', consent.hidden ? '0px' : consent.offsetHeight + 24 + 'px');
  }).observe(consent);
  settings.addEventListener('click', event => {
    event.preventDefault();
    returnTo = settings;
    showChoices();
    consent.querySelector('button').focus({preventScroll:true});
  });
  consent.addEventListener('click', event => {
    const button = event.target.closest('[data-choice]');
    if (!button) return;
    save('techniqCookieConsent', button.dataset.choice);
    consent.hidden = true;
    returnTo?.focus({preventScroll:true});
    returnTo = null;
    showOffer();
  });

  // Give each first-visit prompt its own turn, including on resumed visits.
  const promo = document.querySelector('#skinResetModal');
  function showOffer() {
    if (!promo || !consent.hidden || read('techniqSkinResetPromoSeen') || menu.open) return;
    save('techniqSkinResetPromoSeen','shown');
    promo.classList.add('active');
    promo.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    promo.querySelector('button').focus({preventScroll:true});
  }
  function closeOffer() {
    promo.classList.remove('active');
    promo.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
    toggle.offsetWidth ? toggle.focus({preventScroll:true}) : header.querySelector('.studio-book, .shop-header-cart').focus({preventScroll:true});
  }
  if (promo) {
    promo.addEventListener('click', event => {if (event.target === promo || event.target.closest('[data-skin-reset-close]')) closeOffer()});
    promo.addEventListener('keydown', event => {if (event.key === 'Escape') closeOffer()});
    setTimeout(showOffer, 900);
  }

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  function reveal(node, immediate = false) {
    if (immediate) node.classList.remove('studio-reveal');
    node.classList.remove('studio-pending');
    observer.unobserve(node);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) reveal(entry.target);
  }, {threshold:0.12, rootMargin:'0px 0px -8% 0px'});
  const candidates = document.querySelectorAll('main h2, section h2, section > p, .service-card, .service-box, .package-card, .testimonial-card, .content-card > p, .gallery-grid > *, .product-card');
  for (const node of candidates) {
    if (node.closest('form,nav,dialog,.booking-step,.studio-pending') || node.querySelector('form,button,input') || node.offsetHeight > innerHeight * .85 || !node.offsetHeight) continue;
    if (node.getBoundingClientRect().top < innerHeight) continue;
    const siblings = Array.from(node.parentElement.children);
    const stagger = node.matches('h2,p') ? 0 : siblings.indexOf(node) % 3 * 90;
    node.style.setProperty('--delay',stagger+'ms');
    node.classList.add('studio-reveal','studio-pending');
    observer.observe(node);
  }
  document.addEventListener('focusin', event => {
    const node = event.target.closest('.studio-pending');
    if (node) reveal(node,true);
  });
})();
