(() => {
  'use strict';
  const images = window.BORRIUS_IMAGES || { creatures: {}, items: {}, itemScreens: {}, machines: {}, locations: [], places: {} };
  const locations = images.locations.map((location) => ({
    n: location.name, l: '', g: location.group, location,
    d: location.neighbors.length ? [['Locais conectados', location.neighbors]] : [],
  }));
  const dex = window.BORRIUS_DEX;
  const trainerIndexUrl = 'https://docs.google.com/spreadsheets/d/1Ha06sD9mKw5yXXT2icVZjVQapcArU5C5gLEvA-hkq9o/edit#gid=220234150';
  const difficulties = ['Vanilla', 'Difficult', 'Expert', 'Insane', 'Comuns'];
  const formKeys = new Map();
  for (const [key, profile] of Object.entries(dex.profiles)) {
    if (!formKeys.has(profile.base)) formKeys.set(profile.base, []);
    formKeys.get(profile.base).push(key);
  }
  const { pokemon: wildEncounters, ...otherCategories } = window.BORRIUS;
  const pokemon = dex.order.map((key) => {
    const profile = dex.profiles[key];
    const forms = formKeys.get(profile.base);
    const encounters = forms.flatMap((id) => dex.profiles[id].locations);
    return { n: profile.name, l: '', d: [], g: '', id: String(profile.num).padStart(3, '0'), key, profile, encounters, forms };
  });
  const database = { pokemon, locais: locations, treinadores: window.BORRIUS_TRAINERS, ...otherCategories };
  const sources = window.BORRIUS_SOURCES;
  const metadata = {
    pokemon: { title: 'Pokédex', label: 'Pokémon', short: 'Espécies e formas', subtitle: 'Busque por nome, número ou local. Selecione um Pokémon para abrir a ficha.', icon: 'ball', filter: 'Método' },
    locais: { title: 'Locais de Borrius', label: 'Locais', short: 'Rotas, cidades e cavernas', subtitle: 'Reconheça os lugares pelas capturas e veja quais áreas se conectam.', icon: 'map', filter: 'Tipo de local' },
    treinadores: { title: 'Treinadores', label: 'Treinadores', short: 'Chefes e equipes', subtitle: 'Busque por treinador, Pokémon ou local e filtre as batalhas por dificuldade.', icon: 'trainers', filter: 'Dificuldade ou grupo' },
    missoes: { title: 'Missões e eventos', label: 'Missões', short: 'Objetivos e prêmios', subtitle: 'Veja onde começar, quais são os requisitos e o que você ganha.', icon: 'missions', filter: 'Etapa ou evento' },
    itens: { title: 'TMs e itens', label: 'TMs e itens', short: 'Golpes e itens-chave', subtitle: 'Consulte TMs, HMs, Mega Stones, Cristais Z e outros itens.', icon: 'items', filter: 'Tipo de item' },
    raids: { title: 'Raids e recompensas', label: 'Raids', short: 'Covis e recompensas', subtitle: 'Busque Pokémon, itens e chances de recompensa nos 32 covis.', icon: 'raids', filter: 'Estrelas' },
    frontier: { title: 'Battle Frontier', label: 'Battle Frontier', short: 'Tutores e serviços', subtitle: 'Consulte tutores, custos em BP, instalações e serviços em Seaport City.', icon: 'frontier', filter: 'Atividade' },
    atributos: { title: 'Atributos ajustados', label: 'Atributos', short: 'Escala do New Game+', subtitle: 'Confira os atributos com o ajuste de escala do New Game+ ativado.', icon: 'stats', filter: '' },
    todos: { title: 'Busca na base', subtitle: 'Procure por Pokémon, treinador, rota, missão, golpe ou item.', icon: 'search', filter: '' },
    progresso: { title: 'Meu progresso', subtitle: 'Consulte as missões concluídas e as TMs que você já obteve neste navegador.', icon: 'bookmark', filter: 'Tipo' },
  };
  const icons = {
    ball: '<circle cx="12" cy="12" r="9"/><path d="M3 12h6m6 0h6"/><circle cx="12" cy="12" r="3"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
    trainers: '<circle cx="9" cy="7" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2H3Zm13-16a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2h-3"/>',
    disk: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.25"/><path d="M12 6a6 6 0 0 1 6 6"/>',
    crystal: '<path d="m12 2 7 6v8l-7 6-7-6V8l7-6Zm0 0 3 6v8l-3 6-3-6V8l3-6ZM5 8h14M5 16h14"/>',
    missions: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2m6 2V2M9 10h6m-6 4h6m-6 4h3"/>',
    items: '<path d="M7.4 8.5V7a4.6 4.6 0 0 1 9.2 0v1.5M5 8.5h14l2 12H3l2-12Z"/><path d="M9 13h6m-3-2v4"/>',
    raids: '<path d="m12 2 3 6 6.5 1-4.8 4.7 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5L2.5 9 9 8l3-6Z"/>',
    frontier: '<path d="M7 3h10v7a5 5 0 0 1-10 0V3ZM7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4m-5 3v5m-4 1h8"/>',
    stats: '<path d="M3 20h18m-15-3v-5m6 5V8m6 9V4"/><circle cx="6" cy="9" r=".65"/><circle cx="12" cy="5" r=".65"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    bookmark: '<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4V4Z"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
  };
  const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
  const byId = (id) => document.getElementById(id);
  const create = (tag, className, value) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value) element.textContent = value;
    return element;
  };

  function normalize(value) {
    return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}|\uFE0F/gu, '')
      .replace(/\brota\b/g, 'route').replace(/\b(?:tm|hm)\s+0*(\d+)\b/g, (match) => match.replace(/\s+/g, ''))
      .replace(/\b(tm|hm)0*(\d+)\b/g, '$1$2').replace(/[^\p{Letter}\p{Number}♀♂]+/gu, ' ').trim();
  }

  const battleKey = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const abilityInfo = (name) => window.BORRIUS_BATTLE.abilities[battleKey(name)];
  function moveInfo(name) {
    const [power, pp, description, chance, priority] = window.BORRIUS_BATTLE.moves[battleKey(name)] || [];
    const notes = [];
    if (description) notes.push(description);
    if (chance > 0 && chance < 100) notes.push(`Chance de ativação: ${chance}%.`);
    if (priority) notes.push(`Prioridade ${priority > 0 ? '+' : ''}${priority}.`);
    return { power: power == null ? '—' : String(power), pp: pp == null ? '—' : String(pp), effect: notes.join(' ') || '—' };
  }

  const moveTypes = window.BORRIUS_MOVE_TYPES || {};
  function moveItem(move) {
    const item = create('li', '', move);
    const type = moveTypes[battleKey(move.replace(/\s*\(tutor\)$/i, ''))];
    if (type) {
      item.dataset.type = type;
      item.classList.add('move-typed');
      item.title = dex.typeNames[type] || type;
    }
    return item;
  }
  function typeChips(types) {
    const box = create('span', 'dex-list-types');
    for (const type of types) {
      const chip = create('span', 'dex-type', dex.typeNames[type] || type);
      chip.dataset.type = type;
      box.append(chip);
    }
    return box;
  }

  const speciesByName = new Map();
  for (const [key, profile] of Object.entries(dex.profiles)) {
    speciesByName.set(normalize(profile.name), key);
    const form = profile.name.match(/^(.+) \((Alola|Galar|Hisui|Mega(?: [XY])?|Primal)\)$/);
    if (!form) continue;
    const [, base, modifier] = form;
    const adjective = { Alola: 'Alolan', Galar: 'Galarian', Hisui: 'Hisuian' }[modifier] || modifier;
    speciesByName.set(normalize(`${adjective} ${base}`), key);
  }

  const categoryNames = Object.keys(database);
  const number = new Intl.NumberFormat('pt-BR');
  const collator = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });
  const records = Object.fromEntries(categoryNames.map((key) => [key, database[key].map((record) => {
    const { n, l, id, d, g } = record;
    const teamNames = record.teams?.flatMap(({ label, team }) => [label, ...team.map((member) => member.name)]) || [];
    return { ...record, category: key, searchName: normalize(n), searchId: normalize(id || ''),
      searchText: normalize([n, l, id, g, record.battleType, ...teamNames, ...d.flatMap(([, value]) => value)].join(' ')),
      ...(record.profile && { dexName: normalize([n, id, record.profile.num, ...record.forms.map((form) => dex.profiles[form].name)].join(' ')),
        encounterSearch: record.encounters.map((encounter) => normalize(encounter.join(' '))) }) };
  })]));
  const all = categoryNames.flatMap((key) => records[key]);
  const storageKey = 'atlas-borrius-progresso-v1';
  let marked = new Set();
  try {
    const items = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(items)) marked = new Set(items);
  } catch {
    // The explorer can still be used when browser storage is unavailable.
  }

  const state = { category: 'pokemon', query: '', subgroup: '', place: '', period: '', sort: '', page: 1 };
  const pageSize = 12;
  const cards = new Map();
  const view = {
    query: byId('query'), category: byId('category-filter'), subgroup: byId('subgroup-filter'),
    place: byId('place-filter'), period: byId('period-filter'), sort: byId('sort'),
  };

  document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon); });
  for (const key of categoryNames) {
    const meta = metadata[key];
    const button = create('button', 'category-card');
    button.type = 'button';
    button.dataset.category = key;
    const badge = create('span', 'category-icon');
    badge.innerHTML = icon(meta.icon);
    button.append(badge, create('strong', '', meta.label), create('small', '', meta.short));
    button.addEventListener('click', () => changeCategory(key, true));
    byId('categories').append(button);
    cards.set(key, button);
  }

  const sourceNames = {
    locations: 'Guia de localizações', missions: 'Missões e eventos', tm: 'Planilha original de TMs',
    raids: 'Covis e drops de raids', frontier: 'Guia da Battle Frontier', stats: 'Atributos do New Game+',
  };
  function externalLink(url, title) {
    const link = create('a', '', title);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }
  for (const [key, label] of Object.entries(sourceNames)) {
    byId('sources').append(externalLink(sources[key].url, label));
  }
  byId('sources').append(externalLink('https://www.reddit.com/r/PokemonUnbound/comments/m36wno/hopefully_definitive_list_of_helpful_resources/', 'Compilação no Reddit'));
  byId('sources').append(
    externalLink('https://unboundwiki.com/', 'Pokémon Unbound Wiki'),
    externalLink('https://pokeapi.co/sprites', 'Sprites da PokéAPI'),
    externalLink('https://www.serebii.net/itemdex/inciniumz.shtml', 'Incinium Z no ItemDex'),
    externalLink('https://github.com/Skeli789/Dynamic-Pokemon-Expansion/tree/Unbound', 'Dados da Pokédex de Unbound'),
    externalLink('https://ydarissep.github.io/Unbound-Pokedex/', 'Pokédex de ydarissep'),
    externalLink(trainerIndexUrl, 'Documentação dos treinadores'),
    externalLink('https://github.com/Skeli789/Complete-Fire-Red-Upgrade/tree/b637a27898b14e25dd24d0f69a3e302f0069deb8', 'Dados de golpes e habilidades'),
  );
  const locationByName = new Map(images.locations.map((entry) => [entry.name, entry]));

  function setOptions(select, entries, defaultLabel) {
    const options = defaultLabel ? [new Option(defaultLabel, '')] : [];
    for (const entry of entries) {
      const [value, label] = Array.isArray(entry) ? entry : [entry, entry];
      options.push(new Option(label, value));
    }
    select.replaceChildren(...options);
  }
  setOptions(view.category, [['todos', 'Todas'], ...categoryNames.map((key) => [key, metadata[key].label]), ['progresso', 'Meu progresso']]);

  function currentPool() {
    if (state.category === 'todos') return all;
    if (state.category === 'progresso') return all.filter((r) => r.mark && marked.has(r.mark));
    return records[state.category];
  }

  function configureSection() {
    const category = state.category;
    const meta = metadata[category];
    byId('section-title').textContent = meta.title;
    byId('section-description').textContent = meta.subtitle;
    const sectionIcon = byId('section-icon');
    sectionIcon.dataset.category = category;
    sectionIcon.innerHTML = icon(meta.icon);
    for (const [key, card] of cards) {
      if (category === key) card.setAttribute('aria-current', 'true');
      else card.removeAttribute('aria-current');
    }
    const subgroupLabel = byId('subgroup-label');
    subgroupLabel.firstChild.textContent = meta.filter;
    subgroupLabel.hidden = !meta.filter;
    const placeLabel = byId('place-label');
    placeLabel.hidden = !['raids', 'treinadores'].includes(category);
    placeLabel.firstChild.textContent = category === 'raids' ? 'Covil' : 'Local';
    byId('period-label').hidden = category !== 'pokemon';
    const relevant = currentPool();
    const groups = [...new Set(category === 'pokemon' ? wildEncounters.map((r) => r.g).filter((g) => g !== 'Agenda de enxames')
      : relevant.map((r) => r.g))].sort(collator.compare);
    setOptions(view.subgroup, category === 'treinadores' ? difficulties.map((level) =>
      [level, level === 'Comuns' ? 'Treinadores comuns' : level]) : groups, 'Todos');
    if (!placeLabel.hidden) {
      setOptions(view.place, [...new Set(relevant.map((r) => r.l).filter(Boolean))].sort(collator.compare),
        category === 'raids' ? 'Todos os covis' : 'Todos os locais');
    }
    view.sort.querySelector('[value=total]').hidden = category !== 'atributos';
    view.sort.querySelector('[value=""]').textContent = category === 'pokemon' ? 'Pokédex Nacional' : 'Padrão';
    for (const [key, control] of Object.entries(view)) control.value = state[key];
  }

  function revealExplorer() {
    const title = byId('section-title');
    title.focus({ preventScroll: true });
    byId('base').scrollIntoView({ block: 'start' });
  }
  function changeCategory(category, reveal = false, query = '') {
    Object.assign(state, { category, query, subgroup: '', place: '', period: '', sort: '', page: 1 });
    configureSection();
    render();
    if (location.hash.startsWith('#pokemon/')) location.hash = category === 'treinadores' ? '#treinadores' : '#base';
    else if (category !== 'treinadores' && location.hash === '#treinadores') history.replaceState(null, '', '#base');
    else if (category === 'treinadores' && reveal) history.replaceState(null, '', '#treinadores');
    if (reveal) revealExplorer();
  }

  function searchPool() {
    const query = normalize(state.query);
    const words = query.split(' ').filter(Boolean);
    const exactRoutes = [...query.matchAll(/\broute (\d+)\b/g)].map((m) => new RegExp(`\\broute ${m[1]}\\b`));
    const matchesQuery = (text) => words.every((word) => text.includes(word)) && exactRoutes.every((route) => route.test(text));
    const available = currentPool().filter((r) => {
      if (r.profile) {
        const numericQuery = /^\d+$/.test(query);
        if (numericQuery && Number(query) !== r.profile.num) return false;
        const matchesName = numericQuery || matchesQuery(r.dexName);
        if (matchesName && !state.subgroup && !state.period) return true;
        return r.encounters.some(([, group, , period], index) =>
          (!state.subgroup || group === state.subgroup) && (!state.period || period === state.period) &&
          (matchesName || matchesQuery(r.encounterSearch[index]) || matchesQuery(`${r.dexName} ${r.encounterSearch[index]}`)));
      }
      return (!state.subgroup || r.g === state.subgroup) && (!state.place || r.l === state.place) && matchesQuery(r.searchText);
    });
    if (state.sort === 'az' || state.sort === 'za') {
      available.sort((a, b) => (state.sort === 'az' ? 1 : -1) * collator.compare(a.n, b.n));
    } else if (state.sort === 'total') {
      available.sort((a, b) => Number(b.id) - Number(a.id) || collator.compare(a.n, b.n));
    } else if (query && state.category !== 'pokemon') {
      const rank = (r) => (r.searchName === query || r.searchId === query || r.key && Number(query) === r.profile.num) ? 0 : (r.searchName.startsWith(query) ? 1 : 2);
      available.sort((a, b) => rank(a) - rank(b));
    }
    return available;
  }

  function markButton(record) {
    const button = create('button');
    button.type = 'button';
    const update = () => {
      const active = marked.has(record.mark);
      button.setAttribute('aria-pressed', String(active));
      button.textContent = record.category === 'missoes' ? (active ? 'Missão concluída' : 'Marcar missão concluída')
        : (active ? 'TM obtida' : 'Marcar TM obtida');
    };
    update();
    button.addEventListener('click', () => {
      if (marked.has(record.mark)) marked.delete(record.mark);
      else marked.add(record.mark);
      try { localStorage.setItem(storageKey, JSON.stringify([...marked])); }
      catch { byId('result-count').textContent = 'O progresso foi registrado para esta visita. O armazenamento local não está disponível.'; }
      if (state.category === 'progresso') {
        configureSection();
        render();
        byId('section-title').focus({ preventScroll: true });
      } else {
        update();
      }
    });
    return button;
  }

  function loadImage(alt = '') {
    const picture = create('img');
    picture.alt = alt;
    picture.loading = 'lazy';
    picture.decoding = 'async';
    picture.referrerPolicy = 'no-referrer';
    return picture;
  }

  function thumbnail(url, className, fallback) {
    const frame = create('span', className);
    if (fallback) frame.innerHTML = icon(fallback);
    if (!url) return frame;
    const picture = loadImage();
    frame.append(picture);
    picture.addEventListener('load', () => frame.classList.add('has-picture'), { once: true });
    picture.addEventListener('error', () => {
      picture.remove();
      if (!fallback) frame.remove();
    }, { once: true });
    picture.src = url;
    return frame;
  }

  function screenshot(asset, label) {
    const figure = create('figure', 'record-screenshot');
    const fullSize = externalLink(asset.url, '');
    fullSize.className = 'screenshot-frame';
    fullSize.setAttribute('aria-label', `Ampliar captura de ${label}`);
    const picture = loadImage(`Captura do jogo: ${label}`);
    fullSize.append(picture);
    picture.addEventListener('error', () => {
      fullSize.replaceWith(create('p', 'image-unavailable', 'Captura indisponível no momento.'));
    }, { once: true });
    picture.src = asset.url;
    const caption = create('figcaption', '', label);
    caption.append(externalLink(asset.source, 'Pokémon Unbound Wiki'));
    figure.append(fullSize, caption);
    return figure;
  }

  function itemValue(value) {
    const name = value.split(' · ')[0];
    const sprite = images.items[name];
    if (!sprite) return document.createTextNode(value);
    const wrapped = create('span', 'item-value');
    wrapped.append(thumbnail(sprite, 'reward-sprite'), document.createTextNode(value));
    return wrapped;
  }

  function speciesKey(species) {
    const direct = speciesByName.get(normalize(species));
    if (direct) return direct;
    const forms = [
      [/^Mega (.+?)( [XY])?$/, (m) => `${m[1]} (Mega${m[2] || ''})`],
      [/^(?:Alolan|A\.) (.+)$/, (m) => `${m[1]} (Alola)`],
      [/^Primal (.+)$/, (m) => `${m[1]} (Primal)`],
      [/^(.+?) (Heat|Wash|Frost|Fan|Mow|Therian)$/, (m) => `${m[1]} (${m[2]})`],
      [/^Meowstic ([FM])$/, (m) => m[1] === 'F' ? 'Meowstic (Female)' : 'Meowstic'],
      [/^Minior$/, () => 'Minior (Shield)'],
      [/^(.+?) \(.*\)$/, (m) => m[1]],
    ];
    for (const [re, name] of forms) {
      const m = species.match(re);
      const key = m && speciesByName.get(normalize(name(m)));
      if (key) return key;
    }
    return undefined;
  }

  const memberSpecies = ({ name }) => name.replace(/\s+\[[^\]]*\]|\s+\((?:respawnable|pre-burned|0 speed IVs)\)/gi, '');
  const profileLink = (key) => '#pokemon/' + key.toLowerCase().replaceAll('_', '-');
  function renderTeams(teams) {
    const section = create('section', 'trainer-teams');
    section.append(create('h3', '', teams.length === 1 ? 'Equipe' : 'Equipes'));
    for (const { label, team } of teams) {
      if (label) section.append(create('h4', 'trainer-variant', label));
      const members = create('div', 'trainer-members');
      for (const member of team) {
        const card = create('article', 'trainer-member');
        const species = memberSpecies(member);
        const key = speciesKey(species);
        const identity = create('div', 'trainer-member-name');
        const name = create(key ? 'a' : 'strong', '', member.name);
        if (key) name.href = profileLink(key);
        identity.append(thumbnail(dex.profiles[key]?.sprite || images.creatures[species]?.[0]?.url, 'dex-evo-sprite', 'ball'), name);
        card.append(identity);
        if (dex.profiles[key]?.types) card.append(typeChips(dex.profiles[key].types));
        if (member.details.length) {
          const details = create('dl', 'trainer-fields');
          for (const [label, value] of member.details) {
            const field = create('div');
            field.append(create('dt', '', label), create('dd', '', value));
            details.append(field);
          }
          card.append(details);
        }
        if (member.moves.length) {
          const moves = create('ul', 'trainer-moves');
          moves.append(...member.moves.map(moveItem));
          card.append(create('h5', '', 'Golpes'), moves);
        }
        if (member.evs.length) {
          const evs = create('dl', 'trainer-evs');
          for (const [label, value] of member.evs) {
            const stat = create('div');
            stat.append(create('dt', '', label), create('dd', '', value));
            evs.append(stat);
          }
          card.append(create('h5', '', 'EVs'), evs);
        }
        members.append(card);
      }
      section.append(members);
    }
    return section;
  }

  const counters = window.BORRIUS_COUNTERS || {};
  function renderCounterPick(pick) {
    const profile = dex.profiles[pick.key];
    const card = create('article', 'counter-pick');
    const identity = create('div', 'trainer-member-name');
    const name = create(profile ? 'a' : 'strong', '', profile?.name || pick.key);
    if (profile) name.href = profileLink(pick.key);
    identity.append(thumbnail(profile?.sprite, 'dex-evo-sprite', 'ball'), name);
    card.append(identity);
    if (profile) card.append(typeChips(profile.types));
    if (pick.inicial) card.append(create('p', 'counter-starter', `Se você escolheu ${pick.inicial}`));
    card.append(create('p', 'counter-where', pick.onde));
    if (pick.porque) card.append(create('p', '', pick.porque));
    if (pick.set) {
      const fields = create('dl', 'trainer-fields');
      for (const [label, value] of [['Nível', pick.set.nivel], ['Natureza', pick.set.natureza], ['Habilidade', pick.set.habilidade], ['Item', pick.set.item]]) {
        if (!value) continue;
        const field = create('div');
        field.append(create('dt', '', label), create('dd', '', String(value)));
        fields.append(field);
      }
      card.append(create('h5', '', 'Set sugerido'), fields);
      if (pick.set.golpes?.length) {
        const moves = create('ul', 'trainer-moves');
        moves.append(...pick.set.golpes.map(moveItem));
        card.append(moves);
      }
    }
    if (pick.coverage?.length) {
      const moves = create('ul', 'counter-moves counter-coverage');
      for (const { name, targets } of pick.coverage) {
        const move = moveItem(name);
        const detail = targets.map(({ name, multiplier }) => `${name} (${multiplier}×)`).join(', ');
        move.replaceChildren(create('strong', '', name), create('span', '', detail));
        moves.append(move);
      }
      card.append(create('h5', '', 'Golpes counter no set'), moves);
    }
    return card;
  }

  function renderCounters(guide, record) {
    const section = create('section', 'trainer-counters');
    const difficulty = record.g;
    section.append(create('h3', '', `Como vencer · ${difficulty}`));
    const manual = difficulty === 'Insane';
    const summary = manual ? guide.resumo : guide.resumoComum;
    if (summary || guide.limite) {
      const intro = create('p', 'counter-summary', summary);
      if (guide.limite) intro.prepend(create('span', 'counter-cap', guide.limite));
      section.append(intro);
    }
    const note = guide.dificuldades?.[difficulty];
    if (note) {
      const box = create('p', 'counter-difficulty');
      box.append(create('strong', '', `No ${difficulty}: `), document.createTextNode(note));
      section.append(box);
    }
    const tipsForDifficulty = manual ? guide.dicas : guide.dicasPorDificuldade?.[difficulty];
    if (tipsForDifficulty?.length) {
      const tips = create('ul', 'counter-tips');
      tips.append(...tipsForDifficulty.map((tip) => create('li', '', tip)));
      section.append(create('h4', '', 'Dicas'), tips);
    }
    const candidates = [...(guide.pokemon || []), ...(guide.candidatos || [])];
    const alternatives = new Map((guide.alternativas || []).map((candidate) => [candidate.key, candidate]));
    const groups = manual ? [{ picks: guide.pokemon }] : record.teams.map(({ label, team }) => {
      const matchups = {
        opponents: team.map((member) => {
          const name = memberSpecies(member);
          return { ...member, name, key: speciesKey(name) };
        }),
        starter: guide.apenasInicial ? speciesKey(label?.split(' · ').at(-1) || '') : undefined,
        conditions: record.d.find(([key]) => key === 'Condições da batalha')?.[1] || '',
      };
      return { label, matchups, picks: window.BORRIUS_MATCHUPS.recommend({ ...matchups, candidates }) };
    });
    if (groups.some(({ picks }) => picks?.length)) {
      section.append(create('h4', '', 'Pokémon que você já pode ter'));
      if (!manual) section.append(create('p', 'counter-summary', 'Cobertura de tipos contra a equipe desta dificuldade.'));
    }
    for (const { label, matchups, picks } of groups) {
      if (!picks?.length) continue;
      if (label) section.append(create('h5', 'trainer-variant', label));
      const grid = create('div', 'counter-picks');
      const species = (key) => dex.profiles[key]?.base || key;
      const usedSpecies = new Set(picks.map((pick) => species(pick.key)));
      for (const pick of picks) {
        const card = renderCounterPick(pick);
        const key = typeof pick.alternativa === 'string' ? pick.alternativa
          : pick.alternativa?.[difficulty] || pick.alternativa?.padrao;
        const candidate = alternatives.get(key);
        if (candidate && !usedSpecies.has(species(key))) {
          const alternative = manual ? candidate
            : window.BORRIUS_MATCHUPS.recommend({ ...matchups, candidates: [candidate], includeUtility: true })[0];
          if (alternative) {
            const details = create('details', 'counter-alternative');
            const name = dex.profiles[key]?.name || key;
            details.append(create('summary', '', `Escolheu outro inicial? Use ${name}`),
              renderCounterPick({ ...alternative, porque: alternative.porque || candidate.porque }));
            card.append(details);
            usedSpecies.add(species(key));
          }
        }
        grid.append(card);
      }
      section.append(grid);
    }
    if (manual && guide.golpes?.length) {
      const list = create('ul', 'counter-moves');
      for (const move of guide.golpes) {
        const item = create('li');
        const head = create('div', 'counter-move-head');
        head.append(create('strong', '', move.golpe));
        if (move.tipo) {
          const chip = create('span', 'dex-type', dex.typeNames[move.tipo] || move.tipo);
          chip.dataset.type = move.tipo;
          head.append(chip);
        }
        item.append(head, create('span', 'counter-where', move.quem), create('span', '', move.porque));
        list.append(item);
      }
      section.append(create('h4', '', 'Golpes counter'), list);
    }
    return section;
  }

  function renderDexRecord(record) {
    const query = normalize(state.query);
    const selectedForm = query && !record.searchName.includes(query) &&
      record.forms.find((key) => key !== record.key && normalize(dex.profiles[key].name).includes(query));
    const key = selectedForm || record.key;
    const profile = dex.profiles[key];
    const row = create('a', 'record dex-entry');
    row.dataset.category = 'pokemon';
    row.href = profileLink(key);
    const name = create('span', 'row-name');
    name.append(thumbnail(profile.sprite, 'record-icon', 'ball'), create('strong', '', profile.name));
    const no = create('span', 'dex-list-number', '#' + record.id);
    const types = create('span', 'dex-list-types');
    for (const type of profile.types) {
      const chip = create('span', 'dex-type', dex.typeNames[type] || type);
      chip.dataset.type = type;
      types.append(chip);
    }
    const matches = record.encounters.filter(([, method, , period], index) =>
      (!state.subgroup || method === state.subgroup) && (!state.period || period === state.period) &&
      (!query || !/\broute \d+\b/.test(query) || record.encounterSearch[index].includes(query)));
    const placeCount = new Set(matches.map(([place]) => place)).size;
    const status = create('span', 'dex-list-context', placeCount ? `${placeCount} ${placeCount === 1 ? 'local' : 'locais'}` : '');
    row.append(no, name, types, status);
    return row;
  }

  function renderRecord(record) {
    if (record.profile) return renderDexRecord(record);
    const { category, n, l, g, id, d, s, p, battleType, teams, sourceUrl } = record;
    const species = ['pokemon', 'raids', 'atributos'].includes(category);
    const creatures = species ? (images.creatures[n] || []) : [];
    const machine = ['TM', 'HM'].includes(g) ? images.machines[id] : undefined;
    const itemShot = category === 'itens' && !species ? images.itemScreens[n] : undefined;
    const area = record.location || locationByName.get(images.places[l]);
    const itemIcon = category === 'itens' && !species ? images.items[n] : undefined;
    const wide = Boolean(record.location || (itemShot && !itemIcon));
    const art = creatures[0]?.url || machine?.sprite || itemIcon || itemShot?.url || record.location?.url;
    const details = create('details', 'record');
    details.dataset.category = category;
    const summary = create('summary');
    const name = create('span', 'row-name');
    const fallback = machine ? 'disk' : g === 'Cristal Z' ? 'crystal' : species ? 'ball' : metadata[category].icon;
    const badge = thumbnail(art, `record-icon${wide ? ' record-icon-wide' : ''}`, fallback);
    const text = create('span');
    if (id) text.append(create('span', 'record-id', category === 'atributos' ? `Total ${id}` : id));
    if (battleType) text.append(create('span', 'record-id', battleType));
    text.append(create('strong', '', n));
    name.append(badge, text);
    const chevron = create('span', 'chevron');
    chevron.innerHTML = icon('chevron');
    const place = create('span', 'record-place');
    if (l) {
      if (area) place.append(thumbnail(area.url, 'place-thumbnail'));
      place.append(create('span', '', l));
    }
    summary.append(name, place, create('span', 'record-tag', p ? `${g} · ${p}` : g), chevron);
    details.append(summary);

    const content = create('div', 'record-content');
    const gallery = create('div', 'record-gallery');
    if (creatures.length || itemIcon || machine?.sprite) {
      const strip = create('div', 'sprite-strip');
      const sprites = creatures.length ? creatures : [{ name: n, url: itemIcon || machine.sprite }];
      for (const sprite of sprites) {
        const card = create('figure', 'sprite-card');
        card.append(thumbnail(sprite.url, 'sprite-card-image', fallback), create('figcaption', '', sprite.name));
        strip.append(card);
      }
      gallery.append(strip);
    }
    if (machine) gallery.append(screenshot(machine, `${id} ${n}`));
    else if (itemShot) gallery.append(screenshot(itemShot, n));
    else if (area) gallery.append(screenshot(area, area.name));
    if (gallery.childElementCount) content.append(gallery);
    const moveDetails = ['TM', 'HM'].includes(g) ? moveInfo(n) : null;
    const attributesToShow = moveDetails ? [
      ['Potência base', moveDetails.power], ['PP', moveDetails.pp], ['Efeito', moveDetails.effect], ...d,
    ] : d;
    if (attributesToShow.length) {
      const attributes = create('dl');
      for (const [label, value] of attributesToShow) {
        const block = create('div', Array.isArray(value) ? 'list-field' : '');
        const description = create('dd');
        if (Array.isArray(value)) {
          const list = create('ul');
          list.append(...value.map((item) => {
            const entry = create('li');
            entry.append(label === 'Recompensas' ? itemValue(item) : document.createTextNode(item));
            return entry;
          }));
          description.append(list);
        } else {
          description.textContent = value;
        }
        block.append(create('dt', '', label), description);
        attributes.append(block);
      }
      content.append(attributes);
    }
    if (teams) content.append(renderTeams(teams));
    const guide = category === 'treinadores' && (counters[`${n} @ ${l}`] || counters[`${n} @ ${battleType}`] || counters[n]);
    if (guide && teams?.length) content.append(renderCounters(guide, record));
    const actions = create('div', 'record-actions');
    if (record.mark) actions.append(markButton(record));
    if (s) {
      const sheet = sources[s[0]];
      const tab = sheet.tabs[s[1]];
      actions.append(externalLink(tab === undefined ? sheet.url : `${sheet.url}#gid=${tab}`, 'Abrir planilha de origem'));
    }
    if (sourceUrl) actions.append(externalLink(sourceUrl, 'Abrir planilha de origem'));
    if (actions.childElementCount) content.append(actions);
    details.append(content);
    return details;
  }

  function render() {
    const matches = searchPool();
    const pages = Math.max(1, Math.ceil(matches.length / pageSize));
    state.page = Math.min(state.page, pages);
    const container = byId('records');
    const unit = state.category === 'pokemon' ? (matches.length === 1 ? 'espécie' : 'espécies') : (matches.length === 1 ? 'registro' : 'registros');
    const count = `${number.format(matches.length)} ${unit}`;
    byId('result-count').textContent = state.query.trim() ? `${count} para “${state.query.trim()}”` : count;
    byId('reset').hidden = ![state.query, state.subgroup, state.place, state.period, state.sort].some(Boolean);
    if (matches.length) {
      const from = (state.page - 1) * pageSize;
      container.replaceChildren(...matches.slice(from, from + pageSize).map(renderRecord));
    } else {
      const empty = create('p', 'empty-state');
      const emptyProgress = state.category === 'progresso' && marked.size === 0;
      const emptyVanilla = state.category === 'treinadores' && state.subgroup === 'Vanilla';
      if (emptyVanilla) {
        empty.append(create('strong', '', 'Chefes de Vanilla pendentes na fonte'),
          document.createTextNode('O índice da versão 2.1.1.1 ainda lista essa planilha como pendente. '),
          externalLink(trainerIndexUrl, 'Ver documentação'));
      } else {
        empty.append(create('strong', '', emptyProgress ? 'Seu progresso está vazio' : 'Nenhum resultado encontrado'),
          document.createTextNode(emptyProgress ? 'Abra uma missão ou TM para registrar seu progresso.' : 'Tente outro termo ou limpe os filtros.'));
      }
      container.replaceChildren(empty);
    }
    byId('pagination').hidden = pages === 1;
    byId('page-number').textContent = `Página ${state.page} de ${pages}`;
    byId('previous').disabled = state.page === 1;
    byId('next').disabled = state.page === pages;
  }

  byId('hero-search').addEventListener('submit', (event) => {
    event.preventDefault();
    const query = byId('hero-query').value.trim();
    if (query) changeCategory('todos', true, query);
  });
  document.querySelectorAll('[data-query]').forEach((button) => {
    button.addEventListener('click', () => {
      byId('hero-query').value = button.dataset.query;
      changeCategory('todos', true, button.dataset.query);
    });
  });
  byId('saved-link').addEventListener('click', () => changeCategory('progresso', true));
  view.category.addEventListener('change', () => changeCategory(view.category.value, false, state.query));
  for (const key of ['query', 'subgroup', 'place', 'period', 'sort']) {
    const control = view[key];
    control.addEventListener(key === 'query' ? 'input' : 'change', () => {
      state[key] = control.value;
      state.page = 1;
      render();
    });
  }
  byId('reset').addEventListener('click', () => {
    changeCategory(state.category);
    view.query.focus();
  });
  for (const [id, step] of [['previous', -1], ['next', 1]]) {
    byId(id).addEventListener('click', () => {
      state.page += step;
      render();
      revealExplorer();
    });
  }
  configureSection();
  render();

  const siteTitle = document.title;
  const home = byId('atlas-home');
  const profileView = byId('dex-profile');
  let initialLink;
  function openRoute() {
    const match = location.hash.match(/^#pokemon\/([a-z0-9-]+)$/i);
    if (match) {
      if (!home.hidden && document.activeElement.matches('.dex-entry, .trainer-member-name a')) initialLink = document.activeElement;
      const key = match[1].toUpperCase().replaceAll('-', '_');
      home.hidden = true;
      const page = window.renderBorriusPokemon(key, {
        create, thumbnail, profileLink, externalLink, formKeys, locationByName, placeNames: images.places, normalize, moveInfo, abilityInfo,
        backToTrainers: state.category === 'treinadores',
      });
      profileView.replaceChildren(page);
      profileView.hidden = false;
      const name = profileView.querySelector('h1');
      document.title = `${name.textContent} · Atlas Borrius`;
      window.scrollTo(0, 0);
      name.focus({ preventScroll: true });
      return;
    }
    const wasProfile = !profileView.hidden;
    if (wasProfile) {
      profileView.hidden = true;
      profileView.replaceChildren();
      home.hidden = false;
      document.title = siteTitle;
    }
    if (location.hash === '#treinadores') {
      if (state.category !== 'treinadores') changeCategory('treinadores');
      if (wasProfile && initialLink?.isConnected) {
        initialLink.scrollIntoView({ block: 'nearest' });
        initialLink.focus({ preventScroll: true });
      } else revealExplorer();
      initialLink = undefined;
      return;
    }
    if (!wasProfile) return;
    const target = location.hash.slice(1);
    if (target && target !== 'base') byId(target)?.scrollIntoView();
    else if (initialLink?.isConnected) {
      initialLink.scrollIntoView({ block: 'nearest' });
      initialLink.focus({ preventScroll: true });
    } else revealExplorer();
    initialLink = undefined;
  }
  window.addEventListener('hashchange', openRoute);
  openRoute();
})();
