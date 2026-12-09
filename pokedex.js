(() => {
  'use strict';

  function statBar(value, max, average = value) {
    const bar = document.createElement('progress');
    bar.max = max;
    bar.value = value;
    bar.setAttribute('aria-hidden', 'true');
    const hue = Math.min(130, Math.max(4, (average - 28) * 1.48));
    bar.style.setProperty('--stat-color', `hsl(${hue} 82% 39%)`);
    return bar;
  }

  window.renderBorriusPokemon = function renderPokemon(key, ui) {
    const { profiles, typeNames } = window.BORRIUS_DEX;
    const { create, thumbnail, profileLink, externalLink, formKeys, locationByName, placeNames, normalize, moveInfo, abilityInfo, backToTrainers } = ui;
    const profile = profiles[key];
    const page = create('div', 'dex-page');
    const back = create('a', 'dex-back', backToTrainers ? 'Voltar aos treinadores' : 'Voltar à Pokédex');
    back.href = backToTrainers ? '#treinadores' : '#base';
    page.append(back);
    if (!profile) {
      const heading = create('h1', 'dex-missing', 'Pokémon não encontrado');
      heading.tabIndex = -1;
      page.append(heading);
      return page;
    }

    const hero = create('header', 'dex-hero');
    const identity = create('div', 'dex-identity');
    const name = create('h1', '', profile.name);
    name.tabIndex = -1;
    const types = create('div', 'dex-types');
    for (const type of profile.types) {
      const chip = create('span', 'dex-type', typeNames[type] || type);
      chip.dataset.type = type;
      types.append(chip);
    }
    identity.append(create('p', 'dex-number', `#${String(profile.num).padStart(3, '0')} · Pokédex Nacional`), name, types);
    hero.append(identity, thumbnail(profile.sprite, 'dex-portrait', 'ball'));
    page.append(hero);

    const forms = formKeys.get(profile.base);
    if (forms.length > 1) {
      const selector = create('label', 'dex-forms');
      const select = create('select');
      for (const form of forms) select.append(new Option(profiles[form].name, form, false, form === key));
      select.addEventListener('change', () => { location.hash = profileLink(select.value); });
      selector.append(create('span', '', 'Forma'), select);
      page.append(selector);
    }

    const grid = create('div', 'dex-overview');
    function section(title, modifiers = '') {
      const panel = create('section', `dex-panel${modifiers ? ' ' + modifiers : ''}`);
      panel.append(create('h2', '', title));
      return panel;
    }

    const stats = section('Atributos base');
    const labels = ['PS', 'Ataque', 'Defesa', 'Ataque Esp.', 'Defesa Esp.', 'Velocidade'];
    const values = create('dl', 'dex-stats');
    for (const [index, label] of labels.entries()) {
      const row = create('div', 'dex-stat');
      const value = profile.stats[index];
      const readout = create('dd');
      readout.append(create('span', '', String(value)), statBar(value, 255));
      row.append(create('dt', '', label), readout);
      values.append(row);
    }
    const total = profile.stats.reduce((sum, amount) => sum + amount, 0);
    const totalRow = create('div', 'dex-total');
    const totalReadout = create('dd');
    totalReadout.append(create('span', '', String(total)), statBar(total, 255 * labels.length, total / labels.length));
    totalRow.append(create('dt', '', 'Total'), totalReadout);
    values.append(totalRow);
    stats.append(values);

    const abilities = section('Habilidades');
    if (profile.abilities.length) {
      const list = create('ul', 'dex-abilities');
      for (const [index, [label, hidden]] of profile.abilities.entries()) {
        const item = create('li');
        const help = create('div', 'dex-ability-help');
        const trigger = create('button', 'dex-ability-name', label);
        trigger.type = 'button';
        const description = abilityInfo(label);
        const tooltip = create('div', 'dex-ability-tooltip', description || 'Descrição indisponível.');
        tooltip.id = `ability-description-${index}`;
        tooltip.role = 'tooltip';
        tooltip.hidden = true;
        trigger.setAttribute('aria-describedby', tooltip.id);
        const show = () => { tooltip.hidden = false; };
        const hide = () => { tooltip.hidden = true; };
        help.addEventListener('pointerenter', (event) => { if (event.pointerType !== 'touch') show(); });
        help.addEventListener('pointerleave', () => { if (document.activeElement !== trigger) hide(); });
        trigger.addEventListener('focus', show);
        trigger.addEventListener('blur', () => { if (!help.matches(':hover')) hide(); });
        trigger.addEventListener('click', show);
        trigger.addEventListener('keydown', (event) => { if (event.key === 'Escape') hide(); });
        help.append(trigger, tooltip);
        item.append(help, create('span', 'dex-ability-kind', hidden ? 'Oculta' : 'Padrão'));
        if (hidden) item.classList.add('dex-hidden-ability');
        list.append(item);
      }
      abilities.append(list);
    } else {
      abilities.append(create('p', 'dex-muted', 'Sem habilidades registradas nesta ficha.'));
    }
    grid.append(stats, abilities);

    function pokemonLink(id) {
      const target = profiles[id];
      const link = create('a', 'dex-evo-pokemon');
      if (id !== key) {
        link.href = profileLink(id);
      } else {
        link.setAttribute('aria-current', 'page');
      }
      link.append(thumbnail(target.sprite, 'dex-evo-sprite', 'ball'), create('span', '', target.name));
      return link;
    }

    const evolutions = section('Evoluções', 'dex-wide');
    const family = new Set([key]);
    for (const id of family) {
      for (const [from, candidate] of Object.entries(profiles)) {
        for (const edge of candidate.evolutions) {
          if (edge.battle) continue;
          if (from === id) family.add(edge.to);
          if (edge.to === id) family.add(from);
        }
      }
    }
    const edges = [...family].flatMap((id) => profiles[id].evolutions.filter((edge) => !edge.battle).map((edge) => ({ ...edge, from: id })));
    const transformations = Object.entries(profiles).flatMap(([from, item]) => item.evolutions
      .filter((edge) => edge.battle && (from === key || edge.to === key)).map((edge) => ({ ...edge, from })));
    const evolutionList = (entries) => {
      const list = create('ul', 'dex-evolution-list');
      for (const { from, method, to } of entries) {
        const row = create('li');
        row.append(pokemonLink(from), create('span', 'dex-evo-method', method), pokemonLink(to));
        list.append(row);
      }
      return list;
    };
    if (edges.length) evolutions.append(evolutionList(edges.sort((a, b) => profiles[a.from].num - profiles[b.from].num)));
    else if (!transformations.length) evolutions.append(create('p', 'dex-muted', 'Sem evolução registrada para esta forma.'));
    if (transformations.length) {
      evolutions.append(create('h3', 'dex-panel-subtitle', 'Formas de batalha'), evolutionList(transformations));
    }
    grid.append(evolutions);

    const availability = section('Onde encontrar', 'dex-wide');
    if (profile.locations.length) {
      const list = create('ul', 'dex-locations');
      // The source order keeps special acquisition methods next to their conditions.
      for (const [location, method, details, time] of profile.locations) {
        const row = create('li');
        const place = locationByName.get(placeNames[location] || location);
        row.append(thumbnail(place?.url, 'dex-location-image', 'map'));
        const info = create('div', 'dex-place-info');
        const label = place ? externalLink(place.source, location) : create('strong', '', location);
        info.append(label);
        if (details) info.append(create('small', '', details));
        row.append(info, create('span', 'dex-location-method', time ? `${method} · ${time}` : method));
        list.append(row);
      }
      availability.append(list);
    } else {
      availability.append(create('p', 'dex-muted', 'As fontes consultadas não registram um local de captura para esta forma.'));
      const parents = [...new Set(edges.filter((edge) => edge.to === key).map((edge) => edge.from))];
      if (parents.length) {
        const alternatives = create('div', 'dex-credits');
        for (const parent of parents) {
          const link = create('a', '', `Ver onde encontrar ${profiles[parent].name}`);
          link.href = profileLink(parent);
          alternatives.append(link);
        }
        availability.append(alternatives);
      }
    }
    grid.append(availability);

    const moves = section('Golpes aprendidos', 'dex-wide');
    if (profile.moveBase) {
      moves.append(create('p', 'dex-muted', `Golpes aprendidos por ${profiles[profile.moveBase]?.name || 'sua forma base'} antes da transformação.`));
    }
    const filters = create('div', 'dex-move-filters');
    filters.setAttribute('aria-label', 'Filtrar por método de aprendizado');
    const list = create('div', 'dex-move-results');
    list.tabIndex = 0;
    list.setAttribute('role', 'region');
    list.setAttribute('aria-label', 'Lista de golpes aprendidos');
    const methods = [['level', 'Por nível'], ['tm', 'TM e HM'], ['tutor', 'Tutor'], ['egg', 'Ovo']];
    const control = create('label', 'dex-move-query');
    control.append(create('span', 'sr-only', 'Filtrar golpes'));
    const search = create('input');
    search.type = 'search';
    search.placeholder = 'Filtrar golpes…';
    control.append(search);
    const buttons = new Map();
    let shown = methods.find(([method]) => profile.moves[method].length)?.[0] || 'level';
    function renderMoves() {
      for (const [filter, button] of buttons) button.setAttribute('aria-pressed', String(shown === filter));
      const query = normalize(search.value);
      const entries = profile.moves[shown].map((entry) => Array.isArray(entry) ? entry : ['', entry])
        .filter(([condition, move]) => normalize(`${condition} ${move}`).includes(query));
      if (!entries.length) {
        list.replaceChildren(create('p', 'dex-muted', query ? 'Nenhum golpe encontrado para esse termo.' : 'Nenhum golpe registrado neste método.'));
        return;
      }
      const conditionLabel = { level: 'Nível', tm: 'Máquina' }[shown];
      const table = create('table', conditionLabel ? 'dex-moves dex-moves-detailed' : 'dex-moves');
      const header = table.createTHead().insertRow();
      const columns = ['Golpe'];
      if (conditionLabel) columns.push(conditionLabel, 'Potência base', 'PP', 'Efeito');
      for (const column of columns) header.append(create('th', '', column));
      const body = table.createTBody();
      for (const [condition, move] of entries) {
        const tr = body.insertRow();
        tr.append(create('td', '', move));
        if (conditionLabel) {
          const { power, pp, effect } = moveInfo(move);
          tr.append(create('td', '', condition === 0 ? 'Ao evoluir' : String(condition)),
            create('td', '', power), create('td', '', pp), create('td', '', effect));
        }
      }
      list.replaceChildren(table);
    }
    for (const [method, label] of methods) {
      const button = create('button', '', `${label} (${profile.moves[method].length})`);
      button.type = 'button';
      button.addEventListener('click', () => { shown = method; renderMoves(); });
      buttons.set(method, button);
      filters.append(button);
    }
    search.addEventListener('input', renderMoves);
    renderMoves();
    const toolbar = create('div', 'dex-move-toolbar');
    toolbar.append(filters, control);
    moves.append(toolbar, list);
    grid.append(moves);

    const credits = create('div', 'dex-credits');
    credits.append(externalLink('https://github.com/Skeli789/Dynamic-Pokemon-Expansion/tree/fe058e0e3ac23cf968cf950de43332135bc1549d/src', 'Dados de Pokémon Unbound'),
      externalLink('https://docs.google.com/spreadsheets/d/1PyGm-yrit5Ow6cns2tBA9VEMwLVMzn3YhDRipABjLUM/edit', 'Guia de localizações'),
      externalLink('https://ydarissep.github.io/Unbound-Pokedex/', 'Pokédex de referência'));
    page.append(grid, credits);
    return page;
  };
})();
