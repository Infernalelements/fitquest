/* =============================================================================
 * FitQuest — core/storage.js
 * -----------------------------------------------------------------------------
 * Owns the shape of the saved game state and reading/writing it to
 * localStorage. Nothing else in the app touches localStorage directly, so
 * swapping to a server or cloud sync later only means changing this file.
 *
 * STATE SHAPE (version 1)
 * {
 *   version: 1,
 *   createdAt: ISO string,
 *   player: {
 *     name: string,
 *     experience: 'beginner' | 'intermediate',
 *     totalXp: number,                    // main level is derived from this
 *     statXp: { push, pull, legs, core, discipline },  // stat levels derived from these
 *     peakLevels: { player: number, stats: { [statId]: number } }, // highest levels celebrated
 *     safetyAcknowledged: boolean,
 *   },
 *   history: {
 *     log: [{ questId, date, typeId, xpEarned }],   // one entry per completed quest
 *     lastExerciseIds: [string],          // used to avoid repeating last session
 *   },
 *   quest: null | Quest (see questGenerator.js),
 *   settings: { sound: boolean, preferredType: 'auto' | workoutTypeId, preferredSize: 'full' | 'quick' },
 * }
 * ========================================================================== */
(function (FQ) {
  'use strict';

  var Config = FQ.Config;

  /** Build a brand-new state for a first-time player. */
  function createDefaultState() {
    var statXp = {};
    Config.STATS.forEach(function (stat) { statXp[stat.id] = 0; });

    return {
      version: Config.SAVE_VERSION,
      createdAt: new Date().toISOString(),
      player: {
        name: 'Adventurer',
        experience: 'beginner',
        totalXp: 0,
        statXp: statXp,
        // Highest levels ever reached; level-up celebrations only fire above these.
        peakLevels: { player: 1, stats: {} },
        safetyAcknowledged: false,
      },
      history: {
        log: [],
        lastExerciseIds: [],
      },
      quest: null,
      settings: {
        sound: true,
        preferredType: 'auto',
        preferredSize: 'full',
      },
    };
  }

  /**
   * Upgrade an older save to the current version. Add a step here every time
   * SAVE_VERSION is bumped, e.g.:
   *   if (state.version < 2) { state.player.newField = 0; state.version = 2; }
   * Finally, any missing fields are filled from the defaults so a partially
   * broken save still loads.
   */
  function migrate(saved) {
    var defaults = createDefaultState();
    var state = saved;

    // (No migrations yet — version 1 is the first release.)

    // Fill any missing top-level sections / fields from defaults.
    state.player = Object.assign({}, defaults.player, state.player);
    state.player.statXp = Object.assign({}, defaults.player.statXp, state.player.statXp);
    state.player.peakLevels = Object.assign({}, defaults.player.peakLevels, state.player.peakLevels);
    state.player.peakLevels.stats = Object.assign({}, state.player.peakLevels.stats);
    state.history = Object.assign({}, defaults.history, state.history);
    state.settings = Object.assign({}, defaults.settings, state.settings);
    if (state.quest === undefined) state.quest = null;
    state.version = Config.SAVE_VERSION;
    return state;
  }

  FQ.Storage = {
    createDefaultState: createDefaultState,

    /** Load the saved state, or a fresh one if nothing is saved / save is corrupt. */
    load: function () {
      try {
        var raw = window.localStorage.getItem(Config.SAVE_KEY);
        if (!raw) return createDefaultState();
        return migrate(JSON.parse(raw));
      } catch (err) {
        console.warn('[FitQuest] Could not read save data, starting fresh.', err);
        return createDefaultState();
      }
    },

    /** Persist the state. Returns false if storage is unavailable (e.g. private mode). */
    save: function (state) {
      try {
        window.localStorage.setItem(Config.SAVE_KEY, JSON.stringify(state));
        return true;
      } catch (err) {
        console.warn('[FitQuest] Could not save progress.', err);
        return false;
      }
    },

    /** Delete all saved progress. */
    clear: function () {
      try {
        window.localStorage.removeItem(Config.SAVE_KEY);
      } catch (err) {
        console.warn('[FitQuest] Could not clear save data.', err);
      }
    },
  };
})(window.FQ = window.FQ || {});
