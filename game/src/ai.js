// Emberfall Duels — the Warden's brain. Readable, counterable heuristics:
// it removes threats it can kill, counters your element in a lane, guards when
// behind, and goes for the hero when it smells lethal. Difficulty scales how
// often it finds the best line (and its life/energy, set in the engine).
(function () {
  'use strict';
  var EF = (window.EF = window.EF || {});

  function beastValue(b) {
    if (!b) return 0;
    var v = b.atk * 1.6 + b.hp + b.shield * 0.8;
    if (EF.hasKw(b, 'guard')) v += 1.5;
    if (EF.hasKw(b, 'venom')) v += 2;
    if (EF.hasKw(b, 'swift')) v += 1;
    if (EF.thorns(b)) v += EF.thorns(b) * 0.7;
    return v;
  }
  EF.beastValue = beastValue;

  function emptyLanes(side) {
    var out = [];
    side.board.forEach(function (b, i) { if (!b) out.push(i); });
    return out;
  }

  // Score one candidate play; higher is better for `side`.
  function scorePlay(state, side, foe, card, target) {
    var fx = card.fx || {};
    if (card.type === 'beast') {
      var lane = target.lane;
      var opp = foe.board[lane];
      var score = beastValue(card) - card.cost * 0.55;
      if (opp) {
        // Countering the element wheel is the Warden's favourite trick.
        score += EF.elementBonus(card.el, opp.el) * 1.4;
        score -= EF.elementBonus(opp.el, card.el) * 1.1;
        if (card.atk + EF.elementBonus(card.el, opp.el) >= opp.hp + opp.shield) score += beastValue(opp) * 0.55; // favourable trade
        if (opp.atk + EF.elementBonus(opp.el, card.el) >= card.hp + card.shield) score -= 1.6; // dies to the counter
      } else {
        score += card.atk * 0.9; // open lane = hero damage next clash
        if (EF.hasKw(card, 'swift')) score += card.atk * 0.8;
      }
      if (EF.hasKw(card, 'guard') && side.life <= 10) score += 2.2;
      if (EF.hasKw(card, 'rally')) {
        [lane - 1, lane + 1].forEach(function (n) { if (side.board[n]) score += 1.1; });
      }
      // Resonance: completing an element pair is worth real value.
      if (side.playedThisTurn[card.el] === 1 && !side.resonated[card.el]) score += 2;
      return score;
    }
    switch (fx.kind) {
      case 'bolt': {
        if (target.hero) {
          if (foe.life <= fx.amount + (side.playedThisTurn.ember === 1 ? 2 : 0)) return 100; // lethal
          return foe.life <= 8 ? 3.4 : 0.6;
        }
        var victim = foe.board[target.lane];
        if (!victim) return -10;
        return fx.amount >= victim.hp + victim.shield ? beastValue(victim) * 0.8 : 0.8;
      }
      case 'wave': {
        var total = 0;
        foe.board.forEach(function (b) {
          if (b) total += fx.amount >= b.hp + b.shield ? beastValue(b) * 0.8 : 1.1;
        });
        return total - 1;
      }
      case 'nova': {
        var swing = 0;
        foe.board.forEach(function (b) { if (b) swing += fx.amount >= b.hp + b.shield ? beastValue(b) : 1; });
        side.board.forEach(function (b) { if (b) swing -= fx.amount >= b.hp + b.shield ? beastValue(b) : 0.7; });
        return swing - 1.5;
      }
      case 'mend': return side.life <= side.maxLife - 5 ? 3.2 : 0.4;
      case 'snare': {
        var v = foe.board[target.lane];
        return v ? beastValue(v) * 0.45 + 0.8 : -10;
      }
      case 'grow': {
        var b2 = side.board[target.lane];
        return b2 ? 3.4 + (EF.hasKw(b2, 'guard') ? 0.8 : 0) : -10;
      }
      case 'surge': return 2.4;
      default: return 0;
    }
  }

  function candidates(state, side, foe) {
    var out = [];
    side.hand.forEach(function (card) {
      if (!EF.canPlay(state, side, card)) return;
      if (card.type === 'beast') {
        emptyLanes(side).forEach(function (lane) { out.push({ card: card, target: { lane: lane } }); });
      } else if (card.fx.kind === 'bolt') {
        out.push({ card: card, target: { hero: true } });
        foe.board.forEach(function (b, lane) { if (b) out.push({ card: card, target: { lane: lane } }); });
      } else if (card.fx.kind === 'snare') {
        foe.board.forEach(function (b, lane) { if (b && !b.stunned) out.push({ card: card, target: { lane: lane } }); });
      } else if (card.fx.kind === 'grow') {
        side.board.forEach(function (b, lane) { if (b) out.push({ card: card, target: { lane: lane } }); });
      } else {
        out.push({ card: card, target: {} });
      }
    });
    return out;
  }

  // Pick the Warden's next single play, or null when it is done.
  EF.aiChoosePlay = function (state, side) {
    var foe = side === state.player ? state.foe : state.player;
    var options = candidates(state, side, foe).map(function (o) {
      o.score = scorePlay(state, side, foe, o.card, o.target);
      return o;
    }).filter(function (o) { return o.score > 0.35; });
    if (!options.length) return null;
    options.sort(function (a, b) { return b.score - a.score; });
    // Lower difficulties sometimes take a lesser line, like a mortal would.
    var skill = side === state.foe ? state.diff.aiSkill : 0.9;
    if (options.length > 1 && state.rng() > skill) {
      return options[Math.floor(state.rng() * Math.min(3, options.length))];
    }
    return options[0];
  };
})();
