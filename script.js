/* ======================================================================
   عصر ملک-ایمان | رفتار رابط کاربری
   منوی واکنش‌گرا، هدر ثابت، نمایش هنگام اسکرول، املاک، فیلتر و پنل مدیران
   توجه: احراز هویت و ذخیره‌سازی این نسخه صرفاً نمایشی و مبتنی بر مرورگر است.
   ====================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nav = document.querySelector('.nav');
  const menuToggle = document.getElementById('menuToggle');
  const menuLinks = document.querySelectorAll('.menu__links a');

  /* منوی موبایل */
  function setMenu(open) {
    if (!nav || !menuToggle) return;
    nav.classList.toggle('is-open', open);
    root.classList.toggle('menu-lock', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
  }
  menuToggle?.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  menuLinks.forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.querySelectorAll('[data-admin-open]').forEach(button => button.addEventListener('click', () => {
    setMenu(false);
    openAdminModal();
  }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (nav?.classList.contains('is-open')) { setMenu(false); menuToggle?.focus(); }
      if (adminModal?.classList.contains('is-open')) closeAdminModal();
      if (propertyModal?.classList.contains('is-open')) closePropertyModal();
    }
  });
  window.matchMedia('(min-width: 1100px)').addEventListener('change', event => { if (event.matches) setMenu(false); });

  /* هدر همیشه در بالای صفحه باقی می‌ماند */
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    nav?.classList.toggle('is-stuck', y > 24);
    parallax(y);
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  const navAnchors = [...document.querySelectorAll('.nav__links a')];
  const sectionMap = navAnchors.map(a => ({ a, el: document.querySelector(a.getAttribute('href')) })).filter(x => x.el);
  if ('IntersectionObserver' in window && sectionMap.length) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const hit = sectionMap.find(x => x.el === entry.target);
        if (hit) hit.a.classList.toggle('is-current', entry.isIntersecting);
      });
    }, { rootMargin: '-42% 0px -50% 0px', threshold: 0 });
    sectionMap.forEach(item => spy.observe(item.el));
  }

  /* انیمیشن ورود بخش‌ها */
  const revealEls = document.querySelectorAll('[data-rv]');
  if ('IntersectionObserver' in window) {
    const targets = new Map();
    revealEls.forEach(el => {
      const host = el.parentElement?.classList.contains('ln') ? el.parentElement : el;
      if (!targets.has(host)) targets.set(host, []);
      targets.get(host).push(el);
    });
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          (targets.get(entry.target) || []).forEach(el => el.classList.add('in'));
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach((_, host) => io.observe(host));
  } else revealEls.forEach(el => el.classList.add('in'));

  const ready = () => root.classList.add('is-ready');
  if (document.fonts?.ready) Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 900))]).then(() => requestAnimationFrame(ready));
  else requestAnimationFrame(ready);

  /* پارالاکس محدود به هیرو و تصویر شاخص */
  const heroImg = document.querySelector('.hero__media img');
  const heroEl = document.querySelector('.hero');
  const sigEl = document.querySelector('.signature__fig');
  const sigImg = document.querySelector('.signature__img');
  function parallax(y) {
    if (reduceMotion.matches) return;
    if (heroImg && heroEl && y < heroEl.offsetHeight) heroImg.style.setProperty('--py', `${(y * 0.16).toFixed(1)}px`);
    if (sigEl && sigImg) {
      const rect = sigEl.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom > 0 && rect.top < vh) {
        const progress = (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2);
        sigImg.style.setProperty('--py', `${(progress * -rect.height * 0.07).toFixed(1)}px`);
      }
    }
  }
  onScroll();

  /* داده‌های نمایشی املاک */
  const STORAGE_KEY = 'asr-melk-iman-properties-v1';
  const seedProperties = [
    { id: 'p1', title: 'ویلای باغ‌دار در کتشال', city: 'لاهیجان', area: 'کتشال', kind: 'ویلا', deal: 'فروش', size: 253, rooms: 3, priceBillion: 25, image: 'images/property1.jpg', description: 'ویلای خوش‌نقشه با فضای باز و دسترسی مناسب', featured: true },
    { id: 'p2', title: 'زمین مناسب ساخت‌وساز در سوستان', city: 'لاهیجان', area: 'سوستان', kind: 'زمین', deal: 'فروش', size: 260, rooms: 0, priceBillion: 30, image: 'images/property2.jfif', description: 'زمین با موقعیت مناسب برای بررسی و سرمایه‌گذاری', featured: true },
    { id: 'p3', title: 'آپارتمان در محدوده مرکزی', city: 'لاهیجان', area: 'مرکز شهر', kind: 'آپارتمان', deal: 'فروش', size: 135, rooms: 2, priceBillion: 12, image: 'images/property3.jpeg', description: 'آپارتمان مسکونی با دسترسی به امکانات شهری', featured: true },
    { id: 'p4', title: 'ویلای کلاسیک با نمای خاص', city: 'لاهیجان', area: 'لاهیجان', kind: 'ویلا', deal: 'فروش', size: 230, rooms: 4, priceBillion: 50, image: 'images/property4.jfif', description: 'ویلای مستقل با نمای چشمگیر', featured: true },
    { id: 'p5', title: 'واحد مسکونی برای اجاره', city: 'لاهیجان', area: 'مرکز شهر', kind: 'آپارتمان', deal: 'اجاره', size: 90, rooms: 2, priceBillion: 2, image: 'images/property3.jpeg', description: 'نمونه آگهی اجاره', featured: false }
  ];

  function readProperties() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return seedProperties.map(item => ({ ...item }));
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : seedProperties.map(item => ({ ...item }));
    } catch (error) {
      console.warn('امکان خواندن داده‌های ذخیره‌شده وجود نداشت.', error);
      return seedProperties.map(item => ({ ...item }));
    }
  }
  let properties = readProperties();
  function saveProperties() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(properties)); return true; }
    catch (error) { console.error('ذخیره‌سازی آگهی‌ها انجام نشد.', error); return false; }
  }
  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }
  function safeImage(path) {
    const value = String(path || '').trim();
    return /^(\.\/)?images\/[a-zA-Z0-9._-]+$/.test(value) ? value.replace(/^\.\//, '') : 'images/property1.jpg';
  }
  function formatNumber(value) { return new Intl.NumberFormat('fa-IR').format(Number(value) || 0); }
  function toPersianDigits(value) {
    return String(value ?? '').replace(/[0-9]/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
  }
  function parseNumericInput(value) {
    const latin = String(value ?? '')
      .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
      .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
      .replace(/[٬,\s]/g, '')
      .replace(/[٫]/g, '.');
    if (!latin) return null;
    const parsed = Number(latin);
    return Number.isFinite(parsed) ? parsed : null;
  }
  document.querySelectorAll('[data-persian-number]').forEach(field => {
    field.value = toPersianDigits(field.value);
    field.addEventListener('input', () => {
      const cursor = field.selectionStart;
      field.value = toPersianDigits(field.value);
      if (cursor !== null) field.setSelectionRange(cursor, cursor);
    });
  });
  function priceText(property) {
    if (!Number(property.priceBillion)) return 'قیمت: توافقی';
    return `حدود ${formatNumber(property.priceBillion)} میلیارد تومان`;
  }
  function propertyMeta(property) {
    return `${property.city || '—'}${property.area ? `، ${property.area}` : ''}`;
  }
  function listingCard(property) {
    const propertyId = escapeHTML(property.id);
    return `<article class="listing-card" data-property-open="${propertyId}" tabindex="0" role="button" aria-label="مشاهده جزئیات ${escapeHTML(property.title)}">
      <button class="listing-card__image" type="button" aria-label="مشاهده جزئیات ${escapeHTML(property.title)}">
        <img src="${escapeHTML(safeImage(property.image))}" alt="${escapeHTML(property.title)}" loading="lazy" decoding="async">
        <span class="listing-card__deal">${escapeHTML(property.deal)}</span>
        ${property.featured ? '<span class="listing-card__featured">منتخب</span>' : ''}
      </button>
      <div class="listing-card__body">
        <p class="listing-card__location">${escapeHTML(propertyMeta(property))}</p>
        <h3>${escapeHTML(property.title)}</h3>
        <div class="listing-card__specs"><span>${escapeHTML(property.kind)}</span><span>${formatNumber(property.size)} متر</span>${Number(property.rooms) ? `<span>${formatNumber(property.rooms)} خواب</span>` : ''}</div>
        <p class="listing-card__description">${escapeHTML(property.description || 'برای دریافت جزئیات بیشتر با مجموعه تماس بگیرید.')}</p>
        <div class="listing-card__foot"><b>${escapeHTML(priceText(property))}</b><a href="tel:09113011459">تماس برای بازدید <span>←</span></a></div>
      </div>
    </article>`;
  }

  const listingGrid = document.getElementById('listingGrid');
  const listingCount = document.getElementById('listingCount');
  const filterForm = document.getElementById('propertySearch');
  const featuredRail = document.getElementById('featuredRail');
  // این متغیرها باید پیش از renderFeatured مقداردهی شوند؛ وگرنه اجرای اسکریپت متوقف می‌شود.
  const rail = document.getElementById('rail');
  const prev = document.getElementById('railPrev');
  const next = document.getElementById('railNext');
  const bar = document.getElementById('railBar');
  function renderListings(list = properties) {
    if (!listingGrid) return;
    listingGrid.innerHTML = list.map(listingCard).join('');
    if (listingCount) listingCount.textContent = `${formatNumber(list.length)} آگهی از ${formatNumber(properties.length)} ملک`;
    if (!list.length) listingGrid.innerHTML = '<div class="empty-listings"><b>ملکی با این مشخصات پیدا نشد.</b><span>فیلترها را تغییر دهید و دوباره جست‌وجو کنید.</span></div>';
  }
  function renderFeatured() {
    if (!featuredRail) return;
    const featured = properties.filter(item => item.featured);
    featuredRail.innerHTML = featured.map(item => `<li class="prop" data-property-open="${escapeHTML(item.id)}" tabindex="0" role="button" aria-label="مشاهده جزئیات ${escapeHTML(item.title)}">
      <figure><img src="${escapeHTML(safeImage(item.image))}" alt="${escapeHTML(item.title)}" loading="lazy" decoding="async"><span class="prop__tag">ملک منتخب</span></figure>
      <h3 class="prop__title">${escapeHTML(item.title)}</h3>
      <dl><div><dt>موقعیت</dt><dd>${escapeHTML(propertyMeta(item))}</dd></div><div><dt>نوع</dt><dd>${escapeHTML(item.kind)}</dd></div><div><dt>قیمت</dt><dd>${escapeHTML(priceText(item))}</dd></div></dl>
    </li>`).join('');
    updateRail();
  }
  function applyFilters() {
    const deal = document.getElementById('filterDeal')?.value || 'all';
    const kind = document.getElementById('filterKind')?.value || 'all';
    const area = document.getElementById('filterArea')?.value || 'all';
    const min = document.getElementById('filterMin')?.value;
    const max = document.getElementById('filterMax')?.value;
    const minValue = parseNumericInput(min);
    const maxValue = parseNumericInput(max);
    const filtered = properties.filter(item => {
      const areaMatch = area === 'all' || item.city === area || item.area === area || (area === 'لاهیجان' && item.city === 'لاهیجان');
      const price = Number(item.priceBillion) || 0;
      return (deal === 'all' || item.deal === deal) && (kind === 'all' || item.kind === kind) && areaMatch &&
        (minValue === null || price >= minValue) && (maxValue === null || price <= maxValue);
    });
    renderListings(filtered);
  }
  filterForm?.addEventListener('submit', event => { event.preventDefault(); applyFilters(); });
  document.getElementById('resetSearch')?.addEventListener('click', () => {
    window.setTimeout(() => renderListings(properties), 0);
  });
  renderListings();
  renderFeatured();

  /* کنترل ریل املاک منتخب؛ حرکت براساس آیتم‌هاست تا در حالت RTL هم دقیق باشد. */
  function railItems() { return rail ? [...rail.querySelectorAll('.prop')] : []; }
  function currentRailIndex() {
    const items = railItems();
    if (!rail || !items.length) return 0;
    const railRect = rail.getBoundingClientRect();
    const isRTL = getComputedStyle(rail).direction === 'rtl';
    let bestIndex = 0;
    let bestDistance = Infinity;
    items.forEach((item, index) => {
      const rect = item.getBoundingClientRect();
      const distance = isRTL ? Math.abs(railRect.right - rect.right) : Math.abs(rect.left - railRect.left);
      if (distance < bestDistance) { bestDistance = distance; bestIndex = index; }
    });
    return bestIndex;
  }
  function updateRail() {
    if (!rail) return;
    const items = railItems();
    const index = currentRailIndex();
    if (prev) prev.disabled = !items.length || index <= 0;
    if (next) next.disabled = !items.length || index >= items.length - 1;
    if (bar) bar.style.setProperty('--p', items.length > 1 ? String((index + 1) / items.length) : '1');
  }
  function moveRail(amount) {
    const items = railItems();
    if (!items.length) return;
    const nextIndex = Math.max(0, Math.min(items.length - 1, currentRailIndex() + amount));
    items[nextIndex].scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
    window.setTimeout(updateRail, reduceMotion.matches ? 0 : 350);
  }
  if (rail) {
    prev?.addEventListener('click', () => moveRail(-1));
    next?.addEventListener('click', () => moveRail(1));
    rail.addEventListener('scroll', () => requestAnimationFrame(updateRail), { passive: true });
    rail.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); moveRail(getComputedStyle(rail).direction === 'rtl' ? 1 : -1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); moveRail(getComputedStyle(rail).direction === 'rtl' ? -1 : 1); }
    });
    window.addEventListener('resize', updateRail, { passive: true });
    window.addEventListener('load', updateRail);
    if ('ResizeObserver' in window) new ResizeObserver(updateRail).observe(rail);
    requestAnimationFrame(updateRail);
  }

  /* جزئیات هر ملک در مودال اختصاصی */
  const propertyModal = document.getElementById('propertyModal');
  const propertyDetailContent = document.getElementById('propertyDetailContent');
  let propertyModalLastFocus = null;
  function openPropertyModal(id) {
    const item = properties.find(property => property.id === id);
    if (!item || !propertyModal || !propertyDetailContent) return;
    propertyModalLastFocus = document.activeElement;
    propertyDetailContent.innerHTML = `
      <div class="property-detail__media"><img src="${escapeHTML(safeImage(item.image))}" alt="${escapeHTML(item.title)}"></div>
      <div class="property-detail__body">
        <span class="property-detail__eyebrow">${escapeHTML(item.deal)} · ${escapeHTML(item.kind)}</span>
        <h2 id="propertyModalTitle">${escapeHTML(item.title)}</h2>
        <p class="property-detail__location">${escapeHTML(propertyMeta(item))}</p>
        <p class="property-detail__description">${escapeHTML(item.description || 'برای دریافت جزئیات بیشتر با مجموعه تماس بگیرید.')}</p>
        <dl class="property-detail__specs">
          <div><dt>نوع ملک</dt><dd>${escapeHTML(item.kind || '—')}</dd></div>
          <div><dt>نوع معامله</dt><dd>${escapeHTML(item.deal || '—')}</dd></div>
          <div><dt>متراژ</dt><dd>${formatNumber(item.size)} مترمربع</dd></div>
          <div><dt>تعداد اتاق</dt><dd>${Number(item.rooms) ? `${formatNumber(item.rooms)} خواب` : '—'}</dd></div>
          <div><dt>شهر</dt><dd>${escapeHTML(item.city || '—')}</dd></div>
          <div><dt>منطقه</dt><dd>${escapeHTML(item.area || '—')}</dd></div>
        </dl>
        <div class="property-detail__footer"><b>${escapeHTML(priceText(item))}</b><a class="btn" href="tel:09113011459">تماس برای بازدید</a></div>
      </div>`;
    propertyModal.classList.add('is-open');
    propertyModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-lock');
    propertyModal.querySelector('[data-property-close]')?.focus();
  }
  function closePropertyModal() {
    if (!propertyModal) return;
    propertyModal.classList.remove('is-open');
    propertyModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-lock');
    propertyModalLastFocus?.focus?.();
  }
  listingGrid?.addEventListener('click', event => {
    if (event.target.closest('a')) return;
    const card = event.target.closest('[data-property-open]');
    if (card) openPropertyModal(card.dataset.propertyOpen);
  });
  listingGrid?.addEventListener('keydown', event => {
    const card = event.target.closest('[data-property-open]');
    if (card && event.target === card && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      openPropertyModal(card.dataset.propertyOpen);
    }
  });
  featuredRail?.addEventListener('click', event => {
    const card = event.target.closest('[data-property-open]');
    if (card) openPropertyModal(card.dataset.propertyOpen);
  });
  featuredRail?.addEventListener('keydown', event => {
    const card = event.target.closest('[data-property-open]');
    if (card && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      openPropertyModal(card.dataset.propertyOpen);
    }
  });
  document.querySelectorAll('[data-property-close]').forEach(button => button.addEventListener('click', closePropertyModal));

  /* ورود دو مدیر؛ این مشخصات صرفاً برای نسخه آزمایشی هستند. */
  const managers = {
    office: { username: 'iman.admin', password: 'Iman1405!', name: 'مدیر دفتر', role: 'owner' },
    estate: { username: 'iman.property', password: 'Melk1405!', name: 'مدیر املاک', role: 'editor' }
  };
  const adminModal = document.getElementById('adminModal');
  const loginView = document.getElementById('adminLoginView');
  const dashboard = document.getElementById('adminDashboard');
  const loginForm = document.getElementById('adminLoginForm');
  const loginError = document.getElementById('adminError');
  let selectedManager = null;
  let activeManager = null;
  let lastFocus = null;

  function openAdminModal() {
    if (!adminModal) return;
    lastFocus = document.activeElement;
    adminModal.classList.add('is-open');
    adminModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-lock');
    showLogin();
    adminModal.querySelector('[data-manager]')?.focus();
  }
  function closeAdminModal() {
    if (!adminModal) return;
    adminModal.classList.remove('is-open');
    adminModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-lock');
    lastFocus?.focus?.();
  }
  function showLogin() {
    activeManager = null;
    selectedManager = null;
    loginView.hidden = false;
    dashboard.hidden = true;
    document.getElementById('managerChoice').hidden = false;
    loginForm.hidden = true;
    loginForm.reset();
    loginError.hidden = true;
  }
  document.querySelectorAll('[data-admin-close]').forEach(button => button.addEventListener('click', closeAdminModal));
  document.querySelectorAll('[data-manager]').forEach(button => button.addEventListener('click', () => {
    selectedManager = managers[button.dataset.manager] || null;
    if (!selectedManager) return;
    document.getElementById('managerChoice').hidden = true;
    loginForm.hidden = false;
    document.getElementById('selectedManagerName').textContent = `ورود ${selectedManager.name}`;
    loginError.hidden = true;
    document.getElementById('adminUsername').focus();
  }));
  document.getElementById('adminBack')?.addEventListener('click', () => {
    document.getElementById('managerChoice').hidden = false;
    loginForm.hidden = true;
    loginForm.reset();
    loginError.hidden = true;
  });

  loginForm?.addEventListener('submit', event => {
    event.preventDefault();
    if (!selectedManager) return;
    const username = document.getElementById('adminUsername').value.trim();
    const password = document.getElementById('adminPassword').value;
    if (username !== selectedManager.username || password !== selectedManager.password) {
      loginError.hidden = false;
      document.getElementById('adminPassword').select();
      return;
    }
    activeManager = selectedManager;
    loginView.hidden = true;
    dashboard.hidden = false;
    document.getElementById('dashboardWelcome').textContent = `${activeManager.name}، خوش آمدید. سطح دسترسی: ${activeManager.role === 'owner' ? 'مدیریت کامل' : 'ثبت و ویرایش آگهی‌ها'}`;
    renderDashboard();
    document.getElementById('adminModalTitle')?.scrollIntoView?.({ block: 'nearest' });
  });

  const editor = document.getElementById('listingEditor');
  const managedListings = document.getElementById('managedListings');
  const editorMessage = document.getElementById('editorMessage');
  function renderDashboard() {
    if (!dashboard) return;
    document.getElementById('statTotal').textContent = formatNumber(properties.length);
    document.getElementById('statFeatured').textContent = formatNumber(properties.filter(item => item.featured).length);
    document.getElementById('statSale').textContent = formatNumber(properties.filter(item => item.deal === 'فروش').length);
    document.getElementById('statRent').textContent = formatNumber(properties.filter(item => item.deal === 'اجاره').length);
    document.getElementById('managedCount').textContent = `${formatNumber(properties.length)} آگهی`;
    managedListings.innerHTML = properties.map(item => `<article class="managed-item" data-id="${escapeHTML(item.id)}">
      <img src="${escapeHTML(safeImage(item.image))}" alt="" loading="lazy">
      <div class="managed-item__copy"><b>${escapeHTML(item.title)}</b><span>${escapeHTML(item.deal)} · ${escapeHTML(item.kind)} · ${escapeHTML(propertyMeta(item))}</span><small>${item.featured ? 'در املاک منتخب' : 'آگهی عادی'}</small></div>
      <div class="managed-item__actions"><button type="button" data-edit="${escapeHTML(item.id)}">ویرایش</button>${activeManager?.role === 'owner' ? `<button type="button" class="danger" data-delete="${escapeHTML(item.id)}">حذف</button>` : ''}</div>
    </article>`).join('') || '<p class="managed-empty">هنوز آگهی‌ای ثبت نشده است.</p>';
  }
  function resetEditor() {
    editor?.reset();
    document.getElementById('editPropertyId').value = '';
    document.getElementById('propertyCity').value = 'لاهیجان';
    document.getElementById('propertyImage').value = 'images/property1.jpg';
    document.getElementById('editorTitle').textContent = 'ثبت آگهی جدید';
    document.getElementById('saveProperty').textContent = 'ذخیره آگهی';
    document.getElementById('cancelEdit').hidden = true;
    if (editorMessage) editorMessage.textContent = '';
  }
  function startEdit(id) {
    const item = properties.find(property => property.id === id);
    if (!item) return;
    document.getElementById('editPropertyId').value = item.id;
    document.getElementById('propertyTitle').value = item.title || '';
    document.getElementById('propertyDeal').value = item.deal || 'فروش';
    document.getElementById('propertyKind').value = item.kind || 'آپارتمان';
    document.getElementById('propertyCity').value = item.city || 'لاهیجان';
    document.getElementById('propertyArea').value = item.area || '';
    document.getElementById('propertySize').value = item.size ? formatNumber(item.size) : '';
    document.getElementById('propertyRooms').value = item.rooms ? formatNumber(item.rooms) : '';
    document.getElementById('propertyPrice').value = formatNumber(item.priceBillion ?? 0);
    document.getElementById('propertyImage').value = safeImage(item.image);
    document.getElementById('propertyDescription').value = item.description || '';
    document.getElementById('propertyFeatured').checked = Boolean(item.featured);
    document.getElementById('editorTitle').textContent = 'ویرایش آگهی';
    document.getElementById('saveProperty').textContent = 'ذخیره تغییرات';
    document.getElementById('cancelEdit').hidden = false;
    editorMessage.textContent = `در حال ویرایش: ${item.title}`;
    document.getElementById('propertyTitle').focus();
  }
  editor?.addEventListener('submit', event => {
    event.preventDefault();
    if (!activeManager) return;
    const id = document.getElementById('editPropertyId').value;
    const existing = properties.find(item => item.id === id);
    const item = {
      id: id || `p-${Date.now()}`,
      title: document.getElementById('propertyTitle').value.trim(),
      deal: document.getElementById('propertyDeal').value,
      kind: document.getElementById('propertyKind').value,
      city: document.getElementById('propertyCity').value.trim() || 'لاهیجان',
      area: document.getElementById('propertyArea').value.trim(),
      size: parseNumericInput(document.getElementById('propertySize').value) || 0,
      rooms: parseNumericInput(document.getElementById('propertyRooms').value) || 0,
      priceBillion: parseNumericInput(document.getElementById('propertyPrice').value) || 0,
      image: safeImage(document.getElementById('propertyImage').value),
      description: document.getElementById('propertyDescription').value.trim(),
      featured: document.getElementById('propertyFeatured').checked
    };
    if (existing) properties = properties.map(property => property.id === id ? item : property);
    else properties.unshift(item);
    if (!saveProperties()) {
      editorMessage.textContent = 'ذخیره در مرورگر انجام نشد؛ فضای ذخیره‌سازی را بررسی کنید.';
      return;
    }
    renderListings();
    renderFeatured();
    renderDashboard();
    resetEditor();
    editorMessage.textContent = existing ? 'تغییرات آگهی ذخیره شد.' : 'آگهی جدید ثبت شد.';
    if (rail) rail.scrollTo({ left: 0, behavior: 'auto' });
  });
  managedListings?.addEventListener('click', event => {
    const editButton = event.target.closest('[data-edit]');
    const deleteButton = event.target.closest('[data-delete]');
    if (editButton) startEdit(editButton.dataset.edit);
    if (deleteButton && activeManager?.role === 'owner') {
      const item = properties.find(property => property.id === deleteButton.dataset.delete);
      if (!item || !window.confirm(`آگهی «${item.title}» حذف شود؟`)) return;
      properties = properties.filter(property => property.id !== item.id);
      saveProperties();
      renderListings();
      renderFeatured();
      renderDashboard();
      resetEditor();
    }
  });
  document.getElementById('cancelEdit')?.addEventListener('click', resetEditor);
  document.getElementById('adminLogout')?.addEventListener('click', showLogin);

  /* سال شمسی در فوتر */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Intl.DateTimeFormat('fa-IR', { year: 'numeric' }).format(new Date());
})();
