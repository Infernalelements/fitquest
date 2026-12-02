/* =============================================================================
 * FitQuest — config.js
 * -----------------------------------------------------------------------------
 * Every "tuning number" in the app lives here: XP rewards, level curves, stat
 * definitions, level titles, streak rules. Change balance here without having
 * to touch any game logic.
 *
 * HOW THE FILES TALK TO EACH OTHER
 *   This app uses plain <script> tags (no build step, no server needed), so
 *   every file attaches what it exports to one shared global object: `window.FQ`.
 *   Pattern used in every file:
 *
 *     (function (FQ) {
 *       FQ.Something = { ... };
 *     })(window.FQ = window.FQ || {});
 *
 *   Load order matters and is defined in index.html.
 * ========================================================================== */
(function (FQ) {
  'use strict';

  FQ.Config = {
    APP_NAME: 'FitQuest',

    /* ---- Save data ---------------------------------------------------- */
    SAVE_KEY: 'fitquest.save',   // localStorage key
    SAVE_VERSION: 1,             // bump this when the state shape changes (see storage.js migrate)

    /* ---- XP rewards --------------------------------------------------- */
    XP: {
      PER_EXERCISE: 25,          // base XP for a checked-off exercise (multiplied by the scheme's xpMultiplier)
      WARMUP: 10,                // the warm-up checklist item
      COOLDOWN: 10,              // the cool-down checklist item
      QUEST_COMPLETE_BONUS: 50,  // bonus for finishing the whole checklist
      STREAK_BONUS_PER_WORKOUT: 5, // extra bonus per workout in the current streak...
      STREAK_BONUS_CAP: 50,      // ...capped at this amount
    },

    /**
     * XP needed to go from `level` to `level + 1` for the main character level.
     * Level 1 -> 2 costs 100 XP (about one workout), so the first level-up comes fast.
     * The cost grows slowly so levels keep arriving regularly — frequent rewards
     * matter a lot for ADHD motivation.
     */
    xpToNextLevel: function (level) {
      return 60 + 40 * level;
    },

    /** XP needed to go from `level` to `level + 1` for an individual stat. */
    statXpToNextLevel: function (level) {
      return 40 + 20 * level;
    },

    /* ---- Streaks ------------------------------------------------------ */
    // Lifting needs rest days, so a streak survives gaps of up to this many days
    // between workouts (e.g. Mon -> Thu is a 3-day gap and still counts).
    STREAK_MAX_GAP_DAYS: 3,

    /* ---- Quests ------------------------------------------------------- */
    REROLLS_PER_QUEST: 2,        // "swap this exercise" uses per checklist (novelty without endless dithering)

    // How big a checklist is. "quick" is the low-energy option: showing up
    // matters more than a perfect session.
    QUEST_SIZES: {
      full:  { id: 'full',  label: 'Full Quest',        exercises: 5, setsModifier: 0 },
      quick: { id: 'quick', label: 'Low-Battery Quest', exercises: 3, setsModifier: -1 },
    },

    /* ---- Stats -------------------------------------------------------- */
    // Each exercise feeds one stat. `id` must match the `stat` field in exercises.js.
    // `icon` can be an emoji or an image path, e.g. 'assets/icons/push.png'.
    STATS: [
      { id: 'push',       name: 'Push Power',     icon: '🛡️', description: 'Chest, shoulders, triceps' },
      { id: 'pull',       name: 'Pull Power',     icon: '🏹', description: 'Back, biceps, grip' },
      { id: 'legs',       name: 'Leg Power',      icon: '🦵', description: 'Quads, hamstrings, glutes, calves' },
      { id: 'core',       name: 'Core Stability', icon: '🌀', description: 'Abs, obliques, lower back' },
      { id: 'discipline', name: 'Discipline',     icon: '🔥', description: 'Warm-ups, cool-downs, finishing quests' },
    ],

    /* ---- Level titles ------------------------------------------------- */
    // The highest entry whose `minLevel` <= the player's level is their title.
    // Keep this list sorted by minLevel.
    TITLES: [
      { minLevel: 1,  title: 'Gym Initiate' },
      { minLevel: 3,  title: 'Iron Apprentice' },
      { minLevel: 6,  title: 'Dumbbell Squire' },
      { minLevel: 10, title: 'Knight of the Rack' },
      { minLevel: 15, title: 'Steel Vanguard' },
      { minLevel: 20, title: 'Champion of Gains' },
      { minLevel: 30, title: 'Legend of the Iron Temple' },
    ],

    // Experience levels the player can choose; used to filter exercises/schemes.
    EXPERIENCE_LEVELS: [
      { id: 'beginner',     label: 'Beginner (new to lifting)',     maxDifficulty: 2 },
      { id: 'intermediate', label: 'Intermediate (comfortable lifting)', maxDifficulty: 3 },
    ],
  };
})(window.FQ = window.FQ || {});
