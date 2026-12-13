(() => {
  'use strict';

  const dex = window.BORRIUS_DEX;
  const moveTypes = window.BORRIUS_MOVE_TYPES;
  const moves = window.BORRIUS_BATTLE.moves;
  const moveKey = (name) => name.toLowerCase().replace(/\s*\(tutor\)$/i, '').replace(/[^a-z0-9]/g, '');

  // Cada linha contém fraquezas exploradas, resistências enfrentadas e imunidades.
  const typeChart = {
    NORMAL: ['', 'ROCK STEEL', 'GHOST'],
    FIRE: ['GRASS ICE BUG STEEL', 'FIRE WATER ROCK DRAGON'],
    WATER: ['FIRE GROUND ROCK', 'WATER GRASS DRAGON'],
    ELECTRIC: ['WATER FLYING', 'ELECTRIC GRASS DRAGON', 'GROUND'],
    GRASS: ['WATER GROUND ROCK', 'FIRE GRASS POISON FLYING BUG DRAGON STEEL'],
    ICE: ['GRASS GROUND FLYING DRAGON', 'FIRE WATER ICE STEEL'],
    FIGHTING: ['NORMAL ICE ROCK DARK STEEL', 'POISON FLYING PSYCHIC BUG FAIRY', 'GHOST'],
    POISON: ['GRASS FAIRY', 'POISON GROUND ROCK GHOST', 'STEEL'],
    GROUND: ['FIRE ELECTRIC POISON ROCK STEEL', 'GRASS BUG', 'FLYING'],
    FLYING: ['GRASS FIGHTING BUG', 'ELECTRIC ROCK STEEL'],
    PSYCHIC: ['FIGHTING POISON', 'PSYCHIC STEEL', 'DARK'],
    BUG: ['GRASS PSYCHIC DARK', 'FIRE FIGHTING POISON FLYING GHOST STEEL FAIRY'],
    ROCK: ['FIRE ICE FLYING BUG', 'FIGHTING GROUND STEEL'],
    GHOST: ['PSYCHIC GHOST', 'DARK', 'NORMAL'],
    DRAGON: ['DRAGON', 'STEEL', 'FAIRY'],
    DARK: ['PSYCHIC GHOST', 'FIGHTING DARK FAIRY'],
    STEEL: ['ICE ROCK FAIRY', 'FIRE WATER ELECTRIC STEEL'],
    FAIRY: ['FIGHTING DRAGON DARK', 'FIRE POISON STEEL'],
  };
  const immunities = {
    GROUND: /\bLevitate\b/i,
    WATER: /\b(?:Water Absorb|Storm Drain|Dry Skin|Desolate Land)\b/i,
    ELECTRIC: /\b(?:Volt Absorb|Lightning Rod|Motor Drive)\b/i,
    FIRE: /\b(?:Flash Fire|Primordial Sea|Well-Baked Body)\b/i,
    GRASS: /\bSap Sipper\b/i,
  };

  function recommend({ candidates, opponents, starter, conditions, includeUtility = false }) {
    const inverse = /Inverse Battle/i.test(conditions);
    const camomons = /Camomons Battle/i.test(conditions);
    const magnetRise = /Magnet Rise/i.test(conditions);
    const heavyRain = /Heavy Rain/i.test(conditions);
    const fairyBan = /Fairy-type moves ban/i.test(conditions);
    const strongWinds = /Strong Winds/i.test(conditions);
    const targets = opponents.map(({ name, key, details, moves }) => {
      const camomonsTypes = moves.slice(0, 2).map((move) => moveTypes[moveKey(move)]);
      const types = camomons && camomonsTypes.length === 2 && camomonsTypes.every(Boolean)
        ? [...new Set(camomonsTypes)] : camomons ? [] : dex.profiles[key]?.types || [];
      const ability = details.find(([label]) => label === 'Habilidade')?.[1].split(' → ').at(-1) || '';
      return { name, types, ability };
    });

    function effectiveness(type, { types, ability }, move) {
      if (!types.length || immunities[type]?.test(ability) ||
          (magnetRise && type === 'GROUND' && types.some((defense) => ['ELECTRIC', 'STEEL'].includes(defense)))) return 0;
      const [weak, resistant, immune = ''] = typeChart[type].map((list) => list.split(' '));
      return types.reduce((factor, defense) => {
        if (move === 'freezedry' && defense === 'WATER') return factor * (inverse ? 0.5 : 2);
        if (immune.includes(defense)) return factor * (inverse ? 2 : 0);
        if (resistant.includes(defense)) return factor * (inverse ? 2 : 0.5);
        if (weak.includes(defense)) return factor * (inverse ? 0.5 : strongWinds && defense === 'FLYING' ? 1 : 2);
        return factor;
      }, 1);
    }

    const allowed = (name) => {
      const type = moveTypes[moveKey(name)];
      return !(heavyRain && type === 'FIRE') && !(fairyBan && type === 'FAIRY');
    };

    return candidates.filter(({ key }) => !starter || key === starter).flatMap((pick) => {
      const profile = dex.profiles[pick.key];
      if (!profile || !pick.set?.nivel) return [];
      const original = pick.set.golpes.filter(allowed);
      const byLevel = starter ? [] : profile.moves.level
        .filter(([level, name]) => level > 1 && level <= pick.set.nivel && allowed(name))
        .map(([, name]) => name);
      const available = new Map([...byLevel, ...original].map((name) => [moveKey(name), name]));
      const coverage = new Map();
      for (const [key, name] of available) {
        const type = moveTypes[key];
        const power = moves[key]?.[0];
        if (!(power > 1 || power === 'Variável') || !typeChart[type]) continue;
        const hits = targets.flatMap((target, index) => {
          const multiplier = effectiveness(type, target, key);
          return multiplier > 1 ? [{ name: target.name, multiplier, index }] : [];
        });
        if (hits.length) coverage.set(key, { name, targets: hits, power: power === 'Variável' ? 60 : power });
      }

      // Camomons usa os dois primeiros golpes para definir os tipos do Pokémon.
      const fixed = camomons ? original.slice(0, 2) : [];
      const support = original.filter((name) => {
        const [power, , , , priority] = moves[moveKey(name)] || [];
        return !power || priority > 0;
      }).slice(0, camomons ? 1 : 2);
      const selected = starter ? [...original] : [...new Set([...fixed, ...support])];
      const bestPerTarget = targets.map(() => 0);
      function addCoverage(name) {
        for (const { index, multiplier } of coverage.get(moveKey(name))?.targets || []) {
          bestPerTarget[index] = Math.max(bestPerTarget[index], multiplier);
        }
      }
      selected.forEach(addCoverage);
      while (!starter && selected.length < 4) {
        let best;
        let bestScore = 0;
        for (const move of coverage.values()) {
          if (selected.includes(move.name)) continue;
          const gain = move.targets.reduce((sum, { index, multiplier }) =>
            sum + Math.max(0, multiplier - bestPerTarget[index]), 0);
          const score = gain * (1 + Math.min(move.power, 120) / 240);
          if (score > bestScore) {
            best = move.name;
            bestScore = score;
          }
        }
        if (!best) break;
        selected.push(best);
        addCoverage(best);
      }
      const attacks = selected.filter((name) => !support.includes(name));
      const golpes = [...new Set([...fixed, ...attacks, ...selected, ...original, ...byLevel])].slice(0, 4);
      const recommended = golpes.flatMap((name) => coverage.get(moveKey(name)) || []);
      golpes.forEach(addCoverage);
      const score = bestPerTarget.reduce((sum, multiplier) => sum + multiplier, 0);
      if (!score && !starter && !includeUtility) return [];
      return [{
        ...pick, coverage: recommended, score, set: { ...pick.set, golpes },
        porque: pick.porqueComum || (!score && starter ? 'Use o seu inicial nesta variante da luta.' : undefined),
      }];
    }).sort((a, b) => b.score - a.score).slice(0, 6);
  }

  window.BORRIUS_MATCHUPS = { recommend };
})();
