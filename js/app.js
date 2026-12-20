/* Crew Bus Schedule — bilingual schedule, live refresh, and late notice */
(function () {
  'use strict';

  const DATASET = 'start_bus_schedule_morning';
  const LOCAL_URL = 'data/' + DATASET + '.json';
  const LIVE_URL = '/_ringler/dataset/' + DATASET;
  const COLLECT_URL = '/_ringler/collect/late';
  const STORAGE_KEY = 'crewbus-lang';
  const DENVER_TZ = 'America/Denver';

  const ROUTES = [
    { id: 'victor', from: 'Victor', to: 'Jackson' },
    { id: 'driggs', from: 'Driggs', to: 'Jackson' }
  ];

  const I18N = {
    en: {
      'meta.title': 'Crew Bus Schedule · Morning START bus times to Jackson',
      'meta.description': 'Morning START bus times from Victor and Driggs into Jackson for the cleaning crew, with a one-tap late notice.',
      'a11y.skip': 'Skip to the schedule',
      'brand.home': 'Crew Bus — back to top',
      'brand.sub': 'Morning schedule',
      'lang.group': 'Language',
      'lang.en': 'View this page in English',
      'lang.es': 'Ver esta página en español',
      'hero.eyebrow': 'START Bus · Victor & Driggs',
      'hero.title': 'Morning shift?<br>Catch the <em>bus</em><br>to Jackson.',
      'hero.lede': 'START bus times from Victor and Driggs into Jackson, for your morning shift.',
      'hero.ctaTimes': 'See morning times',
      'hero.ctaLate': "I'm running late",
      'hero.sticker': 'Morning shift',
      'hero.artAlt': 'Illustration of a bus on a mountain road at sunrise.',
      'hero.missingNotice': 'Heads up: the morning schedule data is missing right now.',
      'schedule.eyebrow': '01 · Morning schedule',
      'schedule.title': 'Into Jackson',
      'schedule.lede': 'Pick your starting town to see morning START bus times into Jackson.',
      'schedule.tabLabel': 'Choose a starting town',
      'route.to': 'to Jackson',
      'route.badge': 'Morning',
      'route.arrive': 'Arrives at {stop}',
      'run.title': 'All stops on this run',
      'run.lead': 'Every stop on the {trip}, in order.',
      'missing.title': 'Schedule data is missing',
      'missing.body': "We couldn't get the START morning times for this page, so there are no times to show yet. Nothing has been guessed or filled in.",
      'missing.placeholder': 'Times will appear here',
      'empty.title': 'No morning times listed',
      'empty.body': "The schedule loaded, but it doesn't list any morning departures for this route.",
      'times.countOne': '1 morning departure',
      'times.countMany': '{n} morning departures',
      'source.title': 'Source & date',
      'source.source': 'Source',
      'source.fetched': 'Fetched',
      'source.link': 'Link',
      'source.namePh': '[source name]',
      'source.datePh': '[date fetched]',
      'source.urlPh': '[source URL]',
      'source.unavailable': 'Source details are missing along with the schedule, so these are placeholders.',
      'source.opens': 'opens in a new tab',
      'late.eyebrow': '02 · Running late?',
      'late.title': 'Running late?',
      'late.lede': "Type your name and tap the button. It sends a late notice straight to the person who runs this page, so you don't have to call.",
      'late.label': 'Your name',
      'late.placeholder': 'Type your name',
      'late.button': "Text that I'm running late",
      'late.sending': 'Sending…',
      'late.privacy': 'Your name is only used for this late notice.',
      'late.errorEmpty': 'Please type your name first.',
      'late.errorPrefix': "We couldn't send your late notice.",
      'late.errorFallback': 'Please try again.',
      'late.errorTimeout': 'The request timed out. Please try again.',
      'late.successTitle': 'Thanks, {name}!',
      'late.successTitleNoName': 'Thanks!',
      'late.successBody': 'Your late notice has been sent.',
      'late.again': 'Send another',
      'footer.line': 'Morning START bus times from Victor and Driggs into Jackson. For the cleaning crew.',
      'footer.top': 'Back to top'
    },
    es: {
      'meta.title': 'Crew Bus Schedule · Horarios de START Bus por la mañana a Jackson',
      'meta.description': 'Horarios de START Bus por la mañana desde Victor y Driggs hacia Jackson para el equipo de limpieza, con un aviso de retraso en un toque.',
      'a11y.skip': 'Saltar al horario',
      'brand.home': 'Crew Bus — volver arriba',
      'brand.sub': 'Horario de mañana',
      'lang.group': 'Idioma',
      'lang.en': 'Ver esta página en inglés',
      'lang.es': 'Ver esta página en español',
      'hero.eyebrow': 'START Bus · Victor y Driggs',
      'hero.title': '¿Turno de mañana?<br>Toma el <em>bus</em><br>a Jackson.',
      'hero.lede': 'Horarios de START Bus desde Victor y Driggs hacia Jackson, para tu turno de mañana.',
      'hero.ctaTimes': 'Ver horarios',
      'hero.ctaLate': 'Voy a llegar tarde',
      'hero.sticker': 'Turno de mañana',
      'hero.artAlt': 'Ilustración de un autobús en una carretera de montaña al amanecer.',
      'hero.missingNotice': 'Aviso: en este momento faltan los datos del horario de la mañana.',
      'schedule.eyebrow': '01 · Horario de la mañana',
      'schedule.title': 'Hacia Jackson',
      'schedule.lede': 'Elige desde dónde sales para ver los horarios de START Bus por la mañana hacia Jackson.',
      'schedule.tabLabel': 'Elige tu punto de salida',
      'route.to': 'a Jackson',
      'route.badge': 'Mañana',
      'route.arrive': 'Llega a {stop}',
      'run.title': 'Todas las paradas de este viaje',
      'run.lead': 'Todas las paradas de {trip}, en orden.',
      'missing.title': 'Faltan los datos del horario',
      'missing.body': 'No pudimos obtener los horarios de START para esta página, así que todavía no hay horarios que mostrar. No hemos inventado ni rellenado ninguna hora.',
      'missing.placeholder': 'Los horarios aparecerán aquí',
      'empty.title': 'No hay horarios de mañana',
      'empty.body': 'El horario se cargó, pero no incluye salidas de mañana para esta ruta.',
      'times.countOne': '1 salida por la mañana',
      'times.countMany': '{n} salidas por la mañana',
      'source.title': 'Fuente y fecha',
      'source.source': 'Fuente',
      'source.fetched': 'Consultado',
      'source.link': 'Enlace',
      'source.namePh': '[nombre de la fuente]',
      'source.datePh': '[fecha de consulta]',
      'source.urlPh': '[URL de la fuente]',
      'source.unavailable': 'Los datos de la fuente faltan junto con el horario, por eso estos son marcadores de posición.',
      'source.opens': 'se abre en una pestaña nueva',
      'late.eyebrow': '02 · ¿Vas a llegar tarde?',
      'late.title': '¿Vas a llegar tarde?',
      'late.lede': 'Escribe tu nombre y toca el botón. El aviso de retraso llega directamente a la persona encargada de esta página, para que no tengas que llamar.',
      'late.label': 'Tu nombre',
      'late.placeholder': 'Escribe tu nombre',
      'late.button': 'Avisar que voy tarde',
      'late.sending': 'Enviando…',
      'late.privacy': 'Tu nombre solo se usa para este aviso de retraso.',
      'late.errorEmpty': 'Primero escribe tu nombre.',
      'late.errorPrefix': 'No pudimos enviar tu aviso de retraso.',
      'late.errorFallback': 'Inténtalo de nuevo.',
      'late.errorTimeout': 'La solicitud tardó demasiado. Inténtalo de nuevo.',
      'late.successTitle': '¡Gracias, {name}!',
      'late.successTitleNoName': '¡Gracias!',
      'late.successBody': 'Tu aviso de retraso fue enviado.',
      'late.again': 'Enviar otro',
      'footer.line': 'Horarios de START Bus por la mañana desde Victor y Driggs hacia Jackson. Para el equipo de limpieza.',
      'footer.top': 'Volver arriba'
    }
  };

  const ICONS = {
    missing: '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><rect x="6" y="4" width="20" height="24" rx="5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M10.5 11.5h11M10.5 16.5h7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="22.5" r="1.5" fill="currentColor"/></svg>',
    empty: '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 10v6l4 2.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    external: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 5h5v5M19 5l-8 8M11 7H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  const state = {
    lang: 'en',
    schedule: {
      ready: false,
      missing: true,
      live: false,
      source: { name: null, url: null, fetched_at: null },
      trip: null,
      arrivalStop: null,
      runStops: [],
      routes: defaultRoutes()
    },
    late: { status: 'idle', name: '', errorKey: null, errorText: '' }
  };

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function t(key) {
    const table = I18N[state.lang] || I18N.en;
    if (Object.prototype.hasOwnProperty.call(table, key)) return table[key];
    if (Object.prototype.hasOwnProperty.call(I18N.en, key)) return I18N.en[key];
    return key;
  }

  function clean(value) {
    if (value === null || value === undefined) return null;
    const text = String(value).replace(/\s+/g, ' ').trim();
    return text || null;
  }

  function defaultRoutes() {
    return ROUTES.map(function (route) {
      return { id: route.id, from: route.from, to: route.to, times: [], arrival: null };
    });
  }

  /* ---------- Language ---------- */

  function initialLang() {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === 'en' || stored === 'es') return stored;
    } catch (error) {
      /* storage can be unavailable in private modes */
    }
    try {
      const requested = new URLSearchParams(window.location.search).get('lang');
      if (requested === 'en' || requested === 'es') return requested;
    } catch (error) {
      /* ignore malformed URLs */
    }
    const browserLang = (navigator.language || '').toLowerCase();
    return browserLang.indexOf('es') === 0 ? 'es' : 'en';
  }

  function applyTranslations() {
    document.title = t('meta.title');
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', t('meta.description'));

    $$('[data-i18n]').forEach(function (node) {
      node.textContent = t(node.getAttribute('data-i18n'));
    });
    $$('[data-i18n-html]').forEach(function (node) {
      node.innerHTML = t(node.getAttribute('data-i18n-html'));
    });
    $$('[data-i18n-placeholder]').forEach(function (node) {
      node.setAttribute('placeholder', t(node.getAttribute('data-i18n-placeholder')));
    });
    $$('[data-i18n-aria-label]').forEach(function (node) {
      node.setAttribute('aria-label', t(node.getAttribute('data-i18n-aria-label')));
    });
  }

  function setLang(lang, persist) {
    state.lang = lang === 'es' ? 'es' : 'en';
    document.documentElement.lang = state.lang;

    if (persist !== false) {
      try {
        window.localStorage.setItem(STORAGE_KEY, state.lang);
      } catch (error) {
        /* ignore */
      }
    }

    $$('.lang-btn').forEach(function (button) {
      const active = button.getAttribute('data-lang') === state.lang;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    applyTranslations();
    renderSchedule();
    renderSource();
    renderLate();
  }

  /* ---------- Schedule data ---------- */

  function routeId(value) {
    const text = String(value === null || value === undefined ? '' : value).toLowerCase();
    if (text.indexOf('victor') !== -1) return 'victor';
    if (text.indexOf('driggs') !== -1) return 'driggs';
    return null;
  }

  function normalizeTimes(value) {
    if (!Array.isArray(value)) return [];
    const times = [];
    value.forEach(function (item) {
      if (typeof item === 'string' || typeof item === 'number') {
        const time = clean(item);
        if (time) times.push({ time: time, note: '' });
        return;
      }
      if (!item || typeof item !== 'object') return;
      const time = clean(item.time !== undefined ? item.time : (item.departure !== undefined ? item.departure : (item.departs !== undefined ? item.departs : (item.label !== undefined ? item.label : item.value))));
      if (!time) return;
      const note = clean(item.note !== undefined ? item.note : (item.notes !== undefined ? item.notes : (item.detail !== undefined ? item.detail : item.details)));
      times.push({ time: time, note: note || '' });
    });
    return times;
  }

  /*
   * Canonical shape (see data/start_bus_schedule_morning.json):
   * { status, source: {name, url, fetched_at}, routes: [{id, from, to, times: [{time, note}]}] }
   * Also accepts routes as an object and a flat `rows` array, so a populated live
   * copy can be read without changing the page. Unrecognized shapes are ignored.
   */
  function normalizeSchedule(input) {
    let raw = input;
    if (raw && typeof raw === 'object' && raw.data && typeof raw.data === 'object' && !raw.routes && !raw.rows) {
      raw = raw.data;
    }

    const result = {
      recognized: false,
      missing: true,
      source: { name: null, url: null, fetched_at: null },
      trip: null,
      arrivalStop: null,
      runStops: [],
      routes: defaultRoutes()
    };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return result;

    const sourceRaw = raw.source && typeof raw.source === 'object' ? raw.source : {};
    result.source = {
      name: clean(sourceRaw.name !== undefined ? sourceRaw.name : (raw.source_name !== undefined ? raw.source_name : (raw.source_title !== undefined ? raw.source_title : (raw.sourceName !== undefined ? raw.sourceName : raw.sourceTitle)))),
      url: clean(sourceRaw.url !== undefined ? sourceRaw.url : (raw.source_url !== undefined ? raw.source_url : raw.sourceUrl)),
      fetched_at: clean(sourceRaw.fetched_at !== undefined ? sourceRaw.fetched_at : (sourceRaw.fetchedAt !== undefined ? sourceRaw.fetchedAt : (raw.fetched_at !== undefined ? raw.fetched_at : (raw.fetchedAt !== undefined ? raw.fetchedAt : raw.fetched))))
    };

    const byId = {};
    result.routes.forEach(function (route) {
      byId[route.id] = route;
    });

    let hasRouteShape = false;

    if (Array.isArray(raw.routes)) {
      hasRouteShape = true;
      raw.routes.forEach(function (route) {
        if (!route || typeof route !== 'object') return;
        const id = routeId(route.id !== undefined ? route.id : (route.route !== undefined ? route.route : (route.from !== undefined ? route.from : (route.origin !== undefined ? route.origin : route.name))));
        if (!id) return;
        const target = byId[id];
        const from = clean(route.from);
        const to = clean(route.to);
        if (from) target.from = from;
        if (to) target.to = to;
        const list = route.times !== undefined ? route.times : (route.rows !== undefined ? route.rows : (route.departures !== undefined ? route.departures : (route.departs !== undefined ? route.departs : route.schedule)));
        target.times = normalizeTimes(list);
      });
    } else if (raw.routes && typeof raw.routes === 'object') {
      hasRouteShape = true;
      Object.keys(raw.routes).forEach(function (key) {
        const id = routeId(key);
        if (!id) return;
        const value = raw.routes[key];
        const target = byId[id];
        if (Array.isArray(value)) {
          target.times = normalizeTimes(value);
        } else if (value && typeof value === 'object') {
          const list = value.times !== undefined ? value.times : (value.rows !== undefined ? value.rows : (value.departures !== undefined ? value.departures : value.departs));
          target.times = normalizeTimes(list);
          const from = clean(value.from);
          const to = clean(value.to);
          if (from) target.from = from;
          if (to) target.to = to;
        }
      });
    }

    if (Array.isArray(raw.rows)) {
      hasRouteShape = true;
      raw.rows.forEach(function (row) {
        if (!row || typeof row !== 'object') return;

        // Stop-based rows: {stop, departure_time, arrival_jackson, trip}
        const stop = clean(row.stop !== undefined ? row.stop : row.stop_name);
        const dep = clean(row.departure_time !== undefined ? row.departure_time : (row.departure !== undefined ? row.departure : (row.departs !== undefined ? row.departs : (row.time !== undefined ? row.time : row.label))));
        const routeValue = row.route !== undefined ? row.route : (row.from !== undefined ? row.from : (row.origin !== undefined ? row.origin : (row.direction !== undefined ? row.direction : (row.start !== undefined ? row.start : row.town))));

        if (stop && dep && !routeValue) {
          const arrival = clean(row.arrival_jackson);
          if (row.trip) result.trip = clean(row.trip);
          result.runStops.push({ stop: stop, time: dep, arrival: arrival });
          if (arrival) result.arrivalStop = clean(row.trip_arrival_stop || row.arrival_stop) || result.arrivalStop;
          const id = routeId(stop);
          if (id) {
            byId[id].times.push({ time: dep, note: stop });
            if (arrival) byId[id].arrival = arrival;
          }
          return;
        }

        const id = routeId(routeValue);
        if (!id) return;
        if (!dep) return;
        const note = clean(row.note !== undefined ? row.note : (row.notes !== undefined ? row.notes : (row.stop !== undefined ? row.stop : row.detail)));
        byId[id].times.push({ time: dep, note: note || '' });
      });
      if (result.runStops.length) {
        const last = result.runStops[result.runStops.length - 1];
        result.arrivalStop = result.arrivalStop || last.stop;
      }
    }

    const status = String(raw.status !== undefined ? raw.status : (raw.state !== undefined ? raw.state : '')).trim().toLowerCase();
    const explicitlyMissing = raw.missing === true || ['missing', 'unavailable', 'error', 'failed', 'none'].indexOf(status) !== -1;
    const knownStatus = ['ok', 'available', 'success', 'ready', 'complete'].indexOf(status) !== -1;
    const totalTimes = result.routes.reduce(function (sum, route) {
      return sum + route.times.length;
    }, 0);

    result.recognized = hasRouteShape || explicitlyMissing || knownStatus || Boolean(result.source.name || result.source.url || result.source.fetched_at);
    if (!result.recognized) {
      result.missing = true;
      result.routes = defaultRoutes();
      result.source = { name: null, url: null, fetched_at: null };
      return result;
    }

    result.missing = explicitlyMissing || !hasRouteShape || (totalTimes === 0 && !knownStatus && raw.missing !== false);
    return result;
  }

  function fetchJson(url, timeoutMs) {
    const controller = new AbortController();
    const timer = window.setTimeout(function () {
      controller.abort();
    }, timeoutMs || 8000);

    return window.fetch(url, {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: controller.signal
    }).then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    }).finally(function () {
      window.clearTimeout(timer);
    });
  }

  function applySchedule(normalized, live) {
    state.schedule = {
      ready: true,
      missing: Boolean(normalized.missing),
      live: Boolean(live),
      source: normalized.source || { name: null, url: null, fetched_at: null },
      trip: normalized.trip || null,
      arrivalStop: normalized.arrivalStop || null,
      runStops: normalized.runStops || [],
      routes: normalized.routes && normalized.routes.length ? normalized.routes : defaultRoutes()
    };
    renderSchedule();
    renderSource();
  }

  function loadSchedule() {
    let loaded = false;

    // First load: the saved copy in this folder.
    fetchJson(LOCAL_URL, 6000).then(function (raw) {
      const normalized = normalizeSchedule(raw);
      if (!normalized.recognized) throw new Error('Unrecognized schedule data');
      loaded = true;
      applySchedule(normalized, false);
    }).catch(function () {
      /* fall through to the live copy and then the missing state */
    }).then(function () {
      // Then refresh from the live copy so a page reload updates the numbers.
      return fetchJson(LIVE_URL, 8000).then(function (raw) {
        const normalized = normalizeSchedule(raw);
        if (!normalized.recognized) throw new Error('Unrecognized live schedule data');
        loaded = true;
        applySchedule(normalized, true);
      });
    }).catch(function () {
      if (!loaded) {
        applySchedule({ missing: true, source: { name: null, url: null, fetched_at: null }, routes: defaultRoutes() }, false);
      }
    });
  }

  /* ---------- Schedule rendering ---------- */

  function makeMissingCard() {
    const card = document.createElement('div');
    card.className = 'missing-card';

    const head = document.createElement('div');
    head.className = 'missing-head';

    const icon = document.createElement('span');
    icon.className = 'missing-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = ICONS.missing;

    const copy = document.createElement('div');
    copy.className = 'missing-copy';
    const title = document.createElement('h4');
    title.textContent = t('missing.title');
    const body = document.createElement('p');
    body.textContent = t('missing.body');
    copy.appendChild(title);
    copy.appendChild(body);

    head.appendChild(icon);
    head.appendChild(copy);

    const ghost = document.createElement('div');
    ghost.className = 'ghost-schedule';
    ghost.setAttribute('aria-hidden', 'true');

    const label = document.createElement('div');
    label.className = 'ghost-label';
    label.textContent = t('missing.placeholder');
    ghost.appendChild(label);

    [44, 30, 50].forEach(function (width, index) {
      const row = document.createElement('div');
      row.className = 'ghost-row';

      const dot = document.createElement('span');
      dot.className = 'ghost-dot';

      const bar = document.createElement('span');
      bar.className = 'ghost-bar';
      bar.style.setProperty('--w', width + '%');
      bar.style.animationDelay = (index * 0.28) + 's';

      const chip = document.createElement('span');
      chip.className = 'ghost-chip';

      row.appendChild(dot);
      row.appendChild(bar);
      row.appendChild(chip);
      ghost.appendChild(row);
    });

    card.appendChild(head);
    card.appendChild(ghost);
    return card;
  }

  function makeEmptyCard() {
    const card = document.createElement('div');
    card.className = 'empty-card';

    const icon = document.createElement('span');
    icon.className = 'empty-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = ICONS.empty;

    const copy = document.createElement('div');
    copy.className = 'empty-copy';
    const title = document.createElement('h4');
    title.textContent = t('empty.title');
    const body = document.createElement('p');
    body.textContent = t('empty.body');
    copy.appendChild(title);
    copy.appendChild(body);

    card.appendChild(icon);
    card.appendChild(copy);
    return card;
  }

  function makeTimes(times, arrival, arrivalStop) {
    const fragment = document.createDocumentFragment();

    const meta = document.createElement('div');
    meta.className = 'times-meta';
    const count = document.createElement('span');
    count.className = 'times-count';
    count.textContent = times.length === 1 ? t('times.countOne') : t('times.countMany').replace('{n}', String(times.length));
    meta.appendChild(count);
    fragment.appendChild(meta);

    const list = document.createElement('ul');
    list.className = 'time-grid';

    times.forEach(function (item) {
      const li = document.createElement('li');
      li.className = 'time-card';

      const value = document.createElement('span');
      value.className = 'time-value';
      value.textContent = item.time;
      li.appendChild(value);

      if (item.note) {
        const note = document.createElement('span');
        note.className = 'time-note';
        note.textContent = item.note;
        li.appendChild(note);
      }

      list.appendChild(li);
    });

    if (arrival) {
      const li = document.createElement('li');
      li.className = 'time-card time-card-arrival';

      const value = document.createElement('span');
      value.className = 'time-value';
      value.textContent = arrival;
      li.appendChild(value);

      if (arrivalStop) {
        const note = document.createElement('span');
        note.className = 'time-note';
        note.textContent = t('route.arrive').replace('{stop}', arrivalStop);
        li.appendChild(note);
      }

      list.appendChild(li);
    }

    fragment.appendChild(list);
    return fragment;
  }

  function makeRunList(runStops, trip) {
    const section = document.createElement('div');
    section.className = 'run-stops';

    const title = document.createElement('h4');
    title.className = 'run-title';
    title.textContent = t('run.title');
    section.appendChild(title);

    const shortTrip = trip ? trip.split(':')[0].trim() : '';
    if (shortTrip) {
      const lead = document.createElement('p');
      lead.className = 'run-lead';
      lead.textContent = t('run.lead').replace('{trip}', shortTrip);
      section.appendChild(lead);
    }

    const list = document.createElement('ol');
    list.className = 'run-list';
    runStops.forEach(function (item, index) {
      const li = document.createElement('li');
      li.className = 'run-row' + (index === runStops.length - 1 ? ' is-arrival' : '');

      const time = document.createElement('span');
      time.className = 'run-time';
      time.textContent = item.time;

      const stop = document.createElement('span');
      stop.className = 'run-stop';
      stop.textContent = item.stop;

      li.appendChild(time);
      li.appendChild(stop);
      list.appendChild(li);
    });
    section.appendChild(list);
    return section;
  }

  function renderSchedule() {
    if (!state.schedule.ready) return;
    const schedule = state.schedule;

    ROUTES.forEach(function (definition) {
      const body = document.getElementById('body-' + definition.id);
      if (!body) return;

      const route = schedule.routes.filter(function (item) {
        return item.id === definition.id;
      })[0] || { id: definition.id, from: definition.from, to: definition.to, times: [], arrival: null };

      body.replaceChildren();

      if (schedule.missing) {
        body.appendChild(makeMissingCard());
      } else if (!route.times.length && !route.arrival) {
        body.appendChild(makeEmptyCard());
      } else {
        body.appendChild(makeTimes(route.times, route.arrival, schedule.arrivalStop));
      }
    });

    const runHost = document.getElementById('run-host');
    if (runHost) {
      runHost.replaceChildren();
      if (!schedule.missing && schedule.runStops.length > 1) {
        runHost.appendChild(makeRunList(schedule.runStops, schedule.trip));
      }
    }

    const alert = document.getElementById('hero-alert');
    const alertText = document.getElementById('hero-alert-text');
    if (alert && alertText) {
      const show = schedule.missing;
      alert.hidden = !show;
      alertText.textContent = show ? t('hero.missingNotice') : '';
    }
  }

  /* ---------- Source rendering ---------- */

  function safeHttpUrl(value) {
    if (!value) return null;
    try {
      const url = new URL(String(value));
      if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
    } catch (error) {
      /* not a URL */
    }
    return null;
  }

  function prettyUrl(href) {
    try {
      const url = new URL(href);
      const path = url.pathname === '/' ? '' : url.pathname;
      return (url.hostname.replace(/^www\./, '') + path + url.search).replace(/\/$/, '') || url.hostname;
    } catch (error) {
      return href;
    }
  }

  function formatFetched(value, lang) {
    const text = clean(value);
    if (!text) return null;
    const locale = lang === 'es' ? 'es-MX' : 'en-US';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };

    const dateOnly = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dateOnly) {
      const date = new Date(Date.UTC(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]), 12));
      if (!isNaN(date.getTime())) {
        return new Intl.DateTimeFormat(locale, Object.assign({}, options, { timeZone: 'UTC' })).format(date);
      }
    }

    const date = new Date(text);
    if (isNaN(date.getTime())) return text;

    if (/T|\d{2}:\d{2}/.test(text)) {
      return new Intl.DateTimeFormat(locale, Object.assign({}, options, { timeZone: DENVER_TZ })).format(date);
    }
    return new Intl.DateTimeFormat(locale, options).format(date);
  }

  function renderSource() {
    const schedule = state.schedule;
    const source = schedule.source || { name: null, url: null, fetched_at: null };

    const nameEl = document.getElementById('source-name');
    const dateEl = document.getElementById('source-date');
    const linkEl = document.getElementById('source-link');
    const noteEl = document.getElementById('source-note');
    if (!nameEl || !dateEl || !linkEl || !noteEl) return;

    const hasName = Boolean(source.name);
    const hasDate = Boolean(source.fetched_at);
    const hasUrl = Boolean(source.url);

    nameEl.textContent = hasName ? source.name : t('source.namePh');
    nameEl.className = hasName ? '' : 'placeholder';

    dateEl.textContent = hasDate ? formatFetched(source.fetched_at, state.lang) : t('source.datePh');
    dateEl.className = hasDate ? '' : 'placeholder';

    linkEl.replaceChildren();
    const href = safeHttpUrl(source.url);
    if (href) {
      const link = document.createElement('a');
      link.className = 'source-link';
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const label = prettyUrl(href);
      const urlText = document.createElement('span');
      urlText.className = 'source-url';
      urlText.textContent = label;
      link.appendChild(urlText);
      link.insertAdjacentHTML('beforeend', ICONS.external);
      link.setAttribute('aria-label', label + ' — ' + t('source.opens'));
      linkEl.appendChild(link);
    } else {
      const placeholder = document.createElement('span');
      placeholder.className = 'placeholder';
      placeholder.textContent = t('source.urlPh');
      linkEl.appendChild(placeholder);
    }

    const anyDetails = hasName || hasDate || hasUrl;
    noteEl.hidden = anyDetails;
    noteEl.textContent = t('source.unavailable');
  }

  /* ---------- Route tabs ---------- */

  function initTabs() {
    const tabs = $$('.route-tab');
    if (!tabs.length) return;

    function activate(routeName, moveFocus) {
      tabs.forEach(function (tab) {
        const active = tab.getAttribute('data-route') === routeName;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;

        const panel = document.getElementById('panel-' + tab.getAttribute('data-route'));
        if (panel) panel.hidden = !active;
        if (active && moveFocus) tab.focus();
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activate(tab.getAttribute('data-route'), false);
      });

      tab.addEventListener('keydown', function (event) {
        let next = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = tabs[(index + 1) % tabs.length];
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = tabs[(index - 1 + tabs.length) % tabs.length];
        else if (event.key === 'Home') next = tabs[0];
        else if (event.key === 'End') next = tabs[tabs.length - 1];

        if (next) {
          event.preventDefault();
          activate(next.getAttribute('data-route'), true);
        }
      });
    });

    if (window.location.hash === '#driggs') activate('driggs', false);
  }

  /* ---------- Late notice ---------- */

  function renderLate() {
    const form = document.getElementById('late-form');
    const result = document.getElementById('late-result');
    const submit = document.getElementById('late-submit');
    const submitLabel = document.getElementById('late-submit-label');
    const errorEl = document.getElementById('late-error');
    const input = document.getElementById('late-name');
    if (!form || !result || !submit || !submitLabel || !errorEl || !input) return;

    const late = state.late;
    const success = late.status === 'success';
    const sending = late.status === 'sending';
    const failed = late.status === 'error';

    form.hidden = success;
    result.hidden = !success;
    submit.disabled = sending;
    submitLabel.textContent = sending ? t('late.sending') : t('late.button');

    errorEl.hidden = !failed;
    if (failed) {
      errorEl.textContent = late.errorKey ? t(late.errorKey) : (t('late.errorPrefix') + ' ' + (late.errorText || t('late.errorFallback')));
      input.setAttribute('aria-invalid', 'true');
    } else {
      errorEl.textContent = '';
      input.removeAttribute('aria-invalid');
    }

    if (success) {
      result.replaceChildren();

      const icon = document.createElement('div');
      icon.className = 'late-result-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = ICONS.check;

      const title = document.createElement('h3');
      title.textContent = late.name ? t('late.successTitle').replace('{name}', late.name) : t('late.successTitleNoName');

      const body = document.createElement('p');
      body.textContent = t('late.successBody');

      const again = document.createElement('button');
      again.type = 'button';
      again.className = 'btn btn-outline-dark';
      again.textContent = t('late.again');
      again.addEventListener('click', function () {
        state.late = { status: 'idle', name: '', errorKey: null, errorText: '' };
        input.value = '';
        renderLate();
        input.focus();
      });

      result.appendChild(icon);
      result.appendChild(title);
      result.appendChild(body);
      result.appendChild(again);
    } else {
      result.replaceChildren();
    }
  }

  function initLateForm() {
    const form = document.getElementById('late-form');
    const input = document.getElementById('late-name');
    const result = document.getElementById('late-result');
    if (!form || !input) return;

    input.addEventListener('input', function () {
      if (state.late.status === 'error') {
        state.late = { status: 'idle', name: '', errorKey: null, errorText: '' };
        renderLate();
      }
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (state.late.status === 'sending') return;

      const name = input.value.replace(/\s+/g, ' ').trim();
      const honeypot = form.elements.namedItem('_hp');

      // Bots that fill the hidden field get a quiet success and nothing is sent.
      if (honeypot && honeypot.value) {
        state.late = { status: 'success', name: name, errorKey: null, errorText: '' };
        form.reset();
        renderLate();
        return;
      }

      if (!name) {
        state.late = { status: 'error', name: '', errorKey: 'late.errorEmpty', errorText: '' };
        renderLate();
        input.focus();
        return;
      }

      state.late = { status: 'sending', name: name, errorKey: null, errorText: '' };
      renderLate();

      const controller = new AbortController();
      const timer = window.setTimeout(function () {
        controller.abort();
      }, 15000);

      window.fetch(COLLECT_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: name, message: 'Running late' }),
        signal: controller.signal
      }).then(function (response) {
        return response.json().catch(function () {
          return null;
        }).then(function (payload) {
          if (response.ok && payload && payload.ok) {
            state.late = { status: 'success', name: name, errorKey: null, errorText: '' };
            form.reset();
            renderLate();
            if (result) result.focus({ preventScroll: true });
          } else {
            const message = payload && payload.error ? String(payload.error) : 'HTTP ' + response.status;
            state.late = { status: 'error', name: name, errorKey: null, errorText: message };
            renderLate();
          }
        });
      }).catch(function (error) {
        if (error && error.name === 'AbortError') {
          state.late = { status: 'error', name: name, errorKey: 'late.errorTimeout', errorText: '' };
        } else {
          state.late = { status: 'error', name: name, errorKey: null, errorText: error && error.message ? error.message : '' };
        }
        renderLate();
      }).finally(function () {
        window.clearTimeout(timer);
      });
    });
  }

  /* ---------- Header, query string, startup ---------- */

  function initHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;
    function onScroll() {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function handleReturnFromForm() {
    let params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (error) {
      return;
    }
    if (params.get('sent') !== 'late') return;

    state.late = { status: 'success', name: '', errorKey: null, errorText: '' };
    renderLate();

    params.delete('sent');
    const query = params.toString();
    try {
      window.history.replaceState(null, '', window.location.pathname + (query ? '?' + query : '') + window.location.hash);
    } catch (error) {
      /* history can be restricted; the thank-you still shows */
    }
  }

  function init() {
    $$('.lang-btn').forEach(function (button) {
      button.addEventListener('click', function () {
        setLang(button.getAttribute('data-lang'));
      });
    });

    setLang(initialLang(), false);
    initTabs();
    initLateForm();
    initHeader();
    handleReturnFromForm();
    loadSchedule();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
