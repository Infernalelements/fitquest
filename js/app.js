/* =============================================================================
 * FitQuest — app.js  (loaded LAST)
 * -----------------------------------------------------------------------------
 * The controller that wires everything together:
 *
 *   player clicks  ->  handler here  ->  FQ.Game action changes state
 *                                     ->  FQ.Storage.save(state)
 *                                     ->  FQ.UI.renderAll(state)
 *                                     ->  FQ.Celebrate shows rewards
 *
 * Keep business rules OUT of this file (they belong in core/game.js) and
 * drawing code OUT of this file (it belongs in ui/). This file only connects.
 * ========================================================================== */
(function (FQ) {
  'use strict';

  var state = null;

  /** Save, then redraw. Call after every state change. */
  function commit() {
    FQ.Storage.save(state);
    FQ.UI.renderAll(state, handlers);
  }

  /** Find the rendered row for a checklist item (rows are re-created on render). */
  function itemRow(itemId) {
    return document.querySelector('[data-item-id="' + itemId + '"]');
  }

  var handlers = {
    /** Check / un-check a checklist item. */
    onToggle: function (itemId) {
      var result = FQ.Game.toggleItem(state, itemId);
      if (!result.ok) return;
      commit();

      // Feedback: floating XP from the item's XP badge, then celebrations.
      var row = itemRow(itemId);
      var anchor = row && row.querySelector('.quest-item__xp');
      if (result.xpChange > 0) {
        FQ.Celebrate.floatXp(anchor, '+' + result.xpChange + ' XP');
        FQ.Sound.check();
      } else if (result.xpChange < 0) {
        FQ.Celebrate.floatXp(anchor, result.xpChange + ' XP', true);
      }
      FQ.Celebrate.handleEvents(result.events);

      // Keep keyboard focus on the same checkbox after re-render.
      var box = row && row.querySelector('.quest-item__check');
      if (box) box.focus();
    },

    /** Swap an exercise for a different one in the same muscle group. */
    onReroll: function (itemId) {
      if (FQ.Game.rerollItem(state, itemId)) {
        commit();
        var row = itemRow(itemId);
        if (row) row.classList.add('is-rerolled'); // CSS flash animation
        FQ.Celebrate.toast('🎲 New challenge rolled!', 'info');
      } else {
        FQ.Celebrate.toast('No swaps left for this quest.', 'info');
      }
    },

    /** Generate a fresh checklist using the type/size pickers. */
    onNewQuest: function () {
      var quest = state.quest;
      var started = quest && quest.items.some(function (i) { return i.completed; });
      if (started && !FQ.Game.isQuestComplete(quest) &&
          !window.confirm('Start a new quest? XP you already earned stays, but this checklist will be replaced.')) {
        return;
      }
      FQ.Game.startNewQuest(state);
      FQ.UI.resetUiState();
      commit();
      FQ.Celebrate.toast('⚔️ New quest: ' + state.quest.typeName, 'info');
    },

    /** Profile/settings changes from the settings panel or quest pickers. */
    onSettingsChange: function (changes) {
      FQ.Game.updateSettings(state, changes);
      FQ.Sound.setEnabled(state.settings.sound);
      commit();
    },

    /** Wipe all progress after confirmation. */
    onReset: function () {
      if (!window.confirm('Reset ALL progress? Your level, stats, and history will be permanently deleted.')) return;
      FQ.Storage.clear();
      state = FQ.Storage.createDefaultState();
      FQ.Game.ensureTodayQuest(state);
      FQ.UI.resetUiState();
      FQ.Sound.setEnabled(state.settings.sound);
      commit();
    },

    /** Close the first-launch safety notice. */
    onAcknowledgeSafety: function () {
      state.player.safetyAcknowledged = true;
      commit();
    },

    /** Redraw for UI-only changes (e.g. opening form tips). */
    onRerender: function () {
      FQ.UI.renderAll(state, handlers);
    },
  };

  /**
   * Register the offline service worker (service-worker.js). Browsers only
   * allow this on https:// or http://localhost — not when index.html is
   * opened as a file — so it is skipped there and the app still works.
   */
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || window.location.protocol === 'file:') return;
    navigator.serviceWorker.register('service-worker.js').catch(function (err) {
      console.warn('[FitQuest] Offline support unavailable.', err);
    });
  }

  /** Start the app. */
  function init() {
    registerServiceWorker();
    state = FQ.Storage.load();
    FQ.Progression.syncPeakLevels(state);
    FQ.Sound.setEnabled(state.settings.sound);
    FQ.Game.ensureTodayQuest(state);
    commit();

    // If the app is left open overnight, give a fresh quest when it's reopened.
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && FQ.Game.ensureTodayQuest(state)) {
        FQ.UI.resetUiState();
        commit();
      }
    });
  }

  // Exposed for debugging in the browser console, e.g. FQ.App.getState()
  FQ.App = {
    getState: function () { return state; },
    handlers: handlers,
  };

  document.addEventListener('DOMContentLoaded', init);
})(window.FQ = window.FQ || {});
