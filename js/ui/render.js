/* =============================================================================
 * FitQuest — ui/render.js
 * -----------------------------------------------------------------------------
 * Draws the screen from the state. Rendering is "dumb": it reads the state
 * and calls handler functions (supplied by app.js) when the player does
 * something. It never changes the state itself.
 *
 * Each section has its own render function and its own container in
 * index.html, so adding a new screen/section = one new function + one
 * container + one line in renderAll().
 *
 * Handlers object (from app.js):
 *   onToggle(itemId)             onReroll(itemId)
 *   onNewQuest()                 onSettingsChange(changes)
 *   onReset()                    onAcknowledgeSafety()
 *   onRerender()                 redraw without changing state (UI-only toggles)
 * ========================================================================== */
(function (FQ) {
  'use strict';

  var el = FQ.Utils.el;
  var Config = FQ.Config;
  var Data = FQ.Data;
  var Progression = FQ.Progression;

  // UI-only state that doesn't belong in the save file.
  var expandedTips = {}; // itemId -> true when its "Form tips" panel is open

  /** Replace everything inside a container. */
  function mount(containerId, content) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.replaceChildren.apply(container, [].concat(content));
  }

  /** Reusable progress bar. */
  function progressBar(fraction, label, modifier) {
    var pct = Math.round(Math.max(0, Math.min(1, fraction)) * 100);
    return el('div', {
      className: 'bar' + (modifier ? ' bar--' + modifier : ''),
      role: 'progressbar',
      'aria-valuemin': '0',
      'aria-valuemax': '100',
      'aria-valuenow': String(pct),
      'aria-label': label,
    }, [el('div', { className: 'bar__fill', style: { width: pct + '%' } })]);
  }

  /* ---------------------------------------------------------------------- */
  /* Character card                                                          */
  /* ---------------------------------------------------------------------- */
  function renderCharacter(state) {
    var info = Progression.playerLevel(state);
    var title = Progression.titleForLevel(info.level);
    var streak = Progression.currentStreak(state);
    var workouts = state.history.log.length;

    mount('character', [
      el('div', { className: 'character' }, [
        el('div', { className: 'character__crest', 'aria-hidden': 'true' }, [
          el('span', { className: 'character__crest-label' }, 'LVL'),
          el('span', { className: 'character__crest-level' }, info.level),
        ]),
        el('div', { className: 'character__info' }, [
          el('h2', { className: 'character__name' }, state.player.name),
          el('p', { className: 'character__title' }, 'Level ' + info.level + ' ' + title),
          progressBar(info.progress, 'Experience toward next level', 'xp'),
          el('p', { className: 'character__xp' },
            info.xpIntoLevel + ' / ' + info.xpForNext + ' XP to level ' + (info.level + 1)),
        ]),
      ]),
      el('div', { className: 'character__meta' }, [
        el('span', { className: 'chip' + (streak > 0 ? ' chip--fire' : '') },
          '🔥 ' + streak + ' workout streak'),
        el('span', { className: 'chip' }, '🏆 ' + workouts + (workouts === 1 ? ' quest' : ' quests') + ' completed'),
      ]),
    ]);
  }

  /* ---------------------------------------------------------------------- */
  /* Stats                                                                   */
  /* ---------------------------------------------------------------------- */
  function renderStats(state) {
    var cards = Config.STATS.map(function (stat) {
      var info = Progression.statLevel(state, stat.id);
      return el('li', { className: 'stat', title: stat.description }, [
        el('div', { className: 'stat__head' }, [
          FQ.Utils.icon(stat.icon, 'stat__icon'),
          el('span', { className: 'stat__name' }, stat.name),
          el('span', { className: 'stat__rank' }, 'Rank ' + info.level),
        ]),
        progressBar(info.progress, stat.name + ' progress', 'stat'),
      ]);
    });

    mount('stats', [
      el('h2', { className: 'section-title' }, 'Stats'),
      el('ul', { className: 'stats' }, cards),
    ]);
  }

  /* ---------------------------------------------------------------------- */
  /* Quest checklist                                                         */
  /* ---------------------------------------------------------------------- */
  /**
   * Image path for a checklist item, looked up live from the data files (so
   * adding an `image` to an exercise also shows up on quests already saved).
   * @returns {string|null}
   */
  function imageFor(item) {
    if (item.kind === 'warmup') return Data.WARMUP.image || null;
    if (item.kind === 'cooldown') return Data.COOLDOWN.image || null;
    var exercise = Data.EXERCISES.find(function (ex) { return ex.id === item.exerciseId; });
    return (exercise && exercise.image) || null;
  }

  function renderQuestItem(item, quest, handlers) {
    var checkbox = el('input', {
      type: 'checkbox',
      className: 'quest-item__check',
      checked: item.completed,
      'aria-label': (item.completed ? 'Un-check ' : 'Complete ') + item.title,
    });
    checkbox.addEventListener('change', function () {
      handlers.onToggle(item.id);
    });

    var tipsOpen = !!expandedTips[item.id];
    var tipsId = 'tips-' + item.id;

    var tipsBtn = el('button', {
      type: 'button',
      className: 'btn btn--small btn--ghost',
      'aria-expanded': String(tipsOpen),
      'aria-controls': tipsId,
    }, tipsOpen ? 'Hide form tips' : 'ⓘ Form tips');
    tipsBtn.addEventListener('click', function () {
      expandedTips[item.id] = !tipsOpen;
      handlers.onRerender();
    });

    // Only unchecked exercises can be swapped, and only while rerolls remain.
    var swapBtn = null;
    if (item.kind === 'exercise' && !item.completed) {
      swapBtn = el('button', {
        type: 'button',
        className: 'btn btn--small btn--ghost',
        disabled: quest.rerollsLeft <= 0,
        title: 'Swap for a different exercise for the same muscles',
      }, '🎲 Swap');
      swapBtn.addEventListener('click', function () { handlers.onReroll(item.id); });
    }

    // Optional demo picture/GIF (only loaded once the tips panel is opened).
    var image = tipsOpen ? imageFor(item) : null;

    var tips = el('div', { className: 'quest-item__tips', id: tipsId, hidden: !tipsOpen }, [
      image ? el('img', {
        className: 'quest-item__image', src: image, alt: 'How to do ' + item.title, loading: 'lazy',
      }) : null,
      el('ul',{ className: 'quest-item__cues' }, item.cues.map(function (cue) { return el('li', {}, cue); })),
      el('p', { className: 'quest-item__caution' }, '⚠️ ' + item.caution),
    ]);

    return el('li', {
      className: 'quest-item quest-item--' + item.kind + (item.completed ? ' is-done' : ''),
      'data-item-id': item.id,
    }, [
      el('label', { className: 'quest-item__main' }, [
        checkbox,
        el('span', { className: 'quest-item__body' }, [
          el('span', { className: 'quest-item__title' }, [
            item.title,
            item.schemeName ? el('span', { className: 'badge' }, item.schemeName) : null,
          ]),
          el('span', { className: 'quest-item__text' }, item.text),
        ]),
        el('span', { className: 'quest-item__xp' }, '+' + item.xp + ' XP'),
      ]),
      el('div', { className: 'quest-item__actions' }, [tipsBtn, swapBtn]),
      tips,
    ]);
  }

  function renderQuestControls(state, handlers) {
    // Workout type picker
    var typeOptions = [
      { value: 'auto', label: '🔁 Auto-rotate' },
      { value: 'surprise', label: '🎲 Surprise me' },
    ].concat(Data.WORKOUT_TYPES.map(function (t) {
      // <option> can only hold text, so image icons are left out here.
      return { value: t.id, label: FQ.Utils.iconText(t.icon) + t.name };
    }));

    var typeSelect = el('select', { id: 'quest-type', className: 'input' },
      typeOptions.map(function (o) {
        return el('option', { value: o.value, selected: state.settings.preferredType === o.value }, o.label);
      }));
    typeSelect.addEventListener('change', function () {
      handlers.onSettingsChange({ preferredType: typeSelect.value });
    });

    // Quest size picker
    var sizeSelect = el('select', { id: 'quest-size', className: 'input' },
      Object.keys(Config.QUEST_SIZES).map(function (key) {
        var size = Config.QUEST_SIZES[key];
        return el('option', { value: size.id, selected: state.settings.preferredSize === size.id },
          size.label + ' (' + size.exercises + ' exercises)');
      }));
    sizeSelect.addEventListener('change', function () {
      handlers.onSettingsChange({ preferredSize: sizeSelect.value });
    });

    var newBtn = el('button', { type: 'button', className: 'btn btn--gold' }, '⚔️ New Quest');
    newBtn.addEventListener('click', handlers.onNewQuest);

    return el('div', { className: 'quest-controls' }, [
      el('label', { className: 'field' }, [el('span', { className: 'field__label' }, 'Workout'), typeSelect]),
      el('label', { className: 'field' }, [el('span', { className: 'field__label' }, 'Size'), sizeSelect]),
      newBtn,
    ]);
  }

  /** Current icon for the quest's workout type (falls back to the one saved with the quest). */
  function typeIconFor(quest) {
    var type = Data.WORKOUT_TYPES.find(function (t) { return t.id === quest.typeId; });
    return type ? type.icon : quest.typeIcon;
  }

  function renderQuest(state, handlers) {
    var quest = state.quest;
    if (!quest) {
      mount('quest', [renderQuestControls(state, handlers)]);
      return;
    }

    var done = quest.items.filter(function (i) { return i.completed; }).length;
    var total = quest.items.length;
    var complete = FQ.Game.isQuestComplete(quest);

    mount('quest', [
      el('div', { className: 'quest-header' }, [
        el('h2', { className: 'section-title' }, [
          FQ.Utils.icon(typeIconFor(quest), 'section-title__icon'),
          'Today\'s Quest: ' + quest.typeName,
        ]),
        el('span', { className: 'quest-header__count' }, done + ' / ' + total),
      ]),
      progressBar(done / total, 'Quest progress', 'quest'),
      complete
        ? el('div', { className: 'quest-complete', role: 'status' }, [
          el('strong', {}, '📜 Quest complete! '),
          'You earned +' + quest.bonusXpAwarded + ' bonus XP. Rest, eat well, and come back next time.',
        ])
        : el('p', { className: 'quest-hint' },
          'Check off each task as you finish it. Tap "Form tips" if you are unsure how to do a move. ' +
          'Swaps left: ' + quest.rerollsLeft),
      el('ol', { className: 'quest-list' }, quest.items.map(function (item) {
        return renderQuestItem(item, quest, handlers);
      })),
      renderQuestControls(state, handlers),
    ]);
  }

  /* ---------------------------------------------------------------------- */
  /* Settings                                                                */
  /* ---------------------------------------------------------------------- */
  function renderSettings(state, handlers) {
    var nameInput = el('input', {
      id: 'player-name', className: 'input', type: 'text', maxLength: 24, value: state.player.name,
    });
    nameInput.addEventListener('change', function () {
      handlers.onSettingsChange({ name: nameInput.value });
    });

    var expSelect = el('select', { id: 'player-exp', className: 'input' },
      Config.EXPERIENCE_LEVELS.map(function (e) {
        return el('option', { value: e.id, selected: state.player.experience === e.id }, e.label);
      }));
    expSelect.addEventListener('change', function () {
      handlers.onSettingsChange({ experience: expSelect.value });
    });

    var soundBox = el('input', { id: 'sound-toggle', type: 'checkbox', checked: state.settings.sound });
    soundBox.addEventListener('change', function () {
      handlers.onSettingsChange({ sound: soundBox.checked });
    });

    var resetBtn = el('button', { type: 'button', className: 'btn btn--danger btn--small' }, 'Reset all progress');
    resetBtn.addEventListener('click', handlers.onReset);

    // Keep panels open/closed across re-renders (re-rendering replaces them).
    var wasOpen = function (id) {
      var existing = document.getElementById(id);
      return !!(existing && existing.open);
    };

    mount('settings', [
      el('details', { className: 'panel', id: 'panel-settings', open: wasOpen('panel-settings') }, [
        el('summary', {}, '⚙️ Character & settings'),
        el('div', { className: 'settings' }, [
          el('label', { className: 'field' }, [el('span', { className: 'field__label' }, 'Hero name'), nameInput]),
          el('label', { className: 'field' }, [el('span', { className: 'field__label' }, 'Experience'), expSelect]),
          el('label', { className: 'field field--inline' }, [soundBox, el('span', {}, 'Sound effects')]),
          el('p', { className: 'muted' }, 'Experience changes apply to your next quest.'),
          resetBtn,
        ]),
      ]),
      el('details', { className: 'panel', id: 'panel-safety', open: wasOpen('panel-safety') }, [
        el('summary', {}, '🛡️ Safety rules'),
        el('ul', { className: 'safety-list' }, Data.SAFETY_RULES.map(function (r) { return el('li', {}, r); })),
      ]),
    ]);
  }

  /* ---------------------------------------------------------------------- */
  /* First-launch safety notice                                              */
  /* ---------------------------------------------------------------------- */
  function renderSafetyModal(state, handlers) {
    var existing = document.getElementById('safety-modal');
    if (state.player.safetyAcknowledged) {
      if (existing) existing.remove();
      return;
    }
    if (existing) return; // already showing

    var okBtn = el('button', { type: 'button', className: 'btn btn--gold' }, 'I understand — let\'s train');
    okBtn.addEventListener('click', handlers.onAcknowledgeSafety);

    var modal = el('div', {
      id: 'safety-modal', className: 'modal', role: 'dialog',
      'aria-modal': 'true', 'aria-labelledby': 'safety-heading',
    }, [
      el('div', { className: 'modal__card' }, [
        el('h2', { id: 'safety-heading' }, '🛡️ Before your first quest'),
        el('p', {}, 'FitQuest gives general fitness suggestions, not medical advice. Train safe:'),
        el('ul', { className: 'safety-list' }, Data.SAFETY_RULES.map(function (r) { return el('li', {}, r); })),
        okBtn,
      ]),
    ]);
    document.body.appendChild(modal);
    okBtn.focus();
  }

  /* ---------------------------------------------------------------------- */

  /** Redraw every section. Called by app.js after each state change. */
  function renderAll(state, handlers) {
    renderCharacter(state);
    renderStats(state);
    renderQuest(state, handlers);
    renderSettings(state, handlers);
    renderSafetyModal(state, handlers);
  }

  /** Forget open "Form tips" panels (e.g. when a new quest starts). */
  function resetUiState() {
    expandedTips = {};
  }

  FQ.UI = {
    renderAll: renderAll,
    resetUiState: resetUiState,
  };
})(window.FQ = window.FQ || {});
