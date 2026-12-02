/* =============================================================================
 * FitQuest — ui/sound.js
 * -----------------------------------------------------------------------------
 * Tiny synthesized sound effects using the Web Audio API, so no audio files
 * are needed. Browsers only allow audio after a user click, which is fine —
 * every sound here is triggered by a click.
 *
 * To use real audio files later, replace the bodies of these functions with
 * `new Audio('sounds/level-up.mp3').play()`.
 * ========================================================================== */
(function (FQ) {
  'use strict';

  var ctx = null;     // created lazily on first use
  var enabled = true; // mirrored from state.settings.sound by app.js

  function getContext() {
    if (!ctx) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null; // very old browser: stay silent
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /**
   * Play a sequence of notes.
   * @param {Array<{freq:number, start:number, duration:number}>} notes  times in seconds
   * @param {string} [wave] oscillator type
   * @param {number} [volume] 0..1
   */
  function playNotes(notes, wave, volume) {
    if (!enabled) return;
    var audio = getContext();
    if (!audio) return;

    var now = audio.currentTime;
    notes.forEach(function (note) {
      var osc = audio.createOscillator();
      var gain = audio.createGain();
      osc.type = wave || 'triangle';
      osc.frequency.value = note.freq;

      // Quick fade in/out envelope to avoid clicks.
      var start = now + note.start;
      var end = start + note.duration;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(volume || 0.15, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, end);

      osc.connect(gain).connect(audio.destination);
      osc.start(start);
      osc.stop(end + 0.05);
    });
  }

  FQ.Sound = {
    setEnabled: function (value) { enabled = !!value; },

    /** Short "ding" when an item is checked. */
    check: function () {
      playNotes([
        { freq: 880, start: 0, duration: 0.12 },
        { freq: 1320, start: 0.06, duration: 0.18 },
      ], 'sine', 0.12);
    },

    /** Rising fanfare for the level-up screen. */
    levelUp: function () {
      // C major arpeggio up to a held high C.
      var notes = [523.25, 659.25, 783.99, 1046.5].map(function (freq, i) {
        return { freq: freq, start: i * 0.11, duration: 0.25 };
      });
      notes.push({ freq: 1046.5, start: 0.44, duration: 0.9 });
      notes.push({ freq: 783.99, start: 0.44, duration: 0.9 });
      playNotes(notes, 'triangle', 0.14);
    },

    /** Small two-note jingle for a stat rank-up or finished quest. */
    chime: function () {
      playNotes([
        { freq: 659.25, start: 0, duration: 0.15 },
        { freq: 987.77, start: 0.1, duration: 0.3 },
      ], 'triangle', 0.12);
    },
  };
})(window.FQ = window.FQ || {});
