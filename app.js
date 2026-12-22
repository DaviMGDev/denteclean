(async function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let config;

  try {
    const response = await fetch('site.config.json');
    if (!response.ok) {
      throw new Error('site.config.json não encontrado. Execute npm run setup ou restaure o arquivo.');
    }
    config = await response.json();
    validateConfig(config);
    renderConfig(config);
  } catch (error) {
    const banner = document.createElement('div');
    banner.setAttribute('role', 'alert');
    banner.className = 'form-note';
    banner.style.margin = '96px auto 0';
    banner.style.maxWidth = '720px';
    banner.textContent = 'Aviso de configuração: ' + error.message + ' — exibindo o conteúdo padrão.';
    document.querySelector('main')?.prepend(banner);
    return;
  }

  function validUrl(value) {
    try {
      return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }

  function validImage(value) {
    return typeof value === 'string' && /^(?!javascript:)(?!data:)[^\s]+$/i.test(value);
  }

  function ui(key) {
    const defaults = {
      close: 'Fechar',
      send: 'Testar Envio de Mensagem',
      sending: 'Validando...',
      serviceMore: 'Saiba mais sobre {title}',
      menuOpen: 'Abrir menu',
      menuClose: 'Fechar menu',
      whatsappLinkLabel: 'WhatsApp',
      toastAddressCopied: 'Endereço copiado para a área de transferência.',
      toastCopyFallback: 'Não foi possível copiar automaticamente. Selecione o endereço exibido.'
    };
    return config.ui?.[key] ?? defaults[key] ?? key;
  }

  function validateConfig(data) {
    const fail = (path, message) => { throw new Error(`${path}: ${message}`); };
    if (!data || typeof data !== 'object') fail('config', 'deve ser um objeto JSON.');

    const required = [
      ['clinic.name', data.clinic?.name],
      ['clinic.phone', data.clinic?.phone],
      ['clinic.phoneLink', data.clinic?.phoneLink],
      ['clinic.whatsapp', data.clinic?.whatsapp],
      ['clinic.email', data.clinic?.email],
      ['clinic.address', data.clinic?.address],
      ['clinic.city', data.clinic?.city]
    ];
    const missing = required
      .filter(([, value]) => typeof value !== 'string' || !value.trim())
      .map(([key]) => key);
    if (missing.length) fail('clinic', `campos obrigatórios ausentes ou inválidos: ${missing.join(', ')}`);

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(data.clinic.email)) {
      fail('clinic.email', 'precisa ser um endereço de e-mail válido.');
    }
    if (!/^\d{8,15}$/.test(data.clinic.whatsapp)) {
      fail('clinic.whatsapp', 'deve conter apenas dígitos com código do país (8 a 15 números).');
    }
    if (!/^\+?[\d().\s-]{8,20}$/.test(data.clinic.phoneLink)) {
      fail('clinic.phoneLink', 'use um telefone válido.');
    }

    for (const [key, value] of Object.entries(data.clinic.social || {})) {
      if (!validUrl(value)) fail(`clinic.social.${key}`, 'use uma URL http ou https válida.');
    }

    if (data.clinic.location?.mapsUrl && !validUrl(data.clinic.location.mapsUrl)) {
      fail('clinic.location.mapsUrl', 'use uma URL http ou https válida.');
    }

    if (data.links) {
      for (const [key, value] of Object.entries(data.links)) {
        const candidate = String(value).replace('{whatsapp}', data.clinic.whatsapp);
        if (!validUrl(candidate)) {
          fail(`links.${key}`, 'use uma URL http ou https válida; {whatsapp} representa o número configurado.');
        }
      }
    }

    for (const [selector, src] of Object.entries(data.images || {})) {
      let matches;
      try { matches = document.querySelectorAll(selector); } catch { fail(`images.${selector}`, 'seletor CSS inválido.'); }
      if (matches.length !== 1) fail(`images.${selector}`, `deve corresponder a exatamente 1 elemento (encontrados: ${matches.length}).`);
      if (!validImage(src)) fail(`images.${selector}`, 'use um caminho local ou URL https.');
    }

    if (data.attributes) {
      for (const [selector, attrs] of Object.entries(data.attributes)) {
        let matches;
        try { matches = document.querySelectorAll(selector); } catch { fail(`attributes.${selector}`, 'seletor CSS inválido.'); }
        if (matches.length !== 1) fail(`attributes.${selector}`, `deve corresponder a exatamente 1 elemento (encontrados: ${matches.length}).`);
        if (!attrs || typeof attrs !== 'object') fail(`attributes.${selector}`, 'deve ser um objeto de atributos.');
        for (const [name, value] of Object.entries(attrs)) {
          if (!['alt', 'aria-label', 'placeholder', 'title', 'data-toast'].includes(name) || typeof value !== 'string') {
            fail(`attributes.${selector}.${name}`, 'somente alt, aria-label, placeholder, title e data-toast são configuráveis.');
          }
        }
      }
    }

    if (data.copy && Object.entries(data.copy).some(([k, v]) => !k.trim() || typeof v !== 'string')) {
      fail('copy', 'use pares de texto original e substituição.');
    }
    if (data.attributeText && Object.entries(data.attributeText).some(([k, v]) => !k || typeof v !== 'string')) {
      fail('attributeText', 'use pares de texto de atributo e substituição.');
    }

    for (const [key, fields] of [
      ['services', ['title', 'description', 'image']],
      ['team', ['name', 'role', 'description', 'image']],
      ['stats', ['value', 'label']]
    ]) {
      if (!Array.isArray(data[key])) fail(key, 'precisa ser uma lista.');
      data[key].forEach((item, index) => {
        const absent = fields.filter(field => typeof item?.[field] !== 'string' || !item[field].trim());
        if (absent.length) fail(`${key}[${index}]`, `preencha: ${absent.join(', ')}.`);
        if (item.image && !validImage(item.image)) fail(`${key}[${index}].image`, 'use um caminho local ou URL https.');
        if (item.badges !== undefined && (!Array.isArray(item.badges) || item.badges.some(b => typeof b !== 'string'))) {
          fail(`${key}[${index}].badges`, 'deve ser uma lista de textos.');
        }
      });
    }
  }

  function renderConfig(data) {
    const clinic = data.clinic;
    document.title = `${clinic.name} — ${clinic.tagline || 'Odontologia'}`;

    if (data.copy && Object.keys(data.copy).length > 0) {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const raw = node.textContent;
        const key = raw.trim().replace(/\s+/g, ' ');
        if (data.copy[key] !== undefined) {
          const leading = raw.match(/^\s*/)?.[0] || '';
          const trailing = raw.match(/\s*$/)?.[0] || '';
          node.textContent = leading + data.copy[key] + trailing;
        }
        node.textContent = node.textContent.replaceAll('DenteClean', clinic.name);
      }
    }

    if (data.attributeText && Object.keys(data.attributeText).length > 0) {
      document.querySelectorAll('[alt],[aria-label],[placeholder],[title],[data-toast]').forEach(el => {
        for (const attr of ['alt', 'aria-label', 'placeholder', 'title', 'data-toast']) {
          if (!el.hasAttribute(attr)) continue;
          const value = el.getAttribute(attr);
          if (data.attributeText[value] !== undefined) {
            el.setAttribute(
              attr,
              data.attributeText[value]
                .replaceAll('DenteClean', clinic.name)
                .replaceAll('{name}', clinic.name)
                .replaceAll('{phone}', clinic.phone)
            );
          }
        }
      });
    }

    // Brand names & aria-label
    document.querySelectorAll('.brand-name').forEach(el => { el.textContent = clinic.name; });
    const navbarBrand = document.querySelector('.navbar-brand');
    if (navbarBrand) navbarBrand.setAttribute('aria-label', `${clinic.name} — voltar ao topo`);

    // Hero trust items synchronized with first 3 stats
    const trustItems = document.querySelectorAll('.hero-trust-item');
    trustItems.forEach((item, idx) => {
      const stat = data.stats[idx];
      if (!stat) return;
      const num = item.querySelector('.hero-trust-number');
      const lbl = item.querySelector('.hero-trust-label');
      if (num) num.textContent = stat.value;
      if (lbl) lbl.textContent = stat.label;
    });

    // Contact details (built safely via DOM APIs)
    const whatsappUrl = String(data.links?.whatsapp || 'https://wa.me/{whatsapp}')
      .replace('{whatsapp}', encodeURIComponent(clinic.whatsapp));

    const addrEl = document.getElementById('contact-address');
    if (addrEl) {
      addrEl.replaceChildren(
        document.createTextNode(clinic.address),
        document.createElement('br'),
        document.createTextNode(clinic.city)
      );
    }

    const phoneEl = document.getElementById('contact-phone');
    if (phoneEl) {
      const telLink = document.createElement('a');
      telLink.href = `tel:${clinic.phoneLink}`;
      telLink.textContent = clinic.phone;

      const sep = document.createElement('span');
      sep.className = 'contact-sep';
      sep.setAttribute('aria-hidden', 'true');
      sep.textContent = '·';

      const waLink = document.createElement('a');
      waLink.href = whatsappUrl;
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      waLink.textContent = ui('whatsappLinkLabel');

      phoneEl.replaceChildren(telLink, ' ', sep, ' ', waLink);
    }

    const emailEl = document.getElementById('contact-email');
    if (emailEl) {
      const mailLink = document.createElement('a');
      mailLink.href = `mailto:${clinic.email}`;
      mailLink.textContent = clinic.email;
      emailEl.replaceChildren(mailLink);
    }

    const hoursEl = document.getElementById('contact-hours');
    if (hoursEl) hoursEl.textContent = clinic.hours || '';

    const floatWa = document.querySelector('.whatsapp-float');
    if (floatWa) floatWa.href = whatsappUrl;

    // Footer registration and demo disclaimer
    const regEl = document.getElementById('footer-registration');
    if (regEl && clinic.registration) regEl.textContent = clinic.registration;
    const demoEl = document.getElementById('footer-demo-note');
    if (demoEl && clinic.demoNotice) demoEl.textContent = clinic.demoNotice;

    // Location section
    if (clinic.location) {
      const neighEl = document.getElementById('map-neighborhood');
      if (neighEl && clinic.location.neighborhood) neighEl.textContent = clinic.location.neighborhood;
      const refEl = document.getElementById('location-reference');
      if (refEl && clinic.location.reference) refEl.textContent = clinic.location.reference + '.';
      const parkEl = document.getElementById('location-parking');
      if (parkEl && clinic.location.parking) parkEl.textContent = clinic.location.parking + '.';
      const mapsLink = document.getElementById('open-maps-link');
      if (mapsLink && clinic.location.mapsUrl) mapsLink.href = clinic.location.mapsUrl;
    }

    // Services cards (preserving the arrow span!)
    const servicesGrid = document.querySelector('.services-grid');
    if (servicesGrid) {
      const template = servicesGrid.querySelector('.service-card').cloneNode(true);
      const cards = data.services.map((service, index) => {
        const card = template.cloneNode(true);
        card.className = 'service-card reveal';
        card.querySelector('.service-title').textContent = service.title;
        card.querySelector('.service-desc').textContent = service.description;
        const img = card.querySelector('.service-image img');
        img.src = service.image;
        img.alt = service.alt || service.title;
        const badgesList = card.querySelector('.badge-list');
        badgesList.replaceChildren(...(service.badges || []).map(label => {
          const li = document.createElement('li');
          li.className = 'badge';
          li.textContent = label;
          return li;
        }));
        const btn = card.querySelector('[data-dialog]');
        btn.dataset.dialog = `service-${index}`;
        const arrow = document.createElement('span');
        arrow.className = 'arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '→';
        const btnLabel = ui('serviceMore').replaceAll('{title}', service.title);
        btn.replaceChildren(btnLabel + ' ', arrow);
        return card;
      });
      servicesGrid.replaceChildren(...cards);
    }

    // Team cards
    const teamGrid = document.querySelector('.team-grid');
    if (teamGrid) {
      const template = teamGrid.querySelector('.team-member').cloneNode(true);
      const cards = data.team.map(member => {
        const card = template.cloneNode(true);
        card.className = 'team-member reveal';
        card.querySelector('.team-member-name').textContent = member.name;
        card.querySelector('.team-member-role').textContent = member.role;
        card.querySelector('.team-member-desc').textContent = member.description;
        const img = card.querySelector('img');
        img.src = member.image;
        img.alt = member.alt || `${member.name}, ${member.role}`;
        card.querySelector('.badge-list').replaceChildren(...(member.badges || []).map(label => {
          const li = document.createElement('li');
          li.className = 'badge';
          li.textContent = label;
          return li;
        }));
        return card;
      });
      teamGrid.replaceChildren(...cards);
    }

    // Stats strip
    const statsStrip = document.querySelector('.stats-strip');
    if (statsStrip) {
      const template = statsStrip.querySelector('.stat-item').cloneNode(true);
      statsStrip.replaceChildren(...data.stats.map(item => {
        const node = template.cloneNode(true);
        node.querySelector('.stat-number').textContent = item.value;
        node.querySelector('.stat-label').textContent = item.label;
        return node;
      }));
    }

    // Unique image & attribute overrides
    if (data.images) {
      for (const [selector, src] of Object.entries(data.images)) {
        const el = document.querySelector(selector);
        if (el) el.src = src;
      }
    }
    if (data.attributes) {
      for (const [selector, attrs] of Object.entries(data.attributes)) {
        const el = document.querySelector(selector);
        if (!el) continue;
        for (const [name, value] of Object.entries(attrs)) {
          el.setAttribute(
            name,
            String(value)
              .replaceAll('DenteClean', clinic.name)
              .replaceAll('{name}', clinic.name)
              .replaceAll('{phone}', clinic.phone)
              .replaceAll('{whatsapp}', clinic.whatsapp)
              .replaceAll('{email}', clinic.email)
          );
        }
      }
    }

    // Social links
    const socialEl = document.getElementById('social-links');
    if (socialEl) {
      socialEl.replaceChildren(...Object.entries(clinic.social || {}).flatMap(([label, url], idx) => {
        const a = document.createElement('a');
        a.className = 'social-link';
        a.href = url;
        a.textContent = label;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        if (idx === 0) return [a];
        const sep = document.createElement('span');
        sep.className = 'social-sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '·';
        return [sep, a];
      }));
    }
  }

  // ---- Navbar scroll state & mobile drawer ----
  const navbar = document.getElementById('navbar');
  const navbarToggle = document.getElementById('navbar-toggle');
  const navbarLinks = document.getElementById('navbar-links');

  function updateNavbar() {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();

  function setMobileMenu(open) {
    navbarToggle.setAttribute('aria-expanded', String(open));
    navbarToggle.setAttribute('aria-label', open ? ui('menuClose') : ui('menuOpen'));
    navbarLinks.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';

    if (open) {
      const firstLink = navbarLinks.querySelector('.navbar-link');
      if (firstLink) firstLink.focus();
    } else if (navbarLinks.contains(document.activeElement)) {
      navbarToggle.focus();
    }
  }

  navbarToggle.addEventListener('click', () => {
    setMobileMenu(navbarToggle.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navbarToggle.getAttribute('aria-expanded') === 'true') {
      setMobileMenu(false);
    }
  });

  navbarLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (navbarToggle.getAttribute('aria-expanded') === 'true') setMobileMenu(false);
    });
  });

  // ---- Native <dialog> Store & Controller ----
  const dialogEl = document.getElementById('clinic-dialog');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalActions = document.getElementById('modal-actions');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  let lastTrigger = null;

  const dialogStore = {};
  if (config.dialogs) {
    for (const [key, item] of Object.entries(config.dialogs)) {
      const actions = [];
      if (item.primaryText && item.primaryAction) {
        actions.push({ text: item.primaryText, type: 'primary', action: item.primaryAction });
      }
      actions.push({ text: ui('close'), type: 'ghost', action: 'close' });
      dialogStore[key] = {
        title: item.title,
        body: String(item.body || '')
          .replaceAll('{phone}', config.clinic.phone)
          .replaceAll('{email}', config.clinic.email)
          .replaceAll('{name}', config.clinic.name),
        actions
      };
    }
  }
  config.services.forEach((service, idx) => {
    dialogStore[`service-${idx}`] = {
      title: service.title,
      body: service.dialog || service.description,
      actions: [
        { text: 'Ir para Contato', type: 'primary', action: 'scroll-to-contact' },
        { text: ui('close'), type: 'ghost', action: 'close' }
      ]
    };
  });

  function openModal(key, trigger) {
    const data = dialogStore[key];
    if (!data || !dialogEl) return;
    lastTrigger = trigger || document.activeElement;

    modalTitle.textContent = data.title;
    const paragraphs = String(data.body).split(/\n{2,}/).filter(Boolean).map(text => {
      const p = document.createElement('p');
      p.textContent = text;
      return p;
    });
    modalBody.replaceChildren(...paragraphs);

    const buttons = data.actions.map(action => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = action.text;
      btn.className = action.type === 'primary' ? 'btn btn-primary' : 'btn btn-ghost';
      btn.addEventListener('click', () => {
        if (action.action === 'close') {
          dialogEl.close();
        } else if (action.action === 'scroll-to-contact') {
          dialogEl.close();
          document.getElementById('contato')?.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      });
      return btn;
    });
    modalActions.replaceChildren(...buttons);

    dialogEl.showModal();
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-dialog]');
    if (trigger) openModal(trigger.dataset.dialog, trigger);
  });

  modalCloseBtn.addEventListener('click', () => dialogEl.close());

  // Restore focus reliably when dialog closes
  dialogEl.addEventListener('close', () => {
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
      lastTrigger = null;
    }
  });

  // Mandatory fallback for browsers without native <dialog closedby="any">
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialogEl.addEventListener('click', event => {
      if (event.target !== dialogEl) return;
      const rect = dialogEl.getBoundingClientRect();
      const inside = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );
      if (!inside) dialogEl.close();
    });
  }

  // ---- Toast Notifications ----
  const toastContainer = document.getElementById('toast-container');

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastContainer.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 280);
    }, 3200);
  }

  // ---- Interactive Location Map ----
  const mapViewport = document.getElementById('map-viewport-group');
  const zoomReadout = document.getElementById('map-zoom-readout');
  const zoomInBtn = document.getElementById('map-zoom-in');
  const zoomOutBtn = document.getElementById('map-zoom-out');
  const zoomResetBtn = document.getElementById('map-zoom-reset');
  const copyAddressBtn = document.getElementById('copy-address-btn');

  let mapZoom = 1;
  const MIN_ZOOM = 0.9;
  const MAX_ZOOM = 1.7;
  const ZOOM_STEP = 0.2;

  function applyZoom(next) {
    mapZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(next.toFixed(1))));
    if (mapViewport) mapViewport.setAttribute('transform', `scale(${mapZoom})`);
    if (zoomReadout) zoomReadout.textContent = `${Math.round(mapZoom * 100)}%`;
    if (zoomInBtn) zoomInBtn.disabled = mapZoom >= MAX_ZOOM;
    if (zoomOutBtn) zoomOutBtn.disabled = mapZoom <= MIN_ZOOM;
  }

  if (zoomInBtn) zoomInBtn.addEventListener('click', () => applyZoom(mapZoom + ZOOM_STEP));
  if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => applyZoom(mapZoom - ZOOM_STEP));
  if (zoomResetBtn) zoomResetBtn.addEventListener('click', () => applyZoom(1));
  applyZoom(1);

  const landmarks = config.clinic.location?.landmarks || [];
  const landmarksById = Object.fromEntries(landmarks.map(item => [item.id, item]));
  const detailCat = document.getElementById('landmark-cat');
  const detailTitle = document.getElementById('landmark-title');
  const detailText = document.getElementById('landmark-text');

  function selectLandmark(id) {
    const info = landmarksById[id];
    if (!info) return;
    document.querySelectorAll('.landmark-btn').forEach(btn => {
      const active = btn.dataset.landmark === id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('.map-pin').forEach(pin => {
      pin.classList.toggle('is-active', pin.dataset.landmark === id);
    });
    if (detailCat) detailCat.textContent = `${info.category} · ${info.distance}`;
    if (detailTitle) detailTitle.textContent = info.label;
    if (detailText) detailText.textContent = info.detail;
  }

  document.querySelectorAll('.landmark-btn').forEach(btn => {
    btn.addEventListener('click', () => selectLandmark(btn.dataset.landmark));
  });
  document.querySelectorAll('.map-pin').forEach(pin => {
    pin.addEventListener('click', () => selectLandmark(pin.dataset.landmark));
    pin.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectLandmark(pin.dataset.landmark);
      }
    });
  });

  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', async () => {
      const fullAddress = `${config.clinic.name} — ${config.clinic.address}, ${config.clinic.city}`;
      try {
        await navigator.clipboard.writeText(fullAddress);
        showToast(ui('toastAddressCopied'));
      } catch {
        showToast(ui('toastCopyFallback'));
      }
    });
  }

  // ---- Accessible Form Validation (ARIA synchronized) ----
  const form = document.getElementById('appointment-form');
  const submitBtn = document.getElementById('form-submit-btn');
  const announcer = document.getElementById('form-announcer');
  const successPanel = document.getElementById('form-success-panel');
  const successTitle = document.getElementById('form-success-title');
  const successBody = document.getElementById('form-success-body');
  const successWaCta = document.getElementById('form-whatsapp-cta');
  const nameInput = document.getElementById('full-name');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const messageInput = document.getElementById('message');
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setFieldError(input, message) {
    const errorId = input.dataset.error;
    const errorEl = errorId ? document.getElementById(errorId) : null;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      input.classList.add('error');
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.hidden = false;
        input.setAttribute('aria-describedby', errorId);
      }
    } else {
      input.setAttribute('aria-invalid', 'false');
      input.classList.remove('error');
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.hidden = true;
      }
      input.removeAttribute('aria-describedby');
    }
  }

  function validateField(input) {
    if (input === nameInput) {
      return input.value.trim().length >= 2 ? '' : ui('formNameRequired');
    }
    if (input === emailInput) {
      return emailPattern.test(input.value.trim()) ? '' : ui('formEmailRequired');
    }
    return '';
  }

  [nameInput, emailInput].forEach(input => {
    input.addEventListener('blur', () => {
      if (!input.value.trim()) return;
      const err = validateField(input);
      setFieldError(input, err);
      if (err && announcer) announcer.textContent = err;
    });
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') {
        const err = validateField(input);
        setFieldError(input, err);
        if (!err && announcer) announcer.textContent = '';
      }
    });
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (successPanel) successPanel.hidden = true;

    const nameErr = validateField(nameInput);
    const emailErr = validateField(emailInput);
    setFieldError(nameInput, nameErr);
    setFieldError(emailInput, emailErr);

    const firstInvalid = nameErr ? nameInput : (emailErr ? emailInput : null);
    if (firstInvalid) {
      firstInvalid.focus();
      if (announcer) announcer.textContent = nameErr || emailErr;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = ui('sending');

    const nome = nameInput.value.trim();
    const email = emailInput.value.trim();
    const tel = phoneInput.value.trim();
    const msg = messageInput.value.trim();
    const lines = [
      `Olá! Meu nome é ${nome}.`,
      msg || 'Gostaria de informações sobre horários e consultas na DenteClean.',
      `E-mail: ${email}`
    ];
    if (tel) lines.push(`Telefone: ${tel}`);

    const waHref = `https://wa.me/${encodeURIComponent(config.clinic.whatsapp)}?text=${encodeURIComponent(lines.join('\n'))}`;

    setTimeout(() => {
      if (successTitle) successTitle.textContent = ui('successTitle');
      if (successBody) successBody.textContent = ui('successBody');
      if (successWaCta) successWaCta.href = waHref;
      if (successPanel) successPanel.hidden = false;
      showToast(ui('toastFormReady'));
      submitBtn.disabled = false;
      submitBtn.textContent = ui('send');
      if (announcer) announcer.textContent = ui('toastFormReady');
    }, 350);
  });

  // ---- Scroll Reveal (IntersectionObserver) ----
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });
    revealEls.forEach(el => observer.observe(el));
  }
})();
