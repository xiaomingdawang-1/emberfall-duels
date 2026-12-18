// Emberfall Duels — all sound is synthesised with WebAudio at runtime.
// No audio files, no network: soft plucks, paper snaps and low war-drums.
(function () {
  'use strict';
  var EF = (window.EF = window.EF || {});
  var ctx = null;
  var muted = false;

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo, delay) {
    if (muted) return;
    var ac = ensure();
    if (!ac) return;
    var t = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  function noise(dur, gain, filterFreq, delay) {
    if (muted) return;
    var ac = ensure();
    if (!ac) return;
    var t = ac.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(ac.sampleRate * dur));
    var buffer = ac.createBuffer(1, len, ac.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ac.createBufferSource();
    src.buffer = buffer;
    var filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq || 1200;
    var g = ac.createGain();
    g.gain.setValueAtTime(gain || 0.1, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(g).connect(ac.destination);
    src.start(t);
  }

  EF.sound = {
    unlock: function () { ensure(); },
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    select: function () { tone(660, 0.08, 'triangle', 0.05); },
    play: function () { noise(0.12, 0.14, 2400); tone(392, 0.16, 'triangle', 0.09); tone(587, 0.2, 'triangle', 0.07, null, 0.06); },
    summon: function () { tone(196, 0.3, 'sine', 0.16, 98); noise(0.2, 0.08, 500); },
    attack: function () { noise(0.16, 0.16, 900); tone(160, 0.18, 'sawtooth', 0.05, 70); },
    hit: function () { tone(110, 0.22, 'sine', 0.2, 55); noise(0.12, 0.12, 400); },
    shield: function () { tone(880, 0.18, 'sine', 0.08, 1320); },
    death: function () { tone(320, 0.4, 'triangle', 0.1, 60); noise(0.3, 0.08, 700); },
    heal: function () { [523, 659, 784].forEach(function (f, i) { tone(f, 0.22, 'sine', 0.06, null, i * 0.07); }); },
    resonance: function () { [440, 554, 659, 880].forEach(function (f, i) { tone(f, 0.35, 'triangle', 0.08, null, i * 0.06); }); },
    spell: function () { tone(740, 0.3, 'sine', 0.08, 1480); noise(0.25, 0.05, 3200); },
    turn: function () { tone(262, 0.14, 'triangle', 0.07); tone(392, 0.18, 'triangle', 0.07, null, 0.09); },
    win: function () { [392, 523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.5, 'triangle', 0.1, null, i * 0.13); }); },
    lose: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.55, 'triangle', 0.1, null, i * 0.17); }); }
  };
})();
