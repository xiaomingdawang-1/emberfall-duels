// Emberfall Duels — card pool, element wheel, boons and card-art sigils.
// Everything is original: names, art (inline SVG) and rules were made for this game.
(function () {
  'use strict';
  var EF = (window.EF = window.EF || {});

  // The element wheel: Ember burns Grove, Grove drinks Tide, Tide quenches Ember.
  EF.ELEMENTS = {
    ember: { name: 'Ember', color: '#ff7a3c', deep: '#8f2d12', glow: 'rgba(255,122,60,.55)', beats: 'grove', verb: 'burns' },
    grove: { name: 'Grove', color: '#7ee08a', deep: '#1d5c33', glow: 'rgba(126,224,138,.5)', beats: 'tide', verb: 'drinks' },
    tide: { name: 'Tide', color: '#4fc3ff', deep: '#144a7a', glow: 'rgba(79,195,255,.55)', beats: 'ember', verb: 'quenches' },
    star: { name: 'Star', color: '#ffd76a', deep: '#7a5a12', glow: 'rgba(255,215,106,.55)', beats: null, verb: 'outshines' }
  };
  EF.elementBonus = function (attackerEl, defenderEl) {
    var e = EF.ELEMENTS[attackerEl];
    return e && e.beats === defenderEl ? 2 : 0;
  };

  // kw: guard = attackers must strike it before your hero; venom = destroys any beast it wounds;
  // shield N = absorbs N damage; swift = strikes the moment it lands; thorns N = reflects N;
  // rally = neighbours gain +1 attack when it lands.
  // spell fx kinds: bolt (damage a target), wave (damage all enemy beasts), mend (heal + draw),
  // grow (buff a friendly beast), surge (energy + draw), snare (stun an enemy beast), nova (damage everything else).
  EF.CARDS = [
    // ---- Ember beasts ----
    { id: 'emberkit', name: 'Emberkit Fox', el: 'ember', cost: 1, type: 'beast', atk: 2, hp: 1, kw: ['swift'], art: 'fox', rarity: 'common',
      text: 'Swift. Strikes the moment it lands.' },
    { id: 'cinderbat', name: 'Cinderwing Bat', el: 'ember', cost: 2, type: 'beast', atk: 3, hp: 2, kw: [], art: 'bat', rarity: 'common',
      text: 'A spark with wings and opinions.' },
    { id: 'magmahound', name: 'Magma Hound', el: 'ember', cost: 3, type: 'beast', atk: 4, hp: 3, kw: ['thorns1'], art: 'hound', rarity: 'rare',
      text: 'Thorns 1. Attackers take 1 back.' },
    { id: 'pyrephoenix', name: 'Pyre Phoenix', el: 'ember', cost: 6, type: 'beast', atk: 6, hp: 5, kw: ['swift'], art: 'phoenix', rarity: 'epic',
      text: 'Swift. The sky itself catches fire.' },
    { id: 'ashgolem', name: 'Ashfall Golem', el: 'ember', cost: 5, type: 'beast', atk: 3, hp: 8, kw: ['guard'], art: 'golem', rarity: 'rare',
      text: 'Guard. Attackers must strike it first.' },
    // ---- Tide beasts ----
    { id: 'tideeel', name: 'Tideglass Eel', el: 'tide', cost: 1, type: 'beast', atk: 1, hp: 3, kw: ['venom'], art: 'eel', rarity: 'common',
      text: 'Venom. Destroys any beast it wounds.' },
    { id: 'mistcrane', name: 'Mistveil Crane', el: 'tide', cost: 2, type: 'beast', atk: 2, hp: 3, kw: ['rally'], art: 'crane', rarity: 'common',
      text: 'Rally. Neighbours gain +1 attack.' },
    { id: 'reefturtle', name: 'Reefback Turtle', el: 'tide', cost: 3, type: 'beast', atk: 1, hp: 6, kw: ['guard', 'shield2'], art: 'turtle', rarity: 'rare',
      text: 'Guard. Shield 2 absorbs damage.' },
    { id: 'stormserpent', name: 'Stormcoil Serpent', el: 'tide', cost: 5, type: 'beast', atk: 5, hp: 5, kw: [], art: 'serpent', rarity: 'rare',
      text: 'It rides the thunder home.' },
    { id: 'abyssleviathan', name: 'Abyss Leviathan', el: 'tide', cost: 7, type: 'beast', atk: 7, hp: 8, kw: ['guard'], art: 'whale', rarity: 'epic',
      text: 'Guard. The deep stands up.' },
    // ---- Grove beasts ----
    { id: 'sproutling', name: 'Sproutling', el: 'grove', cost: 1, type: 'beast', atk: 1, hp: 2, kw: ['rally'], art: 'sprout', rarity: 'common',
      text: 'Rally. Neighbours gain +1 attack.' },
    { id: 'mossback', name: 'Mossback Ox', el: 'grove', cost: 3, type: 'beast', atk: 3, hp: 5, kw: [], art: 'ox', rarity: 'common',
      text: 'Slow, kind, immovable.' },
    { id: 'thornstag', name: 'Thorncrown Stag', el: 'grove', cost: 4, type: 'beast', atk: 4, hp: 4, kw: ['thorns2'], art: 'stag', rarity: 'rare',
      text: 'Thorns 2. Attackers take 2 back.' },
    { id: 'eldertreant', name: 'Elder Treant', el: 'grove', cost: 6, type: 'beast', atk: 4, hp: 9, kw: ['guard', 'rally'], art: 'treant', rarity: 'epic',
      text: 'Guard. Rally. The forest walks.' },
    { id: 'dusklynx', name: 'Duskpetal Lynx', el: 'grove', cost: 2, type: 'beast', atk: 3, hp: 2, kw: ['swift'], art: 'lynx', rarity: 'common',
      text: 'Swift. Petals, then claws.' },
    // ---- Star beasts ----
    { id: 'lanternwisp', name: 'Lantern Wisp', el: 'star', cost: 2, type: 'beast', atk: 2, hp: 2, kw: ['shield1'], art: 'wisp', rarity: 'rare',
      text: 'Shield 1. It lights the way home.' },
    { id: 'cometmoth', name: 'Comet Moth', el: 'star', cost: 4, type: 'beast', atk: 4, hp: 3, kw: ['swift', 'shield1'], art: 'moth', rarity: 'rare',
      text: 'Swift. Shield 1.' },
    // ---- Spells ----
    { id: 'kindle', name: 'Kindle the Sky', el: 'ember', cost: 2, type: 'spell', art: 'bolt', rarity: 'common',
      fx: { kind: 'bolt', amount: 3 }, text: 'Deal 3 damage to any target.' },
    { id: 'wildfire', name: 'Wildfire Waltz', el: 'ember', cost: 4, type: 'spell', art: 'wave', rarity: 'rare',
      fx: { kind: 'wave', amount: 2 }, text: 'Deal 2 damage to all enemy beasts.' },
    { id: 'moonwell', name: 'Moonwell Draught', el: 'tide', cost: 2, type: 'spell', art: 'mend', rarity: 'common',
      fx: { kind: 'mend', amount: 4 }, text: 'Heal your hero 4. Draw a card.' },
    { id: 'undertow', name: 'Undertow Snare', el: 'tide', cost: 1, type: 'spell', art: 'snare', rarity: 'common',
      fx: { kind: 'snare', amount: 1 }, text: 'Stun an enemy beast: it skips its next clash. Draw a card.' },
    { id: 'overgrow', name: 'Overgrow', el: 'grove', cost: 2, type: 'spell', art: 'grow', rarity: 'common',
      fx: { kind: 'grow', atk: 2, hp: 3 }, text: 'Give a friendly beast +2/+3.' },
    { id: 'secondwind', name: 'Second Wind', el: 'grove', cost: 1, type: 'spell', art: 'surge', rarity: 'rare',
      fx: { kind: 'surge', amount: 2 }, text: 'Gain 2 energy this turn. Draw a card.' },
    { id: 'starfall', name: 'Starfall', el: 'star', cost: 5, type: 'spell', art: 'nova', rarity: 'epic',
      fx: { kind: 'nova', amount: 3 }, text: 'Deal 3 damage to ALL beasts. Yours too.' }
  ];
  EF.CARD_BY_ID = {};
  EF.CARDS.forEach(function (c) { EF.CARD_BY_ID[c.id] = c; });

  // Deck recipes: [cardId, copies]. 26 cards each, curved 1..7.
  EF.DECKS = {
    player: [
      ['emberkit', 2], ['sproutling', 2], ['tideeel', 2], ['cinderbat', 2], ['mistcrane', 1],
      ['dusklynx', 1], ['lanternwisp', 1], ['magmahound', 2], ['mossback', 2], ['reefturtle', 1],
      ['thornstag', 1], ['cometmoth', 1], ['ashgolem', 1], ['stormserpent', 1], ['pyrephoenix', 1],
      ['kindle', 2], ['moonwell', 1], ['undertow', 1], ['overgrow', 1], ['secondwind', 1], ['wildfire', 1]
    ],
    foe: [
      ['emberkit', 2], ['tideeel', 2], ['sproutling', 1], ['cinderbat', 2], ['dusklynx', 2],
      ['mistcrane', 1], ['lanternwisp', 1], ['mossback', 2], ['magmahound', 1], ['reefturtle', 1],
      ['thornstag', 1], ['cometmoth', 1], ['stormserpent', 1], ['eldertreant', 1], ['abyssleviathan', 1],
      ['kindle', 2], ['undertow', 1], ['overgrow', 1], ['moonwell', 1], ['starfall', 1]
    ]
  };

  // Opening boons: pick 1 of 3 before the first turn.
  EF.BOONS = [
    { id: 'heart', name: 'Heart of the Vale', icon: 'heart', text: '+5 hero life, and heal 5 now.' },
    { id: 'lantern', name: 'Twin Lanterns', icon: 'lantern', text: '+1 energy every turn (your cap grows too).' },
    { id: 'satchel', name: 'Deep Satchel', icon: 'satchel', text: 'Draw 2 extra cards, now and keep the bigger hand.' },
    { id: 'aegis', name: 'Aegis Seed', icon: 'aegis', text: 'Your first beast each turn gains Shield 2.' },
    { id: 'edge', name: 'Whetstone Charm', icon: 'edge', text: 'Your beasts enter with +1 attack.' },
    { id: 'root', name: 'Rootbound Pact', icon: 'root', text: 'Heal 2 at the start of each of your turns.' }
  ];

  // Resonance: the 2nd card of one element you play in a turn rings the bell.
  EF.RESONANCE = {
    ember: 'Deal 2 damage to the enemy hero.',
    tide: 'Draw a card.',
    grove: 'Heal your hero 3.',
    star: 'Gain 1 energy.'
  };

  // ---- Inline SVG sigils (original geometric beast marks) ----
  var SIGILS = {
    fox: '<path d="M20 8 L38 30 L50 22 L62 30 L80 8 L76 44 Q50 92 24 44 Z"/><circle cx="38" cy="46" r="4" fill="#14102a"/><circle cx="62" cy="46" r="4" fill="#14102a"/><path d="M44 66 Q50 72 56 66 L50 78 Z" fill="#14102a"/>',
    bat: '<path d="M50 30 Q30 8 6 18 Q16 30 12 44 Q28 40 34 54 Q44 44 50 56 Q56 44 66 54 Q72 40 88 44 Q84 30 94 18 Q70 8 50 30Z"/><circle cx="43" cy="38" r="3.5" fill="#14102a"/><circle cx="57" cy="38" r="3.5" fill="#14102a"/>',
    hound: '<path d="M14 66 Q10 40 34 30 L44 14 L54 28 Q84 30 88 52 L96 60 L84 68 Q86 84 70 86 L30 86 Q16 82 14 66Z"/><circle cx="66" cy="50" r="4" fill="#14102a"/><path d="M30 20 Q22 6 34 4 Q36 16 30 20Z"/>',
    phoenix: '<path d="M50 12 Q58 30 74 24 Q64 40 82 44 Q64 54 70 72 Q58 62 50 84 Q42 62 30 72 Q36 54 18 44 Q36 40 26 24 Q42 30 50 12Z"/><circle cx="50" cy="44" r="5" fill="#14102a"/>',
    golem: '<path d="M30 88 L26 46 L14 34 L30 16 L50 8 L72 16 L88 34 L74 48 L72 88 L58 88 L56 64 L44 64 L42 88Z"/><circle cx="40" cy="36" r="4" fill="#ffd76a"/><circle cx="60" cy="36" r="4" fill="#ffd76a"/>',
    eel: '<path d="M8 62 Q28 30 48 56 Q66 80 92 40 L96 58 Q70 96 44 72 Q24 54 12 76Z"/><circle cx="84" cy="48" r="4" fill="#14102a"/><path d="M20 44 Q34 20 52 34 Q36 36 28 52Z" opacity=".65"/>',
    crane: '<path d="M22 84 Q30 52 52 44 L86 18 L92 26 L64 50 Q84 52 88 66 Q64 62 54 74 L58 88 L46 88 L42 72 Q30 84 22 84Z"/><circle cx="84" cy="24" r="3" fill="#14102a"/>',
    turtle: '<path d="M14 68 Q16 34 50 32 Q84 34 86 68 L92 76 L8 76Z"/><path d="M32 46 L50 40 L68 46 L62 64 L38 64Z" fill="#14102a" opacity=".35"/><circle cx="90" cy="60" r="7"/><circle cx="92" cy="58" r="2" fill="#14102a"/>',
    serpent: '<path d="M16 84 Q8 52 36 48 Q66 44 60 26 Q56 12 74 10 L88 4 L84 20 Q96 30 84 44 Q70 58 46 62 Q28 66 32 84Z"/><circle cx="78" cy="18" r="3.5" fill="#14102a"/>',
    whale: '<path d="M6 56 Q20 28 56 28 Q88 28 94 48 L98 30 L100 62 Q88 82 50 82 Q16 82 6 56Z"/><circle cx="26" cy="52" r="4" fill="#14102a"/><path d="M40 82 Q50 94 64 82 Q52 76 40 82Z"/>',
    sprout: '<path d="M50 90 L50 52 M50 52 Q50 30 28 26 Q30 50 50 52 Q50 30 72 26 Q70 50 50 52" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M30 90 Q50 80 70 90 L66 98 L34 98Z"/>',
    ox: '<path d="M12 30 Q26 44 38 40 L62 40 Q74 44 88 30 Q90 52 74 56 L72 88 L28 88 L26 56 Q10 52 12 30Z"/><circle cx="40" cy="62" r="4" fill="#14102a"/><circle cx="60" cy="62" r="4" fill="#14102a"/><circle cx="50" cy="76" r="5" fill="#14102a" opacity=".5"/>',
    stag: '<path d="M34 44 L22 12 L32 26 L34 6 L44 30 L56 30 L66 6 L68 26 L78 12 L66 44 Q72 72 50 90 Q28 72 34 44Z"/><circle cx="42" cy="56" r="3.5" fill="#14102a"/><circle cx="58" cy="56" r="3.5" fill="#14102a"/>',
    treant: '<path d="M50 6 Q78 10 80 34 Q94 44 84 60 L64 58 L66 92 L56 92 L52 70 L46 70 L42 92 L32 92 L36 58 L16 60 Q6 44 20 34 Q22 10 50 6Z"/><circle cx="42" cy="42" r="4" fill="#ffd76a"/><circle cx="58" cy="42" r="4" fill="#ffd76a"/>',
    lynx: '<path d="M24 10 L36 28 L64 28 L76 10 L80 42 Q78 78 50 90 Q22 78 20 42Z"/><circle cx="38" cy="50" r="4" fill="#14102a"/><circle cx="62" cy="50" r="4" fill="#14102a"/><path d="M30 66 Q50 76 70 66" stroke="#14102a" stroke-width="4" fill="none"/>',
    wisp: '<path d="M50 6 Q66 30 78 44 Q88 66 70 82 Q50 96 30 82 Q12 66 22 44 Q34 30 50 6Z"/><circle cx="40" cy="56" r="4" fill="#14102a"/><circle cx="60" cy="56" r="4" fill="#14102a"/><path d="M42 70 Q50 76 58 70" stroke="#14102a" stroke-width="4" fill="none"/>',
    moth: '<path d="M48 44 Q16 14 8 40 Q4 66 34 66 Q20 84 36 90 Q48 80 48 62 L52 62 Q52 80 64 90 Q80 84 66 66 Q96 66 92 40 Q84 14 52 44Z"/><circle cx="50" cy="34" r="7"/><path d="M44 28 Q34 12 24 12 M56 28 Q66 12 76 12" stroke-width="4" fill="none" stroke-linecap="round"/>',
    bolt: '<path d="M56 4 L22 56 L44 56 L36 96 L80 40 L56 40Z"/>',
    wave: '<path d="M4 40 Q24 16 44 40 Q64 64 84 40 L96 40 L96 58 Q76 82 56 58 Q36 34 16 58 L4 58Z"/><path d="M4 74 Q24 52 44 74 Q64 94 84 74 L96 74 L96 88 Q76 108 56 88 Q36 68 16 88 L4 88Z" opacity=".6"/>',
    mend: '<path d="M62 8 A38 38 0 1 0 62 92 A30 30 0 1 1 62 8Z"/><path d="M74 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z"/>',
    snare: '<circle cx="50" cy="50" r="34" fill="none" stroke-width="9"/><circle cx="50" cy="50" r="16" fill="none" stroke-width="7" opacity=".65"/><path d="M50 4 L58 22 L42 22Z M50 96 L42 78 L58 78Z"/>',
    grow: '<path d="M50 94 L50 44 M50 44 Q50 18 22 14 Q24 42 50 44 Q50 18 78 14 Q76 42 50 44" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M18 94 Q50 82 82 94 L78 102 L22 102Z"/>',
    surge: '<path d="M14 78 Q36 78 44 52 Q50 30 74 24 L66 10 L92 22 L74 44 L72 30 Q54 38 50 58 Q44 90 14 92Z"/>',
    nova: '<path d="M50 2 L60 36 L96 28 L68 50 L96 74 L60 64 L50 98 L40 64 L4 74 L32 50 L4 28 L40 36Z"/><circle cx="50" cy="50" r="9" fill="#14102a"/>',
    heart: '<path d="M50 88 Q10 58 14 30 Q18 10 38 14 Q50 18 50 32 Q50 18 62 14 Q82 10 86 30 Q90 58 50 88Z"/>',
    lantern: '<rect x="34" y="22" width="32" height="54" rx="14"/><path d="M42 22 Q50 6 58 22 M42 76 Q50 92 58 76" stroke-width="6" fill="none"/><circle cx="50" cy="49" r="10" fill="#14102a"/>',
    satchel: '<path d="M22 34 L78 34 L84 90 L16 90Z"/><path d="M36 34 Q36 12 50 12 Q64 12 64 34" stroke-width="8" fill="none"/><rect x="40" y="52" width="20" height="14" rx="3" fill="#14102a"/>',
    aegis: '<path d="M50 4 L86 16 L86 48 Q86 80 50 96 Q14 80 14 48 L14 16Z"/><path d="M50 20 L70 28 L70 48 Q70 68 50 80 Q30 68 30 48 L30 28Z" fill="#14102a" opacity=".4"/>',
    edge: '<path d="M70 6 L88 24 L44 76 L26 84 L34 66Z"/><path d="M22 70 L34 82 M14 92 L30 76" stroke-width="8" stroke-linecap="round"/>',
    root: '<path d="M50 8 L50 44 M50 44 Q34 52 26 78 M50 44 Q66 52 74 78 M50 44 L50 88 M38 30 Q24 24 16 30 M62 30 Q76 24 84 30" stroke-width="8" fill="none" stroke-linecap="round"/>'
  };
  EF.sigil = function (art, color) {
    return '<svg viewBox="0 0 100 100" class="sigil" aria-hidden="true"><g fill="' + color + '" stroke="' + color + '">' +
      (SIGILS[art] || SIGILS.nova) + '</g></svg>';
  };
  EF.elementIcon = function (el) {
    var paths = {
      ember: '<path d="M50 4 Q64 30 80 44 Q90 68 70 84 Q50 98 30 84 Q10 68 20 44 Q36 30 50 4Z"/>',
      grove: '<path d="M84 14 Q40 16 24 44 Q10 70 18 88 Q36 94 60 80 Q86 62 84 14Z"/><path d="M24 84 Q44 52 76 26" stroke="#14102a" stroke-width="6" fill="none"/>',
      tide: '<path d="M50 4 Q78 44 84 62 A34 34 0 1 1 16 62 Q22 44 50 4Z"/>',
      star: '<path d="M50 2 L62 38 L100 38 L70 60 L82 98 L50 74 L18 98 L30 60 L0 38 L38 38Z"/>'
    };
    return '<svg viewBox="0 0 100 100" class="el-icon" aria-hidden="true"><g fill="' + EF.ELEMENTS[el].color + '">' + paths[el] + '</g></svg>';
  };
})();
