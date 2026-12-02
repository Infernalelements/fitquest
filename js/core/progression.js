/* =============================================================================
 * FitQuest — core/progression.js
 * -----------------------------------------------------------------------------
 * The RPG math: XP -> levels, titles, stat levels, streaks.
 *
 * Design choice: the save file only stores TOTAL XP numbers. Levels are always
 * calculated from those totals. That means:
 *   - XP can be removed (un-checking an item) without levels getting out of sync.
 *   - Re-balancing the level curve in config.js instantly applies to old saves.
 *
 * Every function that changes XP returns a list of "events" describing what
 * happened (level ups, stat ups). The UI decides how to celebrate them.
 *
 * Event shapes:
 *   { type: 'level', from: 3, to: 4, title: 'Iron Apprentice', newTitle: true|false }
 *   { type: 'stat',  statId: 'push', statName: 'Push Power', icon: '🛡️', from: 1, to: 2 }
 * ========================================================================== */
(function (FQ) {
  'use strict';

  var Config = FQ.Config;
  var MAX_LEVEL = 999; // safety stop for the level loop

  /**
   * Turn a total XP amount into level progress.
   * @param {number} totalXp
   * @param {function(number): number} costFn  XP needed to go from level L to L+1
   * @returns {{level:number, xpIntoLevel:number, xpForNext:number, progress:number}}
   *          progress is 0..1 through the current level (for XP bars)
   */
  function levelInfo(totalXp, costFn) {
    var level = 1;
    var remaining = Math.max(0, totalXp);
    while (level < MAX_LEVEL && remaining >= costFn(level)) {
      remaining -= costFn(level);
      level++;
    }
    var xpForNext = costFn(level);
    return {
      level: level,
      xpIntoLevel: remaining,
      xpForNext: xpForNext,
      progress: Math.min(1, remaining / xpForNext),
    };
  }

  /** Player's main level info. */
  function playerLevel(state) {
    return levelInfo(state.player.totalXp, Config.xpToNextLevel);
  }

  /** Level info for one stat. */
  function statLevel(state, statId) {
    return levelInfo(state.player.statXp[statId] || 0, Config.statXpToNextLevel);
  }

  /** Title for a given level (highest TITLES entry the level qualifies for). */
  function titleForLevel(level) {
    var title = Config.TITLES[0].title;
    Config.TITLES.forEach(function (entry) {
      if (level >= entry.minLevel) title = entry.title;
    });
    return title;
  }

  function findStat(statId) {
    return Config.STATS.find(function (s) { return s.id === statId; });
  }

  /**
   * Add XP to the player (and optionally to one stat).
   *
   * Celebrations only fire for levels the player has never reached before
   * (tracked in state.player.peakLevels), so un-checking and re-checking an
   * item can't replay the same level-up screen.
   *
   * @param {Object} state
   * @param {number} amount   positive XP amount
   * @param {string} [statId] stat that also receives the XP
   * @returns {Array} events (level ups / stat ups), possibly empty
   */
  function awardXp(state, amount, statId) {
    var events = [];
    var peaks = state.player.peakLevels;

    // --- Main level ---
    var before = Math.max(playerLevel(state).level, peaks.player);
    state.player.totalXp += amount;
    var after = playerLevel(state).level;
    if (after > before) {
      peaks.player = after;
      events.push({
        type: 'level',
        from: before,
        to: after,
        title: titleForLevel(after),
        newTitle: titleForLevel(after) !== titleForLevel(before),
      });
    }

    // --- Stat level ---
    if (statId && Object.prototype.hasOwnProperty.call(state.player.statXp, statId)) {
      var statBefore = Math.max(statLevel(state, statId).level, peaks.stats[statId] || 1);
      state.player.statXp[statId] += amount;
      var statAfter = statLevel(state, statId).level;
      if (statAfter > statBefore) {
        peaks.stats[statId] = statAfter;
        var stat = findStat(statId);
        events.push({
          type: 'stat',
          statId: statId,
          statName: stat ? stat.name : statId,
          icon: stat ? stat.icon : '⭐',
          from: statBefore,
          to: statAfter,
        });
      }
    }

    return events;
  }

  /**
   * Take XP back (used when the player un-checks an item they checked by
   * mistake). Never goes below zero. No events — we don't celebrate losses.
   */
  function removeXp(state, amount, statId) {
    state.player.totalXp = Math.max(0, state.player.totalXp - amount);
    if (statId && Object.prototype.hasOwnProperty.call(state.player.statXp, statId)) {
      state.player.statXp[statId] = Math.max(0, state.player.statXp[statId] - amount);
    }
  }

  /**
   * Make sure the recorded peak levels are at least the current levels.
   * Called on load so saves from before peakLevels existed (or edited saves)
   * don't replay celebrations for levels already reached.
   */
  function syncPeakLevels(state) {
    var peaks = state.player.peakLevels;
    peaks.player = Math.max(peaks.player || 1, playerLevel(state).level);
    Config.STATS.forEach(function (stat) {
      peaks.stats[stat.id] = Math.max(peaks.stats[stat.id] || 1, statLevel(state, stat.id).level);
    });
  }

  /** Sorted list of unique dates ("YYYY-MM-DD") with a completed quest. */
  function completedDates(state) {
    var unique = {};
    state.history.log.forEach(function (entry) { unique[entry.date] = true; });
    return Object.keys(unique).sort();
  }

  /**
   * Current streak = number of workout days in a row where no gap between
   * workouts exceeded Config.STREAK_MAX_GAP_DAYS. The streak is broken (0)
   * if the last workout was too long ago.
   * @param {Object} state
   * @param {string} [todayKey] defaults to today
   */
  function currentStreak(state, todayKey) {
    var dates = completedDates(state);
    if (dates.length === 0) return 0;

    var today = todayKey || FQ.Utils.dateKey();
    var maxGap = Config.STREAK_MAX_GAP_DAYS;

    // Streak already broken?
    if (FQ.Utils.daysBetween(dates[dates.length - 1], today) > maxGap) return 0;

    var streak = 1;
    for (var i = dates.length - 1; i > 0; i--) {
      if (FQ.Utils.daysBetween(dates[i - 1], dates[i]) <= maxGap) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }

  /** Bonus XP for finishing a quest while on a streak. */
  function streakBonus(streak) {
    return Math.min(Config.XP.STREAK_BONUS_CAP, streak * Config.XP.STREAK_BONUS_PER_WORKOUT);
  }

  FQ.Progression = {
    levelInfo: levelInfo,
    playerLevel: playerLevel,
    statLevel: statLevel,
    titleForLevel: titleForLevel,
    awardXp: awardXp,
    removeXp: removeXp,
    syncPeakLevels: syncPeakLevels,
    completedDates: completedDates,
    currentStreak: currentStreak,
    streakBonus: streakBonus,
  };
})(window.FQ = window.FQ || {});
