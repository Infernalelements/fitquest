/* =============================================================================
 * FitQuest — core/utils.js
 * -----------------------------------------------------------------------------
 * Small, generic helpers with no app knowledge. Safe to reuse anywhere.
 * ========================================================================== */
(function (FQ) {
  'use strict';

  FQ.Utils = {
    /**
     * Today's date as a local "YYYY-MM-DD" string. Local time is used on
     * purpose so a late-evening workout counts for the day the player sees.
     * @param {Date} [date] defaults to now
     * @returns {string}
     */
    dateKey: function (date) {
      var d = date || new Date();
      var month = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      return d.getFullYear() + '-' + month + '-' + day;
    },

    /**
     * Whole days between two "YYYY-MM-DD" keys (b - a). Uses UTC midnight for
     * both so daylight-saving changes cannot produce off-by-one errors.
     */
    daysBetween: function (keyA, keyB) {
      var toUtc = function (key) {
        var parts = key.split('-').map(Number);
        return Date.UTC(parts[0], parts[1] - 1, parts[2]);
      };
      return Math.round((toUtc(keyB) - toUtc(keyA)) / 86400000);
    },

    /** Random integer in [0, max). */
    randomInt: function (max) {
      return Math.floor(Math.random() * max);
    },

    /** Random element of an array (undefined if the array is empty). */
    pick: function (list) {
      return list[FQ.Utils.randomInt(list.length)];
    },

    /**
     * Random element, where each item's chance is proportional to `item.weight`
     * (items without a weight count as 1).
     */
    weightedPick: function (list) {
      var total = list.reduce(function (sum, item) { return sum + (item.weight || 1); }, 0);
      var roll = Math.random() * total;
      for (var i = 0; i < list.length; i++) {
        roll -= (list[i].weight || 1);
        if (roll < 0) return list[i];
      }
      return list[list.length - 1];
    },

    /** Short unique-enough id for quests and checklist items. */
    uid: function (prefix) {
      return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    },

    /** Deep copy for plain JSON-safe data (state objects). */
    clone: function (value) {
      return JSON.parse(JSON.stringify(value));
    },

    /**
     * Replace {placeholders} in a template string.
     *   fillTemplate('Hi {name}', { name: 'Sam' }) -> 'Hi Sam'
     * Unknown placeholders are left as-is so mistakes are visible.
     */
    fillTemplate: function (template, values) {
      return template.replace(/\{(\w+)\}/g, function (match, key) {
        return Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match;
      });
    },

    /**
     * True if an icon value is an image file path (e.g. 'assets/icons/push.png')
     * rather than an emoji/text icon (e.g. '🛡️').
     */
    isImagePath: function (value) {
      return typeof value === 'string' && /\.(png|jpe?g|gif|webp|svg|avif)(\?.*)?$/i.test(value);
    },

    /**
     * Build an icon element from either an emoji or an image path, so data
     * files can use either. Icons are decorative (aria-hidden) because the
     * text next to them already says what they mean.
     *
     *   icon('🔥')                      -> <span class="icon">🔥</span>
     *   icon('assets/icons/fire.png')   -> <img class="icon icon--img" src="...">
     *
     * @param {string} value
     * @param {string} [extraClass]
     */
    icon: function (value, extraClass) {
      var className = 'icon' + (extraClass ? ' ' + extraClass : '');
      if (FQ.Utils.isImagePath(value)) {
        return FQ.Utils.el('img', {
          className: className + ' icon--img', src: value, alt: '', 'aria-hidden': 'true',
        });
      }
      return FQ.Utils.el('span', { className: className, 'aria-hidden': 'true' }, value || '');
    },

    /** Text version of an icon for places that can't show images (e.g. <option>). */
    iconText: function (value) {
      return FQ.Utils.isImagePath(value) ? '' : (value || '') + ' ';
    },

    /**
     * Tiny DOM builder so UI code stays readable and never uses innerHTML
     * with data (avoids accidental HTML injection).
     *
     *   el('button', { className: 'btn', onclick: fn }, ['Click me'])
     *
     * @param {string} tag
     * @param {Object} [props]  properties set directly on the element; keys
     *                          starting with "aria-" or "data-" become attributes
     * @param {Array|string|Node} [children]
     */
    el: function (tag, props, children) {
      var node = document.createElement(tag);
      Object.keys(props || {}).forEach(function (key) {
        var value = props[key];
        if (value === undefined || value === null) return;
        if (key.indexOf('aria-') === 0 || key.indexOf('data-') === 0 || key === 'role' || key === 'for') {
          node.setAttribute(key, value);
        } else if (key === 'style' && typeof value === 'object') {
          Object.assign(node.style, value);
        } else {
          node[key] = value;
        }
      });
      [].concat(children === undefined ? [] : children).forEach(function (child) {
        if (child === null || child === undefined || child === false) return;
        node.appendChild(typeof child === 'string' || typeof child === 'number'
          ? document.createTextNode(String(child))
          : child);
      });
      return node;
    },
  };
})(window.FQ = window.FQ || {});
