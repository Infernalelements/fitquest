/* =============================================================================
 * FitQuest — ui/celebrate.js
 * -----------------------------------------------------------------------------
 * All the "reward feedback" visuals:
 *   - floatXp():  "+25 XP" text that floats up from a checked item
 *   - toast():    small message in the corner (stat rank-up, quest complete)
 *   - handleEvents(): decides how to celebrate events from core/game.js
 *   - the full-screen LEVEL UP overlay (golden rays, big title, stat list),
 *     inspired by classic MMO level-up moments.
 *
 * Instant, visible rewards are the core ADHD-motivation loop of this app, so
 * new celebration types should be added here.
 * ========================================================================== */
(function (FQ) {
  'use strict';

  var el = FQ.Utils.el;

  var overlayQueue = [];   // level-up screens waiting to be shown
  var overlayOpen = false;
  var lastFocused = null;  // element to return keyboard focus to after closing

  /* ---------------------------------------------------------------------- */
  /* Floating XP text                                                        */
  /* ---------------------------------------------------------------------- */

  /**
   * Show floating text (e.g. "+25 XP") rising from an element.
   * @param {Element} anchor
   * @param {string} text
   * @param {boolean} [negative] style for XP removed
   */
  function floatXp(anchor, text, negative) {
    if (!anchor) return;
    var rect = anchor.getBoundingClientRect();
    var node = el('div', { className: 'xp-float' + (negative ? ' xp-float--negative' : '') }, text);
    node.style.left = (rect.left + rect.width / 2) + 'px';
    // Start just above the anchor so it doesn't overlap the XP badge text.
    node.style.top = (rect.top + window.scrollY - 24) + 'px';
    document.body.appendChild(node);
    node.addEventListener('animationend', function () { node.remove(); });
  }

  /* ---------------------------------------------------------------------- */
  /* Toasts                                                                  */
  /* ---------------------------------------------------------------------- */

  /**
   * @param {string} text
   * @param {string} [variant] 'stat' | 'quest' | 'info'
   * @param {string} [icon]    emoji or image path shown before the text
   */
  function toast(text, variant, icon) {
    var container = document.getElementById('toasts');
    if (!container) return;
    var node = el('div', { className: 'toast toast--' + (variant || 'info') }, [
      icon ? FQ.Utils.icon(icon, 'toast__icon') : null,
      text,
    ]);
    container.appendChild(node);
    // Remove after the CSS fade-out finishes.
    setTimeout(function () {
      node.classList.add('toast--leaving');
      setTimeout(function () { node.remove(); }, 400);
    }, 3200);
  }

  /* ---------------------------------------------------------------------- */
  /* Level-up overlay                                                        */
  /* ---------------------------------------------------------------------- */

  /**
   * Build the overlay for one level-up.
   * @param {Object} levelEvent   { from, to, title, newTitle }
   * @param {Array}  extras       stat / quest_complete events to list underneath
   */
  function buildOverlay(levelEvent, extras) {
    var lines = extras.map(function (e) {
      if (e.type === 'stat') {
        return el('li', { className: 'levelup__line' }, [
          FQ.Utils.icon(e.icon, 'levelup__icon'),
          e.statName + ' increased to rank ' + e.to,
        ]);
      }
      if (e.type === 'quest_complete') {
        return el('li', { className: 'levelup__line' }, [
          el('span', { className: 'levelup__icon', 'aria-hidden': 'true' }, '📜'),
          'Quest complete! +' + e.bonus + ' bonus XP',
        ]);
      }
      return null;
    });

    var continueBtn = el('button', { className: 'btn btn--gold levelup__continue', type: 'button' }, 'Continue');

    var overlay = el('div', {
      className: 'levelup',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'levelup-heading',
    }, [
      el('div', { className: 'levelup__rays', 'aria-hidden': 'true' }),
      el('div', { className: 'levelup__content' }, [
        el('div', { className: 'levelup__burst', 'aria-hidden': 'true' }, levelEvent.to),
        el('h2', { className: 'levelup__heading', id: 'levelup-heading' }, 'LEVEL UP!'),
        el('p', { className: 'levelup__sub' }, 'You have reached level ' + levelEvent.to),
        levelEvent.newTitle
          ? el('p', { className: 'levelup__title' }, 'New title unlocked: ' + levelEvent.title)
          : null,
        lines.length ? el('ul', { className: 'levelup__lines' }, lines) : null,
        continueBtn,
      ]),
    ]);

    continueBtn.addEventListener('click', closeOverlay);
    overlay.addEventListener('click', function (evt) {
      if (evt.target === overlay) closeOverlay(); // click on backdrop
    });
    return overlay;
  }

  function onOverlayKey(evt) {
    if (evt.key === 'Escape' || evt.key === 'Enter') {
      evt.preventDefault();
      closeOverlay();
    }
  }

  function openNextOverlay() {
    if (overlayOpen || overlayQueue.length === 0) return;
    var next = overlayQueue.shift();
    overlayOpen = true;
    lastFocused = document.activeElement;

    var overlay = buildOverlay(next.levelEvent, next.extras);
    overlay.id = 'levelup-active';
    document.body.appendChild(overlay);
    document.addEventListener('keydown', onOverlayKey);
    overlay.querySelector('.levelup__continue').focus();
    FQ.Sound.levelUp();
  }

  function closeOverlay() {
    var overlay = document.getElementById('levelup-active');
    if (!overlay) return;
    document.removeEventListener('keydown', onOverlayKey);
    overlay.classList.add('levelup--leaving');
    setTimeout(function () {
      overlay.remove();
      overlayOpen = false;
      if (lastFocused && document.body.contains(lastFocused)) lastFocused.focus();
      openNextOverlay(); // show the next queued level-up, if any
    }, 300);
  }

  /* ---------------------------------------------------------------------- */
  /* Event router                                                            */
  /* ---------------------------------------------------------------------- */

  /**
   * Celebrate events returned by FQ.Game actions.
   *   - A main level-up gets the full overlay, with stat/quest events listed in it.
   *   - Without a level-up, stat/quest events become toasts.
   */
  function handleEvents(events) {
    if (!events || events.length === 0) return;

    var levelEvent = events.find(function (e) { return e.type === 'level'; });
    var extras = events.filter(function (e) { return e.type !== 'level'; });

    if (levelEvent) {
      overlayQueue.push({ levelEvent: levelEvent, extras: extras });
      openNextOverlay();
      return;
    }

    extras.forEach(function (e) {
      if (e.type === 'stat') toast(e.statName + ' rank ' + e.to + '!', 'stat', e.icon);
      if (e.type === 'quest_complete') {
        var streakText = e.streak > 1 ? ' · ' + e.streak + '-workout streak!' : '';
        toast('📜 Quest complete! +' + e.bonus + ' bonus XP' + streakText, 'quest');
      }
    });
    FQ.Sound.chime();
  }

  FQ.Celebrate = {
    floatXp: floatXp,
    toast: toast,
    handleEvents: handleEvents,
  };
})(window.FQ = window.FQ || {});
