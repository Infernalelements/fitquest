/* =============================================================================
 * FitQuest — core/questGenerator.js
 * -----------------------------------------------------------------------------
 * Builds the daily checklist ("quest") from the data in data/exercises.js.
 *
 * QUEST SHAPE
 * {
 *   id, date: 'YYYY-MM-DD', typeId, typeName, typeIcon, sizeId,
 *   rerollsLeft: number,
 *   bonusXpAwarded: number,     // completion bonus given (0 until finished)
 *   items: [QuestItem],
 * }
 *
 * QUEST ITEM SHAPE
 * {
 *   id, kind: 'warmup' | 'exercise' | 'cooldown',
 *   exerciseId, schemeId,       // null for warm-up / cool-down
 *   category,                   // exercise category (null for bookends)
 *   title, text,                // short label + the full checklist prompt
 *   cues: [string], caution,    // form tips + main safety warning
 *   stat, xp,                   // which stat it trains, and its XP value
 *   completed: boolean,
 *   xpAwarded: number,          // XP actually given when checked (so un-checking removes the exact amount)
 * }
 * ========================================================================== */
(function (FQ) {
  'use strict';

  var Config = FQ.Config;
  var Data = FQ.Data;
  var Utils = FQ.Utils;

  /** Highest exercise/scheme difficulty allowed for an experience level. */
  function maxDifficultyFor(experienceId) {
    var level = Config.EXPERIENCE_LEVELS.find(function (e) { return e.id === experienceId; });
    return level ? level.maxDifficulty : 1;
  }

  function findWorkoutType(typeId) {
    return Data.WORKOUT_TYPES.find(function (t) { return t.id === typeId; }) || Data.WORKOUT_TYPES[0];
  }

  /**
   * Decide which workout type to use.
   *   'auto'     -> rotate through types based on how many quests were completed
   *   'surprise' -> random (novelty!)
   *   anything else -> that specific type id
   */
  function resolveTypeId(preferred, state) {
    var types = Data.WORKOUT_TYPES;
    if (preferred === 'auto') return types[state.history.log.length % types.length].id;
    if (preferred === 'surprise') return Utils.pick(types).id;
    return findWorkoutType(preferred).id;
  }

  /**
   * Choose an exercise for one slot.
   * @param {string}   category     e.g. 'legs'
   * @param {number}   maxDifficulty
   * @param {string[]} excludeIds   already in this quest (never repeat within a quest)
   * @param {string[]} avoidIds     used last session (avoided if there are other options)
   * @returns {Object|undefined}
   */
  function chooseExercise(category, maxDifficulty, excludeIds, avoidIds) {
    var candidates = Data.EXERCISES.filter(function (ex) {
      return ex.category === category &&
        ex.difficulty <= maxDifficulty &&
        excludeIds.indexOf(ex.id) === -1;
    });
    var fresh = candidates.filter(function (ex) { return avoidIds.indexOf(ex.id) === -1; });
    return Utils.pick(fresh.length > 0 ? fresh : candidates);
  }

  /** Choose a scheme that fits the exercise type and the player's experience. */
  function chooseScheme(exercise, maxDifficulty) {
    var options = Data.SCHEMES.filter(function (s) {
      return s.appliesTo === exercise.type && s.difficulty <= maxDifficulty;
    });
    return Utils.weightedPick(options);
  }

  /** Turn exercise + scheme into a checklist item. */
  function buildExerciseItem(exercise, size, maxDifficulty, existingId) {
    var scheme = chooseScheme(exercise, maxDifficulty);
    var sets = Math.max(1, scheme.sets + size.setsModifier);
    return {
      id: existingId || Utils.uid('item'),
      kind: 'exercise',
      exerciseId: exercise.id,
      schemeId: scheme.id,
      category: exercise.category,
      title: exercise.name,
      schemeName: scheme.name,
      text: Utils.fillTemplate(scheme.template, {
        exercise: exercise.name,
        sets: sets,
        side: exercise.perSide ? ' per side' : '',
      }),
      cues: exercise.cues.slice(),
      caution: exercise.caution,
      stat: exercise.stat,
      xp: Math.round(Config.XP.PER_EXERCISE * scheme.xpMultiplier),
      completed: false,
      xpAwarded: 0,
    };
  }

  /** Warm-up / cool-down items. They train Discipline. */
  function buildBookendItem(kind, source, xp) {
    return {
      id: Utils.uid('item'),
      kind: kind,
      exerciseId: null,
      schemeId: null,
      category: null,
      title: source.name,
      schemeName: null,
      text: source.text,
      cues: source.cues.slice(),
      caution: source.caution,
      stat: 'discipline',
      xp: xp,
      completed: false,
      xpAwarded: 0,
    };
  }

  /**
   * Create a new quest.
   * @param {Object} options
   * @param {string} options.typeId        a WORKOUT_TYPES id
   * @param {string} options.sizeId        a Config.QUEST_SIZES key
   * @param {string} options.experience    'beginner' | 'intermediate'
   * @param {string[]} [options.avoidIds]  exercise ids to avoid (last session)
   */
  function generateQuest(options) {
    var type = findWorkoutType(options.typeId);
    var size = Config.QUEST_SIZES[options.sizeId] || Config.QUEST_SIZES.full;
    var maxDifficulty = maxDifficultyFor(options.experience);
    var avoidIds = options.avoidIds || [];

    var items = [buildBookendItem('warmup', Data.WARMUP, Config.XP.WARMUP)];
    var usedIds = [];

    type.slots.slice(0, size.exercises).forEach(function (category) {
      var exercise = chooseExercise(category, maxDifficulty, usedIds, avoidIds);
      if (!exercise) return; // no exercise available for this slot; skip it
      usedIds.push(exercise.id);
      items.push(buildExerciseItem(exercise, size, maxDifficulty));
    });

    items.push(buildBookendItem('cooldown', Data.COOLDOWN, Config.XP.COOLDOWN));

    return {
      id: Utils.uid('quest'),
      date: Utils.dateKey(),
      typeId: type.id,
      typeName: type.name,
      typeIcon: type.icon,
      sizeId: size.id,
      rerollsLeft: Config.REROLLS_PER_QUEST,
      bonusXpAwarded: 0,
      items: items,
    };
  }

  /**
   * Swap one unchecked exercise for a different one in the same category
   * (with a freshly rolled scheme). Mutates the quest.
   * @returns {boolean} true if the item was swapped
   */
  function rerollItem(quest, itemId, experience) {
    if (quest.rerollsLeft <= 0) return false;

    var index = quest.items.findIndex(function (i) { return i.id === itemId; });
    var item = quest.items[index];
    if (!item || item.kind !== 'exercise' || item.completed) return false;

    var maxDifficulty = maxDifficultyFor(experience);
    var inQuest = quest.items
      .filter(function (i) { return i.exerciseId; })
      .map(function (i) { return i.exerciseId; });
    var replacement = chooseExercise(item.category, maxDifficulty, inQuest, []);
    if (!replacement) return false; // nothing else available in this category

    var size = Config.QUEST_SIZES[quest.sizeId] || Config.QUEST_SIZES.full;
    // Keep the same item id so the UI can animate the same row.
    quest.items[index] = buildExerciseItem(replacement, size, maxDifficulty, item.id);
    quest.rerollsLeft--;
    return true;
  }

  FQ.QuestGenerator = {
    generateQuest: generateQuest,
    rerollItem: rerollItem,
    resolveTypeId: resolveTypeId,
    maxDifficultyFor: maxDifficultyFor,
  };
})(window.FQ = window.FQ || {});
