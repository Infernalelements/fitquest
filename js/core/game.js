/* =============================================================================
 * FitQuest — core/game.js
 * -----------------------------------------------------------------------------
 * The "rules" layer. Every player action is a function here that:
 *   1. takes the state (and any arguments),
 *   2. changes the state,
 *   3. returns a result describing what happened (events for the UI).
 *
 * This file never touches the DOM or localStorage, so the same rules could
 * be reused in a mobile app, a server, or unit tests.
 * ========================================================================== */
(function (FQ) {
  'use strict';

  var Config = FQ.Config;
  var Progression = FQ.Progression;
  var QuestGenerator = FQ.QuestGenerator;
  var Utils = FQ.Utils;

  /** Exercise ids from the current quest (used to keep the next quest different). */
  function exerciseIdsOf(quest) {
    if (!quest) return [];
    return quest.items
      .filter(function (i) { return i.exerciseId; })
      .map(function (i) { return i.exerciseId; });
  }

  /**
   * Start a new checklist. XP already earned on the old one is kept.
   * @param {Object} state
   * @param {string} [typePreference] 'auto' | 'surprise' | workout type id (defaults to settings)
   * @param {string} [sizeId]         'full' | 'quick' (defaults to settings)
   */
  function startNewQuest(state, typePreference, sizeId) {
    var preference = typePreference || state.settings.preferredType;
    var size = sizeId || state.settings.preferredSize;

    // Remember the previous quest's exercises so the new one feels fresh.
    var previousIds = exerciseIdsOf(state.quest);
    if (previousIds.length > 0) state.history.lastExerciseIds = previousIds;

    state.quest = QuestGenerator.generateQuest({
      typeId: QuestGenerator.resolveTypeId(preference, state),
      sizeId: size,
      experience: state.player.experience,
      avoidIds: state.history.lastExerciseIds,
    });
    return state.quest;
  }

  /** Make sure there is a quest for today (new day = new checklist). */
  function ensureTodayQuest(state) {
    if (!state.quest || state.quest.date !== Utils.dateKey()) {
      startNewQuest(state);
      return true;
    }
    return false;
  }

  function isQuestComplete(quest) {
    return !!quest && quest.items.length > 0 && quest.items.every(function (i) { return i.completed; });
  }

  /** Award the completion bonus and log the workout. Returns events. */
  function completeQuest(state) {
    var quest = state.quest;

    // Log first so today's workout counts toward the streak used for the bonus.
    state.history.log.push({
      questId: quest.id,
      date: Utils.dateKey(),
      typeId: quest.typeId,
      xpEarned: 0, // filled in below
    });

    var streak = Progression.currentStreak(state);
    var bonus = Config.XP.QUEST_COMPLETE_BONUS + Progression.streakBonus(streak);
    quest.bonusXpAwarded = bonus;

    var events = Progression.awardXp(state, bonus, 'discipline');

    var entry = state.history.log[state.history.log.length - 1];
    entry.xpEarned = quest.items.reduce(function (sum, i) { return sum + i.xpAwarded; }, 0) + bonus;

    // Quest-complete event goes first so the UI can show it before level-ups.
    events.unshift({ type: 'quest_complete', bonus: bonus, streak: streak });
    return events;
  }

  /** Undo the completion bonus and log entry (when an item is un-checked). */
  function uncompleteQuest(state) {
    var quest = state.quest;
    Progression.removeXp(state, quest.bonusXpAwarded, 'discipline');
    quest.bonusXpAwarded = 0;
    state.history.log = state.history.log.filter(function (e) { return e.questId !== quest.id; });
  }

  /**
   * Check or un-check a checklist item.
   * @returns {{ ok: boolean, item?: Object, xpChange?: number, events: Array }}
   *          xpChange is positive when checking, negative when un-checking
   */
  function toggleItem(state, itemId) {
    var quest = state.quest;
    var item = quest && quest.items.find(function (i) { return i.id === itemId; });
    if (!item) return { ok: false, events: [] };

    var events = [];
    var xpChange;

    if (!item.completed) {
      // ---- Check it off ----
      item.completed = true;
      item.xpAwarded = item.xp;
      xpChange = item.xp;
      events = Progression.awardXp(state, item.xp, item.stat);
      if (isQuestComplete(quest)) {
        events = events.concat(completeQuest(state));
      }
    } else {
      // ---- Un-check (mistake) ----
      if (quest.bonusXpAwarded > 0) uncompleteQuest(state);
      Progression.removeXp(state, item.xpAwarded, item.stat);
      xpChange = -item.xpAwarded;
      item.completed = false;
      item.xpAwarded = 0;
    }

    return { ok: true, item: item, xpChange: xpChange, events: mergeLevelEvents(events) };
  }

  /**
   * If several main-level events happened in one action (e.g. item XP and
   * the quest bonus each caused a level-up), merge them into one so the
   * player sees a single "Level 3 -> 5" celebration.
   */
  function mergeLevelEvents(events) {
    var levelEvents = events.filter(function (e) { return e.type === 'level'; });
    if (levelEvents.length <= 1) return events;
    var first = levelEvents[0];
    var last = levelEvents[levelEvents.length - 1];
    var merged = {
      type: 'level',
      from: first.from,
      to: last.to,
      title: last.title,
      newTitle: levelEvents.some(function (e) { return e.newTitle; }),
    };
    var others = events.filter(function (e) { return e.type !== 'level'; });
    return others.concat([merged]);
  }

  /** Swap an exercise for another in the same muscle group. */
  function rerollItem(state, itemId) {
    if (!state.quest) return false;
    return QuestGenerator.rerollItem(state.quest, itemId, state.player.experience);
  }

  /** Update player profile/settings fields (whitelisted so bad input can't corrupt state). */
  function updateSettings(state, changes) {
    if (typeof changes.name === 'string') {
      state.player.name = changes.name.trim().slice(0, 24) || 'Adventurer';
    }
    if (Config.EXPERIENCE_LEVELS.some(function (e) { return e.id === changes.experience; })) {
      state.player.experience = changes.experience;
    }
    if (typeof changes.sound === 'boolean') state.settings.sound = changes.sound;
    if (typeof changes.preferredType === 'string') state.settings.preferredType = changes.preferredType;
    if (Config.QUEST_SIZES[changes.preferredSize]) state.settings.preferredSize = changes.preferredSize;
  }

  FQ.Game = {
    startNewQuest: startNewQuest,
    ensureTodayQuest: ensureTodayQuest,
    isQuestComplete: isQuestComplete,
    toggleItem: toggleItem,
    rerollItem: rerollItem,
    updateSettings: updateSettings,
  };
})(window.FQ = window.FQ || {});
