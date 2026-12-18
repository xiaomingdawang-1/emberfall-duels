// Emberfall Duels — DOM rendering. The engine owns the truth; this file only
// paints it: hero bars, lanes, the fanned hand, the element wheel, resonance
// bells, the chronicle, banners and floating combat numbers.
(function () {
  'use strict';
  var EF = (window.EF = window.EF || {});
  var $ = function (id) { return document.getElementById(id); };
  EF.$ = $;

  var LANE_NAMES = ['West Lane', 'Gate Lane', 'East Lane'];
  var LANE_GLYPHS = ['crane', 'nova', 'fox'];

  function kwChips(card) {
    var labels = { swift: 'SWIFT', guard: 'GUARD', venom: 'VENOM', rally: 'RALLY' };
    var chips = card.kw.map(function (k) {
      if (labels[k]) return '<span class="kw-chip">' + labels[k] + '</span>';
      if (k.indexOf('shield') === 0) return '<span class="kw-chip">SHIELD ' + k.slice(6) + '</span>';
      if (k.indexOf('thorns') === 0) return '<span class="kw-chip">THORNS ' + k.slice(6) + '</span>';
      return '';
    }).join('');
    return '<div class="kw-row">' + chips + '</div>';
  }

  EF.cardHTML = function (card, opts) {
    opts = opts || {};
    var el = EF.ELEMENTS[card.el];
    var typeLine = card.type === 'beast'
      ? el.name + ' Beast'
      : el.name + ' Spell';
    var stats = card.type === 'beast'
      ? '<div class="card-stats"><div class="stat atk" title="Attack">⚔ ' + card.atk + '</div>' +
        '<div class="rarity-gem rarity-' + card.rarity + '" title="' + card.rarity + '"></div>' +
        '<div class="stat hp' + (card.hp < card.maxHp ? ' hurt' : '') + '" title="Health">♥ ' + card.hp + '</div></div>'
      : '<div class="card-stats"><div></div><div class="rarity-gem rarity-' + card.rarity + '" title="' + card.rarity + '"></div><div></div></div>';
    return '<article class="card' + (opts.cls ? ' ' + opts.cls : '') + '" data-uid="' + card.uid + '"' +
      (opts.style ? ' style="' + opts.style + '"' : '') +
      ' style="--el:' + el.color + ';--deep:' + el.deep + ';--glow:' + el.glow + (opts.extraStyle || '') + '"' +
      ' aria-label="' + card.name + ', cost ' + card.cost + (card.type === 'beast' ? ', attack ' + card.atk + ', health ' + card.hp : '') + '. ' + card.text + '">' +
      '<div class="cost" title="Energy cost">' + card.cost + '</div>' +
      '<div class="el-badge" title="' + el.name + '">' + EF.elementIcon(card.el) + '</div>' +
      (card.shield > 0 ? '<div class="shield-badge" title="Shield">🛡 ' + card.shield + '</div>' : '') +
      (card.stunned ? '<div class="stun-badge">SNARED</div>' : '') +
      '<div class="card-name">' + card.name + '</div>' +
      '<div class="card-art">' + EF.sigil(card.art, el.color) + '</div>' +
      '<div class="card-type">' + typeLine + '</div>' +
      kwChips(card) +
      '<div class="card-text">' + card.text + '</div>' +
      stats +
      (opts.keyHint ? '<div class="key-hint">' + opts.keyHint + '</div>' : '') +
      '</article>';
  };

  function energyPips(side) {
    var pips = '';
    for (var i = 0; i < side.maxEnergy; i++) {
      pips += '<span class="pip' + (i < side.energy ? '' : ' spent') + '"></span>';
    }
    return '<div class="energy" title="Energy">' + pips +
      '<span class="energy-num">' + side.energy + '/' + side.maxEnergy + '</span></div>';
  }

  function heroBar(state, side, isPlayer, ui) {
    var pct = Math.max(0, Math.min(100, (side.life / side.maxLife) * 100));
    var foeHand = '';
    if (!isPlayer) {
      foeHand = '<div class="foe-hand" title="The Warden\'s hand">' + side.hand.map(function (_, i) {
        return '<div class="card-back" style="--tilt:' + ((i - (side.hand.length - 1) / 2) * 5) + 'deg"></div>';
      }).join('') + '</div>';
    }
    var targetable = ui && ui.heroTarget === (isPlayer ? 'player' : 'foe');
    return '<div class="portrait' + (isPlayer ? '' : ' foe') + '">' +
      EF.sigil(isPlayer ? 'lantern' : 'stag', isPlayer ? '#ffd76a' : '#ff9a5c') + '</div>' +
      '<div class="hero-meta"><div class="hero-name">' + side.name + '</div>' +
      '<div class="hero-title">' + side.title + (isPlayer && state.boon ? ' · ' + state.boon.name : '') + '</div></div>' +
      '<div class="life-wrap"><div class="life-label"><span>♥ LIFE</span><b>' + Math.max(0, side.life) + ' / ' + side.maxLife + '</b></div>' +
      '<div class="life-bar"><div class="life-fill' + (isPlayer ? ' player' : '') + '" style="width:' + pct + '%"></div></div></div>' +
      energyPips(side) +
      '<div class="pile">DECK<b>' + side.deck.length + '</b></div>' +
      foeHand +
      (targetable ? '<div class="pile" style="color:#ffd76a;font-weight:900">🎯 TARGET</div>' : '');
  }

  function boardRow(state, side, isPlayer, ui) {
    return side.board.map(function (beast, lane) {
      var cls = 'lane';
      var hint = '';
      if (ui) {
        if (isPlayer && ui.openLanes && ui.openLanes.indexOf(lane) !== -1) {
          cls += ' open-target';
          if (ui.advantageLanes && ui.advantageLanes.indexOf(lane) !== -1) cls += ' advantage-hint';
        }
        if (!isPlayer && ui.foeTargets && ui.foeTargets.indexOf(lane) !== -1) hint = 'targetable';
        if (isPlayer && ui.ownTargets && ui.ownTargets.indexOf(lane) !== -1) hint = 'targetable';
      }
      var inner = beast
        ? EF.cardHTML(beast, { cls: hint })
        : '<div class="lane-glyph">' + EF.sigil(LANE_GLYPHS[lane], '#e8c877') + '</div>';
      return '<div class="' + cls + '" data-side="' + (isPlayer ? 'player' : 'foe') + '" data-lane="' + lane + '">' +
        inner + '<div class="lane-name">' + LANE_NAMES[lane] + '</div></div>';
    }).join('');
  }

  function handHTML(state, ui) {
    var n = state.player.hand.length;
    return state.player.hand.map(function (card, i) {
      var playable = ui && ui.phase === 'player' && EF.canPlay(state, state.player, card);
      var selected = ui && ui.selectedUid === card.uid;
      var fan = (i - (n - 1) / 2) * 4.2;
      var lift = Math.abs(i - (n - 1) / 2) * 7 + 8;
      return EF.cardHTML(card, {
        cls: (playable ? 'playable' : 'unplayable') + (selected ? ' selected' : ''),
        extraStyle: ';--fan:' + fan + 'deg;--lift:' + lift + 'px;z-index:' + (10 + i),
        keyHint: i < 8 ? String(i + 1) : ''
      });
    }).join('');
  }

  function wheelHTML() {
    var rows = [['ember', 'grove'], ['grove', 'tide'], ['tide', 'ember']].map(function (pair) {
      var a = EF.ELEMENTS[pair[0]], b = EF.ELEMENTS[pair[1]];
      return '<div class="wheel-row">' + EF.elementIcon(pair[0]) +
        '<span class="el-' + pair[0] + '">' + a.name + '</span>' +
        '<span class="verb">' + a.verb + '</span>' + EF.elementIcon(pair[1]) +
        '<span class="el-' + pair[1] + '">' + b.name + '</span><span class="arrow">+2</span></div>';
    }).join('');
    return rows + '<div class="wheel-row">' + EF.elementIcon('star') +
      '<span class="el-star">Star</span><span class="verb">answers to no one</span><span class="arrow">★</span></div>';
  }

  function resonanceHTML(state) {
    return ['ember', 'tide', 'grove', 'star'].map(function (el) {
      var played = Math.min(2, state.player.playedThisTurn[el] || 0);
      var rung = state.player.resonated[el];
      return '<div class="res-row' + (rung ? ' rung' : '') + '" style="--c:' + EF.ELEMENTS[el].color + '">' +
        EF.elementIcon(el) + '<span>' + EF.ELEMENTS[el].name + (rung ? ' — rung!' : '') + '</span>' +
        '<span class="pips"><span class="pip' + (played >= 1 ? ' on' : '') + '"></span>' +
        '<span class="pip' + (played >= 2 ? ' on' : '') + '"></span></span></div>';
    }).join('');
  }

  EF.render = function (state, ui) {
    ui = ui || {};
    $('foe-bar').innerHTML = heroBar(state, state.foe, false, ui);
    $('foe-bar').className = 'hero-bar' + (ui.heroTarget === 'foe' ? ' targetable' : '');
    $('player-bar').innerHTML = heroBar(state, state.player, true, ui);
    $('foe-board').innerHTML = boardRow(state, state.foe, false, ui);
    $('player-board').innerHTML = boardRow(state, state.player, true, ui);
    $('hand').innerHTML = handHTML(state, ui);
    $('round-chip').textContent = state.round > 0
      ? 'Round ' + state.round + ' · ' + state.diff.label
      : state.diff.label + ' duel';
    $('ticker').textContent = ui.ticker || '';
    var endBtn = $('end-turn');
    endBtn.disabled = ui.phase !== 'player';
    endBtn.textContent = ui.phase === 'player' ? 'End Turn ⏎' : (ui.phaseLabel || '…');
    $('wheel').innerHTML = wheelHTML();
    $('resonance').innerHTML = resonanceHTML(state);
    var log = $('log');
    log.innerHTML = state.log.slice(-40).map(function (entry) {
      return '<li class="' + entry.kind + '">' + entry.text + '</li>';
    }).join('');
    log.scrollTop = log.scrollHeight;
    $('sr-status').textContent = (ui.ticker || '') + ' Your life ' + state.player.life +
      ', Warden life ' + state.foe.life + ', round ' + state.round + '.';
  };

  // ---- effects ----
  EF.banner = function (text, color) {
    var b = $('banner');
    b.textContent = text;
    b.style.color = color || '#fff3c4';
    b.classList.remove('show');
    void b.offsetWidth; // restart the animation
    b.classList.add('show');
  };

  EF.floater = function (anchorEl, text, kind, still) {
    if (!anchorEl) return;
    var rect = anchorEl.getBoundingClientRect();
    var el = document.createElement('div');
    el.className = 'floater ' + (kind || '') + (still ? ' still' : '');
    el.textContent = text;
    el.style.left = (rect.left + rect.width / 2) + 'px';
    el.style.top = (rect.top + rect.height / 2) + 'px';
    $('fx-layer').appendChild(el);
    if (!still) setTimeout(function () { el.remove(); }, 1250);
    return el;
  };

  EF.sparks = function (anchorEl, color, count) {
    if (!anchorEl) return;
    var rect = anchorEl.getBoundingClientRect();
    for (var i = 0; i < (count || 14); i++) {
      var s = document.createElement('div');
      s.className = 'spark';
      var angle = Math.random() * Math.PI * 2;
      var dist = 40 + Math.random() * 90;
      s.style.left = (rect.left + rect.width / 2) + 'px';
      s.style.top = (rect.top + rect.height / 2) + 'px';
      s.style.background = color;
      s.style.boxShadow = '0 0 10px ' + color;
      s.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(angle) * dist - 30 + 'px');
      $('fx-layer').appendChild(s);
      (function (node) { setTimeout(function () { node.remove(); }, 850); })(s);
    }
  };

  EF.laneEl = function (sideName, lane) {
    return document.querySelector('.lane[data-side="' + sideName + '"][data-lane="' + lane + '"]');
  };
  EF.heroEl = function (sideName) { return $(sideName === 'player' ? 'player-bar' : 'foe-bar'); };
  EF.cardEl = function (uid) { return document.querySelector('.card[data-uid="' + uid + '"]'); };
})();
