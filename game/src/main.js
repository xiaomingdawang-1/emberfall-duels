// Emberfall Duels — game flow and input: title, boon draft, turns, the
// Warden's animated reply, clash choreography, keyboard play, and the
// deterministic ?shot= staging used to take the entry's screenshots.
(function () {
  'use strict';
  var EF = window.EF;
  var $ = EF.$;
  var params = new URLSearchParams(location.search);
  var FAST = params.get('fast') === '1';
  var STILL = params.has('shot');

  var state = null;
  var difficulty = 'standard';
  var selectedUid = null;
  var busy = false;
  var ticker = '';

  function sleep(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, STILL ? 0 : FAST ? Math.min(ms, 30) : ms); });
  }
  function sideName(side) { return side === state.player ? 'player' : 'foe'; }
  function selectedCard() {
    if (!state || selectedUid == null) return null;
    return state.player.hand.filter(function (c) { return c.uid === selectedUid; })[0] || null;
  }

  function computeUI() {
    var ui = { phase: busy ? 'busy' : state.phase, ticker: ticker, selectedUid: selectedUid };
    if (state.phase === 'ai') ui.phaseLabel = 'The Warden broods…';
    else if (state.phase === 'clash') ui.phaseLabel = 'Clash!';
    else if (state.phase === 'over') ui.phaseLabel = 'Duel over';
    else if (busy) ui.phaseLabel = '…';
    var card = selectedCard();
    if (card && state.phase === 'player' && !busy) {
      if (card.type === 'beast') {
        ui.openLanes = [];
        ui.advantageLanes = [];
        state.player.board.forEach(function (b, lane) {
          if (!b) {
            ui.openLanes.push(lane);
            var opp = state.foe.board[lane];
            if (opp && EF.elementBonus(card.el, opp.el) > 0) ui.advantageLanes.push(lane);
          }
        });
      } else if (card.fx.kind === 'bolt') {
        ui.foeTargets = lanesWith(state.foe);
        ui.heroTarget = 'foe';
      } else if (card.fx.kind === 'snare') {
        ui.foeTargets = lanesWith(state.foe).filter(function (l) { return !state.foe.board[l].stunned; });
      } else if (card.fx.kind === 'grow') {
        ui.ownTargets = lanesWith(state.player);
      }
    }
    return ui;
  }
  function lanesWith(side) {
    var out = [];
    side.board.forEach(function (b, i) { if (b) out.push(i); });
    return out;
  }
  function render() { EF.render(state, computeUI()); }

  // ---- event choreography ----
  function playEventFx(events) {
    events.forEach(function (ev) {
      var laneEl = ev.lane != null && ev.owner ? EF.laneEl(sideName(ev.owner), ev.lane) : null;
      if (ev.type === 'summon') {
        var el = EF.cardEl(ev.card.uid);
        if (el) el.classList.add('summon-in');
        EF.sparks(laneEl, EF.ELEMENTS[ev.card.el].color, 16);
        EF.sound.summon();
      } else if (ev.type === 'spell') {
        EF.banner(ev.card.name + '!', EF.ELEMENTS[ev.card.el].color);
        EF.sound.spell();
      } else if (ev.type === 'resonance') {
        EF.banner(EF.ELEMENTS[ev.el].name.toUpperCase() + ' RESONANCE!', EF.ELEMENTS[ev.el].color);
        EF.sound.resonance();
      } else if (ev.type === 'heroHit') {
        var hero = EF.heroEl(sideName(ev.owner));
        EF.floater(hero, '-' + ev.amount, '');
        hero.classList.add('shake');
        EF.sparks(hero, '#ff7a3c', 12);
        EF.sound.hit();
      } else if (ev.type === 'heroHeal' && ev.amount > 0) {
        EF.floater(EF.heroEl(sideName(ev.owner)), '+' + ev.amount + ' ♥', 'heal');
        EF.sound.heal();
      } else if (ev.type === 'wound') {
        EF.floater(laneEl, '-' + ev.amount, '');
        var cardEl = EF.cardEl(ev.card.uid);
        if (cardEl) cardEl.classList.add('hit-flash');
        EF.sound.hit();
      } else if (ev.type === 'shield') {
        EF.floater(laneEl, '🛡 -' + ev.amount, 'shield');
        EF.sound.shield();
      } else if (ev.type === 'death') {
        EF.floater(laneEl, '✦ SLAIN', 'buff');
        EF.sparks(laneEl, '#cdbfe8', 20);
        EF.sound.death();
      } else if (ev.type === 'venom') {
        EF.floater(laneEl, 'VENOM!', 'heal');
      } else if (ev.type === 'buff') {
        EF.floater(laneEl, ev.text, 'buff');
        EF.sparks(laneEl, '#ffd76a', 10);
      } else if (ev.type === 'stun') {
        EF.floater(laneEl, 'SNARED', 'shield');
      } else if (ev.type === 'attack') {
        var atkEl = EF.cardEl(ev.card.uid);
        if (atkEl) atkEl.classList.add(ev.owner === state.player ? 'lunge-up' : 'lunge-down');
        EF.sound.attack();
      }
    });
  }

  async function applyPlay(side, card, target) {
    var events = EF.playCard(state, side, card, target);
    render();
    playEventFx(events);
    await sleep(620);
    render();
  }

  async function clashSide(side) {
    state.phase = 'clash';
    ticker = side === state.player ? 'Your beasts strike!' : "The Warden's beasts strike!";
    render();
    await sleep(420);
    for (var lane = 0; lane < 3; lane++) {
      if (state.winner) break;
      var beast = side.board[lane];
      if (!beast) continue;
      var el = EF.cardEl(beast.uid);
      if (el) el.classList.add(side === state.player ? 'lunge-up' : 'lunge-down');
      EF.sound.attack();
      await sleep(340);
      var events = EF.strikeLane(state, side, lane, false);
      render();
      playEventFx(events.filter(function (e) { return e.type !== 'attack'; }));
      await sleep(640);
      render();
    }
  }

  async function endPlayerTurn() {
    if (busy || state.phase !== 'player' || state.winner) return;
    busy = true;
    selectedUid = null;
    await clashSide(state.player);
    if (!state.winner) {
      state.phase = 'ai';
      ticker = 'The Warden takes its turn…';
      render();
      EF.sound.turn();
      await sleep(700);
      var guard = 0;
      while (!state.winner && guard++ < 12) {
        var choice = EF.aiChoosePlay(state, state.foe);
        if (!choice) break;
        ticker = 'The Warden plays ' + choice.card.name + '.';
        await applyPlay(state.foe, choice.card, choice.target);
        await sleep(260);
      }
      if (!state.winner) await clashSide(state.foe);
    }
    busy = false;
    if (state.winner) { finishGame(); return; }
    EF.startRound(state);
    ticker = 'Round ' + state.round + ' — your move, Lanternkeeper.';
    EF.banner('ROUND ' + state.round, '#ffe9a8');
    EF.sound.turn();
    render();
  }

  function finishGame() {
    var won = state.winner === 'player';
    ticker = won ? 'The Ninth Gate opens. You win!' : 'The lanterns go dark…';
    render();
    setTimeout(function () {
      $('end-screen').classList.remove('hidden');
      $('end-screen').querySelector('.end-panel').classList.toggle('defeat', !won);
      $('end-eyebrow').textContent = won ? 'THE NINTH GATE OPENS' : 'THE LANTERNS GO DARK';
      $('end-title').textContent = won ? '🏆 VICTORY' : 'DEFEAT';
      $('end-sub').textContent = won
        ? 'The Warden bows, and a thousand lanterns rise over Emberfall. (' + state.diff.label + ')'
        : 'The Warden keeps the gate — this time. Shuffle up and counter the wheel. (' + state.diff.label + ')';
      var s = state.stats;
      $('end-stats').innerHTML =
        statBox(s.turns, 'Rounds') + statBox(s.damageDealt, 'Damage dealt') +
        statBox(s.beastsSlain, 'Beasts slain') + statBox(s.cardsPlayed, 'Cards played');
      if (won) { EF.sound.win(); EF.sparks($('end-title'), '#ffd76a', 42); }
      else EF.sound.lose();
    }, STILL ? 0 : 900);
  }
  function statBox(value, label) {
    return '<div class="stat-box"><b>' + value + '</b><span>' + label + '</span></div>';
  }

  // ---- player input ----
  async function tryPlay(card, target) {
    if (busy || state.phase !== 'player') return;
    busy = true;
    selectedUid = null;
    try {
      ticker = 'You play ' + card.name + '.';
      await applyPlay(state.player, card, target);
    } catch (err) {
      ticker = err.message;
    }
    busy = false;
    if (state.winner) { finishGame(); return; }
    if (state.phase === 'player') {
      ticker = 'Your move — energy ' + state.player.energy + ' left. End Turn when ready.';
    }
    render();
  }

  function onHandClick(card) {
    if (busy || state.phase !== 'player') return;
    EF.sound.unlock();
    if (!EF.canPlay(state, state.player, card)) {
      ticker = card.cost > state.player.energy
        ? card.name + ' costs ' + card.cost + ' — you have ' + state.player.energy + ' energy.'
        : card.name + ' has no legal target right now.';
      render();
      return;
    }
    var needsTarget = card.type === 'beast' || ['bolt', 'snare', 'grow'].indexOf(card.fx.kind) !== -1;
    if (!needsTarget) { tryPlay(card, {}); return; }
    if (selectedUid === card.uid) { selectedUid = null; ticker = 'Your move, Lanternkeeper.'; }
    else {
      selectedUid = card.uid;
      EF.sound.select();
      ticker = card.type === 'beast'
        ? 'Choose a glowing lane for ' + card.name + ' (+2 marks an elemental counter).'
        : 'Choose a target for ' + card.name + '.';
    }
    render();
  }

  function onLaneClick(sideKey, lane) {
    var card = selectedCard();
    if (!card || busy || state.phase !== 'player') return;
    if (card.type === 'beast' && sideKey === 'player' && !state.player.board[lane]) {
      tryPlay(card, { lane: lane });
    } else if (card.type === 'spell' && card.fx.kind === 'grow' && sideKey === 'player' && state.player.board[lane]) {
      tryPlay(card, { lane: lane });
    } else if (card.type === 'spell' && (card.fx.kind === 'bolt' || card.fx.kind === 'snare') &&
               sideKey === 'foe' && state.foe.board[lane]) {
      tryPlay(card, { lane: lane });
    }
  }

  document.addEventListener('click', function (event) {
    var handCard = event.target.closest('#hand .card');
    if (handCard) {
      var uid = Number(handCard.getAttribute('data-uid'));
      var card = state.player.hand.filter(function (c) { return c.uid === uid; })[0];
      if (card) onHandClick(card);
      return;
    }
    var lane = event.target.closest('.lane');
    if (lane) { onLaneClick(lane.getAttribute('data-side'), Number(lane.getAttribute('data-lane'))); return; }
    if (event.target.closest('#foe-bar')) {
      var sel = selectedCard();
      if (sel && sel.type === 'spell' && sel.fx.kind === 'bolt') tryPlay(sel, { hero: true });
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'h' || event.key === 'H') { toggleHowto(); return; }
    if (!$('howto').classList.contains('hidden')) {
      if (event.key === 'Escape') toggleHowto(false);
      return;
    }
    if (!state || state.phase !== 'player' || busy) return;
    if (event.key === 'Enter') { endPlayerTurn(); return; }
    if (event.key === 'Escape') { selectedUid = null; ticker = 'Your move, Lanternkeeper.'; render(); return; }
    var n = parseInt(event.key, 10);
    if (n >= 1 && n <= state.player.hand.length) onHandClick(state.player.hand[n - 1]);
  });

  // ---- screens ----
  function toggleHowto(force) {
    var el = $('howto');
    var show = force != null ? force : el.classList.contains('hidden');
    el.classList.toggle('hidden', !show);
  }

  function renderDifficulty() {
    $('difficulty-row').innerHTML = Object.keys(EF.DIFFICULTY).map(function (key) {
      var d = EF.DIFFICULTY[key];
      return '<button type="button" class="diff-btn' + (key === difficulty ? ' chosen' : '') +
        '" data-diff="' + key + '" role="radio" aria-checked="' + (key === difficulty) + '">' +
        '<b>' + d.label + '</b><span>' + d.blurb + ' Warden life ' + d.foeLife + '.</span></button>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('.diff-btn'), function (btn) {
      btn.addEventListener('click', function () {
        difficulty = btn.getAttribute('data-diff');
        EF.sound.unlock(); EF.sound.select();
        renderDifficulty();
      });
    });
  }

  function renderTitleFan() {
    var ids = ['pyrephoenix', 'abyssleviathan', 'eldertreant', 'cometmoth', 'thornstag'];
    $('title-fan').innerHTML = ids.map(function (id, i) {
      var card = EF.makeCard(id);
      return EF.cardHTML(card, { extraStyle: ';--fan:' + ((i - 2) * 9) + 'deg;--lift:' + (Math.abs(i - 2) * 16) + 'px' });
    }).join('');
  }

  function newDuel(seed) {
    state = EF.newGame({ difficulty: difficulty, seed: seed });
    selectedUid = null;
    busy = false;
    ticker = 'Choose a boon to begin.';
    $('end-screen').classList.add('hidden');
    $('title-screen').classList.add('hidden');
    $('boon-row').innerHTML = state.boonChoices.map(function (boon) {
      return '<button type="button" class="boon-card" data-boon="' + boon.id + '">' +
        EF.sigil(boon.icon, '#ffd76a') + '<b>' + boon.name + '</b><span>' + boon.text + '</span></button>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('.boon-card'), function (btn) {
      btn.addEventListener('click', function () { chooseBoon(btn.getAttribute('data-boon')); });
    });
    $('boon-screen').classList.remove('hidden');
    render();
  }

  function chooseBoon(boonId) {
    EF.sound.unlock();
    EF.applyBoon(state, boonId);
    $('boon-screen').classList.add('hidden');
    EF.startRound(state);
    ticker = 'Round 1 — play your cards, then End Turn to clash.';
    EF.banner('THE DUEL BEGINS', '#ffe9a8');
    EF.sound.turn();
    render();
  }

  function makeEmbers() {
    var wrap = $('embers');
    var html = '';
    for (var i = 0; i < 26; i++) {
      var size = 4 + Math.random() * 9;
      html += '<span class="ember-dot" style="left:' + (Math.random() * 100) + '%;width:' + size +
        'px;height:' + size + 'px;animation-duration:' + (7 + Math.random() * 9) +
        's;animation-delay:' + (-Math.random() * 12) + 's"></span>';
    }
    wrap.innerHTML = html;
  }

  // ---- screenshot staging (?shot=title|boon|battle|victory|defeat&seed=N) ----
  function stageShot(kind, seed) {
    difficulty = 'standard';
    state = EF.newGame({ difficulty: difficulty, seed: seed });
    selectedUid = null; busy = false;
    if (kind === 'title') { ticker = ''; render(); return; }
    EF.applyBoon(state, 'heart');
    EF.startRound(state);
    // A dramatic mid-duel: full lanes, wounded beasts, resonance half-rung.
    state.round = 5; state.stats.turns = 5;
    state.player.life = 14; state.player.maxLife = 25;
    state.foe.life = 11;
    state.player.maxEnergy = 6; state.player.energy = 4;
    state.foe.maxEnergy = 6; state.foe.energy = 3;
    function place(side, lane, id, hp, shield, atkBonus) {
      var c = EF.makeCard(id);
      if (hp != null) c.hp = hp;
      if (shield != null) c.shield = shield;
      if (atkBonus) c.atk += atkBonus;
      side.board[lane] = c;
      return c;
    }
    place(state.player, 0, 'magmahound', 3);
    place(state.player, 1, 'reefturtle', 5, 1);
    place(state.player, 2, 'mistcrane', 3, 0, 1);
    place(state.foe, 0, 'thornstag', 2);
    place(state.foe, 1, 'stormserpent', 4);
    place(state.foe, 2, 'dusklynx', 2);
    state.player.hand = ['pyrephoenix', 'kindle', 'emberkit', 'overgrow', 'moonwell'].map(EF.makeCard);
    state.foe.hand = ['kindle', 'mossback', 'undertow', 'starfall'].map(EF.makeCard);
    state.player.playedThisTurn = { ember: 1 };
    state.stats.damageDealt = 9; state.stats.beastsSlain = 3; state.stats.cardsPlayed = 11;
    state.log = [
      { text: '— Round 5 —', kind: 'round' },
      { text: 'The Warden plays Stormcoil Serpent.', kind: 'bad' },
      { text: 'Magma Hound hits Thorncrown Stag for 6.', kind: 'good' },
      { text: 'Ember burns Grove (+2)!', kind: 'resonance' },
      { text: 'Reefback Turtle holds the Gate Lane.', kind: 'info' }
    ];
    $('title-screen').classList.add('hidden');
    if (kind === 'boon') {
      newDuel(seed);
      return;
    }
    ticker = 'Ember burns Grove (+2)! One more Ember card rings the bell…';
    selectedUid = state.player.hand[2].uid; // Emberkit Fox, raised and ready
    render();
    EF.floater(EF.laneEl('foe', 0), '-6', '', true);
    EF.floater(EF.laneEl('player', 1), '🛡 -1', 'shield', true);
    if (kind === 'victory' || kind === 'defeat') {
      state.winner = kind === 'victory' ? 'player' : 'foe';
      state.phase = 'over';
      if (kind === 'victory') { state.foe.life = 0; state.stats.damageDealt = 29; }
      else { state.player.life = 0; }
      ticker = kind === 'victory' ? 'The Ninth Gate opens. You win!' : 'The lanterns go dark…';
      render();
      finishGame();
    }
  }

  // ---- boot ----
  function boot() {
    makeEmbers();
    renderDifficulty();
    renderTitleFan();
    state = EF.newGame({ difficulty: difficulty, seed: 7 });
    ticker = '';
    render();

    $('play-btn').addEventListener('click', function () { EF.sound.unlock(); EF.sound.play(); newDuel(); });
    $('title-help-btn').addEventListener('click', function () { toggleHowto(true); });
    $('help-btn').addEventListener('click', function () { toggleHowto(true); });
    $('howto-close').addEventListener('click', function () { toggleHowto(false); });
    $('end-turn').addEventListener('click', endPlayerTurn);
    $('restart-btn').addEventListener('click', function () { newDuel(); });
    $('again-btn').addEventListener('click', function () { newDuel(); });
    $('end-title-btn').addEventListener('click', function () {
      $('end-screen').classList.add('hidden');
      $('title-screen').classList.remove('hidden');
    });
    $('mute-btn').addEventListener('click', function () {
      var muted = EF.sound.toggleMute();
      $('mute-btn').textContent = muted ? 'Sound: off' : 'Sound: on';
    });

    if (params.has('shot')) {
      stageShot(params.get('shot') || 'title', Number(params.get('seed') || 7));
    }
    window.__EF_STATE = function () { return state; };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
