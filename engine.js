/* =========================================================
   PITCH KINGS — Engine: pull odds, serials, values, stats
   Pure logic (runs in browser and in Node for testing).
   ========================================================= */
(function (root) {
  'use strict';

  const D = root.GAME_DATA || (typeof require !== 'undefined' ? require('./data.js') : null);

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function weightedKey(weights, rng) {
    let total = 0;
    for (const k in weights) total += weights[k];
    let r = rng() * total;
    for (const k in weights) {
      r -= weights[k];
      if (r <= 0) return k;
    }
    return Object.keys(weights)[0];
  }

  function weightedPairs(pairs, rng) {
    let total = 0;
    for (const p of pairs) total += p[1];
    let r = rng() * total;
    for (const p of pairs) {
      r -= p[1];
      if (r <= 0) return p[0];
    }
    return pairs[0][0];
  }

  const ICON_CHANCE = {
    base: 0.02, rare: 0.05, epic: 0.14, special: 0.22,
    numbered: 0.16, relic: 0.15, auto: 0.18, oneofone: 0.15
  };

  function currentWeight(p) {
    if (p.rating >= 90) return 1.2;
    if (p.rating >= 88) return 1.6;
    if (p.rating >= 85) return 2.1;
    return 2.6;
  }

  const CURRENT_WEIGHTS = D.CURRENT.map(currentWeight);

  function pickFromList(list, weightsArr, rng) {
    let total = 0;
    for (const w of weightsArr) total += w;
    let r = rng() * total;
    for (let i = 0; i < list.length; i++) {
      r -= weightsArr[i];
      if (r <= 0) return list[i];
    }
    return list[list.length - 1];
  }

  const ICON_WEIGHTS = D.ICONS.map(() => 1);

  function pickPlayer(bucket, rng) {
    const iconProb = ICON_CHANCE[bucket] != null ? ICON_CHANCE[bucket] : 0.1;
    if (rng() < iconProb) return pickFromList(D.ICONS, ICON_WEIGHTS, rng);
    return pickFromList(D.CURRENT, CURRENT_WEIGHTS, rng);
  }

  function makeRelic(player, rng, isOneOfOne) {
    const club = D.CLUBS[player.club] || { c1: '#334155', c2: '#ffffff', pattern: 'solid' };
    const types = isOneOfOne
      ? [['Jumbo Patch', 50], ['Two-Color Patch', 30], ['Match-Worn Jersey', 20]]
      : [['Match-Worn Jersey', 56], ['Two-Color Patch', 29], ['Jumbo Patch', 15]];
    const type = weightedPairs(types, rng);
    let pattern, colors;
    if (type === 'Match-Worn Jersey') {
      pattern = player.pos === 'GK' ? 'solid' : club.pattern;
      colors = player.pos === 'GK' ? ['#f59e0b', '#111111', '#fde047'] : [club.c1, club.c2, '#ffffff'];
    } else if (type === 'Two-Color Patch') {
      pattern = rng() < 0.5 ? 'halves' : 'chevron';
      colors = [club.c1, club.c2, '#ffffff'];
    } else {
      pattern = 'chevron';
      colors = [club.c1, club.c2, club.pattern === 'solid' ? '#ffffff' : club.c1, club.c2];
      // Deduplicate adjacent same colors for a richer multi-color patch look
      colors = [club.c1, club.c2, '#f8fafc', club.c2];
    }
    return { type, pattern, colors };
  }

  function formatSerial(serial, maxSerial) {
    if (maxSerial == null || serial == null) return '';
    if (maxSerial === 1) return '1/1';
    const width = String(maxSerial).length;
    return String(serial).padStart(width, '0') + '/' + maxSerial;
  }

  function groupKey(card) {
    return [
      card.playerId,
      card.baseTier,
      card.insert || '',
      card.parallel || '',
      card.maxSerial || 0,
      card.auto ? 'A' : '',
      card.relic ? card.relic.type : '',
      card.relic ? card.relic.pattern : ''
    ].join('|');
  }

  function buildOne(card, player, bucket, packId, rng, state) {
    const gk = groupKey(card);
    card.uid = 'c' + (++state.uidCounter);
    card.groupKey = gk;
    card.packId = packId;
    card.ts = Date.now();

    if (card.maxSerial != null) {
      if (card.maxSerial === 1) {
        card.serial = 1;
      } else {
        const sk = card.playerId + '|' + card.parallel + '|' + (card.auto ? 'A' : '') + (card.relic ? 'R' : '');
        const count = state.serialCounters[sk] || 0;
        card.serial = (count % card.maxSerial) + 1;
        state.serialCounters[sk] = count + 1;
      }
    }
    return card;
  }

  function rollFromBucket(bucket, player, packId, rng, state) {
    const base = {
      playerId: player.id,
      baseTier: 'base',
      insert: null,
      parallel: 'standard',
      maxSerial: null,
      serial: null,
      auto: false,
      relic: null
    };

    if (bucket === 'base') {
      base.baseTier = 'base';
    } else if (bucket === 'rare') {
      base.baseTier = 'rare';
      base.parallel = 'holo';
    } else if (bucket === 'epic') {
      base.baseTier = 'epic';
      base.parallel = 'gold';
    } else if (bucket === 'special') {
      base.baseTier = 'special';
      base.insert = D.INSERTS[Math.floor(rng() * D.INSERTS.length)].name;
      base.parallel = 'holo';
    } else if (bucket === 'numbered') {
      const tierPick = rng();
      base.baseTier = tierPick < 0.45 ? 'base' : tierPick < 0.8 ? 'rare' : 'epic';
      if (base.baseTier === 'rare') base.parallel = 'gold99';
      const pk = weightedPairs(D.NUM_PARALLEL_POOL, rng);
      base.parallel = pk;
      base.maxSerial = D.PARALLELS[pk].maxSerial;
      if (rng() < 0.08) {
        base.baseTier = 'special';
        base.insert = D.INSERTS[Math.floor(rng() * D.INSERTS.length)].name;
      }
    } else if (bucket === 'relic') {
      base.baseTier = 'relic';
      base.parallel = 'gold';
      base.relic = makeRelic(player, rng, false);
      if (rng() < 0.22) {
        const pk = weightedPairs([['gold99', 72], ['sapphire49', 28]], rng);
        base.parallel = pk;
        base.maxSerial = D.PARALLELS[pk].maxSerial;
      }
      if (rng() < 0.13) {
        base.auto = true;
      }
    } else if (bucket === 'auto') {
      base.baseTier = 'autograph';
      base.auto = true;
      base.parallel = 'holo';
      if (rng() < 0.36) {
        const pk = weightedPairs(D.AUTO_NUM_POOL, rng);
        base.parallel = pk;
        base.maxSerial = D.PARALLELS[pk].maxSerial;
      }
      if (rng() < 0.12) {
        base.relic = makeRelic(player, rng, false);
        if (base.relic.type === 'Match-Worn Jersey' && rng() < 0.5) base.relic.type = 'Two-Color Patch';
        if (base.relic.type !== 'Match-Worn Jersey' && base.relic.pattern === 'solid') base.relic.pattern = 'halves';
      }
    } else if (bucket === 'oneofone') {
      // Find a 1/1 edition not yet claimed: first prefer the rolled player, then any player worldwide.
      const KINDS = ['base', 'auto', 'relic'];
      const localKinds = KINDS.filter(k => !state.claimedOneOfOnes[player.id + '|' + k]);
      let chosenPlayer = player;
      let chosenKind = null;
      if (localKinds.length) {
        chosenKind = localKinds[Math.floor(rng() * localKinds.length)];
      } else {
        const avail = [];
        for (const pl of D.PLAYERS) {
          for (const k of KINDS) {
            if (!state.claimedOneOfOnes[pl.id + '|' + k]) avail.push([pl, k]);
          }
        }
        if (avail.length) {
          const pick = avail[Math.floor(rng() * avail.length)];
          chosenPlayer = pick[0];
          chosenKind = pick[1];
        }
      }

      if (chosenKind) {
        player = chosenPlayer;
        state.claimedOneOfOnes[player.id + '|' + chosenKind] = true;
        base.parallel = 'blackgold';
        base.maxSerial = 1;
        base.baseTier = 'oneofone';
        if (chosenKind === 'auto') base.auto = true;
        if (chosenKind === 'relic') base.relic = makeRelic(player, rng, true);
      } else {
        // Every 1/1 in the game has been pulled — award a rare Amethyst /5 instead of duplicating a 1/1
        base.parallel = 'amethyst5';
        base.maxSerial = 5;
        base.baseTier = rng() < 0.4 ? 'epic' : 'rare';
      }
    }

    base.playerId = player.id;
    return buildOne(base, player, bucket, packId, rng, state);
  }

  function rollRandomBucket(weights, packId, rng, state) {
    const bucket = weightedKey(weights, rng);
    const player = pickPlayer(bucket, rng);
    return rollFromBucket(bucket, player, packId, rng, state);
  }

  function rollNumberedWithPool(packId, rng, state, pool) {
    const pk = weightedPairs(pool, rng);
    const player = pickPlayer('numbered', rng);
    const t = rng();
    const card = {
      playerId: player.id,
      baseTier: t < 0.5 ? 'base' : t < 0.85 ? 'rare' : 'epic',
      insert: null,
      parallel: pk,
      maxSerial: D.PARALLELS[pk].maxSerial,
      serial: null,
      auto: false,
      relic: null
    };
    if (rng() < 0.1) {
      card.baseTier = 'special';
      card.insert = D.INSERTS[Math.floor(rng() * D.INSERTS.length)].name;
    }
    return buildOne(card, player, 'numbered', packId, rng, state);
  }

  function openPack(packId, state, rngOverride, opts) {
    const pack = D.PACKS.find(p => p.id === packId);
    if (!pack) throw new Error('Unknown pack: ' + packId);
    const rng = rngOverride || Math.random;
    const isFree = !!(opts && opts.free);
    if (!isFree && state.coins < pack.price) return null;

    if (!isFree) state.coins -= pack.price;

    const plan = new Array(pack.count).fill('normal');
    const hasGuarantee = g => pack.guarantees.includes(g);
    if (hasGuarantee('epicPlusSlot')) plan[pack.count - 1] = 'epicPlusSlot';
    if (hasGuarantee('hitSlot')) plan[pack.count - 1] = 'hitSlot';
    if (hasGuarantee('autoRelicSlot')) plan[pack.count - 1] = 'autoRelicSlot';
    if (hasGuarantee('twoNumbered')) {
      plan[pack.count - 3] = 'numberedBoost';
      plan[pack.count - 2] = 'numberedBoost';
    }

    const cards = [];
    const seenInBatch = new Set();
    for (let i = 0; i < pack.count; i++) {
      let c;
      const slot = plan[i];
      if (slot === 'normal') {
        c = rollRandomBucket(pack.weights, packId, rng, state);
      } else if (slot === 'epicPlusSlot') {
        c = rollRandomBucket(D.EPIC_PLUS_SLOT_WEIGHTS, packId, rng, state);
      } else if (slot === 'hitSlot') {
        c = rollRandomBucket(D.HIT_SLOT_WEIGHTS, packId, rng, state);
      } else if (slot === 'autoRelicSlot') {
        const b = weightedKey(D.AUTO_RELIC_WEIGHTS, rng);
        c = rollFromBucket(b, pickPlayer(b, rng), packId, rng, state);
      } else if (slot === 'numberedBoost') {
        const pool = [['gold99', 44], ['sapphire49', 32], ['ruby25', 16], ['emerald10', 6], ['amethyst5', 2]];
        c = rollNumberedWithPool(packId, rng, state, pool);
      }
      c.isNew = !state.seenGroups[c.groupKey];
      state.seenGroups[c.groupKey] = true;
      seenInBatch.add(c.groupKey);
      cards.push(c);
    }

    for (const c of cards) state.cards.push(c);

    state.packsOpened = (state.packsOpened || 0) + 1;
    for (const c of cards) {
      if (c.auto) state.lifetime.auto = (state.lifetime.auto || 0) + 1;
      if (c.relic) state.lifetime.relic = (state.lifetime.relic || 0) + 1;
      if (c.maxSerial != null && c.maxSerial > 1) state.lifetime.numbered = (state.lifetime.numbered || 0) + 1;
      if (c.maxSerial != null && c.maxSerial <= 10) state.lifetime.lowSerial = (state.lifetime.lowSerial || 0) + 1;
      if (c.maxSerial === 1) state.lifetime.oneofone = (state.lifetime.oneofone || 0) + 1;
      const p = D.playerMap[c.playerId];
      if (p && p.icon) state.lifetime.iconPull = (state.lifetime.iconPull || 0) + 1;
    }

    return cards;
  }

  function cardScore(card) {
    const p = D.playerMap[card.playerId];
    let s = 1;
    if (card.baseTier === 'rare') s = 4;
    else if (card.baseTier === 'epic') s = 9;
    else if (card.baseTier === 'special') s = 16;
    else if (card.baseTier === 'relic') s = 30;
    else if (card.baseTier === 'autograph') s = 60;
    else if (card.baseTier === 'oneofone') s = 400;

    if (card.relic) {
      s += card.relic.type === 'Jumbo Patch' ? 45 : card.relic.type === 'Two-Color Patch' ? 32 : 25;
    }
    if (card.auto) s += 65;
    const ms = card.maxSerial;
    if (ms === 99) s += 10;
    else if (ms === 49) s += 18;
    else if (ms === 25) s += 32;
    else if (ms === 10) s += 55;
    else if (ms === 5) s += 95;

    s += (p.rating - 80) * 0.7;
    if (p.icon) s += 22;
    return Math.round(s);
  }

  function glowClass(card) {
    if (card.maxSerial === 1) return 'oneofone';
    if (card.auto || (card.maxSerial != null && card.maxSerial <= 10) || card.relic) return 'hit';
    if (card.maxSerial != null) return 'numbered';
    if (card.baseTier === 'special') return 'insert';
    if (card.baseTier === 'epic') return 'epic';
    if (card.baseTier === 'rare') return 'rare';
    return 'common';
  }

  function cardValue(card) {
    const p = D.playerMap[card.playerId];
    let v = 110;
    if (card.baseTier === 'rare') v = 320;
    else if (card.baseTier === 'epic') v = 720;
    else if (card.baseTier === 'special') v = 1200;
    else if (card.baseTier === 'relic') v = 900;

    const mult = { gold99: 3, sapphire49: 5, ruby25: 9, emerald10: 18, amethyst5: 35 }[card.parallel];
    if (mult) v *= mult;
    if (card.relic) {
      v += card.relic.type === 'Jumbo Patch' ? 15000 : card.relic.type === 'Two-Color Patch' ? 9500 : 6000;
    }
    if (card.auto) v += 12000;
    if (card.maxSerial === 1) v = 250000 + (card.auto ? 120000 : 0) + (card.relic ? 90000 : 0);

    const playerFactor = 1 + Math.max(0, p.rating - 78) * 0.075;
    const iconFactor = p.icon ? 2.2 : 1;
    return Math.round((v * playerFactor * iconFactor) / 10) * 10;
  }

  function cardLabel(card) {
    const parts = [];
    if (card.maxSerial === 1) parts.push('1/1');
    if (card.auto) parts.push('Signed');
    if (card.relic) parts.push(card.relic.type === 'Match-Worn Jersey' ? 'Relic' : card.relic.type === 'Jumbo Patch' ? 'Jumbo Patch' : 'Patch');
    if (card.baseTier === 'special' && card.insert) parts.push(card.insert);
    if (!parts.length) {
      if (card.maxSerial != null) parts.push(D.PARALLELS[card.parallel].name + ' ' + card.maxSerial);
      else if (card.baseTier === 'rare') parts.push('Holo Rare');
      else if (card.baseTier === 'epic') parts.push('Gold Epic');
      else parts.push('Player Card');
    } else if (card.maxSerial != null && card.maxSerial > 1) {
      parts.push(D.PARALLELS[card.parallel].name + ' /' + card.maxSerial);
    }
    return parts.join(' • ');
  }

  const STAT_CACHE = {};
  function getPlayerStats(player) {
    if (STAT_CACHE[player.id]) return STAT_CACHE[player.id];
    const rng = mulberry32(hashStr(player.id + '_stats'));
    const r = player.rating;
    const clamp = x => Math.max(40, Math.min(99, Math.round(x)));
    let out;
    if (player.pos === 'GK') {
      const bias = [2, 1, -6, 3, -24, -2];
      const labels = ['DIV', 'HAN', 'KIC', 'REF', 'SPD', 'POS'];
      out = labels.map((l, i) => ({ label: l, value: clamp(r + bias[i] + (rng() * 10 - 5)) }));
    } else {
      const biases = {
        ST: [5, 7, -3, 3, -32, 2],
        CF: [4, 7, -1, 4, -32, 1],
        LW: [8, 3, 0, 6, -32, -6],
        RW: [8, 3, 0, 6, -32, -6],
        CAM: [-1, 2, 5, 6, -28, -10],
        CM: [-2, -1, 5, 4, -6, -4],
        CDM: [-5, -5, 4, 2, 3, 2],
        LB: [5, -8, 1, 1, 2, 1],
        RB: [5, -8, 1, 1, 2, 1],
        CB: [-8, -16, -4, -6, 5, 8]
      };
      const b = biases[player.pos] || biases.CM;
      const labels = ['PAC', 'SHO', 'PAS', 'DRI', 'DEF', 'PHY'];
      out = labels.map((l, i) => ({ label: l, value: clamp(r + b[i] + (rng() * 8 - 4)) }));
    }
    STAT_CACHE[player.id] = out;
    return out;
  }

  function getPlayerLook(player) {
    if (player.look) {
      return { skin: D.SKIN_TONES[player.look[0]], hair: player.look[1], style: player.look[2], beard: !!player.look[3] };
    }
    const rng = mulberry32(hashStr(player.id + '_look'));
    const skinsByNation = {
      Brazil: [1, 2, 3, 4], Argentina: [0, 1, 2], France: [0, 1, 4, 5], England: [0, 1],
      Nigeria: [5, 6], Senegal: [5, 6], Ghana: [5, 6], Cameroon: [5, 6], 'Ivory Coast': [5, 6],
      Japan: [1], 'South Korea': [1], Morocco: [1, 2, 3], Egypt: [2, 3], Algeria: [1, 2]
    };
    const opts = skinsByNation[player.nation] || [0, 1, 2];
    const skin = D.SKIN_TONES[opts[Math.floor(rng() * opts.length)]];
    const styles = ['short', 'fade', 'curly', 'buzz', 'slick'];
    const style = styles[Math.floor(rng() * styles.length)];
    return { skin, hair: '#1b1410', style, beard: rng() < 0.45 };
  }

  function createInitialState() {
    return {
      version: 1,
      coins: 35000,
      cards: [],
      showcase: [],
      serialCounters: {},
      claimedOneOfOnes: {},
      seenGroups: {},
      uidCounter: 0,
      packsOpened: 0,
      lifetime: { auto: 0, relic: 0, numbered: 0, lowSerial: 0, oneofone: 0, iconPull: 0 },
      milestonesClaimed: [],
      history: [],
      lastFreePack: 0,
      lastDailyBonus: 0,
      lastBailout: 0,
      settings: { sound: true }
    };
  }

  const ENGINE = {
    hashStr,
    mulberry32,
    openPack,
    formatSerial,
    groupKey,
    cardScore,
    glowClass,
    cardValue,
    cardLabel,
    getPlayerStats,
    getPlayerLook,
    createInitialState
  };

  root.ENGINE = ENGINE;
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
})(typeof window !== 'undefined' ? window : globalThis);
