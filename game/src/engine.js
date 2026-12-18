// Emberfall Duels — pure game engine. No DOM here: the same code runs in the
// browser and under Node for the automated balance tests.
(function () {
  'use strict';
  var EF = (window.EF = window.EF || {});

  EF.mulberry32 = function (seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  var uid = 1;
  EF.makeCard = function (defId) {
    var d = EF.CARD_BY_ID[defId];
    var shield = 0;
    (d.kw || []).forEach(function (k) { if (k.indexOf('shield') === 0) shield = parseInt(k.slice(6), 10) || 0; });
    return {
      uid: uid++, defId: d.id, name: d.name, el: d.el, cost: d.cost, type: d.type,
      atk: d.atk || 0, hp: d.hp || 0, maxHp: d.hp || 0, shield: shield,
      kw: (d.kw || []).slice(), text: d.text, art: d.art, rarity: d.rarity, fx: d.fx || null,
      stunned: false, justPlayed: false
    };
  };
  EF.hasKw = function (card, kw) { return card.kw.indexOf(kw) !== -1; };
  EF.thorns = function (card) {
    var n = 0;
    card.kw.forEach(function (k) { if (k.indexOf('thorns') === 0) n = parseInt(k.slice(6), 10) || 0; });
    return n;
  };

  function buildDeck(recipe, rng) {
    var deck = [];
    recipe.forEach(function (pair) {
      for (var i = 0; i < pair[1]; i++) deck.push(EF.makeCard(pair[0]));
    });
    for (var j = deck.length - 1; j > 0; j--) {
      var k = Math.floor(rng() * (j + 1));
      var t = deck[j]; deck[j] = deck[k]; deck[k] = t;
    }
    return deck;
  }

  EF.DIFFICULTY = {
    story: { label: 'Story', foeLife: 19, foeEnergyBonus: 0, aiSkill: 0.55, blurb: 'A gentle Warden. Learn the wheel.' },
    standard: { label: 'Standard', foeLife: 29, foeEnergyBonus: 0, aiSkill: 0.85, blurb: 'The true duel.' },
    brutal: { label: 'Brutal', foeLife: 32, foeEnergyBonus: 1, aiSkill: 1, blurb: 'The Warden holds nothing back.' }
  };

  function makeSide(name, title, life, deck) {
    return {
      name: name, title: title, life: life, maxLife: life,
      energy: 0, maxEnergy: 0, hand: [], deck: deck,
      board: [null, null, null], fatigue: 0, playedThisTurn: {}, resonated: {},
      beastsPlayedThisTurn: 0
    };
  }

  EF.newGame = function (opts) {
    opts = opts || {};
    var rng = EF.mulberry32(opts.seed == null ? (Date.now() % 2147483647) : opts.seed);
    var diff = EF.DIFFICULTY[opts.difficulty || 'standard'];
    var state = {
      rng: rng, difficulty: opts.difficulty || 'standard', diff: diff,
      round: 0, phase: 'boon', winner: null, boon: null,
      player: makeSide('You', 'Lanternkeeper', 20, buildDeck(EF.DECKS.player, rng)),
      foe: makeSide('The Warden', 'Keeper of the Ninth Gate', diff.foeLife, buildDeck(EF.DECKS.foe, rng)),
      log: [], stats: { turns: 0, damageDealt: 0, damageTaken: 0, cardsPlayed: 0, beastsSlain: 0 },
      boonChoices: []
    };
    var pool = EF.BOONS.slice();
    for (var i = 0; i < 3; i++) state.boonChoices.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    EF.draw(state, state.player, 5);
    EF.draw(state, state.foe, 6); // the Warden compensates for striking second
    return state;
  };

  EF.log = function (state, text, kind) {
    state.log.push({ text: text, kind: kind || 'info' });
    if (state.log.length > 60) state.log.shift();
  };

  EF.draw = function (state, side, n) {
    var drawn = [];
    for (var i = 0; i < n; i++) {
      if (side.deck.length === 0) {
        side.fatigue += 1;
        EF.damageHero(state, side, side.fatigue, 'fatigue');
        EF.log(state, side.name + ' draws from an empty deck — fatigue ' + side.fatigue + '!', 'bad');
        continue;
      }
      if (side.hand.length >= 8) { side.deck.pop(); EF.log(state, side.name + "'s hand is full — a card burns away.", 'bad'); continue; }
      var c = side.deck.pop();
      side.hand.push(c);
      drawn.push(c);
    }
    return drawn;
  };

  EF.damageHero = function (state, side, amount, source) {
    if (amount <= 0 || state.winner) return 0;
    side.life -= amount;
    if (side === state.foe) state.stats.damageDealt += amount;
    if (side === state.player) state.stats.damageTaken += amount;
    if (side.life <= 0) {
      side.life = Math.min(side.life, 0);
      state.winner = side === state.foe ? 'player' : 'foe';
      state.phase = 'over';
    }
    return amount;
  };

  EF.healHero = function (state, side, amount) {
    var before = side.life;
    side.life = Math.min(side.maxLife, side.life + amount);
    return side.life - before;
  };

  // Damage a beast; returns events describing what happened (for animation/log).
  EF.damageBeast = function (state, owner, lane, amount, sourceCard) {
    var beast = owner.board[lane];
    if (!beast || amount <= 0) return [];
    var events = [];
    var remaining = amount;
    if (beast.shield > 0) {
      var absorbed = Math.min(beast.shield, remaining);
      beast.shield -= absorbed; remaining -= absorbed;
      events.push({ type: 'shield', lane: lane, owner: owner, amount: absorbed, card: beast });
    }
    if (remaining > 0) {
      beast.hp -= remaining;
      events.push({ type: 'wound', lane: lane, owner: owner, amount: remaining, card: beast });
      if (sourceCard && EF.hasKw(sourceCard, 'venom') && beast.hp > 0) {
        beast.hp = 0;
        events.push({ type: 'venom', lane: lane, owner: owner, card: beast });
      }
    }
    if (beast.hp <= 0) {
      owner.board[lane] = null;
      if (owner === state.foe) state.stats.beastsSlain += 1;
      events.push({ type: 'death', lane: lane, owner: owner, card: beast });
    }
    return events;
  };

  EF.applyBoon = function (state, boonId) {
    var boon = null;
    EF.BOONS.forEach(function (b) { if (b.id === boonId) boon = b; });
    state.boon = boon;
    var p = state.player;
    if (boonId === 'heart') { p.maxLife += 5; p.life += 5; }
    if (boonId === 'satchel') EF.draw(state, p, 2);
    EF.log(state, 'Boon chosen: ' + boon.name + '.', 'good');
    return boon;
  };

  EF.startRound = function (state) {
    state.round += 1;
    state.stats.turns = state.round;
    [state.player, state.foe].forEach(function (side) {
      side.maxEnergy = Math.min(9, 1 + state.round + (side === state.foe ? state.diff.foeEnergyBonus : 0) +
        (side === state.player && state.boon && state.boon.id === 'lantern' ? 1 : 0));
      side.energy = side.maxEnergy;
      side.playedThisTurn = {}; side.resonated = {}; side.beastsPlayedThisTurn = 0;
      side.board.forEach(function (b) { if (b) b.justPlayed = false; });
    });
    if (state.round > 1) { EF.draw(state, state.player, 1); EF.draw(state, state.foe, 1); }
    if (state.boon && state.boon.id === 'root' && state.round > 1) {
      var healed = EF.healHero(state, state.player, 2);
      if (healed) EF.log(state, 'Rootbound Pact heals you ' + healed + '.', 'good');
    }
    state.phase = 'player';
    EF.log(state, '— Round ' + state.round + ' —', 'round');
  };

  // Can `side` legally play hand card `card` right now (ignoring target choice)?
  EF.canPlay = function (state, side, card) {
    if (state.winner || card.cost > side.energy) return false;
    if (card.type === 'beast') return side.board.some(function (b) { return !b; });
    var foe = side === state.player ? state.foe : state.player;
    switch (card.fx.kind) {
      case 'bolt': return true;
      case 'wave': case 'snare': return foe.board.some(Boolean);
      case 'grow': return side.board.some(Boolean);
      default: return true;
    }
  };

  // Play a card. target: {lane} for beasts/grow/snare, {hero:true}|{lane} for bolt.
  // Returns an array of animation events; throws on an illegal play.
  EF.playCard = function (state, side, card, target) {
    var foe = side === state.player ? state.foe : state.player;
    var idx = side.hand.indexOf(card);
    if (idx === -1) throw new Error('card not in hand');
    if (!EF.canPlay(state, side, card)) throw new Error('cannot play ' + card.name);
    var events = [];
    side.hand.splice(idx, 1);
    side.energy -= card.cost;
    if (side === state.player) state.stats.cardsPlayed += 1;
    EF.log(state, side.name + ' plays ' + card.name + '.', side === state.player ? 'good' : 'bad');

    if (card.type === 'beast') {
      var lane = target && target.lane != null ? target.lane : side.board.indexOf(null);
      if (lane < 0 || side.board[lane]) throw new Error('lane occupied');
      if (side === state.player && state.boon) {
        if (state.boon.id === 'edge') card.atk += 1;
        if (state.boon.id === 'aegis' && side.beastsPlayedThisTurn === 0) card.shield += 2;
      }
      card.justPlayed = true;
      side.board[lane] = card;
      side.beastsPlayedThisTurn += 1;
      events.push({ type: 'summon', owner: side, lane: lane, card: card });
      if (EF.hasKw(card, 'rally')) {
        [lane - 1, lane + 1].forEach(function (n) {
          if (n >= 0 && n < 3 && side.board[n]) {
            side.board[n].atk += 1;
            events.push({ type: 'buff', owner: side, lane: n, card: side.board[n], text: '+1 ATK' });
          }
        });
      }
      if (EF.hasKw(card, 'swift') && !state.winner) {
        events = events.concat(EF.strikeLane(state, side, lane, true));
      }
    } else {
      events = events.concat(EF.resolveSpell(state, side, foe, card, target || {}));
    }

    // Resonance: second card of the same element this turn.
    side.playedThisTurn[card.el] = (side.playedThisTurn[card.el] || 0) + 1;
    if (side.playedThisTurn[card.el] === 2 && !side.resonated[card.el] && !state.winner) {
      side.resonated[card.el] = true;
      events.push({ type: 'resonance', owner: side, el: card.el });
      EF.log(state, EF.ELEMENTS[card.el].name + ' Resonance! ' + EF.RESONANCE[card.el], 'resonance');
      if (card.el === 'ember') { EF.damageHero(state, foe, 2, 'resonance'); events.push({ type: 'heroHit', owner: foe, amount: 2 }); }
      if (card.el === 'tide') EF.draw(state, side, 1);
      if (card.el === 'grove') { var h = EF.healHero(state, side, 3); events.push({ type: 'heroHeal', owner: side, amount: h }); }
      if (card.el === 'star') side.energy += 1;
    }
    return events;
  };

  EF.resolveSpell = function (state, side, foe, card, target) {
    var events = [{ type: 'spell', owner: side, card: card }];
    var fx = card.fx;
    if (fx.kind === 'bolt') {
      if (target.hero) { EF.damageHero(state, foe, fx.amount, 'spell'); events.push({ type: 'heroHit', owner: foe, amount: fx.amount }); }
      else events = events.concat(EF.damageBeast(state, foe, target.lane, fx.amount, null));
    } else if (fx.kind === 'wave') {
      for (var l = 0; l < 3; l++) if (foe.board[l]) events = events.concat(EF.damageBeast(state, foe, l, fx.amount, null));
    } else if (fx.kind === 'nova') {
      [side, foe].forEach(function (s) {
        for (var i = 0; i < 3; i++) if (s.board[i]) events = events.concat(EF.damageBeast(state, s, i, fx.amount, null));
      });
    } else if (fx.kind === 'mend') {
      var healed = EF.healHero(state, side, fx.amount);
      events.push({ type: 'heroHeal', owner: side, amount: healed });
      EF.draw(state, side, 1);
    } else if (fx.kind === 'snare') {
      var victim = foe.board[target.lane];
      if (victim) { victim.stunned = true; events.push({ type: 'stun', owner: foe, lane: target.lane, card: victim }); }
      EF.draw(state, side, 1);
    } else if (fx.kind === 'grow') {
      var beast = side.board[target.lane];
      if (beast) {
        beast.atk += fx.atk; beast.hp += fx.hp; beast.maxHp += fx.hp;
        events.push({ type: 'buff', owner: side, lane: target.lane, card: beast, text: '+' + fx.atk + '/+' + fx.hp });
      }
    } else if (fx.kind === 'surge') {
      side.energy += fx.amount;
      EF.draw(state, side, 1);
    }
    return events;
  };

  // One beast strikes: opposing lane beast, else a Guard, else the hero.
  // The defender strikes back if it survives (unless this is a Swift entry strike).
  EF.strikeLane = function (state, side, lane, isSwift) {
    var foe = side === state.player ? state.foe : state.player;
    var attacker = side.board[lane];
    var events = [];
    if (!attacker || state.winner) return events;
    if (attacker.stunned) {
      attacker.stunned = false;
      events.push({ type: 'stunnedSkip', owner: side, lane: lane, card: attacker });
      EF.log(state, attacker.name + ' is snared and cannot strike.', 'info');
      return events;
    }
    var targetLane = foe.board[lane] ? lane : -1;
    if (targetLane === -1) {
      for (var g = 0; g < 3; g++) {
        if (foe.board[g] && EF.hasKw(foe.board[g], 'guard')) { targetLane = g; break; }
      }
    }
    events.push({ type: 'attack', owner: side, lane: lane, card: attacker, targetLane: targetLane });
    if (targetLane === -1) {
      EF.damageHero(state, foe, attacker.atk, 'attack');
      events.push({ type: 'heroHit', owner: foe, amount: attacker.atk });
      EF.log(state, attacker.name + ' hits ' + foe.name + ' for ' + attacker.atk + '.', side === state.player ? 'good' : 'bad');
      return events;
    }
    var defender = foe.board[targetLane];
    var bonus = EF.elementBonus(attacker.el, defender.el);
    var dmg = attacker.atk + bonus;
    if (bonus) EF.log(state, EF.ELEMENTS[attacker.el].name + ' ' + EF.ELEMENTS[attacker.el].verb + ' ' +
      EF.ELEMENTS[defender.el].name + ' (+' + bonus + ')!', 'resonance');
    events = events.concat(EF.damageBeast(state, foe, targetLane, dmg, attacker));
    var th = EF.thorns(defender);
    if (th && side.board[lane] === attacker) {
      events = events.concat(EF.damageBeast(state, side, lane, th, null));
    }
    // Counter-strike: a surviving defender hits back (not against a Swift entry).
    if (!isSwift && foe.board[targetLane] === defender && side.board[lane] === attacker && !state.winner) {
      var back = defender.atk + EF.elementBonus(defender.el, attacker.el);
      events.push({ type: 'counter', owner: foe, lane: targetLane, card: defender });
      events = events.concat(EF.damageBeast(state, side, lane, back, defender));
      var th2 = EF.thorns(attacker);
      if (th2 && foe.board[targetLane] === defender) {
        events = events.concat(EF.damageBeast(state, foe, targetLane, th2, null));
      }
    }
    return events;
  };

  // Full clash for one side, lane by lane. Returns grouped events per lane for animation.
  EF.clash = function (state, side) {
    var groups = [];
    for (var lane = 0; lane < 3; lane++) {
      if (state.winner) break;
      if (side.board[lane]) groups.push(EF.strikeLane(state, side, lane, false));
    }
    return groups;
  };
})();
